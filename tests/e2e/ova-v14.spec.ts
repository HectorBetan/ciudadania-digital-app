import { test, expect } from "@playwright/test";
import { enterDemo, enterNextMission } from "./ova-helpers";
import { newGameSave } from "../../src/lib/ova/gameState";
import { completedProgress } from "../fixtures/ova-v7";
import { emptyWorkshop } from "../../src/lib/ova/progress";
import registry from "../../src/lib/ova/art.v14.json";
import { readFileSync } from "node:fs";

test("demo requires a local name; navigation, history and reset preserve isolation", async ({ page }) => {
  const cloud: string[] = []; page.on("request", r => { if (/\/api\/ova\/|firestore|identitytoolkit/.test(r.url())) cloud.push(r.url()); });
  await page.goto("/ova");
  await expect(page.getByLabel("Nombre de usuario", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Misiones", exact: true })).toBeDisabled();
  await enterDemo(page, "Luna de prueba");
  await enterNextMission(page);
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByRole("button", { name: "Misiones", exact: true }).click();
  await expect(page.locator(".mission-card")).toHaveCount(6);
  await page.goBack(); await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "2");
  await page.goForward(); await expect(page.locator(".mission-card")).toHaveCount(6);
  await page.getByRole("button", { name: /Plaza de las Voces. Bloqueada/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Completa la misión anterior"); await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Mapa", exact: true }).click();
  const pin = page.locator('[data-mission="S02"]'); await pin.click();
  await expect(page.locator(".hub-map-frame .hub-map-note")).toBeVisible();
  await page.getByRole("button", { name: "Cerrar indicación" }).click(); await pin.click(); await expect(page.locator(".hub-map-note")).toBeVisible();
  await page.reload(); await expect(page.getByLabel("Nombre de usuario", { exact: true })).toHaveValue("Luna de prueba");
  await enterDemo(page, "Luna de prueba"); await enterNextMission(page); await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "2");
  await page.getByRole("button", { name: "Hablar con Bit", exact: true }).click(); await expect(page.getByRole("dialog")).toContainText("Luna de prueba"); await page.keyboard.press("Escape");
  expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain("Luna de prueba");
  expect(new URL(page.url()).hash).not.toContain("Luna");
  const save = await page.evaluate(() => localStorage.getItem("ova-demo-v7")); expect(save).not.toContain("Luna de prueba");
  await page.getByRole("button", { name: "Mapa", exact: true }).click(); await page.getByRole("button", { name: "Reiniciar partida", exact: true }).click(); await page.getByRole("button", { name: "Confirmar nueva demo", exact: true }).click();
  await expect(page.getByLabel("Nombre de usuario", { exact: true })).toHaveValue(""); expect(cloud).toEqual([]);
});

test("V14 scenes decode; evidence inventory reveals only inspected cards and characters remain accessible", async ({ page }) => {
  const progress = completedProgress(3); progress.missionId = "S03"; Object.assign(progress.missions.S03, { completed: false, moment: 4, workshop: emptyWorkshop(), miniGame: [], routeAnswers: [] });
  await page.addInitScript(save => { if (!localStorage.getItem("ova-demo-v7")) localStorage.setItem("ova-demo-v7", JSON.stringify(save)); }, { ...newGameSave(), progress });
  await page.goto("/ova"); await enterDemo(page);
  const decoded = await page.evaluate(async urls => {
    for (const src of urls) { const img = new Image(); img.src = src; await img.decode(); if (!img.naturalWidth) throw Error(src); } return urls.length;
  }, Object.values(registry).flatMap(a => a.variants.map(v => v.url))); expect(decoded).toBe(Object.values(registry).reduce((n, a) => n + a.variants.length, 0));
  await page.locator('[data-mission="S03"]').click(); await page.getByRole("button", { name: "Continuar misión", exact: true }).click();
  await page.getByRole("button", { name: /Mi carpeta de pistas/ }).click(); await expect(page.getByRole("dialog")).toContainText("Aún no has abierto pistas"); await page.keyboard.press("Escape");
  await page.locator(".workshop-clue-grid button").first().click();
  await expect(page.getByRole("dialog")).toContainText("Ya leí esta tarjeta");
  await page.getByRole("button", { name: "Entendido, seguir explorando" }).click();
  await page.getByRole("button", { name: /Mi carpeta de pistas/ }).click(); await expect(page.getByRole("dialog").locator("section")).toHaveCount(1); await page.keyboard.press("Escape");
  await page.screenshot({ path: "test-results/v14-investigation.png", fullPage: true });
  await page.getByRole("button", { name: "Hablar con Bit", exact: true }).click(); await expect(page.getByRole("dialog")).toContainText("aviso"); await page.keyboard.press("Escape");
  await page.locator(".adventure-stage-art summary").click(); await expect(page.locator(".adventure-stage-art")).toContainText("Usa los controles del taller");
});

