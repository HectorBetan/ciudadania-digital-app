import { test, expect } from "@playwright/test";
import { enterDemo } from "./ova-helpers";
import { ovaMissions } from "../../src/lib/ova/catalog";

test("reviewer opens any mission and step without saving completion", async ({ page }) => {
  await page.goto("/ova"); await enterDemo(page);
  const toggle = page.getByRole("button", { name: /Exploración libre/ });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator('[data-mission="S06"]')).toHaveAttribute("data-status", "locked");
  const before = await page.evaluate(() => localStorage.getItem("ova-demo-v7"));
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Bienvenido a la exploración libre" })).toBeVisible();
  await page.getByRole("button", { name: "Explorar por mi cuenta" }).click();
  await expect(page.locator(".hub-marker.available")).toHaveCount(6);
  await page.locator('[data-mission="S06"]').click();
  await page.getByRole("button", { name: "Explorar misión" }).click();
  await expect(page.locator(".game-mission")).toHaveAttribute("data-territory", "S06");
  await page.getByRole("button", { name: /Ir al paso 7:/ }).click();
  await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "7");
  await page.getByLabel("¿Qué idea te llevarás a otra situación digital?").fill("Pedir ayuda y cuidar la privacidad.");
  await page.getByRole("button", { name: /Ir al paso 4:/ }).click();
  await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "4");
  await page.getByRole("button", { name: /Ir al paso 7:/ }).click();
  await page.getByRole("button", { name: "Ver cierre de misión" }).click();
  await expect(page.getByRole("heading", { name: /Vista previa del cierre/ })).toBeVisible();
  await page.getByRole("button", { name: "Volver al mapa" }).click();
  await page.getByRole("button", { name: "Ver final del videojuego" }).click();
  await expect(page.locator(".grand-final")).toContainText("Vista previa de revisión");
  await page.goBack();
  await expect(page.locator(".hub-world")).toBeVisible();
  const after = await page.evaluate(() => localStorage.getItem("ova-demo-v7"));
  expect(after).toBe(before);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator('[data-mission="S06"]')).toHaveAttribute("data-status", "locked");
});

test("Bit guide continues from map to mission and reviewer is temporary", async ({ page }) => {
  await page.goto("/ova"); await enterDemo(page);
  await page.getByRole("button", { name: /Exploración libre/ }).click();
  await page.getByRole("button", { name: "Iniciar recorrido guiado" }).click();
  await expect(page.getByRole("heading", { name: "El mapa de Ciudad Conecta" })).toBeVisible();
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByRole("heading", { name: "Elige una misión" })).toBeVisible();
  await page.locator('[data-mission="S03"]').click();
  await page.getByRole("button", { name: "Explorar misión" }).click();
  await expect(page.getByRole("heading", { name: "Los pasos de la misión" })).toBeVisible();
  await expect(page.locator('[data-review-target="stage-track"]')).toHaveClass(/reviewer-highlight/);
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByRole("heading", { name: "Prueba las actividades" })).toBeVisible();
  await page.getByRole("button", { name: "Omitir guía" }).click();
  await page.getByRole("button", { name: "Guía de Bit" }).click();
  await expect(page.getByRole("heading", { name: "Bienvenido a la exploración libre" })).toBeVisible();
  await page.reload(); await enterDemo(page);
  await expect(page.getByRole("button", { name: /Exploración libre/ })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator('[data-mission="S03"]')).toHaveAttribute("data-status", "locked");
});

test("all mission steps can be opened directly in reviewer mode", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("/ova"); await enterDemo(page);
  await page.getByRole("button", { name: /Exploración libre/ }).click();
  await page.getByRole("button", { name: "Explorar por mi cuenta" }).click();
  for (const mission of ovaMissions) {
    await page.locator(`[data-mission="${mission.id}"]`).click();
    await page.getByRole("button", { name: "Explorar misión" }).click();
    for (let moment = 1; moment <= 7; moment++) {
      await page.getByRole("button", { name: new RegExp(`Ir al paso ${moment}:`) }).click();
      await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", String(moment));
      await expect(page.locator(".game-dialogue")).toBeVisible();
    }
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
  }
  await expect(page.locator(".hub-marker.completed")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("ova-demo-v7"))).toBeNull();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-mission="S05"]').click();
  await page.getByRole("button", { name: "Explorar misión" }).click();
  await page.getByRole("button", { name: /Ir al paso 7:/ }).click();
  await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "7");
  await page.getByRole("button", { name: "Pantalla completa" }).click();
  await expect(page.locator(".game-mission")).toBeVisible();
  await page.evaluate(() => { if (document.fullscreenElement) return document.exitFullscreen(); });
});
