import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { adminDb } from "@/server/firebaseAdmin";
import type { Actor } from "@/server/authorization";
import { adminOva, createOvaSession as createCurrentSession, resolveOva, resumeOva, saveOva, startOva } from "@/server/ova";
import { emptyMission } from "@/lib/ova/progress";
import { ovaMission } from "@/lib/ova/catalog";
import { digest } from "@/server/tokens";
import legacy from "@/lib/ova/legacy-v5.json";

const teacher: Actor = { email: "ova-teacher@example.test", grant: { roles: ["teacher"], institutionIds: ["OVA_A"] } };
const outsider: Actor = { email: "ova-outsider@example.test", grant: { roles: ["teacher"], institutionIds: ["OVA_B"] } };
let env: RulesTestEnvironment;
let counter = 0;
async function createOvaSession(actor: Actor, input: unknown) { const session = await createCurrentSession(actor, input); await adminDb().doc(`institutions/${session.instId}/ova_sessions/${session.sid}`).update({ savePolicy: "legacy" }); return session; }
const startInput = (code: string, name?: string) => { counter++; return { code, participantId: counter.toString(16).padStart(32, "0"), recoveryCode: counter.toString(16).padStart(24, "0").toUpperCase(), ...(name ? { name } : {}) }; };
beforeAll(async () => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080" || process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099") throw Error("Local emulators required");
  process.env.PARTICIPATION_SECRET = "emulator-test-secret-at-least-thirty-two-characters";
  env = await initializeTestEnvironment({ projectId: "demo-ciudadania-phase2a", firestore: { host: "127.0.0.1", port: 8080, rules: readFileSync("firestore.rules", "utf8") } });
  for (const actor of [teacher, outsider]) await adminDb().doc(`role_grants/${actor.email}`).set(actor.grant);
  for (const inst of ["OVA_A", "OVA_B"]) await adminDb().doc(`institutions/${inst}`).set({ name: inst });
});
afterAll(async () => { await env.cleanup(); });
describe("OVA Firebase isolation and recovery", () => {
  it("recovers sessions created with the exact legacy definition without rewriting them", async () => {
    const session = await createOvaSession(teacher, { instId: "OVA_A", label: "Legacy", mode: "anonymous" });
    const ref = adminDb().doc(`institutions/OVA_A/ova_sessions/${session.sid}`);
    await ref.update({ version: digest(legacy) });
    const admitted = await startOva(startInput(session.code));
    const resumed = await resumeOva({ code: session.code, recoveryCode: admitted.recoveryCode });
    await saveOva(resumed.token, { revision: 0, operationId: "e".repeat(32), progress: resumed.run.progress });
    expect((await ref.get()).data()?.version).toBe(digest(legacy));
  });
  it.each(["named", "anonymous"])("preserves legacy progress for %s and permits home voice changes", async mode => {
    const session = await createOvaSession(teacher, { instId: "OVA_A", label: "Voice", mode, nominalAuthorization: true });
    const a = await startOva(startInput(session.code, mode === "named" ? "Persona ficticia" : undefined));
    const p = { missionId: "S01", voicePreference: "femenina", missions: { S01: { ...emptyMission(), voice: "femenina" } } };
    await saveOva(a.token, { revision: 0, operationId: "a".repeat(32), progress: p });
    const resumed = await resumeOva({ code: session.code, recoveryCode: a.recoveryCode });
    expect(resumed.run.progress).toEqual(p);
    for (const bad of [
      { ...p, missions: {} },
    ]) await expect(saveOva(resumed.token, { revision: 1, operationId: "b".repeat(32), progress: bad })).rejects.toBeDefined();
    const m = ovaMission("S01");
    for (let moment = 2; moment <= 7; moment++) {
      const entry = { ...p.missions.S01, moment, initialChoice: m.choices[0].id, initialReason: "Idea ficticia", routeAnswers: m.steps.map(() => "Reflexión"), miniGame: ["No hay permiso claro", "Necesito preguntar", "Hay permiso claro"], creation: "Propuesta", finalChoice: m.choices[1].id, finalReason: "Revisé la decisión", exit: "Aprendizaje", completed: moment === 7 };
      const saved = await saveOva(resumed.token, { revision: moment - 1, operationId: moment.toString(16).repeat(32), progress: { ...p, missions: { S01: entry } } });
      if (moment === 7) {
        const unlocked = await saveOva(resumed.token, { revision: saved.revision, operationId: "f".repeat(32), progress: { ...saved.progress, voicePreference: "masculina" } });
        expect(unlocked.progress.voicePreference).toBe("masculina");
        expect(unlocked.progress.missions.S01.voice).toBe("femenina");
      }
    }
  });
  it("fixes identification mode, keeps names only for named sessions, and recovers across devices", async () => {
    await expect(createOvaSession(teacher, { instId: "OVA_A", label: "Sin permiso", mode: "named" })).rejects.toMatchObject({ code: "validation" });
    const named = await createOvaSession(teacher, { instId: "OVA_A", label: "Quinto", mode: "named", nominalAuthorization: true });
    const anonymous = await createOvaSession(teacher, { instId: "OVA_A", label: "Anónimo", mode: "anonymous" });
    expect((await resolveOva(named.code)).session.mode).toBe("named");
    const namedInput = startInput(named.code, "Ana"); const one = await startOva(namedInput);
    const two = await startOva(startInput(anonymous.code));
    expect((await startOva(namedInput)).run.participantId).toBe(one.run.participantId);
    expect((await resolveOva(named.code)).session.code).toBe(named.code);
    expect((await resumeOva({ code: named.code, recoveryCode: one.recoveryCode })).run.name).toBe("Ana");
    expect((await resumeOva({ code: anonymous.code, recoveryCode: two.recoveryCode })).run.name).toBeNull();
    await expect(resumeOva({ code: anonymous.code, recoveryCode: one.recoveryCode })).rejects.toMatchObject({ status: 401 });
    await expect(startOva(startInput(anonymous.code, "Ana"))).rejects.toMatchObject({ code: "validation" });
    const path = `institutions/OVA_A/ova_sessions/${named.sid}/runs/${one.run.participantId}`;
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), path)));
    await assertFails(getDoc(doc(env.authenticatedContext(outsider.email, { email: outsider.email, email_verified: true }).firestore(), path)));
    await assertSucceeds(getDoc(doc(env.authenticatedContext(teacher.email, { email: teacher.email, email_verified: true }).firestore(), path)));
    await assertFails(setDoc(doc(env.authenticatedContext(teacher.email, { email: teacher.email, email_verified: true }).firestore(), path), { name: "Otro" }));
    await assertFails(getDoc(doc(env.authenticatedContext(teacher.email, { email: teacher.email, email_verified: true }).firestore(), `institutions/OVA_A/ova_sessions/${named.sid}/recovery_keys/invalid`)));
    await expect(adminOva(outsider, { action: "results", instId: "OVA_A", sid: named.sid })).rejects.toMatchObject({ status: 403 });
    const results = await adminOva(teacher, { action: "results", instId: "OVA_A", sid: named.sid });
    expect(JSON.stringify(results)).not.toContain("recoveryHash");
    const reset = await adminOva(teacher, { action: "recover_named", instId: "OVA_A", sid: named.sid, participantId: one.run.participantId }) as { recoveryCode: string };
    await expect(resumeOva({ code: named.code, recoveryCode: one.recoveryCode })).rejects.toMatchObject({ status: 401 });
    expect((await resumeOva({ code: named.code, recoveryCode: reset.recoveryCode })).run.name).toBe("Ana");
    await expect(adminOva(teacher, { action: "recover_named", instId: "OVA_A", sid: anonymous.sid, participantId: two.run.participantId })).rejects.toMatchObject({ code: "validation" });
  });
  it("saves each mission step and rejects stale or skipped revisions", async () => {
    const s = await createOvaSession(teacher, { instId: "OVA_A", label: "Guardado", mode: "anonymous" });
    const a = await startOva(startInput(s.code)); const p = { missionId: "S01", missions: { S01: { ...emptyMission(), moment: 2 } } };
    expect((await saveOva(a.token, { revision: 0, operationId: "a".repeat(32), progress: p })).revision).toBe(1);
    expect((await resumeOva({ code: s.code, recoveryCode: a.recoveryCode })).run.progress).toEqual(p);
    await expect(saveOva(a.token, { revision: 0, operationId: "b".repeat(32), progress: p })).rejects.toMatchObject({ code: "conflict" });
    await expect(saveOva(a.token, { revision: 1, operationId: "c".repeat(32), progress: { missionId: "S01", missions: { S01: { ...emptyMission(), moment: 7 } } } })).rejects.toMatchObject({ code: "validation" });
    expect(ovaMission("S01").choices.length).toBe(4);
  });
});
