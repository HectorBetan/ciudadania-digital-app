import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { initializeTestEnvironment, assertFails, assertSucceeds, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, collectionGroup, doc, getDoc, getDocs, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { adminDb, adminAuth } from "@/server/firebaseAdmin";
import { createSurveySession, resolveSurvey, receiveSurvey, manageSurveySessions, surveyResults } from "@/server/surveys";
import { admitLegacy, describeLegacy, receiveLegacy } from "@/server/legacy";
import { saveOrRecalculateReview } from "@/server/reviews";
import { authenticate, type Actor } from "@/server/authorization";
import { studentSurvey } from "@/lib/surveys/definition";
import familySurvey from "@/data/family-characterization.v1.json";
import { digest } from "@/server/tokens";
import { POST as surveyRoute } from "@/app/api/participation/survey/route";
import { POST as adminRoute } from "@/app/api/surveys/route";
const projectId="demo-ciudadania-phase2a";
const teacher:Actor={email:"teacher@example.test",grant:{roles:["teacher"],institutionIds:["A"]}};
const outsider:Actor={email:"outside@example.test",grant:{roles:["teacher"],institutionIds:["B"]}};
const expert:Actor={email:"expert@example.test",grant:{roles:["expert"],institutionIds:["A"]}};
let env:RulesTestEnvironment;
const client=(email?:string)=> email ? env.authenticatedContext(email,{email,email_verified:true}).firestore() : env.unauthenticatedContext().firestore();
const surveyBody=(id="a".repeat(32))=>({responseId:id,versionId:studentSurvey.versionId,participation:"yes",answers:{q23:{status:"answered",text:"Una idea"}}});
beforeAll(async()=>{
  if (process.env.FIRESTORE_EMULATOR_HOST!=="127.0.0.1:8080" || process.env.FIREBASE_AUTH_EMULATOR_HOST!=="127.0.0.1:9099") throw Error("Tests require both local emulators; production is prohibited");
  process.env.FIREBASE_ADMIN_PROJECT_ID=projectId;process.env.PARTICIPATION_SECRET="emulator-test-secret-at-least-thirty-two-characters";
  env=await initializeTestEnvironment({projectId,firestore:{host:"127.0.0.1",port:8080,rules:readFileSync("firestore.rules","utf8")}});
  await env.clearFirestore(); const db=adminDb();
  for(const actor of [teacher,outsider,expert,{email:"super@example.test",grant:{roles:["superadmin"],institutionIds:[]}}]) await db.doc(`role_grants/${actor.email}`).set(actor.grant);
  for(const inst of ["A","B"]) {await db.doc(`institutions/${inst}`).set({name:inst});await db.doc(`institutions/${inst}/sessions/OLD`).set({instId:inst,sid:"OLD",passwordHash:"private",resetToken:"private",ethicsControl:{notes:"private"}});await db.doc(`institutions/${inst}/submissions/old`).set({sid:"OLD"});await db.doc(`institutions/${inst}/survey_sessions/old/responses/old`).set({answers:{}});}
},30000);
afterAll(async()=>{await env?.cleanup();});
describe("Firestore security boundary",()=>{
  it("denies all direct public reads/listings/writes of private collections",async()=>{
    const db=client();for(const path of ["institutions/A/sessions/OLD","institutions/A/submissions/old","institutions/A/survey_sessions/old/responses/old","role_grants/teacher@example.test","institutions/A/settings/instrument","access_codes/ABC"]) await assertFails(getDoc(doc(db,path)));
    for(const path of ["institutions/A/submissions","institutions/A/survey_sessions/old/responses","institutions/A/sessions"]) await assertFails(getDocs(collection(db,path)));
    await assertFails(setDoc(doc(db,"institutions/A/submissions/new"),{anything:true}));await assertFails(setDoc(doc(db,"survey_definitions/student-characterization/versions/v1"),{}));await assertFails(updateDoc(doc(db,"institutions/A/sessions/OLD"),{isOpen:true}));
  });
  it("restricts teachers by institution and keeps superadmin reads",async()=>{
    const db=client(teacher.email);await assertSucceeds(getDoc(doc(db,"institutions/A/submissions/old")));await assertFails(getDoc(doc(db,"institutions/B/submissions/old")));await assertFails(getDocs(collection(db,"institutions/B/survey_sessions/old/responses")));await assertSucceeds(getDoc(doc(client("super@example.test"),"institutions/B/submissions/old")));await assertFails(setDoc(doc(db,"institutions/A/submissions/new"),{}));
  });
  it("allows only new expert grants within membership; no overwrite/escalation",async()=>{
    const db=client(teacher.email);await assertSucceeds(setDoc(doc(db,"role_grants/newexpert@example.test"),{roles:["expert"],institutionIds:["A"]}));
    for(const email of [teacher.email,"super@example.test",expert.email]) await assertFails(setDoc(doc(db,`role_grants/${email}`),{roles:["expert"],institutionIds:["A"]}));
    await assertFails(setDoc(doc(db,"role_grants/cross@example.test"),{roles:["expert"],institutionIds:["B"]}));await assertFails(setDoc(doc(db,"role_grants/admin2@example.test"),{roles:["superadmin"],institutionIds:["A"]}));
    await assertSucceeds(setDoc(doc(client("super@example.test"),"role_grants/admin2@example.test"),{roles:["teacher"],institutionIds:["B"]}));
  });
  it("denies experts private responses and arbitrary reviews/aggregates",async()=>{
    const db=client(expert.email);await assertFails(getDoc(doc(db,"institutions/A/submissions/old")));await assertSucceeds(getDocs(collection(db,"institutions/A/instrument_items")));await assertFails(setDoc(doc(db,"institutions/A/expert_reviews/fake"),{expertEmail:"someone@example.test"}));await assertFails(setDoc(doc(client(teacher.email),"institutions/A/instrument_items/fake"),{instId:"A",validation:{percent:100}}));
  });
  it("freezes session and snapshot atomically and denies replacements",async()=>{
    const db=client(teacher.email),parent=doc(db,"institutions/A/sessions/FROZEN"),snapshot=doc(parent,"instrument_snapshots/applied");
    const batch=writeBatch(db);batch.set(parent,{instId:"A",sid:"FROZEN",analysisMode:"independent",instrumentSnapshotId:"applied",instrumentSnapshotHash:"hash"});batch.set(snapshot,{instId:"A",sid:"FROZEN",hash:"hash"});await assertSucceeds(batch.commit());
    await assertFails(updateDoc(parent,{analysisMode:"paired"}));
    await assertFails(setDoc(snapshot,{instId:"A",sid:"FROZEN",hash:"different"}));await assertFails(updateDoc(parent,{instrumentSnapshotHash:"different"}));await assertSucceeds(updateDoc(parent,{isOpen:false}));
    await assertFails(setDoc(doc(db,"institutions/A/sessions/ORPHAN"),{instId:"A",sid:"ORPHAN",instrumentSnapshotId:"applied",instrumentSnapshotHash:"hash"}));
  });
});
describe("Real survey persistence through Admin SDK",()=>{
  it("issues six-character survey codes and keeps older fourteen-character links valid", async () => {
    const s = await createSurveySession(teacher, { instId: "A", label: "Acceso anterior" });
    expect(s.code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    const oldCode = "ABCDEF01234567";
    const db = adminDb();
    await db.doc(`access_codes/${oldCode}`).set({ type: "student_characterization", instId: "A", sid: s.sid });
    await db.doc(`access_codes/${s.code}`).delete();
    await db.doc(`institutions/A/survey_sessions/${s.sid}`).update({ code: oldCode });
    expect((await resolveSurvey(oldCode)).session.sid).toBe(s.sid);
  });
  it.each(["student-characterization", "family-characterization"])("deletes only a closed confirmed %s session and nested responses", async surveyId => {
    const s = await createSurveySession(teacher, { instId: "A", label: "Eliminar prueba", surveyId });
    const ref = adminDb().doc(`institutions/A/survey_sessions/${s.sid}`);
    await ref.collection("responses").doc("synthetic").set({ status: "complete" });
    await expect(manageSurveySessions(outsider, { action: "delete_session", instId: "A", sid: s.sid, surveyId, confirmation: s.code })).rejects.toMatchObject({ status: 403 });
    await expect(manageSurveySessions(teacher, { action: "delete_session", instId: "A", sid: s.sid, surveyId, confirmation: s.code })).rejects.toMatchObject({ code: "closed" });
    await manageSurveySessions(teacher, { action: "state", instId: "A", sid: s.sid, surveyId, isOpen: false });
    await expect(manageSurveySessions(teacher, { action: "delete_session", instId: "A", sid: s.sid, surveyId, confirmation: "WRONG" })).rejects.toMatchObject({ code: "validation" });
    await manageSurveySessions(teacher, { action: "delete_session", instId: "A", sid: s.sid, surveyId, confirmation: s.code });
    expect((await ref.get()).exists).toBe(false);
    expect((await ref.collection("responses").doc("synthetic").get()).exists).toBe(false);
    expect((await adminDb().doc(`access_codes/${s.code}`).get()).exists).toBe(false);
  });
  it("creates an immutable version, accepts anonymous partial submissions once, returns scoped results",async()=>{
    const s=await createSurveySession(teacher,{instId:"A",label:"Prueba local"});const access=await resolveSurvey(s.code);
    expect(access.session).not.toHaveProperty("code");expect(access.definition.questions).toHaveLength(25);
    const body=surveyBody(); const receipts=await Promise.all([receiveSurvey(access.token,body),receiveSurvey(access.token,body),receiveSurvey(access.token,body)]);expect(receipts.filter(r=>!r.duplicate)).toHaveLength(1);
    const ref=adminDb().doc(`institutions/A/survey_sessions/${s.sid}`);const stored=(await ref.collection("responses").get());expect(stored.size).toBe(1);expect((await ref.get()).data()?.responseCount).toBe(1);
    expect(stored.docs[0].data()).toMatchObject({status:"complete",answerCount:1,omittedCount:studentSurvey.questions.length-1});
    expect(Object.keys(stored.docs[0].data()).sort()).toEqual(["responseId","versionId","responseDate","answers","instId","sid","contentHash","requestHash","receivedAt","status","answerCount","omittedCount"].sort());expect(stored.docs[0].data().answers.q01).toEqual({status:"omitted"});
    await expect(receiveSurvey(access.token,{...body,answers:{}})).rejects.toMatchObject({code:"conflict"});await expect(surveyResults(outsider,{instId:"A",sid:s.sid})).rejects.toMatchObject({code:"authorization"});await expect(createSurveySession(expert,{instId:"A",label:"bad"})).rejects.toMatchObject({code:"authorization"});
    expect((await surveyResults(teacher,{instId:"A",sid:s.sid})).responses).toHaveLength(1);
    await manageSurveySessions(teacher,{action:"state",instId:"A",sid:s.sid,isOpen:false});expect((await receiveSurvey(access.token,body)).duplicate).toBe(true);await expect(receiveSurvey(access.token,surveyBody("b".repeat(32)))).rejects.toMatchObject({code:"closed"});
    await assertFails(updateDoc(doc(client(teacher.email),`survey_definitions/student-characterization/versions/${s.versionId}`),{contentHash:"tamper"}));
    await assertFails(getDocs(collection(client(),`institutions/A/survey_sessions/${s.sid}/responses`)));
  });
  it("accepts a complete original instrument and rejects forged fields/version/access",async()=>{
    const s=await createSurveySession(teacher,{instId:"A",label:"Completa"});const a=await resolveSurvey(s.code);
    const answers=Object.fromEntries(studentSurvey.questions.map(q=>[q.id,q.type==="text"?{status:"answered",text:"Ejemplo"}:{status:"answered",optionIds:[q.options[0].id]}]));
    await expect(receiveSurvey(a.token,{...surveyBody("c".repeat(32)),answers})).resolves.toMatchObject({received:true});
    for(const bad of [{uid:"teacher"},{participation:"no"},{deviceId:"x"},{versionId:"bad"},{answers:{fake:{status:"omitted"}}}]) await expect(receiveSurvey(a.token,{...surveyBody(),...bad})).rejects.toBeTruthy();
    await expect(receiveSurvey(a.token+"x",surveyBody())).rejects.toMatchObject({code:"authorization"});await expect(resolveSurvey("invalid")).rejects.toMatchObject({code:"session"});
    const ref=adminDb().doc(`survey_definitions/student-characterization/versions/${s.versionId}`);const backup=(await ref.get()).data()!;await ref.update({contentHash:"tamper"});await expect(createSurveySession(teacher,{instId:"A",label:"Refuse overwrite"})).rejects.toMatchObject({code:"version"});await ref.set(backup);
  });
  it("routes ignore incidental administrative identity and require explicit admin authentication",async()=>{
    const s=await createSurveySession(teacher,{instId:"A",label:"Ruta"});const a=await resolveSurvey(s.code);
    const req=new Request("http://localhost/api/participation/survey",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer incidental-teacher-token",cookie:"admin=yes"},body:JSON.stringify({action:"submit",token:a.token,submission:surveyBody("d".repeat(32))})});
    const result=await surveyRoute(req);expect(result.status).toBe(200);expect(await result.json()).toMatchObject({received:true});
    const denied=await adminRoute(new Request("http://localhost/api/surveys",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"results",data:{instId:"A",sid:s.sid}})}));expect(denied.status).toBe(401);
  });
});
describe("Independent family survey persistence", () => {
  const surveyId = "family-characterization";
  const familyBody = (responseId = "f".repeat(32)) => ({ responseId, versionId: familySurvey.versionId, participation: "yes", answers: { q02: { status: "answered", optionIds: ["q02_o02", "q02_o08"], otherText: "Otro dispositivo" }, q15: { status: "answered", optionIds: ["q15_o06"] }, q24: { status: "answered", text: "Una propuesta familiar" } } });
  it("publishes its own immutable definition, persists once, and isolates lists/results from students", async () => {
    const studentVersion = (await adminDb().doc(`survey_definitions/student-characterization/versions/${studentSurvey.versionId}`).get()).data();
    const s = await createSurveySession(teacher, { instId: "A", label: "Familias", surveyId });
    const access = await resolveSurvey(s.code);
    expect(access.definition).toMatchObject({ id: surveyId, versionId: familySurvey.versionId, participation: null });
    const receipts = await Promise.all([receiveSurvey(access.token, familyBody()), receiveSurvey(access.token, familyBody()), receiveSurvey(access.token, familyBody())]);
    expect(receipts.filter(r => !r.duplicate)).toHaveLength(1);
    const ref = adminDb().doc(`institutions/A/survey_sessions/${s.sid}`);
    expect((await ref.get()).data()?.responseCount).toBe(1);
    const responses = await ref.collection("responses").get();
    expect(responses.size).toBe(1);
    expect(Object.keys(responses.docs[0].data()).sort()).toEqual(["responseId", "versionId", "responseDate", "answers", "instId", "sid", "contentHash", "requestHash", "receivedAt", "status", "answerCount", "omittedCount"].sort());
    expect(responses.docs[0].data().answers.q15).toEqual({ status: "answered", optionIds: ["q15_o06"] });
    expect((await surveyResults(teacher, { instId: "A", sid: s.sid, surveyId })).responses).toHaveLength(1);
    await expect(surveyResults(teacher, { instId: "A", sid: s.sid })).rejects.toMatchObject({ code: "session" });
    const students = await manageSurveySessions(teacher, { action: "list", instId: "A" });
    const families = await manageSurveySessions(teacher, { action: "list", instId: "A", surveyId });
    expect("sessions" in students && students.sessions!.some(row => row.sid === s.sid)).toBe(false);
    expect("sessions" in families && families.sessions!.some(row => row.sid === s.sid)).toBe(true);
    await expect(manageSurveySessions(teacher, { action: "state", instId: "A", sid: s.sid, isOpen: false })).rejects.toMatchObject({ code: "session" });
    await manageSurveySessions(teacher, { action: "state", instId: "A", sid: s.sid, isOpen: false, surveyId });
    expect((await receiveSurvey(access.token, familyBody())).duplicate).toBe(true);
    await expect(receiveSurvey(access.token, familyBody("0".repeat(32)))).rejects.toMatchObject({ code: "closed" });
    expect((await adminDb().doc(`survey_definitions/student-characterization/versions/${studentSurvey.versionId}`).get()).data()).toEqual(studentVersion);
  });
  it("rejects public/private cross-access and administrative identity in family answers", async () => {
    const s = await createSurveySession(teacher, { instId: "A", label: "Permisos familias", surveyId });
    const access = await resolveSurvey(s.code);
    for (const actor of [outsider, expert]) await expect(surveyResults(actor, { instId: "A", sid: s.sid, surveyId })).rejects.toMatchObject({ code: "authorization" });
    await expect(createSurveySession(outsider, { instId: "A", label: "No", surveyId })).rejects.toMatchObject({ code: "authorization" });
    for (const path of [`institutions/A/survey_sessions/${s.sid}`, `institutions/A/survey_sessions/${s.sid}/responses/fake`, `survey_definitions/${surveyId}/versions/${s.versionId}`, `access_codes/${s.code}`]) {
      await assertFails(getDoc(doc(client(), path)));
      await assertFails(setDoc(doc(client(), path), {}));
    }
    await assertFails(getDocs(collection(client(), `institutions/A/survey_sessions/${s.sid}/responses`)));
    await assertFails(updateDoc(doc(client(teacher.email), `survey_definitions/${surveyId}/versions/${s.versionId}`), { contentHash: "rewrite" }));
    for (const extra of [{ uid: "teacher" }, { studentCode: "shared" }, { familyId: "shared" }, { email: "someone@example.test" }, { participation: "no" }, { versionId: studentSurvey.versionId }]) await expect(receiveSurvey(access.token, { ...familyBody(), ...extra })).rejects.toBeTruthy();
    const result = await surveyRoute(new Request("http://localhost/api/participation/survey", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer incidental", cookie: "admin=yes" }, body: JSON.stringify({ action: "submit", token: access.token, submission: familyBody() }) }));
    expect(result.status).toBe(200);
    expect(await result.json()).toMatchObject({ received: true });
  });
  it("rejects cross-survey versions, forged code targets and published-content replacement", async () => {
    const s = await createSurveySession(teacher, { instId: "A", label: "Integridad familiar", surveyId });
    const student = await createSurveySession(teacher, { instId: "A", label: "Estudiante separado" });
    const a = await resolveSurvey(student.code);
    await expect(receiveSurvey(a.token, familyBody())).rejects.toMatchObject({ code: "version" });
    await expect(createSurveySession(teacher, { instId: "A", label: "Tipo inventado", surveyId: "unknown" })).rejects.toMatchObject({ code: "validation" });
    const code = adminDb().doc(`access_codes/${s.code}`);
    await code.update({ type: "student_characterization" });
    await expect(resolveSurvey(s.code)).rejects.toMatchObject({ code: "version" });
    await code.update({ type: "family_characterization" });
    const vref = adminDb().doc(`survey_definitions/${surveyId}/versions/${s.versionId}`);
    const backup = (await vref.get()).data()!;
    await vref.update({ "definition.title": "Alterado" });
    await expect(resolveSurvey(s.code)).rejects.toMatchObject({ code: "version" });
    await expect(createSurveySession(teacher, { instId: "A", label: "No sobrescribir", surveyId })).rejects.toMatchObject({ code: "version" });
    await vref.set(backup);
  });
  it("accepts a complete family instrument with server timestamps", async () => {
    const s = await createSurveySession(teacher, { instId: "A", label: "Familia completa", surveyId });
    const a = await resolveSurvey(s.code);
    const answers = Object.fromEntries(familySurvey.questions.map(q => [q.id, q.type === "text" ? { status: "answered", text: "Texto local" } : { status: "answered", optionIds: [q.options[0].id] }]));
    await expect(receiveSurvey(a.token, { ...familyBody(), answers })).resolves.toMatchObject({ received: true });
    const saved = (await adminDb().doc(`institutions/A/survey_sessions/${s.sid}/responses/${"f".repeat(32)}`).get()).data()!;
    expect(Object.keys(saved.answers)).toHaveLength(25);
    expect(saved.receivedAt.toDate()).toBeInstanceOf(Date);
  });
  it("denies unverified accounts, malformed grants and global teacher response queries",async()=>{
    const unverified=env.authenticatedContext("unverified",{email:teacher.email,email_verified:false}).firestore();
    await assertFails(getDoc(doc(unverified,"institutions/A/submissions/old")));
    await adminDb().doc("role_grants/malformed@example.test").set({roles:"superadmin",institutionIds:[]});
    await assertFails(getDoc(doc(client("malformed@example.test"),"institutions/A/submissions/old")));
    await assertFails(getDocs(collectionGroup(client(teacher.email),"submissions")));
    await assertSucceeds(getDocs(collectionGroup(client("super@example.test"),"submissions")));
  });
});

describe("Legacy admission and expert authorship",()=>{
  it("keeps new pre/post sessions independent even if a client reuses historical identifiers",async()=>{
    const content={id:"applied",instId:"A",source:{cdec:"base-fallback"},bankVersion:"historical-bank",bankHashes:{overall:"historical-hash"},instrumentVersion:{cdec:"historical-cdec"},validationThreshold:50,modules:{cdec:{scale:"likert4",items:[{id:"Q1",text:"Contenido aplicado"}]}},itemCounts:{cdec:1,dilemmas:0,pcde:0}};
    const ids:string[]=[];
    for (const mode of ["pre","post"]) {
      const sid=`INDEPENDENT_${mode}`;const applied={...content,sid,mode,cycle:"45",cdecVersion:"short",dilemmaForm:"A"};const hash=digest(applied);
      const parent=adminDb().doc(`institutions/A/sessions/${sid}`);
      await parent.set({instId:"A",sid,mode,cycle:"45",cdecVersion:"short",dilemmaForm:"A",analysisMode:"independent",isOpen:true,enableCdec:true,enableDilemmas:false,passwordSalt:"salt",passwordHash:createHash("sha256").update("salt:password").digest("hex"),instrumentSnapshotId:"applied",instrumentSnapshotHash:hash});
      await parent.collection("instrument_snapshots").doc("applied").set({...applied,hash});
      const access=await admitLegacy({instId:"A",sid,password:"password"});
      const body={attemptId:`att_independent_${mode}`,instId:"A",sid,mode,cycle:"45",cdecVersion:"short",dilemmaForm:"A",anonId:"anon_reused",deviceId:"dev_reused",payload:{cdec:{Q1:2}}};
      await receiveLegacy(access.token,body);
      const stored=(await adminDb().doc(`institutions/A/submissions/${body.attemptId}`).get()).data()!;
      expect(stored).toMatchObject({analysisMode:"independent",meta:{bankVersion:"historical-bank",bankHashOverall:"historical-hash",instrumentVersion:{cdec:"historical-cdec"}}});
      expect(stored).not.toHaveProperty("deviceId");expect(stored.anonId).not.toBe(body.anonId);ids.push(stored.anonId);
      expect((await receiveLegacy(access.token,{...body,anonId:undefined,deviceId:undefined})).duplicate).toBe(true);
    }
    expect(new Set(ids).size).toBe(2);
  });
  it("rejects an intact snapshot assigned to a different session configuration",async()=>{
    const applied={instId:"B",sid:"MISASSIGNED",source:{cdec:"base-fallback"},modules:{cdec:{scale:"likert4",items:[{id:"Q1",text:"Otra institución"}]}}};const hash=digest(applied);
    const parent=adminDb().doc("institutions/A/sessions/MISASSIGNED");await parent.set({instId:"A",sid:"MISASSIGNED",cycle:"45",mode:"pre",cdecVersion:"short",dilemmaForm:"A",enableCdec:true,instrumentSnapshotId:"applied",instrumentSnapshotHash:hash});await parent.collection("instrument_snapshots").doc("applied").set({...applied,hash});
    await expect(describeLegacy("A","MISASSIGNED")).rejects.toMatchObject({code:"version"});
  });
  it("uses frozen content despite bank changes and rejects a corrupted snapshot",async()=>{
    const content={id:"applied",instId:"A",sid:"SNAP",source:{cdec:"dynamic"},validationThreshold:50,modules:{cdec:{scale:"likert4",items:[{id:"Q1",text:"Contenido aplicado"}]}},itemCounts:{cdec:1,dilemmas:0,pcde:0}};
    const hash=digest(content);const parent=adminDb().doc("institutions/A/sessions/SNAP");const snapshot=parent.collection("instrument_snapshots").doc("applied");
    await parent.set({instId:"A",sid:"SNAP",cycle:"45",mode:"pre",cdecVersion:"short",dilemmaForm:"A",isOpen:true,enableCdec:true,enableDilemmas:false,passwordHash:"private",instrumentSnapshotId:"applied",instrumentSnapshotHash:hash});await snapshot.set({...content,hash});
    expect((await describeLegacy("A","SNAP")).instrument.cdec?.items[0].text).toBe("Contenido aplicado");await snapshot.update({"modules.cdec.items":[{id:"Q1",text:"Alteración"}]});await expect(describeLegacy("A","SNAP")).rejects.toMatchObject({code:"version"});
  });
  it("checks server password/ethics/state, hides private metadata and handles undefined + concurrent retry",async()=>{
    const s={instId:"A",sid:"LEGACY",cycle:"45",mode:"pre",dilemmaForm:"A",cdecVersion:"short",enableCdec:true,enableDilemmas:false,enablePcde:false,isOpen:true,passwordSalt:"salt",passwordHash:createHash("sha256").update("salt:password").digest("hex"),resetToken:"secret",ethicsControl:{requireBeforeStart:true,applicationEnabled:true,notes:"PRIVATE"}};
    const ref=adminDb().doc("institutions/A/sessions/LEGACY");await ref.set(s); const publicData=await describeLegacy("A","LEGACY");expect(JSON.stringify(publicData)).not.toContain("PRIVATE");for(const key of ["passwordHash","passwordSalt","resetToken","ethicsControl"]) expect(publicData.session).not.toHaveProperty(key);
    await expect(admitLegacy({instId:"A",sid:"LEGACY",password:"wrong"})).rejects.toMatchObject({code:"authorization"});const a=await admitLegacy({instId:"A",sid:"LEGACY",password:"password"});
    const body={attemptId:"att_test12345",anonId:"anon_legacy",deviceId:"dev_legacy",instId:"A",sid:"LEGACY",cycle:"45",mode:"pre",dilemmaForm:"A",cdecVersion:"short",payload:{cdec:Object.fromEntries(publicData.instrument.cdec!.items.map(q=>[q.id,2])),pcde:undefined}};
    const results=await Promise.all([receiveLegacy(a.token,body),receiveLegacy(a.token,body)]);expect(results.filter(r=>!r.duplicate)).toHaveLength(1);const stored=(await adminDb().doc("institutions/A/submissions/att_test12345").get()).data()!;expect(stored.payload).not.toHaveProperty("pcde");expect(stored.anonId).toBe("anon_legacy");
    await adminDb().doc("institutions/A/submissions/historical_auto_id").set({sid:"LEGACY",attemptId:"att_historical",payload:{cdec:body.payload.cdec}});
    expect((await receiveLegacy(a.token,{...body,attemptId:"att_historical"})).duplicate).toBe(true);
    expect((await adminDb().collection("institutions/A/submissions").where("attemptId","==","att_historical").get()).size).toBe(1);
    await expect(receiveLegacy(a.token,{...body,attemptId:"att_invalid",payload:{cdec:{fake:7}}})).rejects.toMatchObject({code:"validation"});await ref.update({"ethicsControl.applicationEnabled":false});await expect(receiveLegacy(a.token,{...body,attemptId:"att_blocked"})).rejects.toMatchObject({code:"ethics"});await ref.update({"ethicsControl.applicationEnabled":true,isOpen:false});await expect(receiveLegacy(a.token,{...body,attemptId:"att_closed"})).rejects.toMatchObject({code:"closed"});
  });
  it("derives review author and aggregates from authenticated actor; content edits invalidate prior reviews",async()=>{
    const item=adminDb().doc("institutions/A/instrument_items/cdec_45_T1");await item.set({instId:"A",module:"cdec",cycle:"45",itemId:"T1",text:"Pregunta original",active:true});
    const input={action:"save",instId:"A",module:"cdec",cycle:"45",itemId:"T1",clarity:4,relevance:4,representativeness:4,recommendation:"conservar",comment:"Bien"};
    await adminDb().doc("institutions/A/expert_reviews/historical_unverified").set({...input,itemText:"Pregunta original",expertEmail:"unverified@example.test",clarity:1,relevance:1,representativeness:1});
    await expect(saveOrRecalculateReview(expert,{...input,expertEmail:teacher.email})).rejects.toMatchObject({code:"validation"});await saveOrRecalculateReview(expert,input);expect((await item.get()).data()?.validation.percent).toBe(100);const review=(await adminDb().doc(`institutions/A/expert_reviews/cdec_45_T1__${expert.email}`).get()).data();expect(review?.expertEmail).toBe(expert.email);
    await expect(saveOrRecalculateReview(outsider,input)).rejects.toMatchObject({code:"authorization"});await item.update({text:"Pregunta cambiada"});await saveOrRecalculateReview(teacher,{action:"recalculate",instId:"A",module:"cdec",cycle:"45",itemId:"T1"});expect((await item.get()).data()?.validation.reviewCount).toBe(0);
    await saveOrRecalculateReview(expert,input);
    await assertFails(updateDoc(doc(client(teacher.email),item.path),{text:"Cambio sin invalidar"}));
  });
  it("verifies real Auth emulator ID tokens and role grants",async()=>{
    const user=await adminAuth().createUser({email:teacher.email,emailVerified:true,password:"local-only-password"});
    const response=await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:teacher.email,password:"local-only-password",returnSecureToken:true})});const token=(await response.json()).idToken;
    expect((await authenticate(new Request("http://localhost",{headers:{authorization:`Bearer ${token}`}}))).email).toBe(teacher.email);
    await adminAuth().deleteUser(user.uid);await expect(authenticate(new Request("http://localhost",{headers:{authorization:"Bearer bad"}}))).rejects.toMatchObject({code:"authorization"});
  });
});
