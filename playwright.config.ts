import { defineConfig, devices } from "@playwright/test"

// Runs against an already running installation (docker compose up).
export default defineConfig({
  testDir: "e2e",
  timeout: 180_000,
  expect: { timeout: 20_000 },
  // Sign-up and sign-in are rate limited per address, so the flows run one at a time.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    // Set to "chrome" or "msedge" to use an installed browser instead of the downloaded one.
    channel: process.env.E2E_BROWSER_CHANNEL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
})
