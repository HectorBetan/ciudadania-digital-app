import { enterDemo } from "./ova-helpers";
import { test, expect, type Page } from "@playwright/test";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { challenges } from "../../src/lib/ova/challenges";
import { newGameSave } from "../../src/lib/ova/gameState";
import { completedProgress } from "../fixtures/ova-v7";
import { solveChallenge } from "../fixtures/ova-challenges";
let teacherToken: string; let teacherRecord: Record<string, unknown>;
test.beforeAll(async () => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") throw Error("Local emulator required");
  const app = initializeApp({ projectId: "demo-ciudadania-phase2a" }, "v9-browser"); const db = getFirestore(app); const auth = getAuth(app); const email = "v9-browser@example.test";
  await db.doc("institutions/OVA_V9_BROWSER").set({ name: "Aula ficticia V9" }); await db.doc(`role_grants/${email}`).set({ roles: ["teacher"], institutionIds: ["OVA_V9_BROWSER"] });
  let user; try { user = await auth.getUserByEmail(email); } catch { user = await auth.createUser({ email, emailVerified: true, password: "local-only-password" }); }
  const response = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password: "local-only-password", returnSecureToken: true }) });
  const token = await response.json(); teacherToken = token.idToken;
  teacherRecord = { uid: user.uid, email, emailVerified: true, isAnonymous: false, providerData: [], stsTokenManager: { refreshToken: token.refreshToken, accessToken: token.idToken, expirationTime: Date.now() + 3600000 }, apiKey: "fake-api-key", appName: "[DEFAULT]" };
});
async function playExtra(page: Page, id: string, end?: () => Promise<void>, touch = false) {
  const c = challenges.find(c => c.id === id)!; const events = solveChallenge(id);
  for (let i = 0; i < events.length; i++) {
    if (i === events.length - 1) { await page.screenshot({ path: `test-results/v9-${id}.png`, fullPage: true }); await end?.(); }
    const event = events[i];
    if (c.kind === "explore") await page.locator(".challenge-grid .tile").nth(event)[touch ? "tap" : "click"]();
    else if (c.kind === "memory") await page.locator(".challenge-memory button").nth(event)[touch ? "tap" : "click"]();
    else if (c.kind === "words") await page.locator(".challenge-wordgrid button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "circuit") await page.getByRole("button", { name: `Girar señal ${event + 1}`, exact: true })[touch ? "tap" : "click"]();
    else if(c.kind === "mosaic") await page.locator(".bonus-mosaic button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "echo") await page.locator(".bonus-lanterns button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "inspect") await page.locator(".bonus-documents button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "locks") await page.locator(".bonus-lock-row button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "bridge") await page.locator(event<6 ? ".bonus-planks button" : ".bonus-river button").nth(event<6 ? event : event-6)[touch ? "tap" : "click"]();
    else await page.locator(".trail-board button").nth(event)[touch ? "tap" : "click"]();
  }
  await expect(page.getByRole("heading", { name: "¡Un descubrimiento para la ciudad!" })).toBeVisible();
}
test("twelve optional games are playable; demo rewards stay local and never duplicate", async ({ page }) => {
  test.setTimeout(180000); const requests: string[] = [];
  await page.addInitScript(save => { if (!localStorage.getItem("ova-demo-v7")) localStorage.setItem("ova-demo-v7", JSON.stringify(save)); }, { ...newGameSave(), progress: completedProgress(6) });
  page.on("request", req => { if (/\/api\/ova\/|firestore|identitytoolkit/.test(req.url())) requests.push(req.url()); });
  await page.goto("/ova"); await enterDemo(page); await page.getByRole("button", { name: "Desafíos", exact: true }).click();
  for (const c of challenges) {
    await page.locator(".challenge-library article").filter({ hasText: c.title }).getByRole("button").click();
    await playExtra(page, c.id); await page.getByRole("button", { name: "Volver al mapa", exact: true }).click(); await expect(page.getByRole("heading", { name:"Ciudad Conecta",exact:true })).toBeVisible(); await page.getByRole("button",{name:"Desafíos",exact:true}).click();
  }
  await expect(page.getByText(/1200 Puntos de desafío/)).toBeVisible();
  await page.locator(".challenge-library article").first().getByRole("button").click();
  await page.getByRole("button", { name: "Volver a explorar", exact: true }).click();
  await playExtra(page, "galeria");
  await page.reload(); await enterDemo(page); await expect(page.getByRole("heading", { name: "Ciudad Conecta", exact: true })).toBeVisible();
  await expect(page.getByText(/1200 Puntos de desafío/)).toBeVisible();
  expect(requests).toEqual([]);
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem("ova-demo-v7")!).progress); expect(progress).toEqual(completedProgress(6));
});
test("accessible exploration and unfinished extra resume without blocking the main story", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto("/ova"); await enterDemo(page);
  await page.getByRole("button", { name: "Desafíos", exact: true }).click();
  await page.locator(".challenge-library article").first().getByRole("button").click();
  await page.locator(".challenge-grid").focus(); await page.keyboard.press("ArrowRight");
  await page.getByRole("button", { name: "Volver al mapa", exact: true }).click();
  await page.reload(); await enterDemo(page); await page.getByRole("button", { name: "Desafíos", exact: true }).click(); await page.locator(".challenge-library article").first().getByRole("button").click();
  await expect(page.getByRole("button", { name: "Fila 1, columna 2: Bit", exact: true })).toBeVisible();
  await page.getByLabel("Ayuda de Bit / controles simplificados", { exact: true }).check();
  await page.getByRole("button", { name: /^Ir a llave/ }).click();
  while (await page.getByRole("button", { name: /^Ir a destello/ }).count()) await page.getByRole("button", { name: /^Ir a destello/ }).first().click();
  while (await page.getByRole("button", { name: /^Ir a fragmento/ }).count()) await page.getByRole("button", { name: /^Ir a fragmento/ }).first().click();
  await page.getByRole("button", { name: /^Ir a salida/ }).click();
  await expect(page.getByText(/100 puntos en este intento/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "test-results/v9-mobile-reward.png", fullPage: true });
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("ova-demo-v7")!)); expect(stored.progress.missions).toEqual({});
});
test("official points survive offline reload; named ranking and projection stay separated", async ({ page, browser }) => {
  test.setTimeout(180000);
  const created = await page.request.post("/api/ova/admin", { headers: { authorization: `Bearer ${teacherToken}` }, data: { action: "create", data: { instId: "OVA_V9_BROWSER", label: "Ciclo V9", mode: "named", nominalAuthorization: true } } });
  const session = await created.json(); expect(created.ok()).toBe(true);
  await page.goto(`/ova/${session.code}`); await page.getByRole("button", { name: "Comenzar aventura", exact: true }).click(); await page.getByLabel("Tu nombre", { exact: true }).fill("Nombre privado V9"); await page.getByRole("button", { name: "Crear mi aventura" }).click();
  const secret = (await page.getByTestId("private-code").innerText()).replace(/\s/g, ""); await page.getByRole("button", { name: "Ya lo anoté" }).click();
  await page.getByRole("button", { name: "Desafíos", exact: true }).click(); await page.locator(".challenge-library article").first().getByRole("button").click();
  await page.route("**/api/ova/play", route => route.request().postDataJSON()?.action === "challenge" ? route.abort() : route.continue());
  await playExtra(page, "galeria"); await expect(page.getByText(/Puntos pendientes de validar en la nube/)).toBeVisible();
  await page.reload(); await enterDemo(page); await page.getByRole("button", { name: "Continuar aventura", exact: true }).click(); await page.getByLabel("Usuario de juego privado").fill(secret); await page.getByRole("button", { name: "Recuperar mi aventura" }).click();
  await page.getByRole("button", { name: "Desafíos", exact: true }).click(); await page.unroute("**/api/ova/play"); await page.getByRole("button", { name: "Reintentar puntos", exact: true }).click();
  await expect(page.getByText(/100 Puntos de desafío/)).toBeVisible();
  const other = await browser.newContext(); const recovered = await other.newPage();
  await recovered.goto(`/ova/${session.code}`); await recovered.getByRole("button", { name: "Continuar aventura", exact: true }).click(); await recovered.getByLabel("Usuario de juego privado").fill(secret); await recovered.getByRole("button", { name: "Recuperar mi aventura" }).click(); await recovered.getByRole("button", { name: "Desafíos", exact: true }).click(); await expect(recovered.getByText(/100 Puntos de desafío/)).toBeVisible(); await other.close();
  const denied = await page.request.post("/api/ova/admin", { data: { action: "leaderboard", data: { action: "view", instId: "OVA_V9_BROWSER", sid: session.sid } } }); expect(denied.status()).toBe(401);
  const teacherContext = await browser.newContext(); await teacherContext.addInitScript(record => localStorage.setItem("firebase:authUser:fake-api-key:[DEFAULT]", JSON.stringify(record)), teacherRecord); const teacher = await teacherContext.newPage();
  await teacher.goto("/admin/ova"); await teacher.getByRole("button", { name: "Ver seguimiento", exact: true }).click();
  await expect(teacher.getByRole("heading", { name: "Clasificación de Guardianes" })).toBeVisible();
  await expect(teacher.getByRole("cell", { name: "Nombre privado V9", exact: true })).toBeVisible(); await expect(teacher.getByRole("link", { name: "Abrir proyección segura" })).toHaveCount(0);
  await teacher.getByLabel("Activar competición visible", { exact: true }).check(); await teacher.getByLabel("Vista proyectable", { exact: true }).selectOption("top5"); await teacher.getByRole("button", { name: "Guardar visibilidad", exact: true }).click();
  const popup = teacher.waitForEvent("popup"); await teacher.getByRole("link", { name: "Abrir proyección segura" }).click(); const projection = await popup;
  await expect(projection.getByText(/Guardián-[A-F0-9]{8}/)).toBeVisible(); await expect(projection.getByText("Nombre privado V9", { exact: false })).toHaveCount(0); await expect(projection.getByText("v9-browser@example.test", { exact: false })).toHaveCount(0);
  await projection.screenshot({ path: "test-results/v9-projection.png", fullPage: true });
  await teacher.getByLabel("Activar competición visible", { exact: true }).uncheck(); await teacher.getByRole("button", { name: "Guardar visibilidad", exact: true }).click();
  await expect(projection.getByText("La proyección está desactivada o necesita autorización docente.", { exact: true })).toBeVisible({ timeout: 25000 });
  await teacherContext.close();
});


