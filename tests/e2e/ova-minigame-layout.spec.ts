import { test, expect } from "@playwright/test";
import { enterDemo } from "./ova-helpers";

test.use({ hasTouch: true });

for (const [width, height] of [[844, 390], [667, 375]] as const) {
  test(`exploration stays visible and movable on a ${width}×${height} landscape screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/ova"); await enterDemo(page);
    if (width === 667) {
      await page.getByRole("button", { name: "Ajustes", exact: true }).click();
      await page.getByRole("radio", { name: "Alto contraste", exact: true }).check();
      await page.getByRole("button", { name: "Cerrar ajustes", exact: true }).click();
    }
    await page.getByRole("button", { name: "Desafíos", exact: true }).click();
    await page.getByRole("button", { name: "Explorar reto", exact: true }).first().click();
    const board = page.locator(".challenge-landscape");
    const pad = page.getByRole("group", { name: "Controles de movimiento" });
    const boardBox = (await board.boundingBox())!, padBox = (await pad.boundingBox())!;
    expect(boardBox.y).toBeLessThan(height - 90);
    expect(padBox.x).toBeGreaterThan(boardBox.x + boardBox.width);
    expect(padBox.y).toBeLessThan(height - 90);
    await pad.getByRole("button", { name: "Derecha", exact: true }).tap();
    await expect(page.getByRole("button", { name: "Fila 1, columna 2: Bit", exact: true })).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 350));
    await expect.poll(async () => (await pad.boundingBox())!.y).toBeGreaterThanOrEqual(0);
    expect((await pad.boundingBox())!.y).toBeLessThan(35);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width === 667) await expect(pad).toHaveCSS("background-color", "rgb(255, 255, 255)");
  });
}
