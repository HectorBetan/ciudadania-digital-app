import { test, expect } from "@playwright/test";
test("instrument installation caches only the public fallback and never responses", async ({ page, context }) => {
  test.setTimeout(180000);
  await page.goto("/participar");
  const manifest = await page.evaluate(async () => (await fetch("/instrument.webmanifest")).json());
  expect(manifest.id).toBe("/instrumento"); expect(manifest.start_url).toBe("/participar");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await page.evaluate(async () => { await fetch("/api/ova/play", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }); });
  const cached = await page.evaluate(async () => {
    const result: string[] = []; for (const name of await caches.keys()) for (const request of await (await caches.open(name)).keys()) result.push(new URL(request.url).pathname); return result.sort();
  });
  expect(cached).toEqual(["/instrument-icon.svg", "/instrument-offline.html"]);
  await context.setOffline(true); await page.reload();
  await expect(page.getByRole("heading", { name: "Necesitas conexión para abrir el instrumento" })).toBeVisible();
  await expect(page.getByText("Esta pantalla no confirma el envío de respuestas.", { exact: false })).toBeVisible();
});
