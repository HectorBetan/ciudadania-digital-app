import { chromium } from "@playwright/test";
import { readFile, writeFile, mkdir } from "node:fs/promises";
const source = await readFile("src/lib/ova/importedActivities.ts", "utf8");
const urls = [...source.matchAll(/url: "(https:[^"]+)"/g)].map(match => match[1]);
await mkdir("test-results/imported-activities", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
try {
  for (const [index, url] of urls.entries()) {
    const context = await browser.newContext(); const page = await context.newPage();
    try {
      const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 25000 });
      await page.waitForTimeout(url.includes("withgoogle.com") ? 30000 : 8000);
      const started = [];
      // Wordwall draws its start controls on canvas. Position verified in the 1280x720 captures.
      if (url.includes("wordwall.net")) { await page.mouse.click(560, 300); await page.waitForTimeout(3000); started.push({ frame: page.url(), verification: "Canvas start clicked; inspect screenshot for access without login." }); }
      for (const frame of page.frames()) {
        const start = frame.getByText(/^(Comenzar|Iniciar|Start|Juego)$/i).first();
        if (await start.isVisible().catch(() => false)) {
          await start.click({ timeout: 3000 }).catch(() => {});
          await page.waitForTimeout(5500);
          started.push({ frame: frame.url(), textAfterStart: (await frame.locator("body").innerText().catch(() => "")).slice(0, 3000) });
        }
      }
      await page.screenshot({ path: `test-results/imported-activities/${index + 1}.png`, fullPage: false });
      results.push({ url, finalUrl: page.url(), status: response?.status(), title: await page.title(), started, frames: page.frames().map(frame => frame.url()), text: (await page.locator("body").innerText()).slice(0, 12000) });
    } catch (error) { results.push({ url, error: error.message }); }
    await context.close();
  }
} finally { await browser.close(); }
await writeFile("test-results/imported-activities/access.json", JSON.stringify(results, null, 2));
console.log(results.map(({ url, status, title, error }) => ({ url, status, title, error })));
