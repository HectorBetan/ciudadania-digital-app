import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { adminDb } from "@/server/firebaseAdmin";
import type { Actor } from "@/server/authorization";
import { createUnitSession, resolveUnit, admitUnit, saveUnitProgress, manageUnitSessions, unitResults } from "@/server/units";
import { getUnit } from "@/lib/units/catalog";
import { digest, signAdmission } from "@/server/tokens";
import { initialProgress } from "@/modules/units/decisions/v1/lib/narrative";

const teacher: Actor = { email: "unit-teacher@example.test", grant: { roles: ["teacher"], institutionIds: ["UA"] } };
const outsider: Actor = { email: "unit-outsider@example.test", grant: { roles: ["teacher"], institutionIds: ["UB"] } };
const expert: Actor = { email: "unit-expert@example.test", grant: { roles: ["expert"], institutionIds: ["UA"] } };
let env: RulesTestEnvironment;
const access = (code: string, participantId = "a".repeat(32), resumeSecret = "b".repeat(64)) => ({ code, participantId, resumeSecret });
const finishProgress = () => ({ ...initialProgress, screen: "reflection" as const, highestStep: 6, audioIdea: "Pienso antes de compartir.", firstDecision: "pause", secondDecision: "ask-group", reviewDecision: "words", changedViewAfterNewInfo: "Sí", reflection: { studentCode: "U-01", mainProblem: "La broma incomoda a Andrés.", affectedPeople: ["Andrés"], keyConsequence: "La imagen puede seguir circulando.", finalDecision: "Conversar y pedir apoyo.", justification: "Escuchar a las personas ayuda a cuidar su privacidad.", changedDecision: "Sí", changeReason: "El mensaje privado me dio nueva información." } });
async function session(label: string) { return createUnitSession(teacher, { instId: "UA", unitId: "decisions", label }); }
beforeAll(async () => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080" || process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099") throw Error("Local emulators required");
  process.env.PARTICIPATION_SECRET = "emulator-test-secret-at-least-thirty-two-characters";
  env = await initializeTestEnvironment({ projectId: "demo-ciudadania-phase2a", firestore: { host: "127.0.0.1", port: 8080, rules: readFileSync("firestore.rules", "utf8") } });
  for (const actor of [teacher, outsider, expert]) await adminDb().doc(`role_grants/${actor.email}`).set(actor.grant);
  for (const inst of ["UA", "UB"]) await adminDb().doc(`institutions/${inst}`).set({ name: inst });
});
afterAll(async () => { await env.cleanup(); });
describe("versioned, separated intervention persistence", () => {
  it("publishes the full immutable unit and exposes the same session by its code", async () => {
    const s = await session("Versión"); const resolved = await resolveUnit(s.code);
    expect(resolved.session.sid).toBe(s.sid); expect(resolved.definition.assets).toHaveLength(12);
    expect(resolved.session.contentHash).toBe(digest(getUnit("decisions").definition));
    await expect(createUnitSession(outsider, { instId: "UA", unitId: "decisions", label: "No" })).rejects.toMatchObject({ status: 403 });
    await expect(createUnitSession(expert, { instId: "UA", unitId: "decisions", label: "No" })).rejects.toMatchObject({ status: 403 });
    const version = adminDb().doc("unit_definitions/decisions/versions/decisions-v1");
    const published = (await version.get()).data()!;
    await version.update({ "definition.title": "Contenido alterado bajo una versión aplicada" });
    try {
      await expect(resolveUnit(s.code)).rejects.toMatchObject({ code: "version", status: 409 });
      await expect(admitUnit(access(s.code), true)).rejects.toMatchObject({ code: "version", status: 409 });
      await expect(session("Reemplazo rechazado")).rejects.toMatchObject({ code: "version", status: 409 });
    } finally { await version.set(published); }
    expect((await resolveUnit(s.code)).session.startedCount).toBe(0);
  });
  it("starts once under retries and requires the private resume secret", async () => {
    const s = await session("Reintento");
    const [one, two] = await Promise.all([admitUnit(access(s.code), true), admitUnit(access(s.code), true)]);
    expect(one.run.participantId).toBe(two.run.participantId);
    expect((await resolveUnit(s.code)).session.startedCount).toBe(1);
    await expect(admitUnit(access(s.code, "a".repeat(32), "c".repeat(64)))).rejects.toMatchObject({ status: 401 });
    const other = await session("Otra sesión");
    await expect(admitUnit(access(other.code))).rejects.toMatchObject({ status: 404 });
  });
  it("saves drafts, resumes them, finalizes once and keeps completion immutable", async () => {
    const s = await session("Guardado"); const admitted = await admitUnit(access(s.code), true);
    const partial = { operationId: "1".repeat(32), revision: 0, progress: { ...initialProgress, screen: "audio", highestStep: 1 }, complete: false };
    expect((await saveUnitProgress(admitted.token, partial)).revision).toBe(1);
    expect((await admitUnit(access(s.code))).run.progress).toMatchObject({ screen: "audio" });
    const final = { operationId: "2".repeat(32), revision: 1, progress: finishProgress(), complete: true };
    const [first, retry] = await Promise.all([saveUnitProgress(admitted.token, final), saveUnitProgress(admitted.token, final)]);
    expect(first.status).toBe("completed"); expect(retry.status).toBe("completed");
    expect((await resolveUnit(s.code)).session.completedCount).toBe(1);
    await expect(saveUnitProgress(admitted.token, { ...final, operationId: "3".repeat(32), revision: 2 })).rejects.toMatchObject({ status: 409 });
    await manageUnitSessions(teacher, { action: "state", instId: "UA", sid: s.sid, unitId: "decisions", isOpen: false });
    expect((await saveUnitProgress(admitted.token, final)).status).toBe("completed");
    expect((await admitUnit(access(s.code))).run.completedAt).toBeTruthy();
    await expect(admitUnit(access(s.code, "c".repeat(32)), true)).rejects.toMatchObject({ code: "closed" });
  });
  it("rejects concurrent overwrites, identity fields and forged completion", async () => {
    const s = await session("Límites"); const admitted = await admitUnit(access(s.code), true);
    const body = { operationId: "1".repeat(32), revision: 0, progress: initialProgress, complete: false };
    await expect(saveUnitProgress(admitted.token, { ...body, complete: true })).rejects.toMatchObject({ code: "validation" });
    await expect(saveUnitProgress(admitted.token, { ...body, progress: { ...initialProgress, uid: "identity" } })).rejects.toMatchObject({ code: "validation" });
    const outcomes = await Promise.allSettled([saveUnitProgress(admitted.token, body), saveUnitProgress(admitted.token, { ...body, operationId: "2".repeat(32), progress: { ...initialProgress, audioIdea: "Otro borrador" } })]);
    expect(outcomes.filter(outcome => outcome.status === "fulfilled")).toHaveLength(1);
    expect(outcomes.filter(outcome => outcome.status === "rejected")).toHaveLength(1);
    await expect(saveUnitProgress(signAdmission({ scope: "survey", instId: "UA", sid: s.sid, version: s.contentHash }), body)).rejects.toMatchObject({ status: 401 });
  });
  it("keeps private reads and writes behind role and institution boundaries", async () => {
    const s = await session("Permisos"); const admitted = await admitUnit(access(s.code), true);
    const path = `institutions/UA/unit_sessions/${s.sid}/runs/${admitted.run.participantId}`;
    for (const db of [env.unauthenticatedContext().firestore(), env.authenticatedContext(outsider.email, { email: outsider.email, email_verified: true }).firestore(), env.authenticatedContext(expert.email, { email: expert.email, email_verified: true }).firestore()]) await assertFails(getDoc(doc(db, path)));
    const db = env.authenticatedContext(teacher.email, { email: teacher.email, email_verified: true }).firestore();
    await assertSucceeds(getDoc(doc(db, path))); await assertFails(setDoc(doc(db, path), { progress: initialProgress }));
    await expect(unitResults(outsider, { instId: "UA", sid: s.sid, unitId: "decisions" })).rejects.toMatchObject({ status: 403 });
    const results = await unitResults(teacher, { instId: "UA", sid: s.sid, unitId: "decisions" });
    const exported = JSON.stringify(results);
    for (const privateField of ["secretHash", "resumeSecret", "lastRequestHash", "uid", "deviceId", "anonId"]) expect(exported).not.toContain(`"${privateField}"`);
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), "unit_definitions/decisions/versions/decisions-v1")));
  });
  it("rejects new draft writes after closure", async () => {
    const s = await session("Cerrada"); const admitted = await admitUnit(access(s.code), true);
    await manageUnitSessions(teacher, { action: "state", instId: "UA", sid: s.sid, unitId: "decisions", isOpen: false });
    await expect(saveUnitProgress(admitted.token, { operationId: "1".repeat(32), revision: 0, progress: initialProgress, complete: false })).rejects.toMatchObject({ code: "closed" });
  });
});
