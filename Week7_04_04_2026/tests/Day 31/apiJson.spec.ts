import { test, expect, APIRequestContext } from '@playwright/test';
import data from '../../testdata/booking.json';

// ─── Types ────────────────────────────────────────────────────────────────────

interface BookingDates {
  checkin: string;
  checkout: string;
}

interface BookingPayload {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const requestOptions = { ignoreHTTPSErrors: true };

function buildBookingPayload(overrides?: Partial<BookingPayload>): BookingPayload {
  return {
    firstname:      data.firstname,
    lastname:       data.lastname,
    totalprice:     data.totalprice,
    depositpaid:    data.depositpaid,
    bookingdates: {
      checkin:  data.bookingdates.checkin,
      checkout: data.bookingdates.checkout,
    },
    additionalneeds: data.additionalneeds,
    ...overrides,
  };
}

function authHeader(token: string) {
  return { Cookie: `token=${token}` };
}

// ─── Test ─────────────────────────────────────────────────────────────────────

test('API testing', async ({ request }) => {
  const baseURL = data.baseURL;

  // Step 1 — Authenticate
  const authRes = await request.post(`${baseURL}/auth`, {
    data: { username: data.username, password: data.password },
    ...requestOptions,
  });
  const { token } = await authRes.json();
  console.log('Auth response:', await authRes.json());
  console.log('Token:', token);
  expect(authRes.status()).toBe(200);

  // Step 2 — Get all bookings
  const allBookingsRes = await request.get(`${baseURL}/booking`, requestOptions);
  const allBookings = await allBookingsRes.json();
  console.log('All bookings:', allBookings);
  expect(allBookingsRes.status()).toBe(200);
  expect(allBookings.length).toBeGreaterThan(0);
  const bookingId: number = allBookings[0].bookingid;
  console.log('First booking ID:', bookingId);

  // Step 3 — Get booking by ID
  const bookingRes = await request.get(`${baseURL}/booking/${bookingId}`, requestOptions);
  const booking = await bookingRes.json();
  console.log('Booking status:', bookingRes.status());
  console.log('Booking details:', booking);
  expect(bookingRes.status()).toBe(200);
  expect(booking.totalprice).toBeGreaterThan(0);

  // Step 4 — Create a new booking
  const createRes = await request.post(`${baseURL}/booking`, {
    data: buildBookingPayload(),
    ...requestOptions,
  });
  const createBody = await createRes.json();
  console.log('Create status:', createRes.status());
  console.log('Create response:', createBody);
  expect(createRes.status()).toBe(200);
  expect(createBody.bookingid).toBeTruthy();
  expect(createBody.booking.firstname).toBe(data.firstname);
  expect(createBody.booking.lastname).toBe(data.lastname);
  expect(createBody.booking.totalprice).toBe(data.totalprice);
  expect(createBody.booking.depositpaid).toBe(data.depositpaid);
  const newBookingId: number = createBody.bookingid;
  console.log('New booking ID:', newBookingId);

  // Step 5 — Full update (PUT)
  const updateRes = await request.put(`${baseURL}/booking/${newBookingId}`, {
    headers: authHeader(token),
    data: buildBookingPayload(),
    ...requestOptions,
  });
  const updateBody = await updateRes.json();
  console.log('Update status:', updateRes.status());
  console.log('Update response:', updateBody);
  expect(updateRes.status()).toBe(200);
  expect(updateBody.firstname).toBe(data.firstname);
  expect(updateBody.lastname).toBe(data.lastname);
  expect(updateBody.totalprice).toBe(data.totalprice);
  expect(updateBody.depositpaid).toBe(data.depositpaid);

  // Step 6 — Partial update (PATCH)
  const patchRes = await request.patch(`${baseURL}/booking/${newBookingId}`, {
    headers: authHeader(token),
    data: { firstname: data.partialFirstname, lastname: data.partialLastname },
    ...requestOptions,
  });
  const patchBody = await patchRes.json();
  console.log('Patch status:', patchRes.status());
  console.log('Patch response:', patchBody);
  expect(patchRes.status()).toBe(200);
  expect(patchBody.firstname).toBe(data.partialFirstname);
  expect(patchBody.lastname).toBe(data.partialLastname);

  // Step 7 — Delete booking
  const deleteRes = await request.delete(`${baseURL}/booking/${newBookingId}`, {
    headers: authHeader(token),
    ...requestOptions,
  });
  console.log('Delete status:', deleteRes.status());
  expect(deleteRes.status()).toBe(201);
});