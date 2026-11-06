import { test, expect } from "@playwright/test";
import { enterDemo, enterNextMission } from "./ova-helpers";
import { completedProgress } from "../fixtures/ova-v7";
import { newGameSave } from "../../src/lib/ova/gameState";
import { emptyWorkshop } from "../../src/lib/ova/progress";
import { ovaGames } from "../../src/lib/ova/games";

test("Bit changes help with the workshop and card while the stage remains readable", async ({ page }) => {
  const progress = completedProgress(1);
  progress.missionId = "S01";
  Object.assign(progress.missions.S01, { completed: false, moment: 4, workshop: emptyWorkshop(), miniGame: [], routeAnswers: [], activityIndex: 0 });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/ova");
  await page.evaluate(save => localStorage.setItem("ova-demo-v7", JSON.stringify(save)), { ...newGameSave(), progress });
  await page.reload();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("ova-demo-v7") ?? "{}").progress?.missions?.S01?.moment)).toBe(4);
  await enterDemo(page); await enterNextMission(page);
  await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "4");
  await expect(page.locator(".game-stage-atmosphere")).toBeVisible();
  await expect(page.locator(".game-stage-atmosphere img")).toHaveAttribute("src", /s01_cover/);
  await expect(page.locator(".ova-progress-track .current")).toContainText("Explora");
  await expect(page.locator(".game-companion-panel")).toContainText("4 tarjetas");
  await page.screenshot({ path: "test-results/bit-stage-workshop-desktop.png", fullPage: true });
  await page.getByRole("button", { name: "Hablar con Bit", exact: true }).click();
  await page.screenshot({ path: "test-results/bit-help-desktop.png" });
  await expect(page.locator(".bit-help-answer")).toContainText("Te falta abrir «Pausa»");
  await page.getByRole("button", { name: "Pista de la historia" }).click();
  await expect(page.locator(".bit-help-answer")).toContainText("4 P");
  await page.getByRole("button", { name: "Dame un ejemplo" }).click();
  await expect(page.locator(".bit-help-answer")).toContainText("Luna");
  await page.getByRole("button", { name: "Ir a mi actividad" }).click();
  await expect(page.locator("#workshop-path-0")).toBeFocused();

  for (const card of await page.locator(".workshop-path li > button").all()) { await card.click(); await page.getByRole("button", { name: "Entendido, seguir explorando" }).click(); }
  await expect(page.locator(".game-companion-panel")).toContainText("Explica el orden que propones");
  await page.locator("#workshop-reason").fill("Preguntaría primero y respetaría la decisión de Luna.");
  await page.getByRole("button", { name: "Confirmar mi exploración" }).click();
  await expect(page.locator(".game-companion-panel")).toContainText("Tarjeta 1");
  await expect(page.locator(".ova-lab-journey .active")).toContainText("Explora situaciones");
  await page.getByRole("radio", { name: ovaGames.S01.options[0], exact: true }).check();
  await page.getByRole("button", { name: "Hablar con Bit", exact: true }).click();
  await page.getByRole("button", { name: "Pista de la historia" }).click();
  await expect(page.locator(".bit-help-answer")).toContainText(ovaGames.S01.cards[0].feedback);
  await page.keyboard.press("Escape");

  for (const [width, height] of [[1366, 768], [844, 390]]) {
    await page.setViewportSize({ width, height });
    const dialogue = (await page.locator(".game-dialogue").boundingBox())!;
    const bit = (await page.locator(".game-companion-panel").boundingBox())!;
    expect(dialogue.x + dialogue.width <= bit.x + 1 || bit.y + bit.height <= dialogue.y + 1).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("the map highlights the next destination without hiding it on narrow screens", async ({ page }) => {
  await page.goto("/ova"); await enterDemo(page);
  const dock = page.locator(".hub-quest-dock");
  await expect(dock).toContainText("Galería del Respeto");
  for (const [width, height] of [[390, 844], [1366, 768]]) {
    await page.setViewportSize({ width, height });
    await expect(dock.getByRole("button", { name: "Explorar" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const box = (await dock.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `test-results/quest-map-${width}.png`, fullPage: true });
  }
  await dock.getByRole("button", { name: "Explorar" }).click();
  await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "1");
});

test("the creation and closing stages use distinct story scenery", async ({ page }) => {
  for (const [moment, art] of [[5, "s01_scene_people"], [7, "s01_scene_outcome_neutral"]] as const) {
    const progress = completedProgress(1);
    progress.missionId = "S01";
    Object.assign(progress.missions.S01, { completed: false, moment });
    await page.goto("/ova");
    await page.evaluate(save => localStorage.setItem("ova-demo-v7", JSON.stringify(save)), { ...newGameSave(), progress });
    await page.reload(); await enterDemo(page); await enterNextMission(page);
    await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", String(moment));
    await expect(page.locator(".game-stage-atmosphere img")).toHaveAttribute("src", new RegExp(art));
    await expect(page.locator(".game-stage-mark svg")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/stage-${moment}-scenery.png`, fullPage: true });
  }
});
