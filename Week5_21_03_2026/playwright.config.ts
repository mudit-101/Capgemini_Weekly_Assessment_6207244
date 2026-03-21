// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";
import path from "path";

export default defineConfig({
  testDir: path.join(__dirname, "tests"),
  timeout:  60_000,
  retries:  1,
  workers:  1,

  reporter: [
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["list"],
  ],

  use: {
    baseURL:           "https://codolio.com",
    headless:          true,
    viewport:          { width: 1280, height: 720 },
    actionTimeout:     15_000,
    navigationTimeout: 30_000,
    screenshot:        "only-on-failure",
    video:             "retain-on-failure",
    trace:             "on-first-retry",
    ignoreHTTPSErrors: true,
  },

  projects: [
    {
      name: "chromium",
      use:  { ...devices["Desktop Chrome"] },
    },
  ],
});
