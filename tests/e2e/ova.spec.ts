import { test, expect } from "@playwright/test";
import { ovaMissions } from "../../src/lib/ova/catalog";
import { ovaGames } from "../../src/lib/ova/games";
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

test("public demo completes six missions and resumes in the tab", async ({ page }) => {
  test.setTimeout(300000);
  await page.goto("/ova");
  await expect(page.getByRole("heading", { name: "Mapa de Ciudad Conecta" })).toBeVisible();
  await page.getByRole("radio", { name: "Lectura sin audio", exact: true }).check();
  for (const mission of ovaMissions) {
    await page.getByRole("button", { name: "Entrar" }).first().click();
    await expect(page.getByRole("heading", { name: mission.moments[0].title })).toBeVisible();
    if (mission.id === "S01") { await page.getByRole("button", { name: "Guardar y continuar" }).focus(); await page.keyboard.press("Enter"); }
    else await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await expect(page.getByRole("heading", { name: mission.moments[1].title })).toBeVisible();
    await expect(page.getByText(mission.choices[0].consequence)).toHaveCount(0);
    await page.getByRole("radio", { name: mission.choices[0].label, exact: true }).check();
    await expect(page.getByText(mission.choices[0].consequence)).toBeVisible();
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?").fill("Pienso en la dignidad y la privacidad de otras personas.");
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await page.locator("#workshop-reason").fill("Escucharía las perspectivas y organizaría apoyos seguros.");
    await page.getByRole("button", { name: "Guardar organización", exact: true }).click();
    for (const card of ovaGames[mission.id].cards) {
      await page.getByRole("radio", { name: card.answer, exact: true }).check();
      await page.getByRole("button", { name: "Siguiente actividad" }).click();
    }
    for (const [index, step] of mission.steps.entries()) {
      await page.getByLabel("Mi respuesta").fill(`Aplicaría ${step.label} con cuidado.`);
      if (index < mission.steps.length - 1) await page.getByRole("button", { name: "Siguiente actividad" }).click();
    }
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await page.getByLabel("Mi propuesta").fill("Propondría conversar y proteger a las personas.");
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await page.getByRole("radio", { name: mission.choices[1].label, exact: true }).check();
    await page.getByLabel("¿Qué aprendiste y por qué mantienes o cambias tu decisión?").fill("Ahora conozco otras consecuencias y puedo revisar mi decisión.");
    await page.getByRole("button", { name: "Guardar y continuar" }).click();
    await page.getByLabel("¿Qué idea te llevarás a otra situación digital?").fill("Pausar, pensar y pedir apoyo.");
    await page.getByRole("button", { name: "Terminar y guardar misión" }).click();
    await expect(page.getByRole("heading", { name: "Mapa de Ciudad Conecta" })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Completada", exact: true })).toHaveCount(6);
  await page.reload();
  await expect(page.getByRole("button", { name: "Completada", exact: true })).toHaveCount(6);
});

test("teacher creates named and anonymous applications and a named learner resumes", async ({ page, context, browser }) => {
  test.setTimeout(120000);
  await context.addInitScript(record => localStorage.setItem("firebase:authUser:fake-api-key:[DEFAULT]", JSON.stringify(record)), teacherRecord);
  await page.goto("/admin/ova");
  await expect(page.getByRole("heading", { name: "Guardianes Digitales · OVA" })).toBeVisible();
  await page.getByLabel("Nombre del grupo").fill("Quinto con nombre");
  await page.getByRole("radio", { name: /Con nombre/ }).check();
  await page.getByRole("checkbox", { name: /Confirmo/ }).check();
  await page.getByRole("button", { name: "Crear aplicación" }).click();
  await expect(page.getByText("Aplicación creada. Comparte el enlace de aula.")).toBeVisible();
  const list = await page.request.post("/api/ova/admin", { headers: { authorization: `Bearer ${teacherToken}` }, data: { action: "manage", data: { action: "list", instId: "OVA_BROWSER" } } });
  expect(list.ok()).toBe(true);
  const named = (await list.json()).sessions.find((s: { label: string }) => s.label === "Quinto con nombre");
  expect(named.mode).toBe("named");
  const studentContext = await browser.newContext(); const student = await studentContext.newPage();
  await student.goto(`/ova/${named.code}`);
  await student.getByLabel("Tu nombre").fill("Lucía");
  await student.getByRole("button", { name: "Comenzar", exact: true }).click();
  const recoveryCode = (await student.locator(".ova-code .font-mono").textContent())!.trim();
  expect(recoveryCode).toMatch(/^[A-F0-9]{24}$/);
  await student.getByRole("radio", { name: "Voz femenina · Pilar Durán", exact: true }).check();
  await student.getByRole("button", { name: "Entrar" }).first().click();
  await student.getByRole("button", { name: "Guardar y continuar" }).click();
  const otherContext = await browser.newContext(); const other = await otherContext.newPage();
  await other.goto(`/ova/${named.code}`);
  await other.getByLabel("Código de recuperación").fill(recoveryCode);
  await other.getByRole("button", { name: "Recuperar progreso" }).click();
  await expect(other.getByRole("radio", { name: "Voz femenina · Pilar Durán", exact: true })).toBeChecked();
  await expect(other.getByRole("radio", { name: "Lectura sin audio", exact: true })).toBeDisabled();
  await other.getByRole("button", { name: "Entrar" }).first().click();
  await expect(other.getByRole("heading", { name: ovaMissions[0].moments[1].title })).toBeVisible();
  await page.reload();
  await page.locator("section[aria-label='Aplicaciones OVA'] .platform-card").filter({ hasText: "Quinto con nombre" }).getByRole("button", { name: "Ver seguimiento" }).click();
  await expect(page.getByRole("heading", { name: "Lucía" })).toBeVisible();
  await page.getByRole("button", { name: "Emitir nuevo código de recuperación" }).click();
  await expect(page.getByText("El código anterior dejó de funcionar.", { exact: false })).toBeVisible();
  await page.getByLabel("Nombre del grupo").fill("Quinto anónimo");
  await page.getByRole("radio", { name: /Anónima/ }).check();
  await page.getByRole("button", { name: "Crear aplicación" }).click();
  const list2 = await page.request.post("/api/ova/admin", { headers: { authorization: `Bearer ${teacherToken}` }, data: { action: "manage", data: { action: "list", instId: "OVA_BROWSER" } } });
  const anonymous = (await list2.json()).sessions.find((s: { label: string }) => s.label === "Quinto anónimo");
  expect(anonymous.mode).toBe("anonymous");
  await student.goto(`/ova/${anonymous.code}`);
  await expect(student.getByLabel("Tu nombre")).toHaveCount(0);
  await student.getByRole("button", { name: "Comenzar", exact: true }).click();
  await expect(student.locator(".ova-code")).toBeVisible();
  await student.getByRole("button", { name: "Preparar este equipo para otra persona" }).click();
  await expect(student.getByRole("heading", { name: "Comenzar recorrido" })).toBeVisible();
  for (const mission of ovaMissions) {
    await page.goto(`/ova/imprimir/${mission.id}?tipo=paquete_docente`);
    await expect(page.locator(".ova-print-package > .ova-print")).toHaveCount(6);
    await expect(page.getByRole("button", { name: "Imprimir paquete / guardar como PDF" })).toBeVisible();
    const pdf = await page.pdf({ format: "Letter", printBackground: false });
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  }
  await otherContext.close();
  await studentContext.close();
});

test("student print pages hide consequences and expose all six sources", async ({ page }) => {
  for (const mission of ovaMissions) {
    await page.goto(`/ova/imprimir/${mission.id}?tipo=cuaderno_estudiante`);
    await expect(page.getByRole("heading", { name: "Cuaderno de actividades" })).toBeVisible();
    await expect(page.getByText(mission.dilemma)).toBeVisible();
    await expect(page.locator(".ova-print section")).toHaveCount(8);
    for (const choice of mission.choices) await expect(page.getByText(choice.consequence)).toHaveCount(0);
    await page.goto(`/ova/imprimir/${mission.id}?tipo=fichas_laboratorio`);
    await expect(page.getByRole("heading", { name: ovaGames[mission.id].title })).toBeVisible();
  }
});

