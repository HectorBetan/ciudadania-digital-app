import { test, expect } from "@playwright/test";
import { enterDemo } from "./ova-helpers";
import { completedProgress } from "../fixtures/ova-v7";
import { newGameSave } from "../../src/lib/ova/gameState";

test("locked challenge groups stay compact, reveal their details, and unlock with mission progress", async ({ page }) => {
  await page.goto("/ova"); await enterDemo(page);
  await page.getByRole("button", { name: "Desafíos", exact: true }).click();
  await expect(page.locator(".challenge-mission-group")).toHaveCount(6);
  await expect(page.locator(".challenge-library article")).toHaveCount(12);
  await expect(page.locator(".challenge-library article:visible")).toHaveCount(2);
  const locked = page.locator(".challenge-locked-group").first();
  await expect(locked.locator("summary")).toContainText("Completa la misión 1");
  await locked.locator("summary").focus(); await page.keyboard.press("Enter");
  await expect(locked).toHaveAttribute("open", "");
  await expect(locked.locator("article:visible")).toHaveCount(2);
  await expect(locked.getByRole("button", { name: "Explorar reto" }).first()).toBeDisabled();
  await locked.locator("summary").focus(); await page.keyboard.press("Enter");
  await expect(locked).not.toHaveAttribute("open", "");
  await locked.locator("summary").focus(); await page.keyboard.press("Enter");
  await page.keyboard.press("Escape"); await expect(locked).not.toHaveAttribute("open", "");
  await expect(locked.locator("summary")).toBeFocused();
  await locked.locator("summary").click();
  await page.getByRole("heading", { name: "Sala de Desafíos" }).click();
  await expect(locked).not.toHaveAttribute("open", "");
  await expect(page.getByText("no participan en el ranking oficial")).toBeVisible();

  await page.evaluate(save => localStorage.setItem("ova-demo-v7", JSON.stringify(save)), { ...newGameSave(), progress: completedProgress(1) });
  await page.reload(); await enterDemo(page);
  await page.getByRole("button", { name: "Desafíos", exact: true }).click();
  await expect(page.locator(".challenge-library article:visible")).toHaveCount(4);
  await expect(page.locator(".challenge-locked-group")).toHaveCount(4);
  await page.locator(".challenge-library article").filter({ hasText: "Ecos que acompañan" }).getByRole("button", { name: "Explorar reto" }).click();
  await expect(page.locator(".challenge-playing")).toBeVisible();
});

test.describe("touch challenge catalog", () => {
  test.use({ hasTouch: true, viewport: { width: 844, height: 390 } });
  test("a locked group opens and closes repeatedly without entering a challenge", async ({ page }) => {
    await page.goto("/ova"); await enterDemo(page);
    await page.getByRole("button", { name: "Desafíos", exact: true }).tap();
    const locked = page.locator(".challenge-locked-group").first();
    for (let i = 0; i < 3; i++) {
      await locked.locator("summary").tap(); await expect(locked.locator("article:visible")).toHaveCount(2);
      await locked.locator("summary").tap(); await expect(locked.locator("article:visible")).toHaveCount(0);
    }
    await page.getByRole("button", { name: "Ajustes", exact: true }).tap();
    await page.getByRole("radio", { name: "Alto contraste", exact: true }).check();
    await page.getByRole("button", { name: "Cerrar ajustes", exact: true }).tap();
    await expect.poll(() => locked.locator("summary").evaluate(element => getComputedStyle(element).color)).toBe("rgb(0, 0, 0)");
    await expect(locked.locator("summary")).toHaveCSS("min-height", "60px");
    await expect(page.locator(".challenge-playing")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(844);
  });
});
