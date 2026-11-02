import { enterDemo } from "./ova-helpers";
import { enterNextMission } from "./ova-helpers";
import { test, expect } from "@playwright/test";
import { ovaMissions } from "../../src/lib/ova/catalog";
import { ovaGames } from "../../src/lib/ova/games";

test("mobile mission keeps keyboard focus on the active activity", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.reject(new Error("No disponible")); });
  await page.goto("/ova"); await enterDemo(page);
  await page.getByRole("button", { name: "Pantalla completa", exact: true }).click();
  await page.screenshot({ path: "test-results/ova-map-mobile.png", fullPage: true });
  await page.getByRole("radio", { name: "Solo texto / sin audio", exact: true }).check();

  await enterNextMission(page);
  await expect(page.getByRole("heading", { name: ovaMissions[0].moments[0].title })).toBeFocused();
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await expect(page.getByRole("heading", { name: ovaMissions[0].moments[1].title })).toBeFocused();
  await page.getByRole("radio", { name: ovaMissions[0].choices[0].label, exact: true }).check();
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?").fill("Pensé en el consentimiento de las personas.");
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.locator("#workshop-reason").fill("Organizo las piezas para cuidar a las personas.");
  await page.getByRole("button", { name: "Confirmar mi exploración", exact: true }).click();
  await expect(page.getByRole("heading", { name: ovaGames.S01.cards[0].text })).toBeFocused();
  await page.screenshot({ path: "test-results/ova-lab-mobile.png", fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("small screen uses reduced motion, contrast and a working fullscreen fallback", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.reject(new Error("Denied")); });
  await page.goto("/ova"); await enterDemo(page);
  await page.getByRole("button", { name: "Pantalla completa", exact: true }).click();
  await expect(page.getByText("Puedes seguir jugando en esta ventana.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  await page.getByLabel("Alto contraste", { exact: true }).check();
  await page.getByLabel("Letra grande", { exact: true }).check();
  await page.getByLabel("Reducir movimiento", { exact: true }).check();
  await page.getByRole("button", { name: "Cerrar ajustes", exact: true }).click();
  await expect(page.locator(".ova-game-shell")).toHaveClass(/ova-contrast/);
  expect(await page.locator(".hub-marker").first().evaluate(el => getComputedStyle(el).animationName)).toBe("none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "test-results/ova-accessibility-320.png", fullPage: true });
});
