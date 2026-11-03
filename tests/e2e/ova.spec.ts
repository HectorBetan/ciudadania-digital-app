import { enterDemo } from "./ova-helpers";
import { test, expect } from "@playwright/test";
import { ovaMissions } from "../../src/lib/ova/catalog";
import { finishMission, prepareDemo, enterNextMission } from "./ova-helpers";
import { readFileSync } from "node:fs";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

let teacherToken: string;
let teacherRecord: Record<string, unknown>;
test.beforeAll(async () => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080" || process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099") throw Error("Local emulators required");
  const app = initializeApp({ projectId: "demo-ciudadania-phase2a" }, "ova-browser-fixtures");
  const db = getFirestore(app); const auth = getAuth(app); const email = "ova-browser@example.test";
  await db.doc("institutions/OVA_BROWSER").set({ name: "Quinto de prueba" });
  await db.doc(`role_grants/${email}`).set({ roles: ["teacher"], institutionIds: ["OVA_BROWSER"] });
  let user;
  try { user = await auth.getUserByEmail(email); } catch { user = await auth.createUser({ email, emailVerified: true, password: "local-only-password" }); }
  const response = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password: "local-only-password", returnSecureToken: true }) });
  const tokens = await response.json(); teacherToken = tokens.idToken;
  teacherRecord = { uid: user.uid, email, emailVerified: true, isAnonymous: false, providerData: [], stsTokenManager: { refreshToken: tokens.refreshToken, accessToken: teacherToken, expirationTime: Date.now() + 3600000 }, apiKey: "fake-api-key", appName: "[DEFAULT]" };
});


test("demo traverses 42 moments, six mechanics, read-only review and no cloud requests", async ({ page }) => {
  test.setTimeout(300000);
  const requests: string[] = [];
  page.on("request", req => { if (/\/api\/ova\/|firestore|identitytoolkit/.test(req.url())) requests.push(req.url()); });
  await prepareDemo(page);
  for (let i = 0; i < 6; i++) {
    await enterNextMission(page);
    await finishMission(page, i);
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
  }
  await expect(page.locator(".hub-marker.completed")).toHaveCount(6);
  await page.locator(".hub-marker.completed").first().click(); await page.getByRole("button", { name: "Volver a explorar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Mi recorrido por Ciudad Conecta" })).toBeVisible();
  expect(await page.locator("textarea").count()).toBe(0);
  await page.reload(); await enterDemo(page);
  await expect(page.getByRole("heading", { name: "Ciudad Conecta", exact: true })).toBeVisible();
  expect(requests).toEqual([]);
});

