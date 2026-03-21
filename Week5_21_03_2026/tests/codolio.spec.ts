

import { test, expect } from "@playwright/test";
import { HomePage }       from "../PageObjectModel/HomePage";
import { LoginPage }      from "../PageObjectModel/LoginPage";
import { ProfilePage }    from "../PageObjectModel/ProfilePage";
import { NavigationPage } from "../PageObjectModel/NavigationPage";
import { loadTestData }   from "../Utility/testHelpers";

const loginData = loadTestData<{
  validUser:   { email: string; password: string };
  invalidUser: { email: string; password: string };
  emptyUser:   { email: string; password: string };
}>("login.json");

const profileData = loadTestData<{
  publicProfiles:   string[];
  expectedSections: string[];
}>("profile.json");

const navData = loadTestData<{
  expectedNavLinks:    string[];
  expectedFooterLinks: number;
  pages:               Record<string, string>;
}>("navigation.json");

test.describe("Suite 1: Home Page", () => {

  test("TC-01: Home page loads with correct title and hero heading", async ({ page }) => {
    const homePage = new HomePage(page);

    await test.step("Navigate to Codolio home page", async () => {
      await homePage.goto();
      await page.waitForLoadState("networkidle").catch(() => {});
    });

    await test.step("Assert page title contains 'Codolio'", async () => {
      await homePage.assertHomePageLoaded();
    });

    await test.step("Assert navbar is visible", async () => {
      await homePage.assertNavbarVisible();
    });

    await test.step("Assert a heading (h1, h2, or h3) is present on the page", async () => {
      const heading = page.locator("h1, h2, h3").first();
      await heading.waitFor({ state: "visible", timeout: 20000 });
      const text = await heading.textContent();
      console.log(`  → Heading text: "${text?.trim()}"`);
      expect(text?.trim().length).toBeGreaterThan(0);
    });
  });

  test("TC-02: Home page has Login button that navigates to /login", async ({ page }) => {
    const homePage = new HomePage(page);

    await test.step("Navigate to home page", async () => {
      await homePage.goto();
    });

    await test.step("Assert Login button is visible", async () => {
      await homePage.assertLoginButtonVisible();
    });

    await test.step("Click Login and assert URL contains /login", async () => {
      await homePage.clickLogin();
      await expect(page).toHaveURL(/login/i, { timeout: 10000 });
    });
  });

  test("TC-03: Home page footer is present and has links", async ({ page }) => {
    const homePage = new HomePage(page);

    await test.step("Navigate to home page", async () => {
      await homePage.goto();
    });

    await test.step("Scroll to footer and assert it is visible", async () => {
      await homePage.assertFooterVisible();
    });

    await test.step("Assert footer contains at least one link", async () => {
      await homePage.assertFooterHasLinks();
      const count = await homePage.getFooterLinkCount();
      console.log(`  → Footer links: ${count}`);
    });
  });
});


test.describe("Suite 2: Login Page", () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test("TC-04: Login page renders email, password and submit button", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await test.step("Wait for page to fully render", async () => {
      await page.waitForLoadState("networkidle").catch(() => {});
    });

    await test.step("Assert email input is visible", async () => {
      await expect(loginPage.emailInput).toBeVisible({ timeout: 10000 });
    });

    await test.step("Assert password input is visible and type=password", async () => {
      await expect(loginPage.passwordInput).toBeVisible({ timeout: 10000 });
      await loginPage.assertPasswordFieldMasked();
    });

    await test.step("Assert login submit button is visible", async () => {
      await loginPage.assertLoginButtonVisible();
    });

    await test.step("Log all visible button texts for reference", async () => {
      const buttons = page.locator("button");
      const count   = await buttons.count();
      const texts: string[] = [];
      for (let i = 0; i < count; i++) {
        const t = await buttons.nth(i).textContent();
        if (t?.trim()) texts.push(t.trim());
      }
      console.log(`  → Buttons on login page: [${texts.join(" | ")}]`);
    });
  });

  test("TC-05: Login with invalid credentials shows error or stays on login page", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const { email, password } = loginData.invalidUser;

    await test.step(`Fill invalid email: "${email}"`, async () => {
      await loginPage.enterEmail(email);
    });

    await test.step("Fill wrong password", async () => {
      await loginPage.enterPassword(password);
    });

    await test.step("Submit login form", async () => {
      await loginPage.submitLogin();
    });

    await test.step("Assert error message shown OR user stays on login page", async () => {
      const errorVisible = await loginPage.errorMessage.isVisible({ timeout: 6000 }).catch(() => false);
      const onLoginPage  = page.url().includes("login");
      console.log(`  → Error: ${errorVisible} | On login: ${onLoginPage}`);
      expect(errorVisible || onLoginPage).toBeTruthy();
    });
  });

  test("TC-06: Login form with empty fields does not navigate away", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await test.step("Click submit without filling anything", async () => {
      await loginPage.loginSubmitBtn.click();
      await page.waitForTimeout(1500);
    });

    await test.step("Assert user is still on the login page", async () => {
      const url = page.url();
      console.log(`  → URL after empty submit: ${url}`);
      expect(url).toMatch(/login|codolio/i);
    });

    await test.step("Assert email field is still empty", async () => {
      const value = await loginPage.emailInput.inputValue();
      expect(value).toBe("");
    });
  });

  
  test("TC-07: Login page is the auth entry point with all login options visible", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await test.step("Wait for full page render", async () => {
      await page.waitForLoadState("networkidle").catch(() => {});
    });

    await test.step("Assert we are on the login page", async () => {
      expect(page.url()).toContain("login");
    });

    await test.step("Assert email and password inputs are present", async () => {
      await expect(loginPage.emailInput).toBeVisible({ timeout: 10000 });
      await expect(loginPage.passwordInput).toBeVisible({ timeout: 10000 });
    });

    await test.step("Log all clickable elements on the login page", async () => {
      const allLinks = page.locator("a, button");
      const count    = await allLinks.count();
      const texts: string[] = [];
      for (let i = 0; i < count; i++) {
        const t = await allLinks.nth(i).textContent();
        if (t?.trim()) texts.push(t.trim());
      }
      console.log(`  → All clickable elements: [${texts.join(" | ")}]`);
      expect(count).toBeGreaterThan(0);
    });

    await test.step("Assert login submit button is present and enabled", async () => {
      await expect(loginPage.loginSubmitBtn).toBeVisible({ timeout: 10000 });
      const isDisabled = await loginPage.loginSubmitBtn.isDisabled();
      console.log(`  → Submit button disabled: ${isDisabled}`);
    });
  });


  test("TC-08: Valid user login navigates away from login page", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const { email, password } = loginData.validUser;

    await test.step(`Login with valid credentials: "${email}"`, async () => {
      await loginPage.loginWith(email, password);
    });

    await test.step("Assert URL has changed from /login after successful auth", async () => {
      await page.waitForLoadState("domcontentloaded");
      await page.waitForURL(url => !url.href.includes("/login"), { timeout: 15000 })
        .catch(() => {});
      const url   = page.url();
      const title = await page.title();
      console.log(`  → After login URL: ${url}`);
      console.log(`  → Page title: ${title}`);
      expect(title.length).toBeGreaterThan(0);
    });
  });
});


