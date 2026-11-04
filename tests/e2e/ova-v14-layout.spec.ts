import { test, expect } from "@playwright/test";
import { enterDemo, enterNextMission } from "./ova-helpers";
import { completedProgress } from "../fixtures/ova-v7";
import { newGameSave } from "../../src/lib/ova/gameState";
import { emptyWorkshop } from "../../src/lib/ova/progress";
test("all six stage layouts keep their controls outside the artwork in three visual modes", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("/ova");
  for (let i = 1; i <= 6; i++) {
    const progress = completedProgress(i); const id = `S0${i}`; progress.missionId = id;
    Object.assign(progress.missions[id], { completed: false, moment: 4, workshop: emptyWorkshop(), miniGame: [], routeAnswers: [] });
    await page.evaluate(save => localStorage.setItem("ova-demo-v7", JSON.stringify(save)), { ...newGameSave(), progress });
    await page.reload(); await enterDemo(page); await enterNextMission(page);
    for (const [width, height] of [[844, 390], [1024, 768], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      for (const mode of ["Normal", "Alto contraste", "Baja estimulación visual"]) {
        await page.getByRole("button", { name: "Ajustes", exact: true }).click(); await page.getByRole("radio", { name: mode, exact: true }).check(); await page.getByRole("button", { name: "Cerrar ajustes", exact: true }).click();
        await page.locator('.adventure-stage-art summary').click();
        const image = page.locator('.adventure-stage-art img'); await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        const imgBox = (await image.boundingBox())!;
        for (const control of await page.locator('.adventure-stage-dock button').all()) {
          const box = (await control.boundingBox())!;
          expect(box.x + box.width <= imgBox.x + 1 || box.x >= imgBox.x + imgBox.width - 1 || box.y + box.height <= imgBox.y + 1 || box.y >= imgBox.y + imgBox.height - 1).toBe(true);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        await page.locator('.adventure-stage-art summary').click();
        await page.locator('.ova-workshop').screenshot({ path: `test-results/v14-stage-${id}-${width}-${mode.replaceAll(' ', '-')}.png`, animations: "disabled" });
      }
    }
  }
});