test("home, fullscreen, exact local continuation, voice changes, Bit and reset", async ({ page }) => {
  await prepareDemo(page);
  await enterNextMission(page);
  await page.getByRole("button", { name: "Hablar con Bit" }).click();
  await expect(page.locator("#bit-dialog")).toBeVisible();
  await page.getByRole("button", { name: "Otra pista" }).click();
  await page.getByRole("button", { name: "Cerrar diálogo", exact: true }).click();
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByRole("radio", { name: ovaMissions[0].choices[0].label, exact: true }).check();
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?").fill("Mi idea queda aquí.");
  await page.getByRole("button", { name: "Mapa", exact: true }).click();
  await page.getByRole("radio", { name: "Narración femenina", exact: true }).check();
  await page.reload(); await enterDemo(page);
  await expect(page.getByRole("heading", { name: "Ciudad Conecta", exact: true })).toBeVisible();

  await expect(page.getByRole("radio", { name: "Narración femenina", exact: true })).toBeChecked();
  await enterNextMission(page);
  await expect(page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?")).toHaveValue("Mi idea queda aquí.");
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?")).toBeVisible();
  if (await page.evaluate(() => Boolean(document.fullscreenElement))) {
    await page.getByRole("button", { name: "Salir de pantalla completa", exact: true }).click();
    await expect(page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?")).toBeVisible();
  }
  await page.getByRole("button", { name: "Pantalla completa", exact: true }).click();
  await expect(page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?")).toHaveValue("Mi idea queda aquí.");
  await page.getByRole("button", { name: "Mapa", exact: true }).click();

  await page.getByRole("button", { name: "Reiniciar partida" }).click();
  await page.getByRole("button", { name: "Confirmar nueva demo" }).click();
  await expect(page.locator(".hub-marker.available")).toHaveCount(1);
});

test("real checkpoints recover across devices; offline queue and shared-device cleanup", async ({ page, browser }) => {
  test.setTimeout(240000);
  const created = await page.request.post("/api/ova/admin", { headers: { authorization: `Bearer ${teacherToken}` }, data: { action: "create", data: { instId: "OVA_BROWSER", label: "Continuidad V7", mode: "anonymous" } } });
  expect(created.ok()).toBe(true); const session = await created.json();
  await page.goto(`/ova/${session.code}`);
  await page.getByRole("button", { name: "Comenzar aventura", exact: true }).click();
  await expect(page.getByLabel("Nombre de usuario", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Crear mi aventura", exact: true }).click();
  const secret = (await page.getByTestId("private-code").innerText()).replace(/\s/g, "");
  await page.getByRole("button", { name: "Ya lo anoté" }).click();

  let checkpoints = 0; page.on("request", req => { if (req.url().endsWith("/api/ova/play") && req.postDataJSON()?.action === "checkpoint") checkpoints++; });
  await enterNextMission(page);
  await finishMission(page, 0, async () => { expect(checkpoints).toBe(0); await page.context().setOffline(true); });
  await expect(page.getByText("sin conexión / sincronización pendiente", { exact: true })).toBeVisible();
  // Reconnection may still drop its first packet. The same checkpoint must recover.
  let dropReconnect = true;
  await page.route("**/api/ova/play", route => {
    if (route.request().postDataJSON()?.action === "checkpoint" && dropReconnect) { dropReconnect = false; return route.abort("internetdisconnected"); }
    return route.continue();
  });
  await page.context().setOffline(false);
  await expect(page.getByText("misión guardada en la nube", { exact: true })).toBeVisible();
  await page.unroute("**/api/ova/play");
  for (let i = 1; i < 3; i++) { await page.getByRole("button", { name: "Mapa", exact: true }).click(); await enterNextMission(page); await finishMission(page, i); await expect(page.getByText("misión guardada en la nube", { exact: true })).toBeVisible(); }
  await page.getByRole("button", { name: "Mapa", exact: true }).click();
  await enterNextMission(page);
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await expect(page.getByRole("heading", { name: ovaMissions[3].moments[1].title })).toBeVisible();
  await expect.poll(() => page.evaluate(() => [...Object.keys(localStorage)].filter(k => k.startsWith("ova-private-v7:")).length)).toBe(1);
  await page.reload(); await enterDemo(page); await page.getByRole("button", { name: "Continuar aventura", exact: true }).click();
  await page.getByLabel("Código privado de recuperación").fill(secret); await page.getByRole("button", { name: "Recuperar mi aventura" }).click();
  await enterNextMission(page);
  await expect(page.getByRole("heading", { name: ovaMissions[3].moments[1].title })).toBeVisible();
  const otherContext = await browser.newContext(); const other = await otherContext.newPage();
  await other.goto(`/ova/${session.code}`); await other.getByRole("button", { name: "Continuar aventura", exact: true }).click();
  await other.getByLabel("Código privado de recuperación").fill(secret); await other.getByRole("button", { name: "Recuperar mi aventura" }).click();
  await enterNextMission(other);
  await expect(other.getByRole("heading", { name: ovaMissions[3].moments[0].title })).toBeVisible();
  await otherContext.close();
  await page.getByRole("button", { name: "Mapa", exact: true }).click();
  await page.getByRole("button", { name: "Cambiar de jugador" }).click(); await page.getByRole("button", { name: "Limpiar este equipo" }).click();
  await expect(page.getByRole("button", { name: "Comenzar aventura", exact: true })).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).some(k => k.startsWith("ova-private-v7:")))).toBe(false);
  const recovered = await page.request.post("/api/ova/play", { data: { action: "resume", code: session.code, recoveryCode: secret } });
  expect((await recovered.json()).run.completedCount).toBe(3);
});

test("named admission uses one game name and a private recovery code without extra student fields", async ({ page, browser }) => {
  test.setTimeout(120000);
  const created = await page.request.post("/api/ova/admin", { headers: { authorization: `Bearer ${teacherToken}` }, data: { action: "create", data: { instId: "OVA_BROWSER", label: "Nombre mínimo", mode: "named", nominalAuthorization: true } } });
  expect(created.ok()).toBe(true); const session = await created.json();
  await page.goto(`/ova/${session.code}`);
  await page.getByRole("button", { name: "Comenzar aventura", exact: true }).click();
  await expect(page.getByLabel("Nombre de usuario", { exact: true })).toBeVisible();
  await page.screenshot({ path: ".guardianes-staging/qa-uiux/named-admission-desktop.png" });
  await page.setViewportSize({ width: 667, height: 375 });
  await expect(page.getByRole("button", { name: "Crear mi aventura" })).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: ".guardianes-staging/qa-uiux/named-admission-phone.png" });
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.getByLabel("Código privado de recuperación", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel(/Apellido|Contraseña|Correo/i)).toHaveCount(0);
  await page.getByLabel("Nombre de usuario", { exact: true }).fill("Nora");
  await page.getByRole("button", { name: "Crear mi aventura" }).click();
  const secret = (await page.getByTestId("private-code").innerText()).replace(/\s/g, "");
  expect(secret).toMatch(/^[A-F0-9]{24}$/);
  await page.getByRole("button", { name: "Ya lo anoté" }).click();
  await expect(page.getByText("Nora, esta es Ciudad Conecta.", { exact: false })).toBeVisible();

  const otherContext = await browser.newContext(); const other = await otherContext.newPage();
  await other.goto(`/ova/${session.code}`);
  await other.getByRole("button", { name: "Continuar aventura", exact: true }).click();
  const input = other.getByLabel("Código privado de recuperación");
  await expect(input).toHaveAttribute("type", "password");
  await other.getByRole("button", { name: "Mostrar código" }).click();
  await expect(input).toHaveAttribute("type", "text");
  await input.fill(secret.match(/.{1,4}/g)!.join(" "));
  await other.getByRole("button", { name: "Recuperar mi aventura" }).click();
  await expect(other.getByText("Nora, esta es Ciudad Conecta.", { exact: false })).toBeVisible();
  await otherContext.close();
});

