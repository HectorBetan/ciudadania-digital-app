import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e", timeout: 60000, expect: { timeout: 15000 }, workers: 1,
  reporter: "list", use: { baseURL: "http://127.0.0.1:3100", channel: "chrome", trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: { command: "node scripts/dev-emulator.mjs", url: "http://127.0.0.1:3100/participar", reuseExistingServer: false, timeout: 120000 },
});