test.describe("touch challenges", () => {
  test.use({ hasTouch: true, viewport: { width: 844, height: 390 } });
  test("all twelve extras can be completed with touch and fit a narrow viewport", async ({ page }) => {
    test.setTimeout(180000);
    await page.addInitScript(save => { if (!localStorage.getItem("ova-demo-v7")) localStorage.setItem("ova-demo-v7", JSON.stringify(save)); }, { ...newGameSave(), progress: completedProgress(6) });
    await page.goto("/ova"); await enterDemo(page);
    for (const c of challenges) {
      await page.getByRole("button", { name: "Desafíos", exact: true }).tap();
      await page.locator(".challenge-library article").filter({ hasText: c.title }).getByRole("button").tap();
      await page.getByLabel("Ayuda de Bit / controles simplificados", { exact: true }).check();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await playExtra(page, c.id, async () => { await page.screenshot({ path: `test-results/v12-touch-${c.id}.png`, fullPage: true }); }, true);
      await page.getByRole("button", { name: "Volver al mapa", exact: true }).tap();
    }
    await expect(page.getByText(/1200 Puntos de desafío/)).toBeVisible();
  });
});


test("compact playfield, contextual help and safe restart preserve the current attempt", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ova"); await enterDemo(page); await page.getByRole("button", { name: "Desafíos", exact: true }).click();
  await page.locator(".challenge-library article").first().getByRole("button").click();
  expect((await page.locator(".challenge-grid").boundingBox())!.y).toBeLessThan(700);
  await page.locator(".challenge-grid").focus(); await page.keyboard.press("ArrowRight");
  await page.getByRole("button", { name: "Cómo jugar", exact: true }).click();
  await page.getByRole("button", { name: "Reiniciar intento", exact: true }).click();
  await page.getByRole("button", { name: "Conservar intento", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Cómo jugar", exact: true })).toBeFocused();
  await expect(page.getByRole("button", { name: "Fila 1, columna 2: Bit", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Cómo jugar", exact: true }).click();
  await page.getByRole("button", { name: "Reiniciar intento", exact: true }).click();
  await page.getByRole("button", { name: "Confirmar reinicio", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Fila 1, columna 1: Bit", exact: true })).toBeVisible();
  await expect.poll(() => page.locator(".collectible-sprite").first().evaluate((img: HTMLImageElement) => img.complete && img.currentSrc.endsWith("-64.webp"))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("SVG dials respond to keyboard and respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(save => localStorage.setItem("ova-demo-v7", JSON.stringify(save)), { ...newGameSave(), progress: completedProgress(6) });
  await page.goto("/ova"); await enterDemo(page); await page.getByRole("button", { name: "Desafíos", exact: true }).click();
  await page.locator(".challenge-library article").filter({ hasText: "Canales del encuentro" }).getByRole("button").click();
  const dial = page.getByRole("button", { name: "Girar señal 1", exact: true });
  await dial.focus(); await page.keyboard.press("Enter");
  await expect(dial.locator(".dial-needle")).toHaveAttribute("style", /rotate\(180deg\)/);
  expect(await dial.locator(".dial-needle").evaluate(el => getComputedStyle(el).transitionDuration)).toBe("0s");
  await expect(page.locator(".signal-dial")).toHaveCount(6);
  await page.screenshot({ path: "test-results/v12-polish-dials.png", fullPage: true, animations: "disabled" });
});
