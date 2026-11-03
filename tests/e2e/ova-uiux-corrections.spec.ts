import { test, expect } from "@playwright/test";
import { enterDemo, enterNextMission } from "./ova-helpers";

test("main menu keeps the agreed order and a single active treatment without an underline", async ({ page }) => {
  await page.goto("/ova"); await enterDemo(page);
  const menu = page.locator(".game-hud nav button");
  await expect(menu).toHaveCount(5);
  expect(await menu.allTextContents()).toEqual(["Mapa", "Misiones", "Desafíos", "Ajustes", ""]);
  await expect(menu.filter({ hasText: "Mapa" })).toHaveAttribute("aria-current", "page");
  await expect.poll(() => menu.filter({ hasText: "Mapa" }).evaluate(element => getComputedStyle(element).textDecorationLine)).toBe("none");
  await menu.filter({ hasText: "Ajustes" }).click();
  await expect(menu.filter({ hasText: "Ajustes" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator('.game-hud nav [aria-current="page"]')).toHaveCount(1);
});

test("entering and leaving fullscreen preserves the current mission and challenge", async ({ page }) => {
  await page.goto("/ova"); await enterDemo(page); await enterNextMission(page);
  await page.getByRole("button", { name: /^Continuar/ }).click();
  const missionHash = new URL(page.url()).hash;
  await page.getByRole("button", { name: "Pantalla completa", exact:true }).click();
  await expect(page.getByRole("button", { name: "Salir de pantalla completa", exact:true })).toBeVisible();
  await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "2");
  await page.getByRole("button", { name: "Salir de pantalla completa", exact:true }).click();
  await expect(page.getByRole("button", { name: "Pantalla completa", exact:true })).toBeVisible();
  expect(new URL(page.url()).hash).toBe(missionHash);
  await page.getByRole("button", { name: "Desafíos", exact:true }).click();
  await page.getByRole("button", { name: "Explorar reto", exact:true }).first().click();
  const challengeHash = new URL(page.url()).hash;
  await page.getByRole("button", { name: "Pantalla completa", exact:true }).click();
  await expect(page.locator(".challenge-playing")).toBeVisible();
  await page.getByRole("button", { name: "Salir de pantalla completa", exact:true }).click();
  await expect(page.locator(".challenge-playing")).toBeVisible();
  expect(new URL(page.url()).hash).toBe(challengeHash);
  await page.getByRole("button", { name: "Mapa", exact:true }).click();
  await expect(page.getByRole("heading", { name: "Ciudad Conecta", exact:true })).toBeVisible();
});

test("an accidental first Back from the hub stays in the OVA; internal Back and Forward preserve drafts", async ({ page }) => {
  await page.goto("/participar"); await page.goto("/ova"); await enterDemo(page);
  await page.goBack(); await expect(page).toHaveURL(/\/ova#hubMap$/);
  await enterNextMission(page); await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Misiones", exact:true }).click();
  await page.goBack(); await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "2");
  await expect(page.getByRole("radio").first()).toBeChecked();
  await page.goForward(); await expect(page.getByRole("heading", { name: "Misiones de Ciudad Conecta" })).toBeVisible();
  await page.getByRole("button", { name: "Mapa", exact:true }).click();
  await page.getByRole("link", { name: "Volver al portal", exact:true }).click();
  await expect(page).toHaveURL("http://127.0.0.1:3100/");
});

test("a locked pin reopens ten times with mouse and keyboard", async ({ page }) => {
  await page.goto("/ova"); await enterDemo(page);
  const pin = page.locator('[data-mission="S02"]');
  for (let i = 0; i < 10; i++) {
    await pin.click(); await expect(page.locator(".hub-map-note")).toContainText("completa la misión anterior");
    await page.getByRole("button", { name:"Cerrar indicación" }).click(); await expect(page.locator(".hub-map-note")).toHaveCount(0);
  }
  await pin.focus(); await expect(page.getByRole("tooltip")).toContainText("Completa la misión anterior");
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Enter"); await expect(page.locator(".hub-map-note")).toBeVisible();
    await page.keyboard.press("Escape"); await expect(page.locator(".hub-map-note")).toHaveCount(0);
  }
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test.describe("touch blocked pins", () => {
  test.use({ hasTouch: true, viewport: { width:844, height:390 } });
  test("one locked pin reopens ten times without another selection", async ({ page }) => {
    await page.goto("/ova"); await enterDemo(page);
    const pin = page.locator('[data-mission="S02"]');
    for (let i = 0; i < 10; i++) {
      await pin.tap(); await expect(page.locator(".hub-map-note")).toBeVisible();
      await page.getByRole("button", { name:"Cerrar indicación" }).tap();
      await expect(page.locator(".hub-map-note")).toHaveCount(0);
    }
    await expect(page.getByRole("tooltip")).toHaveCount(0);
  });
});
