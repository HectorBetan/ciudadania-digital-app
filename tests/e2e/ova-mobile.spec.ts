import { test, expect } from "@playwright/test";
import { ovaMissions } from "../../src/lib/ova/catalog";
import { ovaGames } from "../../src/lib/ova/games";

test("mobile mission keeps keyboard focus on the active activity", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ova");
  await page.screenshot({ path: "test-results/ova-map-mobile.png", fullPage: true });
  await page.getByRole("radio", { name: "Lectura sin audio", exact: true }).check();
  await page.getByRole("button", { name: "Entrar" }).first().click();
  await expect(page.getByRole("heading", { name: ovaMissions[0].moments[0].title })).toBeFocused();
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await expect(page.getByRole("heading", { name: ovaMissions[0].moments[1].title })).toBeFocused();
  await page.getByRole("radio", { name: ovaMissions[0].choices[0].label, exact: true }).check();
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?").fill("Pensé en el consentimiento de las personas.");
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await page.locator("#workshop-reason").fill("Organizo las piezas para cuidar a las personas.");
  await page.getByRole("button", { name: "Guardar organización", exact: true }).click();
  await expect(page.getByRole("heading", { name: ovaGames.S01.cards[0].text })).toBeFocused();
  await page.screenshot({ path: "test-results/ova-lab-mobile.png", fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
