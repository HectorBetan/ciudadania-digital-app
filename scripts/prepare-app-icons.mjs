// Packaging conversion of approved existing artwork; no alteration of the OVA originals.
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  const bit = await readFile("public/ova/assets/v14/gd_bit_bienvenida-256.webp");
  for (const size of [192, 512]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<body style="margin:0;background:#102a43;display:grid;place-items:center;height:100vh"><img style="width:80%;height:80%;object-fit:contain" src="data:image/webp;base64,${bit.toString("base64")}"></body>`);
    await page.locator("img").evaluate(img => img.decode());
    await page.screenshot({ path: `apps/guardianes-demo/static/icon-${size}.png` });
    const svg = await readFile("public/instrument-icon.svg");
    await page.setContent(`<body style="margin:0"><img style="width:100%;height:100%" src="data:image/svg+xml;base64,${svg.toString("base64")}"></body>`);
    await page.locator("img").evaluate(img => img.decode());
    await page.screenshot({ path: `public/instrument-icon-${size}.png` });
  }
} finally { await browser.close(); }
