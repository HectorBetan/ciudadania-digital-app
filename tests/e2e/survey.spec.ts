import { test, expect, type Page, type BrowserContext, type Locator } from "@playwright/test";
import jsQR from "jsqr";
import { getApp, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { FieldValue } from "firebase-admin/firestore";
import { createHash } from "node:crypto";
import { canonical } from "../../src/lib/contracts";
import { getAuth } from "firebase-admin/auth";
import { mkdir, readFile } from "node:fs/promises";
import { studentSurvey } from "../../src/lib/surveys/definition";
import familySurvey from "../../src/data/family-characterization.v1.json";
import { activityStory } from "../../src/modules/units/decisions/v1/data/story";
import { studentAccessProofKey } from "../../src/lib/accessCodes";

let token: string, authRecord: Record<string, unknown>;
const roleAccounts: Record<string, Record<string, unknown>> = {};
const projectId="demo-ciudadania-phase2a";
const key=(code:string)=>`survey:1:student-characterization:${code}`;
async function fixtureUser(auth: ReturnType<typeof getAuth>, email: string) {
  try { return await auth.getUserByEmail(email); }
  catch (error) { if ((error as {code?: string}).code !== "auth/user-not-found") throw error; }
  return auth.createUser({ email, emailVerified: true, password: "local-only-password" });
}
test.beforeAll(async()=>{
  if(process.env.FIRESTORE_EMULATOR_HOST!=="127.0.0.1:8080" || process.env.FIREBASE_AUTH_EMULATOR_HOST!=="127.0.0.1:9099") throw Error("Local emulators required");
  const app=initializeApp({projectId},"browser-fixtures");const db=getFirestore(app);const auth=getAuth(app);
  await db.doc("institutions/E2E").set({name:"Institución local de prueba"});await db.doc("role_grants/browser@example.test").set({roles:["teacher"],institutionIds:["E2E"]});
  const user=await fixtureUser(auth, "browser@example.test");
  const response=await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:user.email,password:"local-only-password",returnSecureToken:true})});
  const data=await response.json();token=data.idToken;
  authRecord={uid:user.uid,email:user.email,emailVerified:true,isAnonymous:false,providerData:[],stsTokenManager:{refreshToken:data.refreshToken,accessToken:token,expirationTime:Date.now()+3600000},apiKey:"fake-api-key",appName:"[DEFAULT]"};
  for (const role of ["expert", "superadmin", "unassigned", "malformed"]) {
    const email = `${role}@example.test`;
    const account = await fixtureUser(auth, email);
    if (role !== "unassigned") await db.doc(`role_grants/${email}`).set({ roles: role === "malformed" ? "superadmin" : [role], institutionIds: ["E2E"] });
    const signedIn = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password: "local-only-password", returnSecureToken: true }) });
    const credentials = await signedIn.json();
    roleAccounts[role] = { ...authRecord, uid: account.uid, email, stsTokenManager: { refreshToken: credentials.refreshToken, accessToken: credentials.idToken, expirationTime: Date.now() + 3600000 } };
  }
  const snapshot={id:"applied",instId:"E2E",sid:"LEGACY",status:"frozen",cycle:"45",mode:"pre",dilemmaForm:"A",cdecVersion:"short",validationThreshold:50,source:{cdec:"base-fallback",dilemmas:"disabled"},modules:{cdec:{scale:"likert4",items:[{id:"T1",text:"Pregunta local para comprobar recepción."}]}},itemCounts:{cdec:1,dilemmas:0,pcde:0}};
  const hash=createHash("sha256").update(canonical(snapshot)).digest("hex");
  await db.doc("institutions/E2E/sessions/LEGACY").set({instId:"E2E",sid:"LEGACY",cycle:"45",mode:"pre",dilemmaForm:"A",cdecVersion:"short",enableCdec:true,enableDilemmas:false,enablePcde:false,isOpen:true,passwordSalt:"salt",passwordHash:createHash("sha256").update("salt:password").digest("hex"),instrumentSnapshotId:"applied",instrumentSnapshotHash:hash,createdAt:FieldValue.serverTimestamp()});
  await db.doc("institutions/E2E/sessions/LEGACY/instrument_snapshots/applied").set({...snapshot,hash});
  for (const mode of ["pre", "post"]) {
    const sid = `PRIVATE_${mode}`; const applied = { ...snapshot, sid, mode };
    const appliedHash = createHash("sha256").update(canonical(applied)).digest("hex");
    await db.doc(`institutions/E2E/sessions/${sid}`).set({ instId:"E2E",sid,cycle:"45",mode,dilemmaForm:"A",cdecVersion:"short",enableCdec:true,enableDilemmas:false,enablePcde:false,analysisMode:"independent",isOpen:true,passwordSalt:"salt",passwordHash:createHash("sha256").update("salt:password").digest("hex"),instrumentSnapshotId:"applied",instrumentSnapshotHash:appliedHash,createdAt:FieldValue.serverTimestamp() });
    await db.doc(`institutions/E2E/sessions/${sid}/instrument_snapshots/applied`).set({ ...applied, hash: appliedHash });
  }
  for(const sid of ["FILTER_ONE","FILTER_TWO"]) await db.doc(`institutions/E2E/sessions/${sid}`).set({instId:"E2E",sid,cycle:"45",mode:"pre",cdecVersion:"short",createdAt:FieldValue.serverTimestamp()});
  for(let i=0;i<3;i++) await db.doc(`institutions/E2E/submissions/filter_${i}`).set({instId:"E2E",sid:i===0?"FILTER_ONE":"FILTER_TWO",attemptId:`att_filter_${i}`,anonId:`anon_filter_${i}`,cycle:"45",mode:"pre",cdecVersion:"short",payload:{},createdAt:FieldValue.serverTimestamp()});
  await mkdir("test-results/screenshots",{recursive:true});
});
async function teacherLogin(context:BrowserContext){await context.addInitScript(record=>localStorage.setItem("firebase:authUser:fake-api-key:[DEFAULT]",JSON.stringify(record)),authRecord);}

test("postest opens on creation and a prepared closed postest can be reopened without entering a reason", async ({ page, context }) => {
  await teacherLogin(context);
  await page.goto("/admin/research");
  await page.getByLabel("Fase").selectOption("postest");
  await page.getByLabel("Grupo o nombre de sesión").fill("Postest abierto de navegador");
  await expect(page.getByLabel("Abrir recepción al crear")).toBeChecked();
  await page.getByRole("button", { name: "Crear sesión versionada" }).click();
  await expect(page.getByText("Postest creado. Código de sesión:", { exact: false })).toBeVisible();
  const listSessions = async () => {
    const response = await page.request.post("/api/research", { headers: { authorization: `Bearer ${token}` }, data: { action: "list", data: { instId: "E2E" } } });
    expect(response.ok()).toBe(true);
    return (await response.json()).sessions as Array<{ code: string; label: string; isOpen: boolean }>;
  };
  expect((await listSessions()).find(session => session.label === "Postest abierto de navegador")?.isOpen).toBe(true);

  await page.getByLabel("Abrir recepción al crear").uncheck();
  await page.getByLabel("Grupo o nombre de sesión").fill("Postest cerrado de navegador");
  await page.getByRole("button", { name: "Crear sesión versionada" }).click();
  expect((await listSessions()).find(session => session.label === "Postest cerrado de navegador")?.isOpen).toBe(false);
  const card = page.getByText("Postest cerrado de navegador", { exact: true }).locator("xpath=../..");
  await card.getByRole("button", { name: "Abrir recepción" }).click();
  const reopened = (await listSessions()).find(session => session.label === "Postest cerrado de navegador");
  expect(reopened?.isOpen).toBe(true);
  await page.goto(`/investigacion/${reopened?.code}`);
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await expect(page.getByText("No he vivido una situación así").first()).toBeVisible();
});

