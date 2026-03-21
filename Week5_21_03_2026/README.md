# Codolio Playwright Automation Framework

A complete **Page Object Model (POM)** test framework for [codolio.com](https://codolio.com) built with Playwright.

---

## 📁 Project Structure

```
ADIDAS_FRAMWORK/               ← your project root
├── PageObjectModel/           ← one POM class per page
│   ├── BasePage.ts            ← shared helpers (navigate, wait, assert)
│   ├── HomePage.ts            ← home page (hero, navbar, footer, login btn)
│   ├── LoginPage.ts           ← login form, social logins, error messages
│   ├── ProfilePage.ts         ← public profile pages
│   └── NavigationPage.ts      ← navbar, logo, footer links
│
├── tests/
│   └── codolio.spec.ts        ← single spec file with ALL 12 test cases
│
├── test-data/
│   ├── login.json             ← valid / invalid user credentials
│   ├── profile.json           ← public profile usernames
│   └── navigation.json        ← expected nav links, page routes
│
├── Utility/
│   └── testHelpers.ts         ← loadTestData(), sleep(), normaliseText()
│
├── playwright.config.ts
└── package.json
```

---

## 🧪 Test Scenarios (12 total)

| Suite | TC | Scenario |
|---|---|---|
| **Home Page** | TC-01 | Page loads with title and hero heading |
| **Home Page** | TC-02 | Login button navigates to /login |
| **Home Page** | TC-03 | Footer is visible with links |
| **Login Page** | TC-04 | Form renders email, password, social login buttons |
| **Login Page** | TC-05 | Invalid credentials shows error / stays on login |
| **Login Page** | TC-06 | Empty form submission is blocked by validation |
| **Login Page** | TC-07 | Sign Up link navigates to signup page |
| **Profile Page** | TC-08 | Public profile page loads and shows username |
| **Profile Page** | TC-09 | Profile URL follows /profile/username pattern |
| **Navigation** | TC-10 | Navbar visible with logo and links |
| **Navigation** | TC-11 | Clicking Login in nav opens login page |
| **Navigation** | TC-12 | Footer has links on home page |

---

## 🚀 Setup & Run

### 1. Install
```bash
npm install
npx playwright install chromium
```

### 2. Run all tests
```bash
npm test
```

### 3. Run headed (watch browser)
```bash
npm run test:headed
```

### 4. Open HTML report
```bash
npm run test:report
```

---

## ⚙️ Why Codolio instead of Adidas?

Adidas (.co.in and .com) uses **Akamai Bot Manager** — enterprise bot detection that blocks all automated browsers (Playwright, Selenium, Cypress) regardless of stealth tricks. Codolio is a public website with no bot protection, making it ideal for learning Playwright POM patterns.
