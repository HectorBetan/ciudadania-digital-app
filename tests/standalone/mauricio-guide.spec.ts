import { test, expect, type Page } from "@playwright/test";
import { activeDemoSession } from "../fixtures/demo-database";
import { mauricioStops, MAURICIO_VISIT_KEY } from "../../src/lib/ova/mauricioVisit";

async function enter(page: Page, name = "maurco buitrago") {
  await page.goto("/");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill(name);
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
}
async function jump(page: Page, title: string) {
  await page.getByRole("button", { name: "Índice de la visita" }).click();
  await page.getByRole("dialog").getByRole("button", { name: new RegExp(title) }).click();
}

test("Mauricio tries the real tour, compares decisions and preserves the saved game", async ({ page }) => {
  const errors: string[] = [], academicWrites: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => { if (request.method() === "POST" && /\/api\/ova|firestore.googleapis/.test(request.url())) academicWrites.push(request.url()); });
  await enter(page);
  await expect(page.getByRole("dialog", { name: "¡Bienvenido, profesor Mauricio!" })).toContainText("Héctor y Paula preparamos");
  await page.screenshot({ path: "test-results/ova-demo/mauricio-welcome.png" });
  const before = await activeDemoSession(page);
  await page.getByRole("button", { name: "Comenzar visita guiada" }).click();
  for (const [index, stop] of mauricioStops.entries()) {
    const card = page.locator(".mauricio-tour-card");
    await expect(card.getByRole("heading")).toHaveText(stop.title);
    await expect(page.locator(".mauricio-tour-focus")).toBeVisible();
    if (stop.id === "map") {
      await page.locator('[data-mission="S03"]').click();
      await page.getByRole("button", { name: "Explorar misión", exact: true }).click();
      await expect(page.locator('.game-mission[data-territory="S03"]')).toBeVisible();
      await card.getByRole("button", { name: "Volver a esta etapa" }).click();
    }
    if (stop.id === "decision") {
      const choices = page.getByRole("radio");
      await choices.nth(0).check();
      const consequence = await page.locator(".ova-consequence").innerText();
      await choices.nth(1).check();
      await expect(page.locator(".ova-consequence")).not.toHaveText(consequence);
      await page.screenshot({ path: "test-results/ova-demo/mauricio-decision.png" });
    }
    if (stop.id === "recall") {
      await card.getByRole("button", { name: "Abrir ayuda de Bit" }).click();
      await page.getByRole("button", { name: /Recordar el caso/ }).click();
      await expect(page.getByRole("dialog", { name: /Recordar el caso/ })).toContainText("Valentina");
      await page.getByRole("button", { name: "Volver a la actividad" }).click();
    }
    if (stop.id === "materials") {
      await expect(page.locator(".mission-materials")).toContainText("no se necesita para completar la misión");
      for (const filename of ["s01-caso.pdf", "s01-lectura.pdf"]) {
        const response = await page.request.get(`/ova/materiales/${filename}`);
        expect(response.ok()).toBe(true); expect(response.headers()["content-type"]).toContain("application/pdf");
      }
    }
    if (stop.id === "accessibility" || stop.id === "installation") {
      await card.getByRole("button", { name: "Abrir Ajustes" }).click();
      await expect(page.getByRole("dialog", { name: "A tu manera" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Instalar o descargar" })).toBeVisible();
      await page.keyboard.press("Escape");
    }
    if (stop.id === "narration") await page.getByRole("radio", { name: "Narración femenina", exact: true }).check();
    await card.getByRole("button", { name: index === mauricioStops.length - 1 ? "Finalizar visita" : "Siguiente", exact: true }).click();
  }
  const finish = page.getByRole("dialog", { name: "Recorrido completado, profesor Mauricio" });
  await expect(finish).toBeVisible();
  expect((await activeDemoSession(page)).save).toEqual(before.save);
  expect((await activeDemoSession(page)).localRevision).toBe(before.localRevision);
  await finish.getByRole("button", { name: "Conocer a los autores" }).click();
  await expect(page.getByRole("dialog", { name: "Quiénes creamos Guardianes Digitales" })).toBeVisible();
  await page.keyboard.press("Escape"); await expect(finish).toBeVisible();
  await finish.getByRole("button", { name: "Explorar Ciudad Conecta" }).click();
  await expect(page.getByRole("button", { name: "Volver a mi partida" })).toBeVisible();
  await page.getByRole("button", { name: "Volver a mi partida" }).click();
  await expect(page.getByRole("radio", { name: "Solo texto / sin audio", exact: true })).toBeChecked();
  expect(academicWrites).toEqual([]); expect(errors).toEqual([]);
});

test("feature explorer, index, pause and reload resume the right stage", async ({ page }) => {
  await enter(page, "Mauricio Esteban Buitrago Ropero");
  await page.getByRole("button", { name: "Ver funciones del OVA" }).click();
  const explorer = page.getByRole("dialog", { name: "Conocer el OVA · Explorar funciones" });
  await expect(explorer.locator("article")).toHaveCount(8);
  await explorer.getByRole("button", { name: "Conocer a los autores" }).click();
  await page.keyboard.press("Escape"); await expect(explorer).toBeVisible();
  await explorer.getByRole("button", { name: "Probar una decisión" }).click();
  await expect(page.locator('.game-mission[data-moment="2"]')).toBeVisible();
  await page.getByRole("button", { name: "Explorar funciones", exact: true }).click();
  await explorer.getByRole("button", { name: "Volver a la visita" }).click();
  await expect(page.locator(".mauricio-tour-card h2")).toHaveText("Una elección abre una reflexión");
  await jump(page, "Lecturas que amplían la misión");
  await page.keyboard.press("Escape");
  await expect(page.locator(".mauricio-tour-card")).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel("Nombre de usuario", { exact: true })).toHaveValue("Mauricio Esteban Buitrago Ropero");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await expect(page.getByRole("button", { name: "Retomar visita guiada" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: /Bienvenido/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Retomar visita guiada" }).click();
  await expect(page.locator(".mauricio-tour-card h2")).toHaveText("Lecturas que amplían la misión");
  await jump(page, "Una elección abre una reflexión");
  await page.locator(".game-dialogue fieldset").evaluate(element => element.remove());
  await expect(page.locator(".mauricio-recovery")).toContainText("El elemento no está visible");
  await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await expect(page.locator(".mauricio-tour-card h2")).toHaveText("Practicar antes de volver a decidir");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).stop, MAURICIO_VISIT_KEY)).toBe("laboratory");
});

test("free exploration is a distinct action and settings stay under the user's control", async ({ page }) => {
  await enter(page);
  await page.getByRole("button", { name: "Explorar libremente" }).click();
  await expect(page.locator(".mauricio-tour-card")).toHaveCount(0);
  await page.locator('[data-mission="S06"]').click();
  await page.getByRole("button", { name: "Explorar misión", exact: true }).click();
  await expect(page.locator('.game-mission[data-territory="S06"]')).toBeVisible();
  await page.getByRole("button", { name: "Explorar funciones", exact: true }).click();
  await page.getByRole("button", { name: "Abrir Ajustes", exact: true }).click();
  const settings = page.getByRole("dialog", { name: "A tu manera" });
  await settings.getByRole("checkbox", { name: "Letra grande" }).check();
  await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  await expect(settings.getByRole("checkbox", { name: "Letra grande" })).toBeChecked();
});

test("other demo names do not receive the private visit", async ({ page }) => {
  await page.goto("/");
  // A previous visit in this browser must never activate for another name.
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ version: 2, stop: "decision", mode: "paused" })), MAURICIO_VISIT_KEY);
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Mauricio Pérez");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await expect(page.locator(".hub-heading")).toBeVisible();
  await expect(page.locator(".mauricio-tour,.mauricio-replay-actions")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: /Bienvenido/ })).toHaveCount(0);
});

