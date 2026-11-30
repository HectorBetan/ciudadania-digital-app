import { test, expect } from "@playwright/test";
import { importedActivities } from "../../src/lib/ova/importedActivities";
import { activeDemoSession } from "../fixtures/demo-database";
import { enterNextMission, finishMission } from "../e2e/ova-helpers";
import { readFile, writeFile } from "node:fs/promises";

test("verified package cold reloads offline, completes six missions, exports and serves audio ranges", async ({ page, context }) => {
  test.setTimeout(360000);
  await page.goto("/"); await page.getByLabel("Nombre de usuario", { exact: true }).fill("Luna sin red");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true }).click();
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  await page.getByRole("button", { name: "Preparar sin conexión", exact: true }).click();
  await expect(page.locator('[data-offline-ready="true"]')).toBeVisible({ timeout: 120000 });
  const inventory = await page.evaluate(async () => (await fetch("/offline-inventory.json")).json());
  expect(inventory.resources.filter((r: { url: string }) => r.url.endsWith(".mp3"))).toHaveLength(24);
  await context.setOffline(true); await page.reload();
  await expect(page.getByLabel("Nombre de usuario", { exact: true })).toHaveValue("Luna sin red");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true }).click();
  for (let index = 0; index < 6; index++) {
    await enterNextMission(page); await finishMission(page, index);
    if (index === 5) {
      await expect(page.getByRole("link", { name: /Explorar Interland/ })).toHaveCount(0);
      await page.getByRole("button", { name: "Ver reconocimiento ahora" }).click();
      await expect(page.getByRole("link", { name: /Explorar Interland/ })).toHaveAttribute("aria-disabled", "true");
      await expect(page.getByRole("region", { name: "Actividad importada de esta misión" }).getByRole("link")).toHaveAttribute("href", importedActivities[5].url);
    }
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
  }
  await expect(page.locator(".hub-marker.completed")).toHaveCount(6);
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  await page.getByRole("button", { name: "Mi aventura y respaldos" }).click();
  for (const label of ["JSON", "Excel", "PDF"]) {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: `Descargar ${label}`, exact: true }).click();
    const file = await download; expect(await file.failure()).toBeNull();
    await file.saveAs(`test-results/ova-demo/offline-${label}.${label === "Excel" ? "xlsx" : label.toLowerCase()}`);
  }
  const clips = inventory.resources.filter((r: { url: string }) => r.url.endsWith(".mp3"));
  for (const clip of clips) {
    const range = await page.evaluate(async url => { const r = await fetch(url, { headers: { Range: "bytes=100-299" } }); return { status: r.status, bytes: (await r.arrayBuffer()).byteLength, range: r.headers.get("Content-Range") }; }, clip.url);
    expect(range).toEqual({ status: 206, bytes: 200, range: `bytes 100-299/${clip.size}` });
  }
  // Cache eviction must revoke the ready label and must not affect saved responses.
  const before = await activeDemoSession(page);
  await page.evaluate(async () => { const name = (await caches.keys()).find(k => k.startsWith("guardianes-demo-"))!; await (await caches.open(name)).delete("/ova/fonts/NotoSans-Regular.ttf"); });
  await page.getByRole("button", { name: "Cerrar diálogo", exact: true }).click();
  await page.getByRole("button", { name: "Cerrar ajustes", exact: true }).click();
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  await expect(page.locator('[data-offline-ready="false"]')).toContainText("incompleta");
  await context.setOffline(false); await page.getByRole("button", { name: "Preparar sin conexión", exact: true }).click();
  await expect(page.locator('[data-offline-ready="true"]')).toBeVisible({ timeout: 120000 });
  expect((await activeDemoSession(page)).save).toEqual(before.save);
});

