import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { adminDb } from "@/server/firebaseAdmin";
import { beginOva, checkpointOva, createOvaSession, resumeOva } from "@/server/ova";
import { leaderboardAdmin, submitChallenge } from "@/server/ovaChallenges";
import { challenges, DEFAULT_SEASON, SCORING_VERSION } from "@/lib/ova/challenges";
import type { Actor } from "@/server/authorization";
import { solveChallenge } from "../fixtures/ova-challenges";
import { completedProgress } from "../fixtures/ova-v7";
const teacher: Actor = { email: "v9@example.test", grant: { roles: ["teacher"], institutionIds: ["OVA_V9"] } };
const other: Actor = { email: "outside-v9@example.test", grant: { roles: ["teacher"], institutionIds: ["OTHER"] } };
let seq = 0; let env: RulesTestEnvironment;
const evidence = (id = "galeria", seasonId = DEFAULT_SEASON) => ({ challengeId: id, scoringVersion: SCORING_VERSION, seasonId, events: solveChallenge(id) });
async function fixture(mode = "anonymous") {
  const session = await createOvaSession(teacher, { instId: "OVA_V9", label: "Extras ficticios", mode, nominalAuthorization: true });
  const join = async () => { seq++; return beginOva({ code: session.code, requestId: seq.toString(16).padStart(32, "0"), recoveryCode: seq.toString(16).padStart(24, "0").toUpperCase(), ...(mode === "named" ? { name: "Nombre privado de prueba" } : {}) }); };
  const a = await join(); return { session, a, join, request: { instId: "OVA_V9", sid: session.sid }, path: `institutions/OVA_V9/ova_sessions/${session.sid}` };
}
beforeAll(async () => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") throw new Error("Local emulators only");
  process.env.PARTICIPATION_SECRET = "emulator-test-secret-at-least-thirty-two-characters";
  await adminDb().doc("institutions/OVA_V9").set({ name: "Aula de prueba" });
  await adminDb().doc(`role_grants/${teacher.email}`).set(teacher.grant);
  env = await initializeTestEnvironment({ projectId: "demo-ciudadania-phase2a", firestore: { host: "127.0.0.1", port: 8080, rules: readFileSync("firestore.rules", "utf8") } });
});
afterAll(async () => { await env.cleanup(); });
describe("V9 authoritative scores and teacher-only ranking", () => {
  it("adds six V12 challenges without changing earlier awards or pedagogical answers", async () => {
    const { a, request, path } = await fixture();
    await submitChallenge(a.token, evidence());
    for(let i=1;i<=6;i++) await checkpointOva(a.token,{revision:i-1,operationId:String(i).repeat(32),missionId:`S0${i}`,progress:completedProgress(i)});
    const before=(await adminDb().doc(`${path}/runs/${a.run.participantId}`).get()).data()!.progress;
    for(const c of challenges) await submitChallenge(a.token,evidence(c.id));
    const board:any=await leaderboardAdmin(teacher,{...request,action:"view"}); expect(board.rows[0].total).toBe(1200); expect(board.rows[0].opportunities).toBe(12);
    expect((await adminDb().doc(`${path}/runs/${a.run.participantId}`).get()).data()!.progress).toEqual(before);
    expect((await adminDb().collection(`${path}/runs/${a.run.participantId}/challenge_results`).get()).size).toBe(12);
  });
  it("improves only the best mark and acknowledges retries after classroom closure", async () => {
    const { a, request, path } = await fixture();
    const basic = { ...evidence(), events: solveChallenge("galeria", false) };
    expect(await submitChallenge(a.token, basic)).toMatchObject({ score: 80, improvement: 80 });
    expect(await submitChallenge(a.token, evidence())).toMatchObject({ score: 100, improvement: 20 });
    expect(await submitChallenge(a.token, basic)).toMatchObject({ score: 100, improvement: 0 });
    await adminDb().doc(path).update({ isOpen: false });
    expect(await submitChallenge(a.token, evidence())).toMatchObject({ score: 100, improvement: 0 });
    expect((await leaderboardAdmin(teacher, { ...request, action: "view" }) as any).summary.total).toBe(100);
  });
  it("validates evidence and concurrent best-result retries without double points", async () => {
    const { a, request, path } = await fixture();
    await Promise.all([submitChallenge(a.token, evidence()), submitChallenge(a.token, evidence()), submitChallenge(a.token, evidence())]);
    const board: any = await leaderboardAdmin(teacher, { ...request, action: "view" });
    expect(board.rows[0].total).toBe(100); expect(board.summary.challenges).toBe(1);
    expect((await adminDb().collection(`${path}/runs/${a.run.participantId}/challenge_results`).get()).size).toBe(1);
    await expect(submitChallenge(a.token, { ...evidence(), totalScore: 99999 })).rejects.toMatchObject({ code: "validation" });
    await expect(submitChallenge(a.token, { ...evidence(), participantId: "other" })).rejects.toMatchObject({ code: "validation" });
    await expect(submitChallenge(a.token, { ...evidence(), events: [48] })).rejects.toMatchObject({ code: "validation" });
    await expect(submitChallenge(a.token, { ...evidence(), scoringVersion: "wrong" })).rejects.toMatchObject({ code: "version" });
    await expect(submitChallenge(a.token, evidence("ecos"))).rejects.toMatchObject({ code: "locked" });
  });
  it.each(["named", "anonymous"])("%s keeps private identity out of projection and excludes without removing points", async mode => {
    const { a, request } = await fixture(mode); await submitChallenge(a.token, evidence());
    const privateBoard: any = await leaderboardAdmin(teacher, { ...request, action: "view" });
    expect(privateBoard.rows[0].name).toBe(mode === "named" ? "Nombre privado de prueba" : null);
    await expect(leaderboardAdmin(teacher, { ...request, action: "project" })).rejects.toMatchObject({ status: 403 });
    await leaderboardAdmin(teacher, { ...request, action: "settings", competition: true, projection: "top5" });
    const projected: any = await leaderboardAdmin(teacher, { ...request, action: "project" });
    expect(projected.rows[0].alias).toMatch(/^Guardián-[A-F0-9]{8}$/); expect(projected.rows[0].total).toBe(100);
    for (const text of ["Nombre privado", a.run.participantId, a.recoveryCode, "initialReason", "participantId", "name", "email"]) expect(JSON.stringify(projected)).not.toContain(text);
    await leaderboardAdmin(teacher, { ...request, action: "exclude", participantId: a.run.participantId, excluded: true });
    expect((await leaderboardAdmin(teacher, { ...request, action: "project" }) as any).rows).toHaveLength(0);
    expect((await leaderboardAdmin(teacher, { ...request, action: "view" }) as any).rows[0].total).toBe(100);
  });
  it("isolates classrooms, denies SDK writes and requires teacher ownership", async () => {
    const { a, request, path } = await fixture(); const separate = await fixture(); await submitChallenge(a.token, evidence());
    expect((await leaderboardAdmin(teacher, { ...separate.request, action: "view" }) as any).summary.total).toBe(0);
    await expect(leaderboardAdmin(other, { ...request, action: "view" })).rejects.toMatchObject({ status: 403 });
    await expect(leaderboardAdmin({ ...teacher, grant: { roles: ["expert"], institutionIds: ["OVA_V9"] } }, { ...request, action: "settings", competition: true, projection: "top5" })).rejects.toMatchObject({ status: 403 });
    const client = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(client, `${path}/runs/${a.run.participantId}`)));
    await assertFails(setDoc(doc(client, `${path}/runs/${a.run.participantId}/challenge_results/fake`), { score: 100 }));
    await assertFails(getDoc(doc(client, `${path}/runs/${a.run.participantId}/challenge_results/inicio_${SCORING_VERSION}_galeria`)));
  });
  it("new cycles retain historical awards and pedagogical checkpoints, and reset visibility", async () => {
    const { session, a, request, path } = await fixture(); await submitChallenge(a.token, evidence());
    await checkpointOva(a.token, { revision: 0, operationId: "a".repeat(32), missionId: "S01", progress: completedProgress(1) });
    const { seasonId } = await leaderboardAdmin(teacher, { ...request, action: "season", confirmation: session.sid }) as { seasonId: string };
    expect((await leaderboardAdmin(teacher, { ...request, action: "view" }) as any).summary.total).toBe(0);
    await expect(submitChallenge(a.token, evidence())).rejects.toMatchObject({ code: "season" });
    await submitChallenge(a.token, evidence("galeria", seasonId));
    const resumed = await resumeOva({ code: session.code, recoveryCode: a.recoveryCode });
    expect(resumed.run.progress.missions.S01.completed).toBe(true); expect(resumed.run.challenges.seasonId).toBe(seasonId);
    expect((await adminDb().collection(`${path}/runs/${a.run.participantId}/challenge_results`).get()).size).toBe(2);
    await expect(leaderboardAdmin(teacher, { ...request, action: "project" })).rejects.toMatchObject({ status: 403 });
  });
  it("ties share rank and reports unequal opportunities; filters comparable challenges", async () => {
    const { a, join, request } = await fixture(); const b = await join(); await submitChallenge(a.token, evidence()); await submitChallenge(b.token, evidence());
    await checkpointOva(a.token, { revision: 0, operationId: "b".repeat(32), missionId: "S01", progress: completedProgress(1) });
    let board: any = await leaderboardAdmin(teacher, { ...request, action: "view" }); expect(board.rows.map((r: any) => r.rank)).toEqual([1, 1]); expect(board.unequalOpportunities).toBe(true);
    await submitChallenge(a.token, evidence("ecos"));
    board = await leaderboardAdmin(teacher, { ...request, action: "view", challengeId: "galeria" }); expect(board.rows.map((r: any) => r.total)).toEqual([100, 100]);
  });
});