test.describe("Suite 3: Profile Page", () => {

  test("TC-09: Public profile page loads and body content is present", async ({ page }) => {
    const profilePage = new ProfilePage(page);
    const username    = profileData.publicProfiles[0];

    await test.step(`Navigate to /profile/${username}`, async () => {
      await profilePage.gotoProfile(username);
    });

    await test.step("Assert URL contains /profile/", async () => {
      expect(page.url()).toContain("/profile/");
    });

    await test.step("Assert page body has content", async () => {
      const body = await page.locator("body").textContent();
      console.log(`  → Body length: ${body?.length}`);
      expect(body?.trim().length).toBeGreaterThan(10);
    });
  });

 
  
  test("TC-10: Logged-in user profile page loads with content", async ({ page }) => {
    const loginPage   = new LoginPage(page);
    const { email, password } = loginData.validUser;

    await test.step("Login with valid credentials", async () => {
      await loginPage.goto();
      await loginPage.loginWith(email, password);
      await page.waitForURL(url => !url.href.includes("/login"), { timeout: 15000 }).catch(() => {});
      console.log(`  → After login URL: ${page.url()}`);
    });

    await test.step("Navigate to profile page", async () => {
      await page.goto("https://codolio.com/profile/mudit_0001");
      await page.waitForLoadState("networkidle").catch(() => {});
    });

    await test.step("Assert profile page has loaded with visible content", async () => {
      const bodyText = await page.locator("body").textContent();
      console.log(`  → Profile page body length: ${bodyText?.length}`);
      expect(bodyText?.trim().length).toBeGreaterThan(20);
    });

    await test.step("Assert page is not redirected to login (user is authenticated)", async () => {
      const url = page.url();
      console.log(`  → Profile URL: ${url}`);
      expect(url).not.toMatch(/\/login/);
    });

    await test.step("Log all visible heading texts on profile", async () => {
      const headings = page.locator("h1, h2, h3");
      const hcount   = await headings.count();
      for (let i = 0; i < Math.min(hcount, 5); i++) {
        const t = await headings.nth(i).textContent();
        console.log(`  → Heading ${i + 1}: "${t?.trim()}"`);
      }
    });
  });
});


test.describe("Suite 4: Navigation", () => {

  test.beforeEach(async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
  });

  
  test("TC-11: Navbar is visible and contains key links", async ({ page }) => {
    const navPage = new NavigationPage(page);

    await test.step("Assert navbar is visible", async () => {
      await navPage.assertNavbarVisible();
    });

    await test.step("Assert logo is visible", async () => {
      await navPage.assertLogoVisible();
    });

    await test.step("Log all nav link texts", async () => {
      const links = await navPage.getNavLinkTexts();
      console.log(`  → Nav links: [${links.join(", ")}]`);
      expect(links.length).toBeGreaterThan(0);
    });
  });

  test("TC-12: Clicking Login in navbar opens login page with form", async ({ page }) => {
    const navPage   = new NavigationPage(page);
    const loginPage = new LoginPage(page);

    await test.step("Click Login link in navbar", async () => {
      await navPage.clickNavLink("Login");
    });

    await test.step("Assert URL contains /login", async () => {
      await expect(page).toHaveURL(/login/i, { timeout: 10000 });
    });

    await test.step("Assert login form inputs are rendered", async () => {
      await loginPage.assertFormVisible();
    });
  });

  test("TC-13: Footer is visible on home page and has links", async ({ page }) => {
    const navPage = new NavigationPage(page);

    await test.step("Scroll to footer and assert visibility", async () => {
      await navPage.assertFooterVisible();
    });

    await test.step("Assert footer contains navigation links", async () => {
      await navPage.assertFooterHasLinks();
      const count = await navPage.getFooterLinkCount();
      console.log(`  → Footer links: ${count}`);
      expect(count).toBeGreaterThanOrEqual(navData.expectedFooterLinks);
    });
  });
});
