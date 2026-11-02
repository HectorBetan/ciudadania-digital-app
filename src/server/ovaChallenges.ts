import "server-only";
import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { authorize, type Actor } from "./authorization";
import { verifyAdmission } from "./tokens";
import { AppError, documentId, keys, record } from "@/lib/contracts";
import { challenges, challengeById, challengeUnlocked, DEFAULT_SEASON, replayChallenge, SCORING_VERSION, type ChallengeResult } from "@/lib/ova/challenges";

export const defaultLeaderboardSettings = { competition: false, projection: "off" as "off" | "top5" | "top10" | "collective" };
const sessionPath = (instId: string, sid: string) => `institutions/${instId}/ova_sessions/${sid}`;
const seasonOf = (s: FirebaseFirestore.DocumentData) => String(s.leaderboardSeasonId ?? DEFAULT_SEASON);
export function personalChallenges(session: FirebaseFirestore.DocumentData, run: FirebaseFirestore.DocumentData) {
  return { seasonId: seasonOf(session), scoringVersion: SCORING_VERSION, confirmed: run.scoreSeasonId === seasonOf(session) && run.scoringVersion === SCORING_VERSION ? run.challengeScores ?? {} : {}, publicAlias: run.publicAlias ?? null };
}
export async function submitChallenge(token: unknown, input: unknown) {
  const a = verifyAdmission(token, "ova"); const b = record(input); keys(b, ["challengeId", "scoringVersion", "seasonId", "events"]);
  const c = challengeById(String(b.challengeId));
  if (b.scoringVersion !== SCORING_VERSION) throw new AppError("version", "Este reto usa otras reglas de puntos. Recarga para conservar las versiones separadas.", 409);
  const result = replayChallenge(c.id, b.events as number[]);
  if (!result.finished) throw new AppError("validation", "El reto todavía no está completo.");
  const db = adminDb(); const ref = db.doc(sessionPath(a.instId, a.sid)); const runRef = ref.collection("runs").doc(documentId(a.participantId));
  return db.runTransaction(async tx => {
    const [sDoc, rDoc] = await Promise.all([tx.get(ref), tx.get(runRef)]); const s = sDoc.data(); const run = rDoc.data();
    if (!s || !run || s.deleted || run.deleted || (a.credentialVersion ?? 0) !== Number(run.credentialVersion || 0)) throw new AppError("authorization", "Recupera tu aventura con el código privado vigente.", 401);
    if (a.version !== s.version) throw new AppError("version", "Versión de aventura distinta.", 409);
    if (s.expiresAt?.toMillis() <= Date.now()) throw new AppError("closed", "La aplicación venció.", 410);
    const seasonId = seasonOf(s);
    if (b.seasonId !== seasonId) throw new AppError("season", "Tu docente inició otro ciclo. Tu resultado de práctica se conserva; recupera la aventura para entrar al ciclo actual.", 409);
    if (!challengeUnlocked(c.missionId, run.progress.missions)) throw new AppError("locked", "Primero sincroniza el cierre de la misión anterior.", 409);
    const scoreRef = runRef.collection("challenge_results").doc(`${seasonId}_${SCORING_VERSION}_${c.id}`);
    const oldDoc = await tx.get(scoreRef); const old = oldDoc.data();
    const scores: Record<string, ChallengeResult> = run.scoreSeasonId === seasonId && run.scoringVersion === SCORING_VERSION ? run.challengeScores ?? {} : {};
    if (old && old.score >= result.score) return { ...personalChallenges(s, run), score: old.score, improvement: 0 };
    if (!s.isOpen) throw new AppError("closed", "La aplicación está cerrada. Tus puntos siguen pendientes en este equipo.", 409);
    const row: ChallengeResult = { challengeId: c.id, missionId: c.missionId, score: result.score, badge: c.badge };
    const next = { ...scores, [c.id]: row }; const publicAlias = run.publicAlias ?? `Guardián-${randomBytes(4).toString("hex").toUpperCase()}`;
    tx.set(scoreRef, { ...row, seasonId, scoringVersion: SCORING_VERSION, updatedAt: FieldValue.serverTimestamp() });
    tx.update(runRef, { challengeScores: next, scoreSeasonId: seasonId, scoringVersion: SCORING_VERSION, publicAlias, scoresUpdatedAt: FieldValue.serverTimestamp() });
    return { seasonId, scoringVersion: SCORING_VERSION, confirmed: next, publicAlias, score: result.score, improvement: result.score - Number(old?.score ?? 0) };
  });
}
export async function leaderboardAdmin(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["action", "instId", "sid", "competition", "projection", "participantId", "excluded", "confirmation", "missionId", "challengeId"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid); const ref = adminDb().doc(sessionPath(instId, sid)); const s = (await ref.get()).data();
  if (!s || s.deleted) throw new AppError("session", "Aplicación inexistente.", 404);
  if (b.action === "settings") {
    if (typeof b.competition !== "boolean" || !["off", "top5", "top10", "collective"].includes(String(b.projection))) throw new AppError("validation", "Configuración inválida.");
    const settings = { competition: b.competition, projection: b.competition ? b.projection : "off" };
    await ref.update({ leaderboardSettings: settings }); return { settings };
  }
  if (b.action === "exclude") {
    if (typeof b.excluded !== "boolean") throw new AppError("validation", "Estado inválido.");
    await ref.collection("runs").doc(documentId(b.participantId)).update({ leaderboardExcluded: b.excluded }); return { ok: true };
  }
  if (b.action === "season") {
    if (b.confirmation !== sid) throw new AppError("validation", "Confirma el inicio de un nuevo ciclo.");
    const seasonId = randomBytes(8).toString("hex"); await ref.update({ leaderboardSeasonId: seasonId, leaderboardSettings: defaultLeaderboardSettings }); return { seasonId };
  }
  if (b.action !== "view" && b.action !== "project") throw new AppError("validation", "Operación inválida.");
  if (b.missionId !== undefined && !/^S0[1-6]$/.test(String(b.missionId))) throw new AppError("validation", "Misión inválida.");
  if (b.challengeId !== undefined) challengeById(String(b.challengeId));
  const settings = s.leaderboardSettings ?? defaultLeaderboardSettings;
  const active = s.isOpen === true && !(s.expiresAt?.toMillis() <= Date.now());
  if (b.action === "project" && (!active || !settings.competition || settings.projection === "off")) throw new AppError("authorization", "La proyección está desactivada.", 403);
  // Teacher-only read. No publicly queryable scoreboard or access-code endpoint exists.
  const docs = await ref.collection("runs").get();
  const rows = docs.docs.filter(d => !d.data().deleted).map(doc => {
    const run = doc.data(); const personal = personalChallenges(s, run); const scores = Object.values(personal.confirmed) as ChallengeResult[];
    const filtered = scores.filter(r => (!b.missionId || r.missionId === b.missionId) && (!b.challengeId || r.challengeId === b.challengeId));
    return { participantId: doc.id, name: s.mode === "named" ? String(run.name) : null, publicAlias: run.publicAlias ?? null, total: filtered.reduce((sum, r) => sum + r.score, 0), completedChallenges: filtered.length, badges: filtered.map(r => r.badge), updatedAt: run.scoresUpdatedAt?.toDate?.().toISOString() ?? null, excluded: run.leaderboardExcluded === true, opportunities: challenges.filter(c => challengeUnlocked(c.missionId, run.progress.missions)).length, incompatible: Boolean(run.scoringVersion && run.scoringVersion !== SCORING_VERSION), scores: filtered };
  });
  const sorted = rows.sort((a, b) => b.total - a.total || String(a.publicAlias ?? a.participantId).localeCompare(String(b.publicAlias ?? b.participantId)));
  let rank = 0; let prior = -1;
  const ranked = sorted.map((r, i) => { if (r.total !== prior) rank = i + 1; prior = r.total; return { ...r, rank }; });
  const summary = { participants: rows.length, participating: rows.filter(r => r.completedChallenges > 0).length, challenges: rows.reduce((sum, r) => sum + r.completedChallenges, 0), total: rows.reduce((sum, r) => sum + r.total, 0) };
  if (b.action === "project") {
    const permitted = ranked.filter(r => !r.excluded && r.publicAlias && r.completedChallenges > 0 && !r.incompatible);
    // Build the projection from an allowlist; never spread a private row into this response.
    return { mode: settings.projection, summary: { challenges: permitted.reduce((n, r) => n + r.completedChallenges, 0), total: permitted.reduce((n, r) => n + r.total, 0) }, rows: settings.projection === "collective" ? [] : permitted.slice(0, settings.projection === "top5" ? 5 : 10).map(r => ({ alias: r.publicAlias, total: r.total, badges: r.badges })), notice: "Puntos de retos voluntarios. No son notas. Las oportunidades pueden variar; compara el mismo desafío." };
  }
  return { seasonId: seasonOf(s), scoringVersion: SCORING_VERSION, settings, active, rows: ranked, summary, unequalOpportunities: new Set(rows.map(r => r.opportunities)).size > 1 || rows.some(r => r.incompatible) };
}
