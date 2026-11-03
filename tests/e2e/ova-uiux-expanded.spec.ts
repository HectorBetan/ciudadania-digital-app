import { test, expect } from "@playwright/test";
import { enterDemo } from "./ova-helpers";
import { newGameSave } from "../../src/lib/ova/gameState";
import { completedProgress } from "../fixtures/ova-v7";

test("expanded supported reading uses the width below intact art; S02 and S04 have varied stage layouts", async ({ page }) => {
  await page.setViewportSize({ width:1366, height:768 }); await page.goto('/ova');
  for (const [index,id] of [[2,'S02'],[4,'S04']] as const) {
    const progress=completedProgress(index); progress.missionId=id; progress.missions[id].completed=false; progress.missions[id].moment=2;
    await page.evaluate(save=>localStorage.setItem('ova-demo-v7',JSON.stringify(save)),{...newGameSave(),progress});
    await page.reload(); await enterDemo(page); await page.locator(`[data-mission="${id}"]`).click(); await page.getByRole('button',{name:'Continuar misión',exact:true}).click();
    const scene=page.locator('.game-scene-art'), dialogue=page.locator('.game-dialogue');
    expect((await scene.boundingBox())!.x).toBeGreaterThan((await dialogue.boundingBox())!.x);
    await page.screenshot({path:`.guardianes-staging/qa-uiux/${id}-dilemma-closed.png`,fullPage:true});
    await page.getByRole('button',{name:'Lectura apoyada y vocabulario'}).click();
    const artBox=(await scene.boundingBox())!, dialogueBox=(await dialogue.boundingBox())!, gridBox=(await page.locator('.game-scene-grid').boundingBox())!;
    expect(dialogueBox.y).toBeGreaterThanOrEqual(artBox.y+artBox.height-1);
    expect(Math.abs(dialogueBox.width-gridBox.width)).toBeLessThan(2);
    await expect.poll(() => page.locator('.game-scene-art img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    await page.screenshot({path:`.guardianes-staging/qa-uiux/${id}-reading-expanded.png`,fullPage:true});
    await page.getByRole('button',{name:'Volver al relato completo'}).click();
    await expect(page.getByRole('button',{name:'Lectura apoyada y vocabulario'})).toBeVisible();
  }
});
