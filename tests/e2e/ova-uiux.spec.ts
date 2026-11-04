import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { enterDemo, enterNextMission } from "./ova-helpers";
import { completedProgress } from "../fixtures/ova-v7";
import { newGameSave } from "../../src/lib/ova/gameState";
import { emptyWorkshop } from "../../src/lib/ova/progress";

test("hub has one visual width, repeated pin opens and explicit portal returns home", async ({ page }) => {
  await page.setViewportSize({ width:1440, height:900 }); await page.goto("/ova"); await enterDemo(page);
  const a = (await page.locator(".hub-narration").boundingBox())!, b = (await page.locator(".hub-map-frame").boundingBox())!;
  expect(Math.abs(a.width-b.width)).toBeLessThan(2); expect(Math.abs(a.x-b.x)).toBeLessThan(2);
  for(let n=0;n<4;n++) { await page.locator('[data-mission="S01"]').click(); await expect(page.getByRole("dialog")).toBeVisible(); await expect(page.getByRole("tooltip")).toHaveCount(0); await page.keyboard.press("Escape"); }
  await page.locator('[data-mission="S02"]').click(); await expect(page.locator('.hub-map-note')).toBeVisible(); await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.mouse.move(1,1); await expect(page.locator('.hub-map-note')).toHaveCount(0,{timeout:11000});
  await page.screenshot({path:'.guardianes-staging/qa-uiux/hub-1440.png',fullPage:true});
  await page.getByRole('button',{name:'Misiones',exact:true}).click();
  expect((await page.locator('.student-download').boundingBox())!.y).toBeLessThan((await page.locator('.mission-card-grid').boundingBox())!.y);
  await expect(page.getByRole('link',{name:/Imprimir/})).toHaveCount(6);
  await page.goBack(); await expect(page.getByRole('heading',{name:'Ciudad Conecta',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Volver al portal',exact:true}).click(); await expect(page).toHaveURL('http://127.0.0.1:3100/');
});

test("all six workshops explain missing work and offer optional operational guidance",async({page})=>{
  test.setTimeout(180000); await page.goto('/ova');
  for(let i=1;i<=6;i++) {
    const id=`S0${i}`, progress=completedProgress(i); progress.missionId=id;
    Object.assign(progress.missions[id],{completed:false,moment:4,workshop:emptyWorkshop(),miniGame:[],routeAnswers:[]});
    await page.evaluate(save=>localStorage.setItem('ova-demo-v7',JSON.stringify(save)),{...newGameSave(),progress});
    await page.reload(); await enterDemo(page); await enterNextMission(page);
    await expect(page.getByRole('button',{name:'Confirmar mi exploración'})).toBeDisabled();
    await page.getByRole('button',{name:'Ayuda para jugar',exact:true}).click();
    await page.getByRole('button',{name:'Mostrar el control pendiente'}).click();
    await expect(page.locator('.workshop-controls')).toHaveClass(/guided-controls/);
    await page.getByRole('button',{name:'Activar guía paso a paso'}).click();
    await page.getByRole('button',{name:'Ir al siguiente control'}).click();
    expect(await page.evaluate(()=>['BUTTON','TEXTAREA'].includes(document.activeElement!.tagName))).toBe(true);
    await page.getByRole('button',{name:'¿Qué me falta?',exact:true}).click();
    await expect(page.locator('.workshop-short-hint')).toBeVisible();
    await page.getByRole('button',{name:'¿Qué me falta?',exact:true}).click();
    await expect(page.locator('.workshop-controls')).toHaveClass(/guided-controls/);
    await page.getByRole('button',{name:'¿Qué me falta?',exact:true}).click();
    await expect(page.getByRole('dialog')).toContainText('Puedes volver a probar sin perder tus respuestas.');
    await page.keyboard.press('Escape');
    if(i===1) { await page.getByRole('button',{name:/^Subir/}).last().click(); await expect(page.getByRole('status').filter({hasText:'Nuevo orden:'})).toHaveCount(1); }
    if(i===2) { await page.locator('.workshop-roles button').first().click(); await page.locator('.workshop-actions button').first().click(); await expect(page.getByRole('status').filter({hasText:'Conexión creada:'})).toHaveCount(1); await expect(page.locator('#workshop-pending')).toHaveText('Faltan 4 personas por conectar con una acción.'); }
    await page.screenshot({path:`.guardianes-staging/qa-uiux/help-${id}.png`,fullPage:true});
  }
});

test("six mission journals have distinct identity and export actual private answers safely",async({page})=>{
  test.setTimeout(120000); const progress=completedProgress(6); progress.missions.S01.creation='<script>private example</script>\nMi propuesta íntegra';
  await page.addInitScript(save=>{if(!localStorage.getItem('ova-demo-v7'))localStorage.setItem('ova-demo-v7',JSON.stringify(save));},{...newGameSave(),progress});
  await page.goto('/ova'); await enterDemo(page); await page.locator('[data-mission="S01"]').click(); await page.getByRole('button',{name:'Volver a explorar',exact:true}).click();
  for(let i=1;i<=6;i++) { const id=`S0${i}`; await page.getByRole('navigation',{name:'Misiones para repasar'}).getByRole('button').nth(i-1).click(); await expect(page.locator('.game-review')).toHaveAttribute('data-territory',id); await expect(page.locator('.territory-hero > img')).toHaveAttribute('src',new RegExp(id.toLowerCase()+'_cover')); await expect(page.locator('textarea')).toHaveCount(0); await page.screenshot({path:`.guardianes-staging/qa-uiux/journal-${id}.png`,fullPage:true}); }
  await page.getByRole('navigation',{name:'Misiones para repasar'}).getByRole('button').first().click();
  const downloaded=page.waitForEvent('download'); await page.getByRole('button',{name:'Descargar mi bitácora',exact:true}).click();
  const file=await downloaded; const html=readFileSync((await file.path())!,'utf8'); expect(html).toContain('&lt;script&gt;private example&lt;/script&gt;'); expect(html).toContain('Mi propuesta íntegra'); expect(html).not.toContain('<script>');
  await page.getByRole('button',{name:'Ver e imprimir mi bitácora',exact:true}).click(); await expect(page.locator('.journal-print')).toContainText(progress.missions.S01.creation);
  await page.emulateMedia({media:'print'}); await page.screenshot({path:'.guardianes-staging/qa-uiux/bitacora-print.png',fullPage:true}); await page.pdf({path:'.guardianes-staging/qa-uiux/bitacora.pdf',format:'A4'}); await page.emulateMedia({media:'screen'}); await page.keyboard.press('Escape'); await expect(page.getByRole('button',{name:'Ver e imprimir mi bitácora',exact:true})).toBeFocused();
});

test("consequence spans the stage and blank reflection focuses an associated error",async({page})=>{
  await page.setViewportSize({width:1366,height:768}); await page.goto('/ova'); await enterDemo(page); await enterNextMission(page); await page.getByRole('button',{name:/^Continuar/}).click();
  await page.getByRole('radio').first().check(); const c=(await page.locator('.game-scene-grid > .ova-consequence').boundingBox())!, grid=(await page.locator('.game-scene-grid').boundingBox())!; expect(Math.abs(c.width-grid.width)).toBeLessThan(2);
  const art=(await page.locator('.game-scene-art').boundingBox())!;
  expect(art.y + art.height).toBeLessThanOrEqual(c.y + 1);
  await page.screenshot({path:'.guardianes-staging/qa-uiux/dilemma-1366.png',fullPage:true});
  await page.getByRole('button',{name:/^Continuar/}).click(); await page.getByRole('button',{name:/^Continuar/}).click();
  const reason=page.locator('#ova-initial-reason'); await expect(reason).toBeFocused(); await expect(reason).toHaveAttribute('aria-invalid','true'); await expect(reason).toHaveAttribute('aria-describedby','mission-step-error'); await reason.fill('Escucho primero.'); await expect(reason).toHaveAttribute('aria-invalid','false');
});

test.describe('touch orientation and repeated access',()=>{
  test.use({hasTouch:true,viewport:{width:390,height:844}});
  test('portrait cannot play, landscape opens same pin four times and tablet also gates',async({page})=>{
    await page.goto('/ova'); await expect(page.getByRole('alertdialog')).toBeVisible(); await page.screenshot({path:'.guardianes-staging/qa-uiux/portrait-390.png'});
    await page.setViewportSize({width:844,height:390}); await enterDemo(page);
    for(let i=0;i<4;i++) { await page.locator('[data-mission="S01"]').tap(); await expect(page.getByRole('dialog')).toBeVisible(); await page.getByRole('button',{name:'Cancelar',exact:true}).tap(); await expect(page.getByRole('tooltip')).toHaveCount(0); }
    await page.screenshot({path:'.guardianes-staging/qa-uiux/hub-844-touch.png',fullPage:true});
    await page.setViewportSize({width:768,height:1024}); await expect(page.getByRole('alertdialog')).toBeVisible(); await page.screenshot({path:'.guardianes-staging/qa-uiux/portrait-768.png'});
    await page.setViewportSize({width:1024,height:768}); await expect(page.getByRole('alertdialog')).toHaveCount(0); await expect(page.locator('.hub-marker').first()).toHaveAttribute('aria-disabled','false');
  });
});

test('CUIDA resumes card seven after reload and keeps a single final action',async({page})=>{
  const progress=completedProgress(2);progress.missionId='S02';Object.assign(progress.missions.S02,{completed:false,moment:4,activityIndex:6,routeAnswers:['Primera idea','Segunda idea','Tercera idea','Mi idea siete','']});
  await page.addInitScript(save=>{if(!localStorage.getItem('ova-demo-v7'))localStorage.setItem('ova-demo-v7',JSON.stringify(save));},{...newGameSave(),progress});
  await page.goto('/ova');await enterDemo(page);await enterNextMission(page);await expect(page.locator('.ova-lab-count')).toContainText('Tarjeta 7 de 8');await expect(page.getByLabel('Mi respuesta',{exact:true})).toHaveValue('Mi idea siete');
  await page.reload();await enterDemo(page);await enterNextMission(page);await expect(page.locator('.ova-lab-count')).toContainText('Tarjeta 7 de 8');await page.getByRole('button',{name:'Siguiente tarjeta',exact:true}).click();await expect(page.locator('.ova-lab-count')).toContainText('Tarjeta 8 de 8');await page.getByRole('button',{name:'Terminar actividad y continuar',exact:true}).click();await expect(page.getByLabel('Mi respuesta',{exact:true})).toBeFocused();await expect(page.locator('.activity-error')).toBeVisible();await page.getByLabel('Mi respuesta',{exact:true}).fill('Una última idea que conservo');await page.getByRole('button',{name:'Terminar actividad y continuar',exact:true}).click();await expect(page.getByLabel('Mi propuesta')).toBeVisible();
});
