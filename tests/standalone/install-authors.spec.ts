import { test, expect } from "@playwright/test";

test("settings expose installation status and both authors without misleading download buttons", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Visitante");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  const settings = page.getByRole("dialog", { name: "A tu manera" });
  await expect(settings.getByRole("button", { name: "Instalar o descargar Guardianes Digitales" })).toBeVisible();
  await expect(settings.getByRole("heading", { name: "Instalar o descargar" })).toBeVisible();
  await expect(settings.getByRole("button", { name: "Preparar sin conexión" })).toBeVisible();
  await expect(settings.getByText("Windows (EXE)")).toBeVisible();
  await expect(settings.getByText("Android (APK)")).toBeVisible();
  await expect(settings.getByRole("link", { name: /Descargar (Windows|Android)/ })).toHaveCount(0);
  const authorsButton = settings.getByRole("button", { name: "Ver autores" });
  const style = await authorsButton.evaluate(element => {
    const css = getComputedStyle(element);
    return { height: element.getBoundingClientRect().height, background: css.backgroundColor };
  });
  expect(style.height).toBeGreaterThanOrEqual(44);
  expect(style.background).not.toBe("rgb(255, 255, 255)");
  await settings.getByRole("heading", { name: "Instalar o descargar" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/ova-demo/settings-install.png" });
  await authorsButton.click();
  const authors = page.getByRole("dialog", { name: "Quiénes creamos Guardianes Digitales" });
  await expect(authors.getByRole("heading", { name: "Paula Andrea Restrepo Castro" })).toBeVisible();
  await expect(authors.getByRole("heading", { name: "Héctor Hernán Betancourt Ramírez" })).toBeVisible();
  await expect(authors.locator(".ova-author-biography")).toHaveCount(2);
  await page.screenshot({ path: "test-results/ova-demo/authors-modal.png" });
  await authors.getByRole("button", { name: "Cerrar y volver" }).click();
  await expect(settings).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Exploración libre" }).click();
  await page.getByRole("button", { name: "Ver final del videojuego" }).click();
  await page.getByRole("button", { name: "Ver reconocimiento ahora" }).click();
  await page.getByRole("button", { name: "Ver autores" }).click();
  await expect(page.getByRole("dialog", { name: "Quiénes creamos Guardianes Digitales" })).toBeVisible();
});

test("installation and author controls remain reachable on a phone viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Visitante");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  const settings = page.getByRole("dialog", { name: "A tu manera" });
  await settings.getByRole("button", { name: "Instalar o descargar Guardianes Digitales" }).click();
  await expect(settings.getByRole("heading", { name: "Instalar o descargar" })).toBeInViewport();
  await expect(settings.getByRole("button", { name: "Preparar sin conexión" })).toBeVisible();
  await settings.getByRole("button", { name: "Ver autores" }).click();
  const authors = page.getByRole("dialog", { name: "Quiénes creamos Guardianes Digitales" });
  await expect(authors.getByRole("heading", { name: "Paula Andrea Restrepo Castro" })).toBeVisible();
  await expect(authors.getByRole("heading", { name: "Héctor Hernán Betancourt Ramírez" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("browser installation appears only after resources are prepared", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("/");
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Visitante");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta" }).click();
  await page.evaluate(() => {
    const event = new Event("beforeinstallprompt") as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
    event.prompt = async () => {};
    event.userChoice = Promise.resolve({ outcome: "accepted" });
    window.dispatchEvent(event);
  });
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  const settings = page.getByRole("dialog", { name: "A tu manera" });
  const install = settings.getByRole("button", { name: "Instalar Guardianes Digitales", exact: true });
  await expect(install).toBeDisabled();
  await settings.getByRole("button", { name: "Preparar sin conexión", exact: true }).click();
  await expect(settings.locator('[data-offline-ready="true"]')).toBeVisible({ timeout: 120000 });
  await expect(install).toBeEnabled();
});