test("research pretest creates a frozen session, receives all 54 answers and appears in teacher results", async ({ page, context }) => {
  test.setTimeout(120000);
  await teacherLogin(context);
  await page.goto("/admin/research");
  await expect(page.getByRole("heading", { name: "Pretest y postest de investigación" })).toBeVisible();
  await page.getByLabel("Grupo o nombre de sesión").fill("Pretest de navegador");
  await page.getByRole("button", { name: "Crear sesión versionada" }).click();
  await expect(page.getByText("Pretest creado. Código de sesión:", { exact: false })).toBeVisible();
  const listed = await page.request.post("/api/research", { headers: { authorization: `Bearer ${token}` }, data: { action: "list", data: { instId: "E2E" } } });
  const session = (await listed.json()).sessions.find((row: {label: string}) => row.label === "Pretest de navegador");
  expect(session.instrumentHash).toMatch(/^[a-f0-9]{64}$/);
  const teacherPage = await context.newPage();
  await teacherPage.goto("/admin/research");
  await expect(teacherPage.getByText("0 recibidos")).toBeVisible();
  await page.goto(`/investigacion/${session.code}`);
  await expect(page.getByLabel("Código de investigación")).toHaveCount(0);
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await expect(page.getByText("No he vivido una situación así").first()).toBeVisible();
  const participantCode = await page.evaluate(sessionCode => JSON.parse(localStorage.getItem(`research-draft:${sessionCode}`) ?? "{}").participantCode as string, session.code);
  expect(participantCode).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
  await expect(page.getByText("Rúbrica")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  for (let section = 0; section < 3; section++) {
    const fields = page.locator("fieldset");
    await expect(fields).toHaveCount(12);
    for (let index = 0; index < 12; index++) await fields.nth(index).locator('input[type="radio"]').first().check();
    if (section === 0) await page.getByLabel("No he vivido una situación así", { exact: true }).first().check();
    await page.getByRole("button", { name: "Siguiente", exact: true }).click();
    if (section === 0) {
      await page.getByRole("button", { name: "Anterior" }).click();
      await expect(page.getByLabel("No he vivido una situación así", { exact: true }).first()).toBeChecked();
      await page.getByRole("button", { name: "Siguiente", exact: true }).click();
    }
  }
  for (let section = 0; section < 2; section++) {
    const areas = page.locator("textarea");
    await expect(areas).toHaveCount(9);
    for (let index = 0; index < 9; index++) await areas.nth(index).fill("Explicaría mi decisión y pediría ayuda sin escribir nombres reales.");
    await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  let lostAcknowledgement = false;
  await page.route("**/api/participation/research", async route => {
    if (route.request().postDataJSON()?.action === "submit" && !lostAcknowledgement) { lostAcknowledgement = true; await route.fetch(); await route.abort("failed"); }
    else await route.continue();
  });
  await page.getByRole("button", { name: "Enviar respuestas" }).click();
  await expect(page.getByRole("heading", { name: "Envío pendiente de confirmación" })).toBeVisible();
  await expect(teacherPage.getByText("1 recibidos")).toBeVisible();
  const closed = await page.request.post("/api/research", { headers: { authorization: `Bearer ${token}` }, data: { action: "state", data: { instId: "E2E", sid: session.sid, isOpen: false, reason: "Fin de la aplicación local" } } });
  expect(closed.ok()).toBe(true);
  await page.reload();
  await page.getByRole("button", { name: "Continuar mi borrador" }).click();
  await page.getByRole("button", { name: "Confirmar el mismo envío" }).click();
  await expect(page.getByRole("heading", { name: "Respuesta recibida" })).toBeVisible();
  const results = await page.request.post("/api/research", { headers: { authorization: `Bearer ${token}` }, data: { action: "results", data: { instId: "E2E", sid: session.sid } } });
  expect(results.ok()).toBe(true);
  const rows = (await results.json()).responses;
  expect(rows).toHaveLength(1);
  expect(Object.keys(rows[0].likert)).toHaveLength(36);
  expect(Object.values(rows[0].likert).filter(value => value === null)).toHaveLength(1);
  expect(Object.keys(rows[0].dilemmas)).toHaveLength(6);
  expect(rows[0].serverSubmittedAt).toBeTruthy();
  expect(rows[0].participantCode).toBe(participantCode);
  await page.goto("/admin/research");
  await page.getByRole("button", { name: "Ver envíos" }).first().click();
  await expect(page.getByText("1 envíos confirmados en Firestore.")).toBeVisible();
  const likertDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar CSV Likert" }).click();
  const likertCsv = await readFile(await (await likertDownload).path(), "utf8");
  expect(likertCsv).toContain(participantCode);
  expect(likertCsv).toContain(session.instrumentHash);
  expect(likertCsv).toContain(rows[0].attemptId);
  await expect(page.getByRole("heading", { name: "Casos por revisar y codificar" })).toBeVisible();
  await page.getByLabel("Código de investigación", { exact: true }).fill(participantCode);
  await page.getByLabel("Estado", { exact: true }).selectOption("pending");
  await expect(page.getByText("6 casos encontrados · 6 pendientes · 0 codificados.")).toBeVisible();
  const dilemmaDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar dilemas y estado de codificación" }).click();
  const dilemmaCsv = await readFile(await (await dilemmaDownload).path(), "utf8");
  expect(dilemmaCsv).toContain("coding_status");
  expect(dilemmaCsv).toContain("pending");
  expect(dilemmaCsv).toContain("Explicaría mi decisión y pediría ayuda sin escribir nombres reales.");
  await page.getByLabel("Código / envío").selectOption(rows[0].attemptId);
  await page.getByLabel("Dilema", { exact: true }).selectOption(Object.keys(rows[0].dilemmas)[0]);
  const scores = page.locator('select[id^="score-"]');
  await expect(scores).toHaveCount(4);
  for (let index = 0; index < 4; index++) await scores.nth(index).selectOption("1");
  await page.getByLabel("Observaciones cualitativas").fill("Valoración local de prueba.");
  await page.getByRole("button", { name: "Guardar codificación" }).click();
  await expect(page.getByText("Codificación guardada con codificador", { exact: false })).toBeVisible();
  await expect(page.getByText("5 casos encontrados · 5 pendientes · 0 codificados.")).toBeVisible();
  await page.getByRole("button", { name: "Cargar análisis verificado" }).click();
  await expect(page.getByText("Respuestas pretest: 1")).toBeVisible();
  await expect(page.getByText("Respuestas postest: 0")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Comparación visual por dimensión" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Exportar matriz de integración CSV" })).toBeVisible();
  await page.getByLabel("Envío", { exact: true }).selectOption(rows[0].attemptId);
  await page.getByLabel("Motivo documentado").fill("Solicitud de exclusión de prueba");
  await page.getByRole("button", { name: "Excluir envío" }).click();
  await expect(page.getByText("Envío excluido del análisis", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Cargar análisis verificado" }).click();
  await expect(page.getByText("Pretest: 0")).toBeVisible();
  expect((await (await page.request.post("/api/research", { headers: { authorization: `Bearer ${token}` }, data: { action: "results", data: { instId: "E2E", sid: session.sid } } })).json()).responses).toHaveLength(1);
  await teacherPage.close();
});
async function createSession(page:Page,label:string){const r=await page.request.post("/api/surveys",{headers:{authorization:`Bearer ${token}`},data:{action:"create",data:{instId:"E2E",label}}});expect(r.ok()).toBeTruthy();return r.json();}
async function goReview(page:Page){for(let n=0;n<3;n++)await page.getByRole("button",{name:"Continuar",exact:true}).click();await page.getByRole("button",{name:"Revisar mis respuestas",exact:true}).click();}
async function decodeQrImage(page: Page, source: string) {
  const pixels = await page.evaluate(async src => {
    const image = new Image(); image.src = src; await image.decode();
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 512;
    const context = canvas.getContext("2d")!; context.drawImage(image, 0, 0, 512, 512);
    return Array.from(context.getImageData(0, 0, 512, 512).data);
  }, source);
  const decoded = jsQR(new Uint8ClampedArray(pixels), 512, 512);
  expect(decoded, "The generated image must contain a readable QR").not.toBeNull();
  return decoded!.data;
}
async function verifySessionQr(page: Page, access: Locator, expectedUrl: string) {
  const qr = access.getByRole("img", { name: /^QR para / });
  await expect(qr).toBeVisible();
  const svg = await qr.evaluate(element => new XMLSerializer().serializeToString(element));
  expect(await decodeQrImage(page, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)).toBe(expectedUrl);
  const download = page.waitForEvent("download");
  await access.getByRole("button", { name: "Descargar QR", exact: true }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^qr-sesion-.+\.png$/);
  const png = await readFile(await file.path() as string);
  expect(await decodeQrImage(page, `data:image/png;base64,${png.toString("base64")}`)).toBe(expectedUrl);
  expect(new URL(expectedUrl).search).toBe("");
}
test("teacher creates, copies access, sees real results/exports and closes",async({page,context})=>{
  await teacherLogin(context);await context.grantPermissions(["clipboard-read","clipboard-write"]);await page.goto("/admin");await page.getByRole("link",{name:/Encuesta de estudiantes Caracterización/}).click();
  await page.getByLabel("Nombre de la sesión (sin nombres de estudiantes)").fill("Sesión docente local");await page.getByRole("button",{name:"Crear sesión de encuesta"}).click();await expect(page.getByText("Sesión creada.",{exact:false})).toBeVisible();
  const card=page.locator("main div.rounded-2xl").filter({has:page.getByRole("heading",{name:"Sesión docente local",exact:true})});await card.getByRole("button",{name:"Copiar enlace"}).click();const link=await page.evaluate(()=>navigator.clipboard.readText());expect(link).toContain("/encuesta/");
  await verifySessionQr(page, card, link);
  const a=await (await page.request.post("/api/participation/survey",{data:{action:"resolve",code:link.split("/").pop()}})).json();
  const r=await page.request.post("/api/participation/survey",{data:{action:"submit",token:a.token,submission:{responseId:"e".repeat(32),versionId:studentSurvey.versionId,participation:"yes",answers:{q23:{status:"answered",text:"=1+1"}}}}});expect(r.ok()).toBeTruthy();
  await card.getByRole("button",{name:"Ver resultados"}).click();await expect(page.getByText("1 respuestas consultadas.",{exact:false})).toBeVisible();const dl=page.waitForEvent("download");await page.getByRole("button",{name:"Exportar CSV"}).click();expect((await dl).suggestedFilename()).toMatch(/\.csv$/);await card.getByRole("button",{name:"Cerrar encuesta"}).click();await expect(card.getByRole("button",{name:"Abrir encuesta"})).toBeVisible();
});
for(const width of [390,768,1365]) test(`student partial survey, refresh, receipt at ${width}px`,async({page,context})=>{
  await page.setViewportSize({width,height:900});if(width===768)await teacherLogin(context); // Incidental teacher login must not redirect or attach identity.
  if(width===768){await page.goto("/admin/surveys");await expect(page.getByRole("heading",{name:"Encuesta de caracterización de estudiantes",exact:true})).toBeVisible();}
  const s=await createSession(page,`Responsive ${width}`);await page.goto(`/encuesta/${s.code}`);await page.getByRole("button",{name:studentSurvey.participation.yes,exact:true}).click();
  await page.getByRole("radio",{name:studentSurvey.questions[0].options[1].label,exact:true}).first().check();
  await expect(page.getByText("Borrador guardado solo en este dispositivo.",{exact:false})).toBeVisible();await page.reload();await page.getByRole("button",{name:"Continuar mi borrador"}).click();await expect(page.getByRole("radio",{name:studentSurvey.questions[0].options[1].label,exact:true}).first()).toBeChecked();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await page.screenshot({path:`test-results/screenshots/survey-${width}.png`,fullPage:true});
  await goReview(page);await page.getByRole("button",{name:"Enviar encuesta",exact:true}).click();await expect(page.getByRole("heading",{name:"Respuesta recibida"})).toBeVisible();await page.reload();await expect(page.getByRole("heading",{name:"Respuesta recibida"})).toBeVisible();
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key(s.code));expect(Object.keys(saved)).toEqual(["receipt"]);
  const results=await (await page.request.post("/api/surveys",{headers:{authorization:`Bearer ${token}`},data:{action:"results",data:{instId:"E2E",sid:s.sid}}})).json();expect(results.responses).toHaveLength(1);expect(results.responses[0].answers.q02.status).toBe("omitted");expect(results.responses[0]).not.toHaveProperty("uid");
});
test("no participation and withdrawal send nothing and clear the draft",async({page})=>{
  const s=await createSession(page,"Retiro");await page.goto(`/encuesta/${s.code}`);await page.getByRole("button",{name:studentSurvey.participation.no,exact:true}).click();await expect(page.getByText("No se enviaron respuestas.",{exact:false})).toBeVisible();await page.goto(`/encuesta/${s.code}`);await page.getByRole("button",{name:studentSurvey.participation.yes,exact:true}).click();await page.getByRole("button",{name:"Retirarme sin enviar"}).click();expect(await page.evaluate(k=>localStorage.getItem(k),key(s.code))).toBeNull();
  const result=await (await page.request.post("/api/surveys",{headers:{authorization:`Bearer ${token}`},data:{action:"results",data:{instId:"E2E",sid:s.sid}}})).json();expect(result.responses).toHaveLength(0);
});
test("lost acknowledgement, repeated clicks and refresh reuse the same attempt",async({page})=>{
  const s=await createSession(page,"Confirmación perdida");await page.goto(`/encuesta/${s.code}`);await page.getByRole("button",{name:studentSurvey.participation.yes,exact:true}).click();await goReview(page);
  let lost=false;await page.route("**/api/participation/survey",async route=>{if(route.request().postDataJSON().action==="submit" && !lost){lost=true;await route.fetch();await route.abort("failed");}else await route.continue();});
  await page.getByRole("button",{name:"Enviar encuesta",exact:true}).dblclick();await expect(page.getByRole("alert")).toBeVisible();await page.reload();await page.getByRole("button",{name:"Continuar mi borrador"}).click();await page.getByRole("button",{name:"Confirmar envío pendiente"}).click();await expect(page.getByRole("heading",{name:"Respuesta recibida"})).toBeVisible();
  const result=await (await page.request.post("/api/surveys",{headers:{authorization:`Bearer ${token}`},data:{action:"results",data:{instId:"E2E",sid:s.sid}}})).json();expect(result.responses).toHaveLength(1);
});
test("legacy browser uses private server admission, immutable snapshot and receipt",async({page,context})=>{
  await teacherLogin(context);await page.goto("/s/E2E/LEGACY");await page.locator('input[type="password"]').fill("password");await page.getByRole("button",{name:"Entrar",exact:true}).click();
  let lost=false;await page.route("**/api/participation/legacy",async route=>{if(route.request().postDataJSON().action==="submit" && !lost){lost=true;await route.fetch();await route.abort("failed");}else await route.continue();});
  await page.getByRole("button",{name:"Nunca",exact:true}).click();await page.getByRole("button",{name:"Revisar y enviar",exact:true}).click();await page.getByRole("button",{name:"Enviar respuestas",exact:true}).click();await expect(page.getByRole("heading",{name:"Envío pendiente de confirmación"})).toBeVisible();await page.reload();await page.getByRole("button",{name:"Continuar mi borrador",exact:true}).click();await expect(page.getByRole("heading",{name:"Este dispositivo ya envió esta sesión"})).toBeVisible();
});
test("new pre/post sessions on a shared browser send no common identity or device identifier", async ({ page, context }) => {
  await context.addInitScript(() => { localStorage.setItem("cdec_deviceId", "dev_historical"); localStorage.setItem("cdec_anon:E2E", "anon_historical"); });
  const ids: string[] = [];
  for (const mode of ["pre", "post"]) {
    const sid = `PRIVATE_${mode}`;
    await page.goto(`/s/E2E/${sid}`);
    await page.locator('input[type="password"]').fill("password");
    await page.getByRole("button", { name:"Entrar",exact:true }).click();
    await page.getByRole("button", { name:"Nunca",exact:true }).click();
    await page.getByRole("button", { name:"Revisar y enviar",exact:true }).click();
    await expect(page.getByText("Esta sesión guarda tus respuestas sin enlazarlas con las de otras sesiones.", { exact:true })).toBeVisible();
    const received = page.waitForResponse(r => r.url().endsWith("/api/participation/legacy") && r.request().postDataJSON()?.action === "submit");
    await page.getByRole("button", { name:"Enviar respuestas",exact:true }).click();
    const response = await received; expect(response.ok()).toBe(true);
    const body = response.request().postDataJSON().submission;
    expect(body).not.toHaveProperty("deviceId"); expect(body).not.toHaveProperty("anonId");
    const record = (await getFirestore(getApp("browser-fixtures")).doc(`institutions/E2E/submissions/${body.attemptId}`).get()).data()!;
    expect(record.analysisMode).toBe("independent"); expect(record).not.toHaveProperty("deviceId"); ids.push(record.anonId);
    expect(await page.evaluate(() => localStorage.getItem("cdec_anon:E2E"))).toBe("anon_historical");
  }
  expect(new Set(ids).size).toBe(2);
});
test("changing only dashboard session immediately changes filtered totals",async({page,context})=>{
  await teacherLogin(context);await page.goto("/admin/dashboard");await page.getByLabel("Institución",{exact:true}).selectOption("E2E");await page.getByRole("button",{name:"Cargar envíos",exact:true}).click();
  const filter=page.getByLabel("Sesión (SID) opcional");await expect(filter.locator('option[value="FILTER_ONE"]')).toHaveCount(1);await filter.selectOption("FILTER_ONE");await expect(page.getByText(/Envíos \(post-filtros\): 1 \/ /)).toBeVisible();await filter.selectOption("FILTER_TWO");await expect(page.getByText(/Envíos \(post-filtros\): 2 \/ /)).toBeVisible();
});

test("one-code portal reaches the survey and persists a response without account headers", async ({ page }) => {
  const session = await createSession(page, "Acceso único");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#page-content")).toBeFocused();
  await page.getByRole("link", { name: "Entrar a mi actividad", exact: true }).click();
  const requests: string[] = [];
  page.on("request", request => { if (request.url().includes("/api/participation/survey")) requests.push(request.headers().authorization ?? "anonymous"); });
  await page.getByLabel("Código de actividad", { exact: true }).fill(session.code.toLowerCase());
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/encuesta/${session.code}$`));
  await page.getByRole("button", { name: studentSurvey.participation.yes, exact: true }).click();
  await goReview(page);
  await page.getByRole("button", { name: "Enviar encuesta", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Respuesta recibida" })).toBeVisible();
  expect(requests.length).toBeGreaterThan(1);
  expect(requests.every(header => header === "anonymous")).toBeTruthy();
  const result = await (await page.request.post("/api/surveys", { headers: { authorization: `Bearer ${token}` }, data: { action: "results", data: { instId: "E2E", sid: session.sid } } })).json();
  expect(result.responses).toHaveLength(1);
  expect(result.session.responseCount).toBe(1);
});

test("portal handles unknown codes and admits existing password-protected sessions", async ({ page }) => {
  await page.goto("/participar");
  await page.getByLabel("Código de actividad", { exact: true }).fill("00000000000000");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("No encontramos");
  await page.getByLabel("Código de actividad", { exact: true }).fill("LEGACY");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(page.getByLabel("Código de institución")).toBeFocused();
  await page.getByLabel("Código de institución").fill("E2E");
  await page.getByLabel("Contraseña de sesión").fill("password");
  await page.getByRole("button", { name: "Entrar a mi actividad", exact: true }).click();
  await expect(page).toHaveURL(/\/s\/E2E\/LEGACY$/);
  expect(await page.evaluate(() => sessionStorage.getItem("cdec_access_proof:E2E:LEGACY"))).toBeTruthy();
});

test("teacher navigation remains usable at mobile, tablet and desktop widths", async ({ page, context }) => {
  await teacherLogin(context);
  for (const width of [390, 768, 1365]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Panel docente", exact: true })).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Espacio de trabajo" });
    await expect(nav.getByRole("link", { name: "Mi panel", exact: true })).toHaveAttribute("aria-current", "page");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await page.screenshot({ path: `test-results/screenshots/workspace-${width}.png`, fullPage: true });
    await nav.getByRole("link", { name: "Pretest y postest", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Pretest y postest de investigación", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await nav.getByRole("link", { name: "Herramientas", exact: true }).click();
    await expect(page.getByRole("link", { name: /Sesiones históricas/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  }
});

test("historical review and PCDE routes stay outside the current teacher flow", async ({ page, context }) => {
  await teacherLogin(context);
  for (const path of ["/expert", "/admin/instruments", "/admin/cvi", "/admin/expert-progress", "/admin/analysis/pcde-cdec"]) {
    await page.goto(path);
    await expect(page).toHaveURL(path === "/expert" ? /\/participar$/ : /\/admin\/research$/);
  }
});

test("expert and administrator see their own workspace and unauthorized routes stay blocked", async ({ browser }) => {
  for (const role of ["expert", "superadmin"]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.addInitScript(record => localStorage.setItem("firebase:authUser:fake-api-key:[DEFAULT]", JSON.stringify(record)), roleAccounts[role]);
    const page = await context.newPage();
    await page.goto(role === "expert" ? "/expert" : "/admin");
    const nav = page.getByRole("navigation", { name: "Espacio de trabajo" });
    if (role === "expert") {
      await expect(page).toHaveURL(/\/participar$/);
      await expect(page.getByRole("heading", { name: "Entrar a mi actividad" })).toBeVisible();
      await page.goto("/admin/surveys");
      await expect(page.getByRole("heading", { name: "Sin permisos" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Crear sesión de encuesta" })).toHaveCount(0);
    } else {
      await expect(page.getByRole("heading", { name: "Panel de administración", exact: true })).toBeVisible();
      await page.getByRole("link", { name: "Administrar instituciones y permisos", exact: true }).click();
      await expect(nav.getByRole("link", { name: "Herramientas", exact: true })).toHaveAttribute("aria-current", "page");
    }
    await context.close();
  }
});

const familyKey = (code: string) => `survey:1:family-characterization:${code}`;
async function createFamilySession(page: Page, label: string) {
  const response = await page.request.post("/api/surveys", { headers: { authorization: `Bearer ${token}` }, data: { action: "create", data: { instId: "E2E", label, surveyId: "family-characterization" } } });
  expect(response.ok()).toBeTruthy(); return response.json();
}
async function familyResults(page: Page, sid: string) {
  const response = await page.request.post("/api/surveys", { headers: { authorization: `Bearer ${token}` }, data: { action: "results", data: { instId: "E2E", sid, surveyId: "family-characterization" } } });
  expect(response.ok()).toBeTruthy(); return response.json();
}

test("teacher creates and exports a family session separately from student sessions", async ({ page, context }) => {
  await teacherLogin(context); await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/admin"); await page.getByRole("link", { name: /Encuesta de familias Acompañamiento/ }).click();
  await page.getByLabel("Nombre de la sesión (sin nombres de personas)").fill("Familias docente local");
  await page.getByRole("button", { name: "Crear sesión de encuesta", exact: true }).click();
  await expect(page.getByText("Sesión creada.", { exact: false })).toBeVisible();
  const card = page.locator("main div.rounded-2xl").filter({ has: page.getByRole("heading", { name: "Familias docente local", exact: true }) });
  await card.getByRole("button", { name: "Copiar enlace" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText()); expect(link).toContain("/encuesta-familias/");
  await verifySessionQr(page, card, link);
  const access = await (await page.request.post("/api/participation/survey", { data: { action: "resolve", code: link.split("/").pop() } })).json();
  const sent = await page.request.post("/api/participation/survey", { data: { action: "submit", token: access.token, submission: { responseId: "b".repeat(32), versionId: familySurvey.versionId, participation: "yes", answers: { q24: { status: "answered", text: "=1+1" } } } } });
  expect(sent.ok()).toBeTruthy();
  await card.getByRole("button", { name: "Ver resultados" }).click();
  await expect(page.getByRole("region", { name: "Resultados de la encuesta" })).toBeFocused();
  await expect(page.getByText("1 respuestas consultadas.", { exact: false })).toBeVisible();
  const csvDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Exportar CSV", exact: true }).click();
  const csv = await readFile((await csvDownload).path().then ? await (await csvDownload).path() as string : "", "utf8");
  expect(csv).toContain("family-characterization-v1"); expect(csv).toContain("'=1+1");
  const jsonDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Exportar JSON y definición", exact: true }).click();
  const json = JSON.parse(await readFile(await (await jsonDownload).path() as string, "utf8"));
  expect(json.definition.id).toBe("family-characterization"); expect(json.responses[0].answers.q24.text).toBe("=1+1");
  await card.getByRole("button", { name: "Cerrar encuesta", exact: true }).click();
  await expect(card.getByRole("button", { name: "Abrir encuesta", exact: true })).toBeVisible();
  await expect(card.getByText("La sesión está cerrada.", { exact: false })).toBeVisible();
  await page.getByRole("navigation", { name: "Espacio de trabajo" }).getByRole("link", { name: "Encuesta estudiantil", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Encuesta de caracterización de estudiantes", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sesión docente local", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Familias docente local", exact: true })).toHaveCount(0);
});

for (const width of [390, 768, 1365]) test(`family survey source options, recovery and real receipt at ${width}px`, async ({ page, context }) => {
  await page.setViewportSize({ width, height: 900 });
  if (width === 768) { await teacherLogin(context); await page.goto("/admin/family-surveys"); await expect(page.getByRole("heading", { name: "Encuesta de caracterización de familias", exact: true })).toBeVisible(); }
  const s = await createFamilySession(page, `Familias ${width}`);
  const headers: string[] = [];
  page.on("request", request => { if (request.url().includes("/api/participation/survey")) headers.push(request.headers().authorization ?? "anonymous"); });
  await page.goto("/participar"); await page.getByLabel("Código de actividad", { exact: true }).fill(s.code.toLowerCase());
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/encuesta-familias/${s.code}$`));
  await expect(page.getByRole("heading", { name: familySurvey.title, exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Comenzar encuesta", exact: true }).click();
  const devices = page.getByRole("group", { name: familySurvey.questions[1].text, exact: true });
  await devices.getByRole("checkbox", { name: "Celular compartido.", exact: true }).check();
  await devices.getByRole("checkbox", { name: familySurvey.questions[1].options[7].label, exact: true }).check();
  await devices.getByLabel("Completa esta opción si deseas", { exact: true }).fill("Dispositivo compartido alternativo");
  await expect(page.getByText("Borrador guardado solo en este dispositivo.", { exact: false })).toBeVisible();
  await page.reload(); await page.getByRole("button", { name: "Continuar mi borrador", exact: true }).click();
  await expect(devices.getByRole("checkbox", { name: "Celular compartido.", exact: true })).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.screenshot({ path: `test-results/screenshots/family-${width}.png`, fullPage: true });
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByRole("group", { name: familySurvey.questions[6].text, exact: true }).getByRole("radio", { name: "Prefiero no responder", exact: true }).check();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByRole("group", { name: familySurvey.questions[14].text, exact: true }).getByRole("radio", { name: "No lo sé o prefiero no responder", exact: true }).check();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByRole("checkbox", { name: "Todos los anteriores.", exact: true }).check();
  await page.getByRole("textbox", { name: familySurvey.questions[23].text, exact: true }).fill("Orientación para conversar en familia");
  await page.getByRole("button", { name: "Revisar mis respuestas", exact: true }).click();
  await page.getByRole("button", { name: "Enviar encuesta", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Respuesta recibida", exact: true })).toBeVisible();
  await page.reload(); await expect(page.getByRole("heading", { name: "Respuesta recibida", exact: true })).toBeVisible();
  expect(headers.every(value => value === "anonymous")).toBe(true);
  const stored = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), familyKey(s.code));
  expect(Object.keys(stored)).toEqual(["receipt"]);
  expect(await page.evaluate(k => localStorage.getItem(k), key(s.code))).toBeNull();
  const result = await familyResults(page, s.sid);
  expect(result.responses).toHaveLength(1);
  expect(result.responses[0].answers.q02.optionIds).toHaveLength(2);
  expect(result.responses[0].answers.q01.status).toBe("omitted");
  expect(result.responses[0].answers.q07.status).toBe("declined");
  expect(result.responses[0].answers.q15.status).toBe("answered");
  expect(result.responses[0].answers.q23.optionIds).toEqual(["q23_o10"]);
  expect(result.responses[0]).not.toHaveProperty("uid");
});

test("family exit and withdrawal send nothing; closed sessions block new participation", async ({ page }) => {
  const s = await createFamilySession(page, "Retiro familiar");
  await page.goto(`/encuesta-familias/${s.code}`); await page.getByRole("button", { name: "Salir sin responder", exact: true }).click();
  await expect(page.getByText("No se enviaron respuestas.", { exact: false })).toBeVisible();
  await page.goto(`/encuesta-familias/${s.code}`); await page.getByRole("button", { name: "Comenzar encuesta", exact: true }).click();
  await page.getByRole("button", { name: "Retirarme sin enviar", exact: true }).click();
  expect(await page.evaluate(k => localStorage.getItem(k), familyKey(s.code))).toBeNull();
  expect((await familyResults(page, s.sid)).responses).toHaveLength(0);
  const close = await page.request.post("/api/surveys", { headers: { authorization: `Bearer ${token}` }, data: { action: "manage", data: { instId: "E2E", sid: s.sid, surveyId: "family-characterization", action: "state", isOpen: false } } });
  expect(close.ok()).toBe(true);
  await page.goto(`/encuesta-familias/${s.code}`); await expect(page.getByText("Esta encuesta está cerrada.", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Comenzar encuesta", exact: true })).toHaveCount(0);
});

test("family lost confirmation reuses the attempt after reload without duplicate responses", async ({ page }) => {
  const s = await createFamilySession(page, "Confirmación familiar");
  await page.goto(`/encuesta-familias/${s.code}`); await page.getByRole("button", { name: "Comenzar encuesta", exact: true }).click(); await goReview(page);
  let lost = false;
  await page.route("**/api/participation/survey", async route => { if (route.request().postDataJSON().action === "submit" && !lost) { lost = true; await route.fetch(); await route.abort("failed"); } else await route.continue(); });
  await page.getByRole("button", { name: "Enviar encuesta", exact: true }).dblclick();
  await expect(page.getByRole("alert").filter({ hasText: "No pudimos confirmar" })).toBeVisible();
  await page.reload(); await page.getByRole("button", { name: "Continuar mi borrador", exact: true }).click();
  await page.getByRole("button", { name: "Confirmar envío pendiente", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Respuesta recibida", exact: true })).toBeVisible();
  expect((await familyResults(page, s.sid)).responses).toHaveLength(1);
});

for (const mode of ["pre", "post"]) test(`new ${mode} session QR matches its link, survives reload and still requires a password`, async ({ page, context, browser }) => {
  await teacherLogin(context); await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin/sessions");
  await page.getByLabel("Institución", { exact: true }).selectOption("E2E");
  const label = `QR ${mode} local`;
  await page.getByLabel("Nombre de la sesión (opcional)").fill(label);
  await page.getByLabel("Momento de aplicación").selectOption(mode);
  await page.getByLabel("Contraseña de sesión", { exact: true }).fill("qr-local-password");
  await page.getByRole("button", { name: "Crear sesión", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Datos para entregar al grupo", exact: true })).toBeVisible();
  const access = page.getByRole("region", { name: `Acceso a ${label}`, exact: true }).first();
  await access.getByRole("button", { name: "Copiar enlace", exact: true }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/\/s\/E2E\/S_/);
  const description = await (await page.request.post("/api/participation/legacy", { data: { action:"describe",instId:"E2E",sid:link.split("/").pop() } })).json();
  expect(description.session.analysisMode).toBe("independent");
  await verifySessionQr(page, access, link);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `test-results/screenshots/qr-${mode}-390.png`, fullPage: true });
  await page.reload();
  const restored = page.getByRole("region", { name: `Acceso a ${label}`, exact: true });
  await expect(restored.getByRole("img", { name: `QR para ${label}`, exact: true })).toBeVisible();
  const participantContext = await browser.newContext();
  const participant = await participantContext.newPage();
  await participant.goto(link);
  await expect(participant.getByRole("heading", { name: "Ingresar a la sesión", exact: true })).toBeVisible();
  await participant.locator('input[type="password"]').fill("wrong-password");
  await participant.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(participant.getByRole("heading", { name: "Ingresar a la sesión", exact: true })).toBeVisible();
  await participant.locator('input[type="password"]').fill("qr-local-password");
  await participant.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(participant.getByRole("heading", { name: "Ingresar a la sesión", exact: true })).toHaveCount(0);
  await participantContext.close();
});

async function createUnit(page: Page, label: string) {
  const response = await page.request.post("/api/units", { headers: { authorization: `Bearer ${token}` }, data: { action: "create", data: { instId: "E2E", unitId: "decisions", label } } });
  expect(response.ok()).toBeTruthy(); return response.json();
}
async function unitResults(page: Page, sid: string) {
  const response = await page.request.post("/api/units", { headers: { authorization: `Bearer ${token}` }, data: { action: "results", data: { instId: "E2E", unitId: "decisions", sid } } });
  expect(response.ok()).toBeTruthy(); return response.json();
}
async function playUnitToReflection(page: Page) {
  await page.getByRole("button", { name: "Comenzar unidad", exact: true }).click();
  await page.getByRole("button", { name: "Comenzar la experiencia", exact: true }).click();
  await page.getByRole("radio", { name: /Voz femenina/ }).check();
  await page.getByRole("button", { name: "Leer transcripción", exact: true }).click();
  await expect(page.getByText("Transcripción completa", { exact: true })).toBeVisible();
  await page.getByPlaceholder("Quiero recordar que…", { exact: true }).fill("Quiero escuchar antes de compartir una imagen.");
  await page.getByRole("button", { name: /Entrar a la historia/ }).click();
  await page.getByRole("button", { name: activityStory.stages.initial.options[0].label, exact: true }).click();
  await page.getByRole("button", { name: "Continuar con nueva información", exact: true }).click();
  await page.getByRole("radio", { name: "Sí", exact: true }).check();
  await page.getByRole("button", { name: "Escuchar a Andrés", exact: true }).click();
  await page.getByRole("button", { name: "Escuchar a Samuel", exact: true }).click();
  await page.getByRole("button", { name: "Tomar una segunda decisión", exact: true }).click();
  await page.getByRole("button", { name: activityStory.stages.second.options[0].label, exact: true }).click();
  await page.getByRole("button", { name: "Revisar mi plan antes de cerrar", exact: true }).click();
  await page.getByRole("button", { name: activityStory.stages.review.options[0].label, exact: true }).click();
  await page.getByRole("button", { name: "Ir a mi ruta de decisión", exact: true }).click();
  await page.locator('input[name="studentCode"]').fill("UNIDAD-01");
  for (const field of ["mainProblem", "keyConsequence", "finalDecision", "justification", "changeReason"]) await page.locator(`textarea[name="${field}"]`).fill("Escucharía a Andrés y pediría apoyo para cuidar su privacidad y la convivencia del grupo.");
  await page.getByRole("checkbox", { name: "Andrés", exact: true }).check();
  await page.locator('input[name="changedDecision"][value="Sí"]').check();
}

test("unit administration directs teachers to the OVA and rejects new unit sessions", async ({ page, context }) => {
  await teacherLogin(context);
  await page.goto("/admin");
  await expect(page.getByRole("link", { name: "Unidades didácticas" })).toHaveCount(0);
  await page.goto("/admin/units");
  await expect(page).toHaveURL(/\/admin\/ova$/);
  const response = await page.request.post("/api/units", { headers: { authorization: `Bearer ${token}` }, data: { action: "create", data: { instId: "E2E", label: "No crear", unitId: "decisions" } } });
  expect(response.status()).toBe(409);
});

test.skip("teacher creates a unit session with QR, examines resources and closes participation", async ({ page, context }) => {
  await teacherLogin(context); await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/admin/units");
  await page.getByLabel("Nombre de la sesión (sin nombres de personas)", { exact: true }).fill("Unidad docente local");
  await page.getByRole("button", { name: "Crear sesión de unidad", exact: true }).click();
  await expect(page.getByText("Sesión de unidad creada.", { exact: false })).toBeVisible();
  const card = page.locator("main div.rounded-2xl").filter({ has: page.getByRole("heading", { name: "Unidad docente local", exact: true }) });
  await card.getByRole("button", { name: "Copiar enlace", exact: true }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText()); expect(link).toContain("/unidad/");
  await verifySessionQr(page, card, link);
  await card.getByRole("button", { name: "Cerrar unidad", exact: true }).click();
  await page.goto(link); await expect(page.getByText("Esta sesión de unidad está cerrada.", { exact: true })).toBeVisible();
  await page.goto("/admin/units/que-harias-tu");
  await page.getByRole("button", { name: "Recursos sin conexión", exact: true }).click();
  await expect(page.getByText("El último cambio del mural", { exact: false }).first()).toBeVisible();
  expect((await page.request.get("/units/decisions/v1/audio/decidir-tambien-es-convivir-Voz-Femenina.mp3")).ok()).toBeTruthy();
  expect((await page.request.get("/units/decisions/v1/audio/decidir-tambien-es-convivir-Voz-Masculina.mp3")).ok()).toBeTruthy();
  const transcriptDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Descargar transcripción", exact: true }).click();
  expect(await readFile(await (await transcriptDownload).path() as string, "utf8")).toContain("Antes de decidir");
  await page.getByRole("button", { name: "Preparar actividad de la sesión 3", exact: true }).click();
  await expect(page.locator(".print-document")).toBeVisible();
  await expect(page.getByRole("button", { name: "Imprimir o guardar como PDF", exact: true })).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header.platform-chrome")).toBeHidden();
  await expect(page.locator(".print-toolbar")).toBeHidden();
  await expect(page.locator(".print-document")).toBeVisible();
  const pdf = await page.pdf({ path: "test-results/screenshots/unit-session-3.pdf", preferCSSPageSize: true, printBackground: true });
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
});

for (const width of [390, 768, 1365]) test.skip(`unit route, draft recovery, Firebase receipt and results at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const session = await createUnit(page, `Unidad ${width}`);
  const headers: string[] = [];
  page.on("request", request => { if (request.url().includes("/api/participation/unit")) headers.push(request.headers().authorization ?? "anonymous"); });
  await page.goto("/participar"); await page.getByLabel("Código de actividad", { exact: true }).fill(session.code.toLowerCase());
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/unidad/${session.code}$`));
  await playUnitToReflection(page);
  await page.getByRole("button", { name: "Guardar avance ahora", exact: true }).click();
  await expect(page.getByText("Avance guardado en el servidor.", { exact: true })).toBeVisible();
  await page.reload(); await page.getByRole("button", { name:"Continuar mi recorrido",exact:true }).click(); await expect(page.locator('input[name="studentCode"]')).toHaveValue("UNIDAD-01");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator(".didactic-experience").screenshot({ path: `test-results/screenshots/unit-reflection-${width}.png` });
  await page.getByRole("button", { name: "Finalizar mi recorrido", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Terminaste la historia. Tus razones también cuentan.", exact: true })).toBeVisible();
  await page.reload(); await page.getByRole("button", { name:"Continuar mi recorrido",exact:true }).click(); await expect(page.getByRole("heading", { name: "Terminaste la historia. Tus razones también cuentan.", exact: true })).toBeVisible();
  const results = await unitResults(page, session.sid);
  expect(results.session.startedCount).toBe(1); expect(results.session.completedCount).toBe(1);
  expect(results.runs).toHaveLength(1); expect(results.runs[0].progress.perspectivesViewed).toEqual(["andres", "samuel"]);
  expect(results.runs[0].progress.reflection.studentCode).toBe("UNIDAD-01");
  expect(headers.every(header => header === "anonymous")).toBe(true);
  expect(results.runs[0]).not.toHaveProperty("resumeSecret");
});

test.skip("unit conflicting draft recovers the latest server revision without exposing its recovery secret", async ({ page }) => {
  const session = await createUnit(page, "Unidad conflicto");
  await page.goto(`/unidad/${session.code}`);
  await page.getByRole("button", { name: "Comenzar unidad", exact: true }).click();
  await expect(page.getByRole("button", { name: "Comenzar la experiencia", exact: true })).toBeVisible();
  const stored = await page.evaluate(code => JSON.parse(localStorage.getItem(`unit:1:${code}`)!), session.code);
  const resume = await page.request.post("/api/participation/unit", { data: { action: "resume", code: session.code, participantId: stored.participantId, resumeSecret: stored.resumeSecret } });
  expect(resume.ok()).toBeTruthy(); const admission = await resume.json();
  const progress = { ...stored.progress, screen: "audio", highestStep: 1, audioIdea: "Primera versión del servidor." };
  const first = await page.request.post("/api/participation/unit", { data: { action: "save", token: admission.token, data: { operationId: "c".repeat(32), revision: 0, progress, complete: false } } });
  expect(first.ok()).toBeTruthy();
  await page.getByRole("button", { name: "Comenzar la experiencia", exact: true }).click();
  await page.getByRole("button", { name: "Guardar avance ahora", exact: true }).click();
  await expect(page.getByRole("button", { name: "Continuar desde el servidor", exact: true })).toBeVisible();
  const latest = await page.request.post("/api/participation/unit", { data: { action: "save", token: admission.token, data: { operationId: "d".repeat(32), revision: 1, progress: { ...progress, audioIdea: "Escucho el avance más reciente." }, complete: false } } });
  expect(latest.ok()).toBeTruthy();
  const download = page.waitForEvent("download"); await page.getByRole("button", { name: "Descargar mi borrador", exact: true }).click();
  const draft = await readFile(await (await download).path() as string, "utf8");
  expect(draft).not.toContain("resumeSecret"); expect(draft).not.toContain(stored.resumeSecret);
  await page.getByRole("button", { name: "Continuar desde el servidor", exact: true }).click();
  await expect(page.getByPlaceholder("Quiero recordar que…", { exact: true })).toHaveValue("Escucho el avance más reciente.");
  await page.getByRole("button", { name: "Guardar avance ahora", exact: true }).click();
  await expect(page.getByText("Avance guardado en el servidor.", { exact: true })).toBeVisible();
  const results = await unitResults(page, session.sid);
  expect(results.runs).toHaveLength(1); expect(results.runs[0].revision).toBe(3);
});

test.skip("unit lost completion acknowledgement retries once and teacher exports scoped evidence", async ({ page, context }) => {
  const session = await createUnit(page, "Unidad confirmación");
  await page.goto(`/unidad/${session.code}`); await playUnitToReflection(page);
  let lost = false;
  await page.route("**/api/participation/unit", async route => { const body = route.request().postDataJSON(); if (body.action === "save" && body.data.complete && !lost) { lost = true; await route.fetch(); await route.abort("failed"); } else await route.continue(); });
  await page.getByRole("button", { name: "Finalizar mi recorrido", exact: true }).click();
  await expect(page.getByRole("button", { name: "Confirmar finalización pendiente", exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name:"Continuar mi recorrido",exact:true }).click();
  await expect(page.getByRole("heading", { name: "Terminaste la historia. Tus razones también cuentan.", exact: true })).toBeVisible();
  expect((await unitResults(page, session.sid)).session.completedCount).toBe(1);
  await teacherLogin(context); await page.goto("/admin/units");
  const card = page.locator("main div.rounded-2xl").filter({ has: page.getByRole("heading", { name: "Unidad confirmación", exact: true }) });
  await card.getByRole("button", { name: "Ver progreso y resultados", exact: true }).click();
  await expect(page.getByRole("region", { name: "Resultados de la unidad", exact: true })).toBeFocused();
  const download = page.waitForEvent("download"); await page.getByRole("button", { name: "Exportar CSV de unidad", exact: true }).click();
  const csv = await readFile(await (await download).path() as string, "utf8");
  expect(csv).toContain("decisions-v1"); expect(csv).toContain("UNIDAD-01"); expect(csv).not.toContain("resumeSecret");
});

test.skip("unit recovery hides another person's answers and clearing local access keeps the saved run", async ({ page }) => {
  const session = await createUnit(page, "UX equipo compartido");
  await page.goto(`/unidad/${session.code}`); await playUnitToReflection(page);
  await page.getByRole("button", { name:"Guardar avance ahora",exact:true }).click();
  await expect(page.getByText("Avance guardado en el servidor.", { exact:true })).toBeVisible();
  const original = await unitResults(page, session.sid);
  let starts = 0;
  page.on("request", r => { if (r.url().endsWith("/api/participation/unit") && ["start", "resume"].includes(r.postDataJSON()?.action)) starts++; });
  await page.reload();
  await expect(page.getByRole("heading", { name:"Hay un recorrido guardado en este equipo",exact:true })).toBeVisible();
  expect(starts).toBe(0); await expect(page.locator('input[name="studentCode"]')).toHaveCount(0);
  await page.setViewportSize({ width:320,height:900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path:"test-results/screenshots/ux-unit-recovery-320.png",fullPage:true });
  await page.getByRole("button", { name:"Borrar copia local",exact:true }).click();
  await expect(page.getByText("Lo recibido en el servidor permanece guardado.", { exact:false })).toBeVisible();
  await page.getByRole("button", { name:"Conservar la copia",exact:true }).click();
  expect(await page.evaluate(code => !!localStorage.getItem(`unit:1:${code}`), session.code)).toBe(true);
  await page.getByRole("button", { name:"Borrar copia local",exact:true }).click();
  await page.getByRole("button", { name:"Borrar copia local y preparar equipo",exact:true }).click();
  await expect(page.getByRole("button", { name:"Comenzar unidad",exact:true })).toBeVisible();
  expect(await page.evaluate(code => localStorage.getItem(`unit:1:${code}`), session.code)).toBeNull();
  expect((await unitResults(page, session.sid)).runs).toEqual(original.runs);
  await page.getByRole("button", { name:"Comenzar unidad",exact:true }).click();
  await expect(page.getByRole("button", { name:"Comenzar la experiencia",exact:true })).toBeVisible();
  const next = await unitResults(page, session.sid); expect(next.runs).toHaveLength(2);
  expect(new Set(next.runs.map((r: { participantId:string }) => r.participantId)).size).toBe(2);
});

test("pre/post works with Enter, announces selection and restores only after choosing ownership", async ({ page }) => {
  await page.setViewportSize({ width:320,height:900 }); await page.goto("/s/E2E/PRIVATE_pre");
  await page.getByLabel("Contraseña", { exact:true }).fill("password"); await page.getByLabel("Contraseña", { exact:true }).press("Enter");
  const answer = page.getByRole("button", { name:"Nunca",exact:true }); await answer.click();
  await expect(answer).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path:"test-results/screenshots/ux-prepost-320.png",fullPage:true });
  await page.reload(); await expect(page.getByRole("heading", { name:"Hay un envío o borrador en este equipo",exact:true })).toBeVisible();
  await expect(answer).toHaveCount(0);
  await page.getByRole("button", { name:"Continuar mi borrador",exact:true }).click();
  await expect(answer).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name:"Borrar progreso (este dispositivo)",exact:true }).click();
  await page.getByRole("button", { name:"Borrar copia local",exact:true }).click();
  await page.getByRole("button", { name:"Borrar copia local y preparar equipo",exact:true }).click();
  await expect(page.getByRole("heading", { name:"Ingresar a la sesión",exact:true })).toBeVisible();
  expect(await page.evaluate(k => sessionStorage.getItem(k), studentAccessProofKey("E2E", "PRIVATE_pre"))).toBeNull();
});

test("discarding an unconfirmed survey copy does not delete an already received response", async ({ page }) => {
  const session = await createSession(page, "UX copia pendiente");
  await page.goto(`/encuesta/${session.code}`); await page.getByRole("button", { name:studentSurvey.participation.yes,exact:true }).click(); await goReview(page);
  let lost = false;
  await page.route("**/api/participation/survey", async route => { if (route.request().postDataJSON().action === "submit" && !lost) { lost = true; await route.fetch(); await route.abort("failed"); } else await route.continue(); });
  await page.getByRole("button", { name:"Enviar encuesta",exact:true }).click(); await expect(page.getByRole("alert")).toBeVisible();
  await page.reload(); await page.getByRole("button", { name:"Borrar copia local",exact:true }).click();
  await expect(page.getByText(/Pudo haber llegado al servidor/)).toBeVisible();
  await page.getByRole("button", { name:"Borrar copia local y preparar equipo",exact:true }).click();
  expect(await page.evaluate(k => localStorage.getItem(k), key(session.code))).toBeNull();
  const result = await (await page.request.post("/api/surveys", { headers:{ authorization:`Bearer ${token}` },data:{ action:"results",data:{ instId:"E2E",sid:session.sid } } })).json();
  expect(result.responses).toHaveLength(1); expect(result.session.responseCount).toBe(1);
});

for (const path of ["/admin/surveys", "/admin/family-surveys"]) test(`failed session list offers a retry instead of an empty result at ${path}`, async ({ page, context }) => {
  await teacherLogin(context);
  const endpoint = "**/api/surveys"; let failed = false;
  await page.route(endpoint, async route => { const body = route.request().postDataJSON(); if (body.action === "manage" && body.data.action === "list" && !failed) { failed = true; await route.fulfill({ status:503,contentType:"application/json",body:JSON.stringify({ code:"configuration",message:"Consulta temporalmente no disponible." }) }); } else await route.continue(); });
  await page.goto(path); await expect(page.getByRole("heading", { name:"No se pudieron consultar las sesiones",exact:true })).toBeVisible();
  await expect(page.getByText(/Aún no hay sesiones/)).toHaveCount(0);
  const summary = page.getByRole("region", { name: "Resumen de las sesiones mostradas" });
  await expect(summary.getByText("—", { exact:true })).toHaveCount(3);
  await page.getByRole("button", { name:"Reintentar carga",exact:true }).click();
  await expect(page.getByRole("heading", { name:"No se pudieron consultar las sesiones",exact:true })).toHaveCount(0);
  await expect(page.getByRole("button", { name:"Reintentar carga",exact:true })).toHaveCount(0);
});

test("unauthorized accounts can leave the restricted space and role homes stay usable at 320px", async ({ browser }) => {
  for (const role of ["unassigned", "malformed", "expert", "superadmin"]) {
    const context = await browser.newContext({ viewport:{ width:320,height:900 } });
    await context.addInitScript(record => localStorage.setItem("firebase:authUser:fake-api-key:[DEFAULT]", JSON.stringify(record)), roleAccounts[role]);
    const page = await context.newPage(); await page.goto("/admin/ova");
    if (role !== "superadmin") {
      await expect(page.getByRole("heading", { name:"Sin permisos",exact:true })).toBeVisible();
      const exit = page.getByRole("link", { name:"Participar con un código",exact:true }); await expect(exit).toBeVisible();
      if (role === "expert") { await expect(page.getByRole("link", { name:"Volver a mi revisión",exact:true })).toHaveCount(0); await exit.click(); await expect(page.getByRole("heading", { name:"Entrar a mi actividad",exact:true })).toBeVisible(); }
    } else { await page.goto("/admin"); await expect(page.getByRole("heading", { name:"Panel de administración",exact:true })).toBeVisible(); }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path:`test-results/screenshots/ux-${role}-320.png`,fullPage:true }); await context.close();
  }
});

