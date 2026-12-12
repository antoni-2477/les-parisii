import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env["BASE_URL"] || "https://les-parisii.vercel.app";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  retries: process.env["CI"] ? 1 : 0,
  workers: 2,
  reporter: [["html", { open: "never" }], ["json", { outputFile: "playwright-report/results.json" }], ["list"]],
  use: { baseURL, screenshot: "only-on-failure", trace: "retain-on-failure", locale: "fr-FR" },
  grep: process.env["E2E_LEVEL"] === "full" ? /@full/ : /@safe/,
  projects: [
    { name: "desktop Chrome", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"], viewport: { width: 390, height: 844 }, defaultBrowserType: "chromium" } },
  ],
});
