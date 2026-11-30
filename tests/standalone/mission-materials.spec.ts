import { test, expect } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import materials from "../../src/lib/ova/missionMaterials.json";
import { ovaMissions } from "../../src/lib/ova/catalog";
import { activeDemoSession } from "../fixtures/demo-database";

test("all six missions offer their own optional PDFs and case recall without changing progress", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("/");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Recursos QA");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  const before = (await activeDemoSession(page)).localRevision;
  await page.getByRole("button", { name: /Exploración libre/ }).click();
  await page.getByRole("button", { name: "Iniciar recorrido guiado" }).click();
  await page.getByRole("button", { name: "Omitir guía" }).click();

  for (const mission of ovaMissions) {
    const data = materials[mission.id as keyof typeof materials];
    await page.locator(`[data-mission="${mission.id}"]`).click();
    await page.getByRole("button", { name: "Explorar misión" }).click();
    if (mission.id === "S01") await page.screenshot({ path: "test-results/ova-demo/materials-desktop.png", fullPage: true });
    await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "1");
    await expect(page.locator(".mission-materials")).toContainText("no se necesita para completar la misión");
    await expect(page.locator(".mission-materials-wait")).toContainText("paso 2");
    await page.getByRole("button", { name: "Hablar con Bit" }).click();
    await page.getByRole("button", { name: /Recordar el caso/ }).click();
    await expect(page.getByRole("dialog", { name: /Recordar el caso/ })).toContainText("Conocerás a los personajes");
    await expect(page.getByRole("dialog", { name: /Recordar el caso/ })).not.toContainText(mission.dilemma);
    await page.getByRole("button", { name: "Volver a la actividad" }).click();

    for (const kind of ["caso", "lectura"] as const) {
      const response = await page.request.get(`/ova/materiales/${mission.id.toLowerCase()}-${kind}.pdf`);
      expect(response.ok()).toBe(true);
      expect(response.headers()["content-type"]).toContain("application/pdf");
      const bytes = await response.body();
      expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
      const pdf = await PDFDocument.load(bytes);
      expect(pdf.getPageCount()).toBeGreaterThanOrEqual(1);
      expect(pdf.getPageCount()).toBeLessThanOrEqual(2);
      expect(pdf.getTitle()).toContain(mission.id);
      expect(pdf.getTitle()).toContain(kind === "caso" ? data.caseTitle : data.readingTitle);
      if (kind === "lectura") expect(pdf.getSubject()).toContain("opcional");
    }

    await page.getByRole("button", { name: /Ir al paso 3:/ }).click();
    await page.getByRole("button", { name: "Hablar con Bit" }).click();
    await page.getByRole("button", { name: /Recordar el caso/ }).click();
    await expect(page.getByRole("dialog", { name: /Recordar el caso/ })).toContainText(mission.dilemma);
    await page.getByRole("button", { name: "Volver a la actividad" }).click();
    await page.getByRole("button", { name: /Ir al paso 7:/ }).click();
    await page.getByRole("button", { name: "Hablar con Bit" }).click();
    await page.getByRole("button", { name: /Recordar el caso/ }).click();
    await expect(page.getByRole("dialog", { name: /Recordar el caso/ })).toContainText(data.characters);
    await page.getByRole("button", { name: "Volver a la actividad" }).click();
    await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", "7");
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
  }
  expect((await activeDemoSession(page)).localRevision).toBe(before);
});

test("mission materials and case recall fit a landscape phone", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Recursos QA");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await page.locator('[data-mission="S01"]').click();
  await page.getByRole("button", { name: "Comenzar misión" }).click();
  await page.locator(".mission-materials").scrollIntoViewIfNeeded();
  await expect(page.locator('.mission-materials a[href$="s01-lectura.pdf"]')).toBeVisible();
  await page.screenshot({ path: "test-results/ova-demo/materials-phone.png", fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.getByRole("button", { name: "Hablar con Bit" }).click();
  await page.getByRole("button", { name: /Recordar el caso/ }).click();
  await expect(page.getByRole("dialog", { name: /Recordar el caso/ })).toBeVisible();
});

test("PDF buttons download real files and authorship appears in the game", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".ova-authors")).toContainText("Héctor Hernán Betancourt Ramírez y Paula Andrea Restrepo Castro");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Recursos QA");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await page.locator('[data-mission="S01"]').click();
  await page.getByRole("button", { name: "Comenzar misión" }).click();
  const before = (await activeDemoSession(page)).localRevision;
  await page.getByRole("button", { name: "Hablar con Bit" }).click();
  await page.getByRole("button", { name: /Recordar el caso/ }).click();
  await expect(page.getByRole("dialog", { name: /Recordar el caso/ })).toContainText("Conocerás a los personajes");
  await page.getByRole("button", { name: "Volver a la actividad" }).click();
  expect((await activeDemoSession(page)).localRevision).toBe(before);
  const readingEvent = page.waitForEvent("download");
  await page.locator('.mission-materials a[href$="s01-lectura.pdf"]').click();
  const reading = await readingEvent;
  expect(reading.suggestedFilename()).toBe("S01-lectura-complementaria.pdf");
  await page.getByRole("button", { name: /^Continuar/ }).click();
  const caseEvent = page.waitForEvent("download");
  await page.locator('.mission-materials a[href$="s01-caso.pdf"]').click();
  const caseFile = await caseEvent;
  expect(caseFile.suggestedFilename()).toBe("S01-caso.pdf");
});
