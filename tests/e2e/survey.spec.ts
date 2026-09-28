import { test, expect, type Page, type BrowserContext } from "@playwright/test";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { FieldValue } from "firebase-admin/firestore";
import { createHash } from "node:crypto";
import { canonical } from "../../src/lib/contracts";
import { getAuth } from "firebase-admin/auth";
import { mkdir, readFile } from "node:fs/promises";
import { studentSurvey } from "../../src/lib/surveys/definition";
import familySurvey from "../../src/data/family-characterization.v1.json";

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
  for (const role of ["expert", "superadmin"]) {
    const email = `${role}@example.test`;
    const account = await fixtureUser(auth, email);
    await db.doc(`role_grants/${email}`).set({ roles: [role], institutionIds: ["E2E"] });
    const signedIn = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password: "local-only-password", returnSecureToken: true }) });
    const credentials = await signedIn.json();
    roleAccounts[role] = { ...authRecord, uid: account.uid, email, stsTokenManager: { refreshToken: credentials.refreshToken, accessToken: credentials.idToken, expirationTime: Date.now() + 3600000 } };
  }
  const snapshot={id:"applied",instId:"E2E",sid:"LEGACY",status:"frozen",cycle:"45",mode:"pre",dilemmaForm:"A",cdecVersion:"short",validationThreshold:50,source:{cdec:"base-fallback",dilemmas:"disabled"},modules:{cdec:{scale:"likert4",items:[{id:"T1",text:"Pregunta local para comprobar recepción."}]}},itemCounts:{cdec:1,dilemmas:0,pcde:0}};
  const hash=createHash("sha256").update(canonical(snapshot)).digest("hex");
  await db.doc("institutions/E2E/sessions/LEGACY").set({instId:"E2E",sid:"LEGACY",cycle:"45",mode:"pre",dilemmaForm:"A",cdecVersion:"short",enableCdec:true,enableDilemmas:false,enablePcde:false,isOpen:true,passwordSalt:"salt",passwordHash:createHash("sha256").update("salt:password").digest("hex"),instrumentSnapshotId:"applied",instrumentSnapshotHash:hash,createdAt:FieldValue.serverTimestamp()});
  await db.doc("institutions/E2E/sessions/LEGACY/instrument_snapshots/applied").set({...snapshot,hash});
  for(const sid of ["FILTER_ONE","FILTER_TWO"]) await db.doc(`institutions/E2E/sessions/${sid}`).set({instId:"E2E",sid,cycle:"45",mode:"pre",cdecVersion:"short",createdAt:FieldValue.serverTimestamp()});
  for(let i=0;i<3;i++) await db.doc(`institutions/E2E/submissions/filter_${i}`).set({instId:"E2E",sid:i===0?"FILTER_ONE":"FILTER_TWO",attemptId:`att_filter_${i}`,anonId:`anon_filter_${i}`,cycle:"45",mode:"pre",cdecVersion:"short",payload:{},createdAt:FieldValue.serverTimestamp()});
  await mkdir("test-results/screenshots",{recursive:true});
});
async function teacherLogin(context:BrowserContext){await context.addInitScript(record=>localStorage.setItem("firebase:authUser:fake-api-key:[DEFAULT]",JSON.stringify(record)),authRecord);}
async function createSession(page:Page,label:string){const r=await page.request.post("/api/surveys",{headers:{authorization:`Bearer ${token}`},data:{action:"create",data:{instId:"E2E",label}}});expect(r.ok()).toBeTruthy();return r.json();}
async function goReview(page:Page){for(let n=0;n<3;n++)await page.getByRole("button",{name:"Continuar",exact:true}).click();await page.getByRole("button",{name:"Revisar mis respuestas",exact:true}).click();}
test("teacher creates, copies access, sees real results/exports and closes",async({page,context})=>{
  await teacherLogin(context);await context.grantPermissions(["clipboard-read","clipboard-write"]);await page.goto("/admin");await page.getByRole("link",{name:/Encuesta de estudiantes Caracterización/}).click();
  await page.getByLabel("Nombre de la sesión (sin nombres de estudiantes)").fill("Sesión docente local");await page.getByRole("button",{name:"Crear sesión de encuesta"}).click();await expect(page.getByText("Sesión creada.",{exact:false})).toBeVisible();
  const card=page.locator("main div.rounded-2xl").filter({has:page.getByRole("heading",{name:"Sesión docente local",exact:true})});await card.getByRole("button",{name:"Copiar enlace"}).click();const link=await page.evaluate(()=>navigator.clipboard.readText());expect(link).toContain("/encuesta/");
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
  await page.getByRole("button",{name:"Nunca",exact:true}).click();await page.getByRole("button",{name:"Revisar y enviar",exact:true}).click();await page.getByRole("button",{name:"Enviar respuestas",exact:true}).click();await expect(page.getByRole("heading",{name:"Envío pendiente de confirmación"})).toBeVisible();await page.reload();await expect(page.getByRole("heading",{name:"Este dispositivo ya envió esta sesión"})).toBeVisible();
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
    await nav.getByRole("link", { name: "Sesiones pre/post", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Sesiones pre/post", exact: true })).toBeVisible();
    await page.getByLabel("Institución", { exact: true }).selectOption("E2E");
    await expect(page.getByText("Código: LEGACY", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Identificador interno")).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await nav.getByRole("link", { name: "Herramientas", exact: true }).click();
    await expect(page.getByRole("link", { name: "Invitar expertos", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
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
      await expect(nav.getByRole("link", { name: "Mi revisión", exact: true })).toHaveAttribute("aria-current", "page");
      await expect(nav.getByRole("link", { name: "Encuesta estudiantil", exact: true })).toHaveCount(0);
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
