import { test, expect, type Page } from "@playwright/test";
import { activeDemoSession } from "../fixtures/demo-database";
import { enterNextMission } from "../e2e/ova-helpers";

test.beforeEach(async ({ context }) => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080" || process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099") throw new Error("Local Firebase emulators required");
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.hostname !== "127.0.0.1") return route.abort();
    return route.continue();
  });
});
async function enter(page: Page, name: string) {
  await page.goto("/");
  await expect(page.locator("#demo-entry-instruction")).toContainText("Entrar a Ciudad Conecta");
  const entry = page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true });
  await entry.click({ force: true });
  await expect(page.locator(".game-entry-popover")).toBeVisible();
  await expect(page.getByLabel("Nombre de usuario", { exact: true })).toBeFocused();
  await page.getByLabel("Nombre de usuario", { exact: true }).fill(name);
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true }).click();
}
async function remote(page: Page) {
  const session = await activeDemoSession(page);
  const base = "http://127.0.0.1:8080/v1/projects/demo-ciudadania-phase2a/databases/(default)/documents/ova_demo_sessions/";
  const headers = { Authorization: "Bearer owner" }; // Emulator-only inspection; production is blocked above.
  const parent = await (await fetch(base + session.id, { headers })).json();
  const record = await (await fetch(base + session.id + "/records/" + parent.fields.lastOperation.stringValue, { headers })).json();
  return JSON.parse(record.fields.payload.stringValue);
}
async function confirmed(page: Page) {
  // A cold emulator can take longer than one transport attempt; include its retry.
  await expect.poll(async () => (await activeDemoSession(page)).remoteRevision, { timeout: 90000 }).toBeGreaterThan(0);
}
test("name-only entry, offline response, reconnect and Firebase recovery preserve a private adventure", async ({ page, context }) => {
  test.setTimeout(210000);
  await enter(page, "Luna sincronizada"); await confirmed(page);
  expect((await remote(page)).ovaProfile.name).toBe("Luna sincronizada");
  await expect(page.locator(".game-save-line")).not.toContainText("Demo");
  await enterNextMission(page);
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await context.setOffline(true);
  await page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?").fill("La respuesta sin red se conserva y se sincroniza.");
  await expect.poll(async () => (await activeDemoSession(page)).save.progress.missions.S01.initialReason).toContain("sin red");
  await context.setOffline(false);
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  await page.getByRole("button", { name: "Mi aventura y respaldos" }).click();
  await page.getByRole("button", { name: "Sincronizar ahora", exact: true }).click();
  await expect.poll(async () => (await remote(page)).progress.missions.S01?.initialReason, { timeout: 45000 }).toContain("sin red");
  await expect(page.getByRole("button", { name: "Sincronizar ahora", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Recuperar copia de Firebase", exact: true }).click();
  await page.getByRole("dialog", { name: "A tu manera" }).getByRole("button", { name: "Cerrar ajustes", exact: true }).click();
  await expect(page.getByLabel("Nombre de usuario", { exact: true })).toHaveValue("Luna sincronizada");
  expect((await activeDemoSession(page)).save.progress.missions.S01.initialReason).toContain("sin red");
});
test("Mauricio's visit is acknowledged in Firebase without changing the saved game", async ({ page }) => {
  test.setTimeout(90000);
  await enter(page, "Mauricio Buitrago");
  const before = await activeDemoSession(page);
  await page.getByRole("button", { name: "Comenzar visita guiada" }).click();
  await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await page.getByRole("button", { name: "Pausar visita guiada", exact: true }).click();
  await expect.poll(async () => (await activeDemoSession(page)).visit?.stop).toBe("map");
  await expect.poll(async () => {
    try { return (await remote(page)).ovaProfile?.visit?.stop; } catch { return undefined; }
  }, { timeout: 45000 }).toBe("map");
  expect((await activeDemoSession(page)).save).toEqual(before.save);
  await page.reload(); await page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true }).click();
  await expect(page.getByRole("button", { name: "Retomar visita guiada", exact: true })).toBeVisible();
});
