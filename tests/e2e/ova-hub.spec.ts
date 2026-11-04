import { enterDemo } from "./ova-helpers";
import { test, expect } from "@playwright/test";
import { newGameSave } from "../../src/lib/ova/gameState";
import { completedProgress } from "../fixtures/ova-v7";
import { ovaMissions } from "../../src/lib/ova/catalog";
import { ovaGames } from "../../src/lib/ova/games";
import { enterNextMission } from "./ova-helpers";

test("hub is the landing page; territory and settings dialogs dismiss safely and restore focus", async ({page})=>{
  await page.goto("/inicio"); await enterDemo(page); await expect(page).toHaveURL(/\/ova(?:#hubMap)?$/);
  await expect(page.getByRole("heading",{name:"Ciudad Conecta",exact:true})).toBeVisible();
  await expect(page.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(page.getByRole("button",{name:"Inicio",exact:true})).toHaveCount(0);
  const locked=page.locator('[data-mission="S02"]'); await locked.focus(); await expect(page.getByRole('tooltip')).toContainText('Completa la misión anterior');
  await locked.click(); await expect(page.getByRole('dialog')).toHaveCount(0); await expect(page.getByRole('status').filter({hasText:'Para explorar'})).toBeVisible();
  const first=page.locator('[data-mission="S01"]'); await first.hover(); await expect(page.getByRole('tooltip')).toContainText('Disponible');
  await page.mouse.move(1,1); await expect(page.getByRole('tooltip')).toHaveCount(0);
  await first.click(); await expect(page.getByRole('dialog')).toBeVisible(); await page.locator('.hub-dialog-art').click(); await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0); await expect(first).toBeFocused();
  await first.click(); await page.mouse.click(2,2); await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button',{name:'Ajustes',exact:true}).click(); await page.mouse.click(2,2); await expect(page.getByRole('dialog')).toHaveCount(0); await expect(page.getByRole('button',{name:'Ajustes',exact:true})).toBeFocused();
  await enterNextMission(page); await page.getByRole('button',{name:'Mapa',exact:true}).click(); await expect(first).toHaveAttribute('data-status','inProgress');
  await page.reload(); await enterDemo(page); await first.click(); await expect(page.getByRole('button',{name:'Continuar misión',exact:true})).toBeVisible();
  await page.screenshot({path:'test-results/v12-mission-dialog.png',fullPage:true});
});

test("CUIDA uses eight clear cards, local guidance and a single forward action",async({page})=>{
  const progress=completedProgress(2); progress.missionId="S02"; Object.assign(progress.missions.S02,{completed:false,moment:4,activityIndex:0,miniGame:[],routeAnswers:[]});
  await page.addInitScript(save=>{if(!localStorage.getItem('ova-demo-v7'))localStorage.setItem('ova-demo-v7',JSON.stringify(save));},{...newGameSave(),progress});
  await page.goto('/ova'); await enterDemo(page); await enterNextMission(page);
  await expect(page.getByText('Tarjeta 1 de 8 · Tarjeta de exploración',{exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:/^Continuar/})).toHaveCount(0);
  await page.getByRole('button',{name:'Siguiente tarjeta',exact:true}).click(); await expect(page.locator('.activity-error')).toHaveText('Antes de seguir, elige una acción para esta tarjeta.'); await expect(page.getByRole('radio').first()).toBeFocused();
  await page.getByRole('radio',{name:'Apoyar en privado',exact:true}).check(); await expect(page.locator('.ova-feedback')).toContainText(ovaGames.S02.cards[0].feedback);
  await page.screenshot({path:'test-results/v12-cuida.png',fullPage:true});
  for(let i=0;i<ovaGames.S02.cards.length;i++){if(i) await page.getByRole('radio').first().check(); await page.getByRole('button',{name:'Siguiente tarjeta',exact:true}).click();}
  for(let i=0;i<ovaMissions[1].steps.length;i++){await page.getByLabel('Mi respuesta',{exact:true}).fill('Una propuesta de cuidado y acompañamiento.'); if(i<4)await page.getByRole('button',{name:'Siguiente tarjeta',exact:true}).click();}
  await expect(page.getByText('Tarjeta 8 de 8 · Ruta de pensamiento',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Terminar actividad y continuar',exact:true}).click(); await expect(page.getByLabel('Mi propuesta')).toBeVisible(); await expect(page.getByText(/Paso 5 de 7/)).toBeVisible();
});

test("completed territories stay read-only and the hub fits mobile, tablet and zoomed layouts",async({page})=>{
  await page.addInitScript(save=>localStorage.setItem('ova-demo-v7',JSON.stringify(save)),{...newGameSave(),progress:completedProgress(6)});
  await page.goto('/ova'); await enterDemo(page); await expect(page.locator('.hub-marker.completed')).toHaveCount(6);
  await expect(page.locator('.hub-quest-dock.all-complete')).toContainText('6 de 6 misiones');
  for(const [width,height] of [[320,760],[390,844],[768,1024],[1024,768],[1440,900]]){
    await page.setViewportSize({width,height}); expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:`test-results/v12-hub-${width}.png`,fullPage:true});
    for(const marker of await page.locator('.hub-marker').all()){const box=await marker.boundingBox();expect(box!.width).toBeGreaterThanOrEqual(44);expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(width);}
  }
  await page.evaluate(()=>document.documentElement.style.zoom='2'); expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true); await page.screenshot({path:'test-results/v12-hub-zoom200.png',fullPage:true}); await page.evaluate(()=>document.documentElement.style.zoom='1');
  await page.locator('[data-mission="S01"]').click(); await page.getByRole('button',{name:'Volver a explorar',exact:true}).click(); await expect(page.locator('textarea')).toHaveCount(0);
  await page.getByRole('button',{name:'Volver al mapa',exact:true}).click(); await page.getByRole('button',{name:'Desafíos',exact:true}).click(); await expect(page.locator('.challenge-mission-group')).toHaveCount(6); await expect(page.locator('.challenge-library article')).toHaveCount(12); await expect(page.locator('[aria-current="page"]')).toHaveCount(1); await page.screenshot({path:'test-results/v12-catalog.png',fullPage:true});
});
