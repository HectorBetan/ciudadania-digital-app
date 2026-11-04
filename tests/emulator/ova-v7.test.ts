import { beforeAll, describe, expect, it } from "vitest";
import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/server/firebaseAdmin";
import { adminOva, beginOva, checkpointOva, createOvaSession, resolveOva, resumeOva, saveOva, startOva } from "@/server/ova";
import { limitOvaRecovery } from "@/server/ovaRateLimit";
import type { Actor } from "@/server/authorization";
import { completedProgress } from "../fixtures/ova-v7";
const teacher: Actor = { email: "ova-v7@example.test", grant: { roles: ["teacher"], institutionIds: ["OVA_V7"] } };
let sequence = 0;
async function fixture(mode = "anonymous") {
  const s = await createOvaSession(teacher, { instId: "OVA_V7", label: "Prueba V7", mode, nominalAuthorization: true });
  const input = { code: s.code, requestId: (++sequence).toString(16).padStart(32, "0"), recoveryCode: sequence.toString(16).padStart(24, "0").toUpperCase(), ...(mode === "named" ? { name: "Nombre ficticio" } : {}) };
  const a = await beginOva(input); const ref = adminDb().doc(`institutions/OVA_V7/ova_sessions/${s.sid}`);
  return { s, a, input, ref, run: ref.collection("runs").doc(a.run.participantId) };
}
const checkpoint = (n: number) => ({ revision: n - 1, operationId: String(n).repeat(32), missionId: `S0${n}`, progress: completedProgress(n) });
beforeAll(async () => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") throw Error("Local emulator required");
  process.env.PARTICIPATION_SECRET = "emulator-test-secret-at-least-thirty-two-characters";
  await adminDb().doc("institutions/OVA_V7").set({ name: "Emulador V7" });
});
describe("V7 mission checkpoint and secure recovery", () => {
  it("keeps existing 14-character OVA links valid", async () => {
    const s = await createOvaSession(teacher, { instId: "OVA_V7", label: "Acceso anterior", mode: "anonymous" });
    const oldCode = "A1B2C3D4E5F607";
    const db = adminDb();
    await db.doc(`access_codes/${oldCode}`).set({ type: "ova", instId: "OVA_V7", sid: s.sid });
    await db.doc(`access_codes/${s.code}`).delete();
    await db.doc(`institutions/OVA_V7/ova_sessions/${s.sid}`).update({ code: oldCode });
    expect((await resolveOva(oldCode)).session.code).toBe(oldCode);
  });
  it("assigns participant on the server, deduplicates begin, separates names and secrets", async () => {
    const { s, a, input, ref } = await fixture();
    expect(s.code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    expect(a.run.participantId).not.toBe(input.requestId); expect((await beginOva(input)).run.participantId).toBe(a.run.participantId);
    expect(a.run.anonymousId).toBe("anon01");
    expect((await ref.get()).data()?.startedCount).toBe(1); expect(a.run.name).toBeNull();
    await expect(beginOva({ ...input, participantId: "f".repeat(32) })).rejects.toMatchObject({ code: "validation" });
    await expect(beginOva({ ...input, name: "No permitido" })).rejects.toMatchObject({ code: "validation" });
    await expect(startOva({ code: s.code, participantId: "f".repeat(32), recoveryCode: input.recoveryCode })).rejects.toMatchObject({ code: "version" });
    await expect(resumeOva({ code: s.code, recoveryCode: "F".repeat(24) })).rejects.toMatchObject({ status: 401 });
    await expect(resumeOva({ code: s.code, name: "Nombre ficticio" })).rejects.toBeDefined();
  });
  it("issues unique short anonymous IDs and resumes with the session and ID", async () => {
    const { s, a, ref } = await fixture();
    const next = () => { sequence++; return beginOva({ code: s.code, requestId: sequence.toString(16).padStart(32, "0"), recoveryCode: sequence.toString(16).padStart(24, "0").toUpperCase() }); };
    const [b, c] = await Promise.all([next(), next()]);
    expect([a.run.anonymousId, b.run.anonymousId, c.run.anonymousId].sort()).toEqual(["anon01", "anon02", "anon03"]);
    const resumed = await resumeOva({ code: s.code, anonymousId: String(b.run.anonymousId).toUpperCase() });
    expect(resumed.run.participantId).toBe(b.run.participantId);
    expect(resumed.localCode).toBe(b.localCode);
    expect((await ref.get()).data()?.startedCount).toBe(3);
    await expect(resumeOva({ code: s.code, anonymousId: "anon99" })).rejects.toMatchObject({ status: 401 });
    await expect(resumeOva({ code: s.code, anonymousId: "bad" })).rejects.toMatchObject({ code: "validation" });
  });
  it("resumes named adventures with the username and no student recovery code", async () => {
    const { s, a } = await fixture("named");
    const resumed = await resumeOva({ code: s.code, name: "Nombre ficticio" });
    expect(resumed.run.participantId).toBe(a.run.participantId);
    expect(resumed.localCode).toBe(a.localCode);
    await expect(resumeOva({ code: s.code, name: "Otro nombre" })).rejects.toMatchObject({ status: 401 });
  });
  it("saves three missions once and recovers S04 with the same participant in a new session", async () => {
    const { s, a, ref, run } = await fixture();
    for (let n = 1; n <= 3; n++) {
      expect((await checkpointOva(a.token, checkpoint(n))).revision).toBe(n);
      expect((await checkpointOva(a.token, checkpoint(n))).revision).toBe(n);
    }
    const resumed = await resumeOva({ code: s.code, recoveryCode: a.recoveryCode });
    expect(resumed.run.participantId).toBe(a.run.participantId); expect(resumed.run.progress).toEqual(completedProgress(3));
    expect(resumed.run.revision).toBe(3); expect((await run.collection("mission_checkpoints").get()).size).toBe(3);
    expect((await ref.get()).data()?.completedCount).toBe(3);
    await adminOva(teacher, { action: "state", instId: "OVA_V7", sid: s.sid, isOpen: false });
    expect((await checkpointOva(a.token, checkpoint(3))).revision).toBe(3);
    await expect(checkpointOva(a.token, checkpoint(4))).rejects.toMatchObject({ code: "closed" });
  });
  it("rejects intermediate writes, skipped missions, rewritten completed responses and stale versions", async () => {
    const { a } = await fixture();
    await expect(saveOva(a.token, { revision: 0, operationId: "a".repeat(32), progress: a.run.progress })).rejects.toMatchObject({ code: "version" });
    await expect(checkpointOva(a.token, checkpoint(2))).rejects.toBeDefined();
    const partial = checkpoint(1); partial.progress.missions.S01.completed = false;
    await expect(checkpointOva(a.token, partial)).rejects.toBeDefined();
    await checkpointOva(a.token, checkpoint(1));
    const altered = checkpoint(2); altered.progress.missions.S01.creation = "Respuesta sustituida";
    await expect(checkpointOva(a.token, altered)).rejects.toMatchObject({ code: "conflict" });
    await expect(checkpointOva(a.token, { ...checkpoint(1), operationId: "f".repeat(32) })).rejects.toMatchObject({ code: "conflict" });
  });
  it("revokes existing admissions as well as the old private code", async () => {
    const { s, a } = await fixture("named");
    const reset = await adminOva(teacher, { action: "recover_named", instId: "OVA_V7", sid: s.sid, participantId: a.run.participantId }) as { recoveryCode: string };
    await expect(resumeOva({ code: s.code, recoveryCode: a.recoveryCode })).rejects.toMatchObject({ status: 401 });
    await expect(checkpointOva(a.token, checkpoint(1))).rejects.toMatchObject({ status: 401 });
    const restored = await resumeOva({ code: s.code, recoveryCode: reset.recoveryCode });
    expect(restored.run.participantId).toBe(a.run.participantId); expect((await checkpointOva(restored.token, checkpoint(1))).revision).toBe(1);
  });
  it("locks identity mode and denies other institutions and student roles", async () => {
    const { s, a } = await fixture();
    await expect(adminOva(teacher, { action: "state", instId: "OVA_V7", sid: s.sid, isOpen: true, mode: "named" })).rejects.toMatchObject({ code: "validation" });
    const outsider: Actor = { email: "other@example.test", grant: { roles: ["teacher"], institutionIds: ["OTHER"] } };
    await expect(adminOva(outsider, { action: "results", instId: "OVA_V7", sid: s.sid })).rejects.toMatchObject({ status: 403 });
    await expect(adminOva(outsider, { action: "delete_run", instId: "OVA_V7", sid: s.sid, participantId: a.run.participantId, confirmation: a.run.participantId })).rejects.toMatchObject({ status: 403 });
    const other = await fixture(); await expect(resumeOva({ code: other.s.code, recoveryCode: a.recoveryCode })).rejects.toMatchObject({ status: 401 });
  });
  it("expires recovery, requires explicit deletion and removes nested checkpoints in the emulator", async () => {
    const { s, a, ref, run } = await fixture(); await checkpointOva(a.token, checkpoint(1));
    await expect(adminOva(teacher, { action: "delete_run", instId: "OVA_V7", sid: s.sid, participantId: a.run.participantId })).rejects.toMatchObject({ code: "validation" });
    await adminOva(teacher, { action: "retention", instId: "OVA_V7", sid: s.sid, retentionDays: 30 });
    expect((await ref.get()).data()?.retentionDays).toBe(30);
    await ref.update({ expiresAt: Timestamp.fromMillis(Date.now() - 1000) });
    await expect(resumeOva({ code: s.code, recoveryCode: a.recoveryCode })).rejects.toMatchObject({ status: 410 });
    await adminOva(teacher, { action: "delete_run", instId: "OVA_V7", sid: s.sid, participantId: a.run.participantId, confirmation: a.run.participantId });
    expect((await run.get()).exists).toBe(false); expect((await run.collection("mission_checkpoints").get()).size).toBe(0);
    expect((await ref.get()).data()?.completedCount).toBe(0);
    await expect(adminOva(teacher, { action: "delete_session", instId: "OVA_V7", sid: s.sid, confirmation: s.code })).rejects.toMatchObject({ code: "closed" });
    await adminOva(teacher, { action: "state", instId: "OVA_V7", sid: s.sid, isOpen: false });
    await expect(adminOva(teacher, { action: "delete_session", instId: "OVA_V7", sid: s.sid, confirmation: "WRONG" })).rejects.toMatchObject({ code: "validation" });
    await adminOva(teacher, { action: "delete_session", instId: "OVA_V7", sid: s.sid, confirmation: s.code });
    expect((await ref.get()).exists).toBe(false); expect((await adminDb().doc(`access_codes/${s.code}`).get()).exists).toBe(false);
  });
  it("shares recovery attempt limits and resets after the window without storing raw credentials", async () => {
    const { s, a } = await fixture(); const now = Date.now();
    for (let i = 0; i < 8; i++) await limitOvaRecovery(s.code, "synthetic-address", a.recoveryCode, now);
    await expect(limitOvaRecovery(s.code, "synthetic-address", a.recoveryCode, now)).rejects.toMatchObject({ status: 429 });
    await limitOvaRecovery(s.code, "synthetic-address", a.recoveryCode, now + 60001);
    const rows = await adminDb().collection("ova_recovery_limits").get();
    const json = JSON.stringify(rows.docs.map(d => ({ id: d.id, ...d.data() })));
    expect(json).not.toContain(a.recoveryCode); expect(json).not.toContain("synthetic-address");
  });
});
