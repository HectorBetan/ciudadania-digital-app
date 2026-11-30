import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/standalone", testMatch: "firebase-save.spec.ts", timeout: 150000,
  expect: { timeout: 20000 }, workers: 1, reporter: "list", outputDir: "test-results/ova-cloud-browser",
  use: { baseURL: "http://127.0.0.1:3201", channel: "chrome", trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: { command: "node scripts/dev-ova-emulator.mjs", url: "http://127.0.0.1:3201", reuseExistingServer: false, timeout: 180000 },
});