test("all approved external links preserve progress and explain offline access", async ({ page, context }) => {
  await page.goto("/"); await page.getByLabel("Nombre de usuario", { exact: true }).fill("Luna enlaces");
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true }).click();
  await page.getByRole("button", { name: "Desafíos", exact: true }).click();
  const section = page.getByRole("region", { name: "Actividades importadas", exact: true });
  await expect(section.getByRole("link")).toHaveCount(6);
  const before = await activeDemoSession(page);
  await context.route(/https:\/\/(wordwall\.net|es\.educaplay\.com)\//, route => route.fulfill({ contentType: "text/html", body: "Actividad externa de prueba" }));
  for (const activity of importedActivities) {
    const link = section.getByRole("link", { name: activity.name, exact: false });
    await expect(link).toHaveAttribute("href", activity.url); await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    const opened = context.waitForEvent("page"); await link.click(); const external = await opened;
    await external.waitForLoadState(); expect(external.url()).toBe(activity.url);
    expect(await external.evaluate(() => window.opener)).toBeNull(); await external.close();
  }
  expect((await activeDemoSession(page)).localRevision).toBe(before.localRevision);
  await context.setOffline(true); await expect(section.getByText("Requiere conexión", { exact: true })).toHaveCount(6);
  await section.getByRole("link").first().click({ force: true });
  await expect(section.getByRole("status")).toContainText("requiere conexión");
  expect(context.pages()).toHaveLength(1);
});

test("failed update retains the working version and an explicit retry preserves the session", async ({ page, context }) => {
  test.setTimeout(180000);
  const workerPath = "apps/guardianes-demo/out/sw.js";
  const fontPath = "apps/guardianes-demo/out/ova/fonts/NotoSans-Regular.ttf";
  const [originalWorker, originalFont] = await Promise.all([readFile(workerPath, "utf8"), readFile(fontPath)]);
  try {
    await page.goto("/"); await page.getByLabel("Nombre de usuario", { exact: true }).fill("Luna actualización");
    await page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true }).click();
    await page.getByRole("button", { name: "Ajustes", exact: true }).click();
    await page.getByRole("button", { name: "Preparar sin conexión", exact: true }).click();
    await expect(page.locator('[data-offline-ready="true"]')).toBeVisible({ timeout: 120000 });
    const session = await activeDemoSession(page);
    await writeFile(fontPath, "damaged download");
    await writeFile(workerPath, originalWorker.replace(/"version":"([^"]+)"/, '"version":"$1-update-test"'));
    await page.getByRole("button", { name: "Verificar y buscar actualizaciones" }).click();
    await expect(page.getByRole("region", { name: "Instalación y conexión" }).getByRole("status")).toContainText(/no se completó|Faltan recursos|falló|failed/i, { timeout: 120000 });
    await context.setOffline(true); await page.reload();
    await expect(page.getByLabel("Nombre de usuario", { exact: true })).toHaveValue("Luna actualización");
    expect((await activeDemoSession(page)).id).toBe(session.id);
    await writeFile(fontPath, originalFont); await context.setOffline(false);
    await page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true }).click();
    await page.getByRole("button", { name: "Ajustes", exact: true }).click();
    await page.getByRole("button", { name: /Preparar sin conexión|Verificar y buscar actualizaciones/ }).click();
    await expect(page.getByRole("button", { name: "Guardar y aplicar actualización" })).toBeVisible({ timeout: 120000 });
    const second = await context.newPage(); await second.goto("/");
    await page.getByRole("button", { name: "Guardar y aplicar actualización" }).click();
    await expect(page.getByText("Cierra las otras ventanas de Guardianes Digitales y vuelve a aplicar la actualización.")).toBeVisible();
    await second.close(); await page.getByRole("button", { name: "Guardar y aplicar actualización" }).click();
    await expect(page.getByLabel("Nombre de usuario", { exact: true })).toHaveValue("Luna actualización");
    expect((await activeDemoSession(page)).save).toEqual(session.save);
  } finally { await writeFile(workerPath, originalWorker); await writeFile(fontPath, originalFont); }
});