test("teacher named mode, filtering, real ZIP downloads and all 36 print pieces", async ({ page, context, browser }) => {
  test.setTimeout(180000);
  await context.addInitScript(record => localStorage.setItem("firebase:authUser:fake-api-key:[DEFAULT]", JSON.stringify(record)), teacherRecord);
  await page.goto("/admin/ova");
  await page.getByLabel("Nombre del grupo").fill("Quinto con nombre V7"); await page.getByRole("radio", { name: /Con nombre/ }).check(); await page.getByRole("checkbox", { name: /Confirmo/ }).check();
  await page.getByRole("button", { name: "Crear aplicación", exact: true }).click(); await expect(page.getByText("Aplicación creada. Comparte el enlace de aula.")).toBeVisible();
  const list = await page.request.post("/api/ova/admin", { headers: { authorization: `Bearer ${teacherToken}` }, data: { action: "manage", data: { action: "list", instId: "OVA_BROWSER" } } });
  const session = (await list.json()).sessions.find((s: { label: string }) => s.label === "Quinto con nombre V7");
  const childContext = await browser.newContext(); const child = await childContext.newPage();
  await child.goto(`/ova/${session.code}`); await child.getByRole("button", { name: "Comenzar aventura", exact: true }).click(); await child.getByLabel("Nombre de usuario", { exact: true }).fill("Lucía"); await child.getByRole("button", { name: "Crear mi aventura" }).click(); await expect(child.getByTestId("private-code")).toBeVisible(); await childContext.close();
  await page.reload(); await enterDemo(page); await page.locator("section[aria-label='Aplicaciones OVA'] .platform-card").filter({ hasText: "Quinto con nombre V7" }).getByRole("button", { name: "Ver seguimiento" }).click();
  await expect(page.getByRole("heading", { name: "Lucía", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Emitir nuevo código de recuperación" }).click(); await expect(page.getByText("El código anterior dejó de funcionar.", { exact: false })).toBeVisible();
  await page.getByLabel("Filtrar por misión completada").selectOption("S01"); await expect(page.getByRole("heading", { name: "Lucía", exact: true })).toHaveCount(0);
  await page.goto("/ova/imprimir");
  const globalDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Descargar ZIP de las 36 piezas" }).click();
  const globalZip = readFileSync((await (await globalDownload).path())!); expect(globalZip.readUInt32LE(0)).toBe(0x04034b50); expect(globalZip.readUInt16LE(globalZip.length - 12)).toBe(36);
  await page.locator("details").first().locator("summary").click();
  const missionDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Descargar ZIP de S01", exact: true }).click();
  const zip = readFileSync((await (await missionDownload).path())!); expect(zip.readUInt16LE(zip.length - 12)).toBe(6);
  for (const mission of ovaMissions) { await page.goto(`/ova/imprimir/${mission.id}?tipo=paquete_docente`); await expect(page.locator(".ova-print-package > .ova-print")).toHaveCount(6); const pdf = await page.pdf({ format: "Letter", printBackground: false }); expect(pdf.subarray(0, 4).toString()).toBe("%PDF"); }
});

test("student print pages hide consequences", async ({ page }) => {
  for (const m of ovaMissions) { await page.goto(`/ova/imprimir/${m.id}?tipo=cuaderno_estudiante`); await expect(page.getByRole("heading", { name: "Cuaderno de actividades" })).toBeVisible(); await expect(page.locator(".ova-print section")).toHaveCount(8); for (const c of m.choices) await expect(page.getByText(c.consequence)).toHaveCount(0); }
});

test("blocked local storage is reported and never presented as a cloud save", async ({ page }) => {
  await page.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key: string, value: string) { if (key === "ova-demo-v7") throw new DOMException("Sin espacio local", "QuotaExceededError"); return set.call(this, key, value); };
  });
  await prepareDemo(page);
  await enterNextMission(page);
  await expect(page.getByText("no se pudo guardar en este dispositivo", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reintentar guardado local", exact: true })).toBeVisible();
  await expect(page.getByText("misión guardada en la nube", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: ovaMissions[0].moments[0].title })).toBeVisible();
});
