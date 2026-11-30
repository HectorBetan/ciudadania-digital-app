import { test, expect, type Page } from "@playwright/test";
import { ovaMissions } from "../../src/lib/ova/catalog";
import { installedMedia } from "../../src/lib/ova/assets";
import { challenges } from "../../src/lib/ova/challenges";
import { newGameSave } from "../../src/lib/ova/gameState";
import { completedProgress } from "../fixtures/ova-v7";
import { playExtra } from "../fixtures/ova-play-extra";
import { enterNextMission, finishMission } from "../e2e/ova-helpers";
import { activeDemoSession } from "../fixtures/demo-database";
import { readFile } from "node:fs/promises";

async function enter(page: Page, name = "Luna QA") {
  await page.getByLabel("Nombre de usuario", { exact: true }).fill(name);
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true }).click();
  await expect(page.locator(".hub-marker").first()).toHaveAttribute("aria-disabled", "false");
}

test.beforeEach(async ({ page }) => {
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.hostname !== "127.0.0.1" || url.pathname.startsWith("/api/")) throw new Error("Standalone demo attempted a backend/external request");
    return route.continue();
  });
});

test("name, exact saved progress, settings and public notebooks work without the portal", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Guardianes Digitales · Ciudad Conecta");
  await expect(page.getByRole("link", { name: "Volver al portal" })).toHaveCount(0);
  await expect(page.locator(".platform-chrome")).toHaveCount(0);
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("L");
  await expect(page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true })).toBeDisabled();
  await enter(page, "  Luna   QA  ");
  await page.screenshot({ path: "test-results/ova-demo/desktop-hub.png", fullPage: true });
  await enterNextMission(page);
  await page.getByRole("button", { name: "Hablar con Bit" }).click();
  await expect(page.locator("#bit-dialog")).toBeVisible();
  await page.getByRole("button", { name: "Cerrar diálogo", exact: true }).click();
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByRole("radio", { name: ovaMissions[0].choices[0].label, exact: true }).check();
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?").fill("Mi respuesta se conserva.");
  await expect.poll(async () => (await activeDemoSession(page)).save.progress.missions.S01.initialReason).toBe("Mi respuesta se conserva.");
  await page.reload();
  await expect(page.getByLabel("Nombre de usuario", { exact: true })).toHaveValue("Luna QA");
  await enter(page);
  await enterNextMission(page);
  await expect(page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?")).toHaveValue("Mi respuesta se conserva.");
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  await page.getByRole("radio", { name: "Alto contraste", exact: true }).check();
  await page.getByLabel("Letra grande", { exact: true }).check();
  await page.getByRole("button", { name: "Cerrar ajustes" }).click();
  await expect(page.locator(".ova-game-shell")).toHaveClass(/ova-contrast/);
  await page.getByRole("button", { name: "Misiones", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /Descargar cuaderno de Galería/ }).click();
  const notebook = await download;
  expect(notebook.suggestedFilename()).toBe("S01-cuaderno-estudiante.html");
  expect(await readFile((await notebook.path())!, "utf8")).toContain(ovaMissions[0].title);
  const zipDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar los seis cuadernos", exact: true }).click();
  const zip = await zipDownload;
  expect(zip.suggestedFilename()).toBe("Guardianes-seis-cuadernos-estudiante.zip");
  expect((await readFile((await zip.path())!)).subarray(0, 4).toString("hex")).toBe("504b0304");
  await expect(page.locator('a[href^="/ova/imprimir"]')).toHaveCount(0);
});