test("pausing restores a pre-existing mission and does not add temporary browser history", async ({ page }) => {
  await enter(page);
  await page.keyboard.press("Escape");
  await page.locator('[data-mission="S01"]').click();
  await page.getByRole("button", { name: "Comenzar misión", exact: true }).click();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByRole("radio").nth(0).check();
  await expect.poll(async () => (await activeDemoSession(page)).save.progress.missions.S01.initialChoice).not.toBe("");
  const saved = await activeDemoSession(page);
  const historyLength = await page.evaluate(() => history.length);
  await page.getByRole("button", { name: "Retomar visita guiada" }).click();
  await jump(page, "Una elección abre una reflexión");
  await page.getByRole("radio").nth(1).check();
  await page.keyboard.press("Escape");
  await expect(page.locator('.game-mission[data-moment="2"]')).toBeVisible();
  await expect(page.getByRole("radio").nth(0)).toBeChecked();
  expect((await activeDemoSession(page)).save).toEqual(saved.save);
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await page.getByRole("button", { name: "Retomar visita guiada" }).click();
  await expect(page.getByRole("radio").nth(0)).not.toBeChecked();
  await page.locator(".reviewer-toggle").click();
  await expect(page.locator(".mauricio-tour-card")).toHaveCount(0);
  await expect(page.getByRole("radio").nth(0)).toBeChecked();
  expect((await activeDemoSession(page)).save).toEqual(saved.save);
});

for (const viewport of [{ width: 844, height: 390 }, { width: 1024, height: 768 }, { width: 390, height: 844 }]) {
  test(`visit controls and real decisions remain reachable at ${viewport.width}x${viewport.height}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport, hasTouch: viewport.width > viewport.height, isMobile: viewport.width < 900 });
    const page = await context.newPage();
    try {
      await page.goto("http://127.0.0.1:3200/");
      await page.getByLabel("Nombre de usuario", { exact: true }).fill("Mauricio Buitrago");
      await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
      await page.getByRole("button", { name: "Comenzar visita guiada" }).click();
      await jump(page, "Una elección abre una reflexión");
      await page.getByRole("button", { name: "Reducir guía para probar" }).click();
      await page.getByRole("radio").nth(0).check();
      await page.getByRole("button", { name: "Ver consecuencia de mi elección" }).click();
      await expect(page.locator(".ova-consequence")).toBeVisible();
      const bounds = await page.locator(".mauricio-tour-card").boundingBox();
      expect(bounds!.x).toBeGreaterThanOrEqual(0); expect(bounds!.y).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width);
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await page.screenshot({ path: `test-results/ova-demo/mauricio-${viewport.width}.png` });
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Retomar visita guiada" }).click();
      await expect(page.locator(".mauricio-tour-card h2")).toHaveText("Una elección abre una reflexión");
    } finally { await context.close(); }
  });
}