test("seven viewport sizes and three visual modes keep hub and settings usable", async ({ page }) => {
  test.setTimeout(180000); await page.goto("/ova"); await enterDemo(page);
  for (const [width, height] of [[360, 800], [844, 390], [932, 430], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    for (const mode of ["Normal", "Alto contraste", "Baja estimulación visual"]) {
      await page.getByRole("button", { name: "Ajustes", exact: true }).click(); await page.getByRole("radio", { name: mode, exact: true }).check(); await page.getByRole("button", { name: "Cerrar ajustes", exact: true }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.locator('[aria-current="page"]')).toHaveCount(1);
      await page.screenshot({ path: `test-results/v14-${width}-${mode.replaceAll(" ", "-")}.png`, fullPage: true, animations: "disabled" });
    }
  }
  await page.reload(); await enterDemo(page); await expect(page.locator(".ova-game-shell")).toHaveClass(/ova-calm/);
});

test("Council exposes seven accessible character files without replacing the original scene", async ({ page }) => {
  const progress = completedProgress(6); Object.assign(progress.missions.S06, { completed: false, moment: 3 });
  await page.addInitScript(save => localStorage.setItem("ova-demo-v7", JSON.stringify(save)), { ...newGameSave(), progress });
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto("/ova"); await enterDemo(page); await enterNextMission(page);
  await expect(page.locator('.ova-scene')).toHaveAttribute("src", /s06_scene_people/);
  await expect(page.locator('.council-people-list button')).toHaveCount(7);
  for (const button of await page.locator('.council-people-list button').all()) { await button.focus(); await page.keyboard.press("Enter"); await expect(page.getByRole("dialog").locator(".character-file img")).toBeVisible(); await page.keyboard.press("Escape"); await expect(button).toBeFocused(); }
  await page.screenshot({ path: "test-results/v14-council-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 844, height: 390 }); await expect(page.locator(".council-hotspots")).toBeHidden(); await expect(page.locator(".council-people-list")).toBeVisible();
});

test("public notebook ZIP downloads six files and failed new art keeps controls usable", async ({ page }) => {
  await page.route("**/assets/v14/gd_s01_stage*", route => route.abort());
  await page.goto("/ova"); await enterDemo(page);
  await page.getByRole("button", { name: "Misiones", exact: true }).click();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar los seis cuadernos", exact: true }).click();
  const file = await downloaded; const bytes = readFileSync((await file.path())!);
  expect(bytes.subarray(0, 2).toString()).toBe("PK");
  // The ZIP end record contains six central-directory entries.
  expect(bytes.readUInt16LE(bytes.length - 12)).toBe(6);
  for (let i = 1; i <= 6; i++) expect(bytes.includes(Buffer.from(`S0${i}-cuaderno-estudiante.html`))).toBe(true);
  await page.getByRole("button", { name: "Mapa", exact: true }).click(); await enterNextMission(page);
  await page.getByRole("button", { name: /^Continuar/ }).click(); await page.getByRole("radio").first().check(); await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?").fill("Escucho a quienes aparecen en la historia."); await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.locator('.adventure-stage-art summary').click();
  await expect(page.locator('.adventure-stage-art img')).toHaveAttribute("src", /s01_cover/);
  await page.getByRole("button", { name: "Organizar mi ruta", exact: true }).click(); await expect(page.locator(".workshop-controls")).toBeFocused();
  const rows = await page.locator(".workshop-path li").all();
  for (let i = 1; i < rows.length; i++) expect((await rows[i].boundingBox())!.y).toBeGreaterThan((await rows[i - 1].boundingBox())!.y);
});

test.describe("mandatory landscape on touch devices", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("portrait blocks play, rotation restores the same activity and open dialog", async ({ page }) => {
    await page.goto("/ova"); await expect(page.getByRole("alertdialog")).toBeVisible();
    await expect(page.locator(".ova-game-inner")).toHaveAttribute("inert", ""); await page.keyboard.press("Escape"); await expect(page.getByRole("alertdialog")).toBeVisible();
    await page.screenshot({ path: "test-results/v14-rotate.png", fullPage: true });
    await page.setViewportSize({ width: 844, height: 390 }); await expect(page.getByRole("alertdialog")).toBeHidden(); await enterDemo(page); await enterNextMission(page);
    await page.getByRole("button", { name: /^Continuar/ }).click(); await page.getByRole("button", { name: "Hablar con Bit", exact: true }).click();
    await page.setViewportSize({ width: 390, height: 844 }); await expect(page.getByRole("alertdialog")).toBeVisible();
    await page.setViewportSize({ width: 844, height: 390 }); await expect(page.getByRole("dialog")).toBeVisible(); await page.getByRole("button", { name: "Cerrar diálogo", exact: true }).click();
    await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "2");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});
