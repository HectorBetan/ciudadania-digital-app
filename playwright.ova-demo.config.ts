import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/standalone", testIgnore: "**/firebase-save.spec.ts", timeout: 60000, expect: { timeout: 15000 }, workers: 1,
  reporter: "list", outputDir: "test-results/ova-demo",
  use: { baseURL: "http://127.0.0.1:3200", channel: "chrome", trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: { command: "node scripts/serve-ova-demo.mjs", url: "http://127.0.0.1:3200", reuseExistingServer: false, timeout: 30000 },
});