test("institution permissions use clear labels and hide historical expert invitations", async ({ page, context, browser }) => {
  await context.addInitScript(record => localStorage.setItem("firebase:authUser:fake-api-key:[DEFAULT]", JSON.stringify(record)), roleAccounts.superadmin);
  await page.setViewportSize({ width:320,height:900 }); await page.goto("/admin/institutions");
  const notice = page.locator("main > .platform-card").first().getByRole("status");
  await expect(page.getByRole("heading", { name:"Instituciones y permisos",exact:true })).toBeVisible();
  await expect(page.getByText("Permisos incompletos. Revisa los perfiles y las instituciones antes de guardar.", { exact:true })).toBeVisible();
  await page.getByLabel("Código de institución", { exact:true }).fill("INVALID/ID");
  await page.getByLabel("Código de institución", { exact:true }).press("Enter");
  await expect(notice).toHaveText("Escribe un código de institución con letras, números, guion o guion bajo.");
  await page.getByLabel("Código de institución", { exact:true }).fill("UX_PHASE7");
  await page.getByLabel("Nombre (opcional)", { exact:true }).fill("Institución UX local");
  await page.getByLabel("Nombre (opcional)", { exact:true }).press("Enter");
  await expect(notice).toHaveText("Institución guardada.");
  const db = getFirestore(getApp("browser-fixtures"));
  expect((await db.doc("institutions/UX_PHASE7").get()).data()?.name).toBe("Institución UX local");
  await page.getByLabel("Correo de la cuenta Google", { exact:true }).fill("correo-incompleto");
  await page.getByLabel("Correo de la cuenta Google", { exact:true }).press("Enter");
  await expect(notice).toHaveText("Escribe un correo válido para la cuenta autorizada.");
  await page.getByLabel("Correo de la cuenta Google", { exact:true }).fill("ux-teacher@example.test");
  await page.getByRole("checkbox", { name:"Docente",exact:true }).uncheck();
  await page.getByRole("button", { name:"Guardar permisos",exact:true }).click();
  await expect(notice).toHaveText("Selecciona al menos un perfil de acceso.");
  await expect(page.getByRole("checkbox", { name:"Experto",exact:true })).toHaveCount(0);
  await page.getByRole("checkbox", { name:"Docente",exact:true }).check();
  await page.getByRole("button", { name:"Guardar permisos",exact:true }).click();
  await expect(notice).toHaveText("Asigna al menos una institución con un código válido.");
  await page.getByLabel("Códigos de institución (separados por coma)", { exact:true }).fill("UX_PHASE7");
  await page.getByLabel("Códigos de institución (separados por coma)", { exact:true }).press("Enter");
  await expect(notice).toHaveText("Permisos actualizados.");
  expect((await db.doc("role_grants/ux-teacher@example.test").get()).data()).toEqual({ roles:["teacher"],institutionIds:["UX_PHASE7"] });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path:"test-results/screenshots/ux-institutions-320.png",fullPage:true });

  const teacherContext = await browser.newContext({ viewport:{ width:390,height:900 } }); await teacherLogin(teacherContext);
  const teacher = await teacherContext.newPage(); await teacher.goto("/admin/institutions");
  await expect(teacher.getByRole("heading", { name:"Funcionalidad histórica no disponible",exact:true })).toBeVisible();
  await expect(teacher.getByLabel("Código de institución", { exact:true })).toHaveCount(0);
  await expect(teacher.getByRole("checkbox")).toHaveCount(0);
  await expect(teacher.getByRole("button", { name:"Registrar experto",exact:true })).toHaveCount(0);
  expect(await teacher.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await teacherContext.close();
});
