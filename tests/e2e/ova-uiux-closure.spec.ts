import { test, expect } from "@playwright/test";
import { enterDemo, enterNextMission } from "./ova-helpers";
import { completedProgress } from "../fixtures/ova-v7";
import { newGameSave } from "../../src/lib/ova/gameState";

test("six territory closures keep identity, focus and access to the saved journal in every visual mode", async ({ page }) => {
  test.setTimeout(120000); await page.goto("/ova");
  for (let i = 1; i <= 6; i++) {
    const id = `S0${i}`, progress = completedProgress(i); progress.missionId = id; progress.missions[id].completed = false;
    await page.evaluate(save => localStorage.setItem("ova-demo-v7", JSON.stringify(save)), { ...newGameSave(), progress });
    await page.reload(); await enterDemo(page); await enterNextMission(page); await page.getByRole("button", { name:"Completar misión", exact:false }).click();
    await expect(page.locator(".game-celebration")).toHaveAttribute("data-territory", id); await expect(page.locator(".game-celebration h1")).toBeFocused();
    const art = page.locator('[data-art="gd_bit_celebra"]'); await art.scrollIntoViewIfNeeded(); await expect.poll(() => art.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
    for (const [width,height,mode] of [[1440,900,"Normal"],[1024,768,"Alto contraste"],[844,390,"Baja estimulación visual"]] as const) {
      await page.setViewportSize({width,height}); await page.getByRole("button",{name:"Ajustes",exact:true}).click();await page.getByRole("radio",{name:mode,exact:true}).check();await page.getByRole("button",{name:"Cerrar ajustes",exact:true}).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({path:`.guardianes-staging/qa-uiux/closure-${id}-${width}.png`,fullPage:true});
    }
    await page.getByRole("button",{name:"Abrir mi bitácora",exact:true}).click();await expect(page.locator(".game-review")).toHaveAttribute("data-territory",id);
    await page.getByRole("button",{name:"Volver al mapa",exact:true}).click();await expect(page.locator(`[data-mission="${id}"]`)).toHaveAttribute("data-status","completed");
  }
});
