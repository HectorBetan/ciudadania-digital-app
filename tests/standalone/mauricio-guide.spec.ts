import { test, expect } from "@playwright/test";
import { activeDemoSession } from "../fixtures/demo-database";

test("Mauricio receives the Bit presentation before a real-screen tour and can replay it", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".mauricio-invite")).toContainText("Mauricio Buitrago");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("maurco buitrago");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await expect(page.getByRole("dialog", { name: /Bienvenido, profesor Mauricio Esteban Buitrago Ropero/ })).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("Taller de Innovación en OVA");
  await expect(page.getByRole("dialog")).toContainText("Universidad Libre");
  await page.screenshot({ path: "test-results/ova-demo/mauricio-welcome.png" });
  const before = (await activeDemoSession(page)).localRevision;
  await page.getByRole("button", { name: "Comenzar recorrido" }).click();
  await expect(page.getByRole("heading", { name: "Una ciudad para tomar decisiones" })).toBeVisible();
  await page.screenshot({ path: "test-results/ova-demo/mauricio-features.png" });
  for (const heading of ["Varias formas de entrar", "Recorrido y recursos para el aula", "Una experiencia que se adapta", "Volver al caso y ampliar la lectura"]) {
    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
  await page.getByRole("button", { name: "Recorrer la aplicación" }).click();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest(".mauricio-tour-card")))).toBe(true);
  await page.keyboard.press("Shift+Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest(".mauricio-tour-card")))).toBe(true);
  for (const [index, heading] of ["El mapa de Ciudad Conecta", "Las seis misiones", "Desafíos y actividades", "Bit está cerca", "Progreso y continuidad", "Ajustes de la experiencia", "Exploración libre", "Cuadernos para imprimir", "Recordar el caso con Bit", "Materiales de cada misión", "Instalación y uso sin conexión"].entries()) {
    await expect(page.locator(".mauricio-tour-card h2")).toHaveText(heading);
    await expect(page.locator(".mauricio-tour-focus")).toBeVisible();
    if (index === 0) await page.screenshot({ path: "test-results/ova-demo/mauricio-tour.png" });
    if (index === 1 || index === 7) await expect(page.locator(".mission-library")).toBeVisible();
    if (index === 2) await expect(page.locator(".challenge-room")).toBeVisible();
    if (index === 8) {
      await page.getByRole("button", { name: "Probar consulta con Bit" }).click();
      await page.getByRole("button", { name: /Recordar el caso/ }).click();
      await expect(page.getByRole("dialog", { name: /Recordar el caso/ })).toContainText("Valentina");
      await page.getByRole("button", { name: "Volver a la actividad" }).click();
      await page.getByRole("button", { name: "Continuar guía" }).click();
    }
    if (index === 9) {
      await expect(page.locator(".mission-materials")).toBeVisible();
      await expect(page.locator(".mission-materials")).toContainText("no se necesita para completar la misión");
      await expect(page.getByRole("link", { name: "Abrir caso PDF" })).toHaveAttribute("href", "/ova/materiales/s01-caso.pdf");
    }
    if (index === 10) {
      await page.getByRole("button", { name: "Abrir Ajustes" }).click();
      await expect(page.getByRole("dialog", { name: "A tu manera" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Jugar sin conexión" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Instalar o descargar" })).toBeVisible();
      await page.getByRole("button", { name: "Cerrar diálogo" }).click();
    }
    await page.getByRole("button", { name: index === 10 ? "Finalizar" : "Siguiente" }).click();
  }
  await expect(page.getByRole("dialog", { name: /Excelente, profesor Mauricio Esteban Buitrago Ropero/ })).toBeVisible();
  await page.getByRole("button", { name: "Explorar Guardianes Digitales" }).click();
  await expect(page.getByRole("button", { name: "Recorrido para Mauricio" })).toBeVisible();
  expect((await activeDemoSession(page)).localRevision).toBe(before);
  await page.getByRole("button", { name: "Recorrido para Mauricio" }).click();
  await expect(page.getByRole("dialog", { name: /Bienvenido, profesor Mauricio Esteban Buitrago Ropero/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Recorrido para Mauricio" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("other demo names do not receive the private tour", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Mauricio Pérez");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await expect(page.locator(".hub-heading")).toBeVisible();
  await expect(page.getByRole("button", { name: "Recorrido para Mauricio" })).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: /Bienvenido, profesor Mauricio Esteban Buitrago Ropero/ })).toHaveCount(0);
});

test("the complete academic name activates only the demo presentation", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Mauricio Esteban Buitrago Ropero");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await expect(page.getByRole("dialog", { name: /Bienvenido, profesor Mauricio Esteban Buitrago Ropero/ })).toBeVisible();
  await expect(page.locator(".game-save-line")).toContainText("Demo");
});

test("landscape phone keeps the invitation and guide controls reachable", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  try {
    await page.goto("http://127.0.0.1:3200/");
    await expect(page.locator(".mauricio-invite")).toBeVisible();
    await page.getByLabel("Nombre de usuario", { exact: true }).fill("Mauricio Buitrago");
    await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
    await page.getByRole("button", { name: "Comenzar recorrido" }).click();
    for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Siguiente" }).click();
    await page.getByRole("button", { name: "Recorrer la aplicación" }).click();
    const card = page.locator(".mauricio-tour-card");
    await expect(card).toBeVisible();
    const bounds = await card.boundingBox();
    expect(bounds).toBeTruthy();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(844);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(390);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Continuar guía" })).toBeVisible();
    await page.getByRole("button", { name: "Continuar guía" }).click();
    await expect(card).toBeVisible();
  } finally { await context.close(); }
});
