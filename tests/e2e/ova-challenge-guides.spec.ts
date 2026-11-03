import { test, expect } from "@playwright/test";
import { enterDemo } from "./ova-helpers";
import { challenges, emptyChallenges } from "../../src/lib/ova/challenges";
import { newGameSave } from "../../src/lib/ova/gameState";
import { completedProgress } from "../fixtures/ova-v7";

test("all twelve extras explain their own controls without changing progress or rewards", async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(save => localStorage.setItem("ova-demo-v7", JSON.stringify(save)), { ...newGameSave(), progress: completedProgress(6) });
  await page.goto("/ova"); await enterDemo(page);
  await page.getByRole("button", { name: "Desafíos", exact: true }).click();
  const firstSteps = new Map<string, string>();
  for (const c of challenges) {
    await page.locator(".challenge-library article").filter({ hasText: c.title }).getByRole("button", { name: "Explorar reto", exact: true }).click();
    const trigger = page.getByRole("button", { name: "Cómo jugar", exact: true });
    await expect(trigger.locator("svg[aria-hidden='true']")).toHaveCount(1);
    await expect(page.getByRole("checkbox", { name: "Pistas y controles de Bit", exact: true })).toBeVisible();
    await trigger.click();
    const guide = page.getByRole("dialog", { name: `Cómo jugar · ${c.title}` });
    await expect(guide).toBeVisible();
    await expect(guide.locator(".challenge-guide-steps li")).toHaveCount(3);
    if (c.id === "archivo") await page.screenshot({ path: ".guardianes-staging/qa-uiux/guide-archivo-desktop.png" });
    firstSteps.set(c.kind, await guide.locator(".challenge-guide-steps li").first().innerText());
    await guide.getByRole("button", { name: "Volver al desafío" }).click();
    await expect(guide).toHaveCount(0); await expect(trigger).toBeFocused();
    await page.getByRole("button", { name: "Volver al mapa", exact: true }).click();
    await page.getByRole("button", { name: "Desafíos", exact: true }).click();
  }
  expect(firstSteps.size).toBe(10);
  expect(new Set(firstSteps.values()).size).toBe(10);
  const book = await page.evaluate(() => JSON.parse(localStorage.getItem("ova-demo-v7")!).challenges);
  expect(book ?? emptyChallenges()).toEqual(emptyChallenges());
});

test.describe("short landscape guide", () => {
  test.use({ hasTouch: true, viewport: { width: 667, height: 375 } });
  test("the guide scrolls, closes and restores focus on a phone", async ({ page }) => {
    await page.goto("/ova"); await enterDemo(page);
    await page.getByRole("button", { name: "Desafíos", exact: true }).tap();
    await page.getByRole("button", { name: "Explorar reto", exact: true }).first().tap();
    const trigger = page.getByRole("button", { name: "Cómo jugar", exact: true });
    await trigger.tap();
    const guide = page.getByRole("dialog", { name: /Cómo jugar · Las luces/ });
    await expect(guide).toBeVisible();
    await page.screenshot({ path: ".guardianes-staging/qa-uiux/guide-mobile-667.png" });
    expect(await guide.evaluate(dialog => dialog.scrollHeight > dialog.clientHeight)).toBe(true);
    await guide.getByRole("button", { name: "Volver al desafío" }).tap();
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(667);
  });
});
