import { expect, test, type Page } from "@playwright/test";
import { completedProgress } from "../fixtures/ova-v7";
import { newGameSave } from "../../src/lib/ova/gameState";
import { emptyWorkshop } from "../../src/lib/ova/progress";
import { enterDemo, enterNextMission, finishMission, prepareDemo } from "./ova-helpers";

async function openStage(page: Page, missionNumber: number, moment: number) {
  const id = `S0${missionNumber}`;
  const progress = completedProgress(missionNumber);
  progress.missionId = id;
  Object.assign(progress.missions[id], { completed: false, moment, workshop: emptyWorkshop(), miniGame: [], routeAnswers: [] });
  await page.goto("/ova");
  await page.evaluate(save => localStorage.setItem("ova-demo-v7", JSON.stringify(save)), { ...newGameSave(), progress });
  await page.reload();
  await enterDemo(page);
  await enterNextMission(page);
}

test("a tapped route card and a selected support produce visible, dismissible explanations", async ({ page }) => {
  await openStage(page, 1, 4);
  await page.locator(".workshop-path li > button").first().click();
  await expect(page.getByRole("dialog")).toContainText("Ya leí esta tarjeta");
  await expect(page.getByRole("dialog").locator(".workshop-feedback-detail")).not.toBeEmpty();
  await page.getByRole("button", { name: "Entendido, seguir explorando" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await openStage(page, 2, 4);
  await page.locator(".workshop-roles button").first().click();
  await page.locator(".workshop-actions button").first().click();
  await expect(page.getByRole("dialog")).toContainText("Apoyo elegido");
  await expect(page.getByRole("dialog")).toContainText("1 de 5 conexiones listas");
  await page.getByRole("button", { name: "Entendido, seguir explorando" }).click();
  await expect(page.locator(".workshop-connection-badge.linked")).toHaveCount(1);
});

test("all six shield cards keep the same visual treatment and the last one remains actionable", async ({ page }) => {
  await openStage(page, 4, 4);
  const cards = page.locator(".workshop-signal-deck button");
  await expect(cards).toHaveCount(6);
  await expect(cards.last()).toContainText("Tarjeta 6 de 6");
  await expect(cards.last()).toContainText("Pedir acompañamiento");
  for (const width of [390, 844, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const boxes = await cards.evaluateAll(elements => elements.map(element => {
      const box = element.getBoundingClientRect();
      return { x: box.x, width: box.width, height: box.height };
    }));
    expect(boxes.every(box => Math.abs(box.width - boxes[0].width) < 2)).toBe(true);
    expect(boxes.every(box => box.height >= 75)).toBe(true);
    expect(boxes[5].x).toBeGreaterThanOrEqual(0);
    expect(boxes[5].x + boxes[5].width).toBeLessThanOrEqual(width + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator(".ova-workshop").screenshot({ path: "test-results/clarity-shield-844.png", animations: "disabled" });
  await cards.last().click();
  await expect(page.locator(".workshop-selected-instruction")).toContainText("Pedir acompañamiento");
  await page.locator(".workshop-shield button").first().click();
  await expect(page.getByRole("dialog")).toContainText("Tarjeta colocada");
  await page.getByRole("button", { name: "Entendido, seguir explorando" }).click();
  await expect(cards.last()).toContainText("En:");
});

test("the creation task stays in each mission's story and Bit gives a concrete example", async ({ page }) => {
  for (let number = 1; number <= 6; number++) {
    await openStage(page, number, 5);
    await expect(page.locator(".ova-product-task")).toContainText("escribe dos o tres");
    await expect(page.locator(".ova-product-boundary")).toContainText("No inventes otra historia");
    await expect(page.locator(".ova-product-scaffold li")).toHaveCount(3);
    await page.getByRole("button", { name: "Hablar con Bit", exact: true }).click();
    await page.getByRole("button", { name: "Dame un ejemplo" }).click();
    await expect(page.locator(".bit-help-answer")).toContainText("Por ejemplo:");
    await page.keyboard.press("Escape");
  }
});

test("a student can finish all six missions with the clarified workshop interactions", async ({ page }) => {
  test.setTimeout(300000);
  await prepareDemo(page);
  for (let index = 0; index < 6; index++) {
    await enterNextMission(page);
    await finishMission(page, index);
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
  }
  await expect(page.locator(".hub-marker.completed")).toHaveCount(6);
});

test("the Council clearly moves only three shared stars across five challenges", async ({ page }) => {
  test.setTimeout(120000);
  await openStage(page, 6, 4);
  const cards = page.locator(".workshop-council .council-card");
  await expect(cards).toHaveCount(5);
  await expect(page.locator(".council-bank")).toContainText("3 de 3 disponibles");
  await expect(page.locator(".council-bank-stars svg")).toHaveCount(3);
  await expect(page.locator(".council-card-stars svg")).toHaveCount(0);
  await page.getByRole("button", { name: "Hablar con Bit", exact: true }).click();
  await expect(page.locator(".bit-help-answer")).toContainText("cinco retos y solo tres fichas");
  await page.getByRole("button", { name: "Ir a mi actividad" }).click();
  await expect(page.locator(".council-add").first()).toBeFocused();

  for (const width of [390, 844, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const boxes = await cards.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().width));
    expect(boxes.every(cardWidth => Math.abs(cardWidth - boxes[0]) < 2)).toBe(true);
    await page.locator(".ova-workshop").screenshot({ path: `test-results/council-${width}.png`, animations: "disabled" });
  }

  await page.setViewportSize({ width: 844, height: 390 });
  await cards.first().getByRole("button", { name: "Leer más sobre Foto sin permiso" }).click();
  await expect(page.getByRole("dialog")).toContainText("Foto sin permiso");
  await page.getByRole("button", { name: "Entendido, seguir explorando" }).click();

  await cards.first().getByRole("button", { name: "Dar ficha a Foto sin permiso" }).click();
  await cards.first().getByRole("button", { name: "Dar ficha a Foto sin permiso" }).click();
  await cards.nth(1).getByRole("button", { name: "Dar ficha a Burla digital" }).click();
  await expect(page.locator(".council-bank")).toContainText("0 de 3 disponibles");
  await expect(cards.first().locator(".council-card-stars svg")).toHaveCount(2);
  await expect(cards.nth(1).locator(".council-card-stars svg")).toHaveCount(1);
  await expect(cards.nth(4).locator(".council-card-stars svg")).toHaveCount(0);
  await expect(page.locator(".council-add").first()).toBeDisabled();
  await expect(page.locator(".game-companion-panel")).toContainText("Ya repartiste las tres fichas");
  await page.locator(".ova-workshop").screenshot({ path: "test-results/council-assigned-844.png", animations: "disabled" });
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  await page.getByRole("radio", { name: "Alto contraste", exact: true }).check();
  await page.getByRole("button", { name: "Cerrar ajustes", exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator(".ova-workshop").screenshot({ path: "test-results/council-contrast-844.png", animations: "disabled" });

  await cards.first().getByRole("button", { name: "Quitar ficha de Foto sin permiso" }).click();
  await expect(page.locator(".council-bank")).toContainText("1 de 3 disponibles");
  await cards.last().getByRole("button", { name: "Dar ficha a Conflicto de equipo" }).click();
  await expect(cards.last().locator(".council-card-stars svg")).toHaveCount(1);
  await page.locator("#workshop-reason").fill("Empezaría por detener la foto y pediría apoyo para los demás retos.");
  await expect(page.locator(".workshop-reflection-heading")).toContainText("Tu decisión");
  await page.getByRole("button", { name: "Confirmar mi exploración" }).click();
  await expect(page.locator(".ova-lab-journey")).toBeVisible();
});