test("six complete missions and grand final preserve the shared educational flow", async ({ page }) => {
  test.setTimeout(300000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/"); await enter(page);
  for (let i = 0; i < 6; i++) {
    await enterNextMission(page); await finishMission(page, i);
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
  }
  await expect(page.locator(".hub-marker.completed")).toHaveCount(6);
  await page.reload(); await enter(page);
  await expect(page.locator(".hub-marker.completed")).toHaveCount(6);
  expect(errors).toEqual([]);
});

test("Bit reviewer guide and all 42 steps stay separate from the saved game", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("/"); await enter(page);
  const before = (await activeDemoSession(page)).localRevision;
  await page.getByRole("button", { name: /Exploración libre/ }).click();
  await page.getByRole("button", { name: "Iniciar recorrido guiado" }).click();
  await expect(page.getByRole("heading", { name: "El mapa de Ciudad Conecta" })).toBeVisible();
  await page.getByRole("button", { name: "Omitir guía" }).click();
  for (const mission of ovaMissions) {
    await page.locator(`[data-mission="${mission.id}"]`).click();
    await page.getByRole("button", { name: "Explorar misión" }).click();
    for (let moment = 1; moment <= 7; moment++) {
      await page.getByRole("button", { name: new RegExp(`Ir al paso ${moment}:`) }).click();
      await expect(page.locator(".game-mission")).toHaveAttribute("data-moment", String(moment));
    }
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
  }
  await page.getByRole("button", { name: "Ver final del videojuego" }).click();
  await expect(page.locator(".grand-final")).toContainText("Vista previa de revisión");
  expect((await activeDemoSession(page)).localRevision).toBe(before);
  await page.reload(); await enter(page);
  await expect(page.getByRole("button", { name: /Exploración libre/ })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator('[data-mission="S06"]')).toHaveAttribute("data-status", "locked");
});

for (const touch of [false, true]) test(`all twelve challenges retain points and replay idempotence (${touch ? "touch" : "mouse"})`, async ({ browser }) => {
  test.setTimeout(240000);
  const context = await browser.newContext({ hasTouch: touch, viewport: touch ? { width: 844, height: 390 } : { width: 1440, height: 900 } });
  const page = await context.newPage();
  const backend: string[] = [];
  page.on("request", request => { if (/\/api\//.test(new URL(request.url()).pathname) || new URL(request.url()).hostname.endsWith("googleapis.com")) backend.push(request.url()); });
  await page.addInitScript(save => { if (!localStorage.getItem("ova-demo-v7")) localStorage.setItem("ova-demo-v7", JSON.stringify(save)); }, { ...newGameSave(), progress: completedProgress(6) });
  try {
    await page.goto("http://127.0.0.1:3200/"); await enter(page);
    await page.getByRole("button", { name: "Desafíos", exact: true }).click();
    for (const challenge of challenges) {
      await page.locator(".challenge-library article").filter({ hasText: challenge.title }).getByRole("button").click();
      await playExtra(page, challenge.id, undefined, touch);
      await page.getByRole("button", { name: "Volver al mapa", exact: true }).click();
      await page.getByRole("button", { name: "Desafíos", exact: true }).click();
    }
    await expect(page.getByText(/1200 Puntos de desafío/)).toBeVisible();
    await page.locator(".challenge-library article").first().getByRole("button").click();
    await page.getByRole("button", { name: "Volver a explorar", exact: true }).click();
    await playExtra(page, "galeria", undefined, touch);
    await page.reload(); await enter(page);
    await expect(page.getByText(/1200 Puntos de desafío/)).toBeVisible();
    expect(backend).toEqual([]);
    await page.screenshot({ path: `test-results/ova-demo/${touch ? "touch" : "desktop"}-completed.png`, fullPage: true });
  } finally { await context.close(); }
});

test("all 24 audio clips decode and visible illustrations load from the static artifact", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("/"); await enter(page);
  const clips = Object.values(installedMedia).filter(media => media.url.endsWith(".mp3")).map(media => media.url);
  expect(clips).toHaveLength(24);
  for (const url of clips) {
    const duration = await page.evaluate(src => new Promise<number>((resolve, reject) => {
      const audio = new Audio();
      const timeout = setTimeout(() => { audio.removeAttribute("src"); reject(new Error("Audio metadata timeout")); }, 10000);
      audio.onloadedmetadata = () => { clearTimeout(timeout); const duration = audio.duration; audio.removeAttribute("src"); resolve(duration); };
      audio.onerror = () => { clearTimeout(timeout); reject(new Error("Audio decode failed")); };
      audio.preload = "metadata"; audio.src = src;
    }), url);
    expect(duration, url).toBeGreaterThan(0);
  }
  await page.getByRole("radio", { name: "Narración femenina", exact: true }).check();
  await enterNextMission(page);
  await page.getByRole("button", { name: "Reproducir", exact: true }).click();
  await expect.poll(() => page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pausar", exact: true }).click();
  await expect.poll(() => page.locator("img:visible").evaluateAll(images => images.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
});
