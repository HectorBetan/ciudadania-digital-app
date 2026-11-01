import "server-only";
import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { authorize, type Actor } from "./authorization";
import { digest, signAdmission, verifyAdmission } from "./tokens";
import { AppError, documentId, keys, record, textValue } from "@/lib/contracts";
import { ovaMissions, ovaVersion } from "@/lib/ova/catalog";
import { initialOvaProgress, validateOvaProgress } from "@/lib/ova/progress";
import { ovaGames } from "@/lib/ova/games";
import legacyDefinition from "@/lib/ova/legacy-v5.json";
import { ovaResourceVersion } from "@/lib/ova/assets";

const codePattern = /^[A-F0-9]{14}$/;
const recoveryPattern = /^[A-F0-9]{24}$/;
const path = (inst: string, sid: string) => `institutions/${inst}/ova_sessions/${sid}`;
const versionHash = digest({ version: ovaVersion, missions: ovaMissions, games: ovaGames });
// Explicit compatibility with the exact definition applied before the media update.
// Unknown versions still fail closed. Original session hashes are never rewritten.
const supportedVersions = new Set([versionHash, digest(legacyDefinition)]);
const stamp = (v: unknown) => v && typeof v === "object" && "toDate" in v && typeof v.toDate === "function" ? v.toDate().toISOString() : null;
function sessionView(data: FirebaseFirestore.DocumentData) {
  return { instId: String(data.instId), sid: String(data.sid), code: String(data.code), label: String(data.label), mode: data.mode as "named" | "anonymous",
    isOpen: data.isOpen === true, startedCount: Number(data.startedCount || 0), completedCount: Number(data.completedCount || 0), version: String(data.version), createdAt: stamp(data.createdAt) };
}
function runView(id: string, data: FirebaseFirestore.DocumentData) {
  return { participantId: id, name: data.mode === "named" ? String(data.name) : null, revision: Number(data.revision), progress: data.progress,
    completedCount: Number(data.completedCount || 0), startedAt: stamp(data.startedAt), updatedAt: stamp(data.updatedAt) };
}
async function sessionFromCode(raw: unknown) {
  const code = textValue(raw, 14, 14).toUpperCase();
  if (!codePattern.test(code)) throw new AppError("session", "Código de aula inválido.", 404);
  const db = adminDb(); const target = (await db.doc(`access_codes/${code}`).get()).data();
  if (!target || target.type !== "ova") throw new AppError("session", "Aplicación OVA inexistente.", 404);
  const ref = db.doc(path(documentId(target.instId), documentId(target.sid)));
  const data = (await ref.get()).data();
  if (!data || data.code !== code || !supportedVersions.has(data.version)) throw new AppError("version", "La versión aplicada no está disponible.", 409);
  return { ref, data, session: sessionView(data) };
}
export async function createOvaSession(actor: Actor, input: unknown) {
  const body = record(input); keys(body, ["instId", "label", "mode", "nominalAuthorization"]);
  const instId = authorize(actor, body.instId); const label = textValue(body.label, 120, 1).trim();
  if (!label) throw new AppError("validation", "Escribe el nombre del grupo.");
  if (body.mode !== "named" && body.mode !== "anonymous") throw new AppError("validation", "Elige una modalidad.");
  if (body.mode === "named" && body.nominalAuthorization !== true) throw new AppError("validation", "Confirma las autorizaciones institucionales para guardar nombres.");
  const db = adminDb();
  for (let i = 0; i < 5; i++) {
    const sid = `OVA_${randomBytes(12).toString("hex")}`; const code = randomBytes(7).toString("hex").toUpperCase();
    const ref = db.doc(path(instId, sid)); const codeRef = db.doc(`access_codes/${code}`);
    const success = await db.runTransaction(async tx => {
      const [inst, existing] = await Promise.all([tx.get(db.doc(`institutions/${instId}`)), tx.get(codeRef)]);
      if (!inst.exists) throw new AppError("session", "Institución inexistente.", 404);
      if (existing.exists) return false;
      tx.create(ref, { instId, sid, code, label, mode: body.mode, version: versionHash, isOpen: true, startedCount: 0, completedCount: 0, createdAt: FieldValue.serverTimestamp(), createdBy: actor.email });
      tx.create(codeRef, { type: "ova", instId, sid }); return true;
    });
    if (success) return sessionView((await ref.get()).data()!);
  }
  throw new AppError("internal", "No se pudo generar el acceso.", 503);
}
export async function adminOva(actor: Actor, input: unknown) {
  const body = record(input); keys(body, ["action", "instId", "sid", "isOpen", "cursor", "participantId"]);
  const instId = authorize(actor, body.instId); const db = adminDb();
  if (body.action === "list") {
    const page = await db.collection(`institutions/${instId}/ova_sessions`).orderBy("createdAt", "desc").limit(100).get();
    return { sessions: page.docs.map(doc => sessionView(doc.data())) };
  }
  const sid = documentId(body.sid); const ref = db.doc(path(instId, sid)); const data = (await ref.get()).data();
  if (!data) throw new AppError("session", "Aplicación inexistente.", 404);
  if (body.action === "state") {
    if (typeof body.isOpen !== "boolean") throw new AppError("validation", "Estado inválido.");
    await ref.update({ isOpen: body.isOpen, updatedAt: FieldValue.serverTimestamp() }); return { ok: true };
  }
  if (body.action === "results") {
    let query = ref.collection("runs").orderBy("__name__").limit(250);
    if (body.cursor) query = query.startAfter(documentId(body.cursor));
    const page = await query.get();
    return { session: sessionView(data), runs: page.docs.map(doc => runView(doc.id, doc.data())), nextCursor: page.size === 250 ? page.docs[page.size - 1].id : null };
  }
  if (body.action === "recover_named") {
    if (data.mode !== "named") throw new AppError("validation", "Solo se puede recuperar por nombre en modalidad con nombre.");
    const participantId = documentId(body.participantId); const runRef = ref.collection("runs").doc(participantId);
    const recoveryCode = randomBytes(12).toString("hex").toUpperCase(); const hash = digest(recoveryCode);
    await db.runTransaction(async tx => {
      const run = (await tx.get(runRef)).data();
      if (!run || run.mode !== "named" || !run.recoveryHash) throw new AppError("session", "Recorrido inexistente.", 404);
      tx.delete(ref.collection("recovery_keys").doc(String(run.recoveryHash)));
      tx.create(ref.collection("recovery_keys").doc(hash), { participantId });
      tx.update(runRef, { recoveryHash: hash, recoveryResetAt: FieldValue.serverTimestamp() });
    });
    return { recoveryCode };
  }
  throw new AppError("validation", "Operación inválida.");
}
export async function resolveOva(code: unknown) {
  const { session } = await sessionFromCode(code);
  return { session: { code: session.code, label: session.label, mode: session.mode, isOpen: session.isOpen }, missions: ovaMissions.map(m => ({ id: m.id, title: m.title })) };
}
export async function startOva(input: unknown) {
  const body = record(input); keys(body, ["code", "name", "participantId", "recoveryCode"]);
  const { ref, session } = await sessionFromCode(body.code);
  const participantId = textValue(body.participantId, 32, 32).toLowerCase();
  const recoveryCode = textValue(body.recoveryCode, 24, 24).toUpperCase();
  if (!/^[a-f0-9]{32}$/.test(participantId) || !recoveryPattern.test(recoveryCode)) throw new AppError("validation", "Credenciales de inicio inválidas.");
  const name = session.mode === "named" ? textValue(body.name, 80, 2).trim().replace(/\s+/g, " ") : "";
  if (session.mode === "named" && name.length < 2) throw new AppError("validation", "Escribe tu nombre.");
  if (session.mode === "anonymous" && body.name !== undefined) throw new AppError("validation", "Esta aplicación no recoge nombres.");
  const db = adminDb(); const hash = digest(recoveryCode); const runRef = ref.collection("runs").doc(participantId); const recoveryRef = ref.collection("recovery_keys").doc(hash);
  const progress = initialOvaProgress();
  const result = await db.runTransaction(async tx => {
    const [current, existing] = await Promise.all([tx.get(ref), tx.get(runRef)]);
    if (existing.exists) {
      const run = existing.data()!;
      if (run.recoveryHash !== hash || run.mode !== session.mode || (session.mode === "named" && run.name !== name)) throw new AppError("authorization", "Este inicio ya existe con otras credenciales.", 401);
      return runView(participantId, run);
    }
    if (!current.data()?.isOpen) throw new AppError("closed", "La aplicación está cerrada.", 409);
    tx.create(runRef, { mode: session.mode, ...(session.mode === "named" ? { name } : {}), progress, revision: 0, completedCount: 0, recoveryHash: hash, startedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    tx.create(recoveryRef, { participantId });
    tx.update(ref, { startedCount: FieldValue.increment(1) });
    return { participantId, name: session.mode === "named" ? name : null, progress, revision: 0 };
  });
  return { session: { code: session.code, label: session.label, mode: session.mode, isOpen: session.isOpen }, run: result, recoveryCode,
    token: signAdmission({ scope: "ova", instId: session.instId, sid: session.sid, participantId, version: session.version }) };
}
export async function resumeOva(input: unknown) {
  const body = record(input); keys(body, ["code", "recoveryCode"]);
  const recoveryCode = textValue(body.recoveryCode, 24, 24).toUpperCase();
  if (!recoveryPattern.test(recoveryCode)) throw new AppError("authorization", "Código de recuperación inválido.", 401);
  const { ref, session } = await sessionFromCode(body.code);
  const entry = (await ref.collection("recovery_keys").doc(digest(recoveryCode)).get()).data();
  if (!entry) throw new AppError("authorization", "No encontramos ese recorrido.", 401);
  const participantId = documentId(entry.participantId); const data = (await ref.collection("runs").doc(participantId).get()).data();
  if (!data || data.recoveryHash !== digest(recoveryCode)) throw new AppError("authorization", "No encontramos ese recorrido.", 401);
  return { session: { code: session.code, label: session.label, mode: session.mode, isOpen: session.isOpen }, run: runView(participantId, data),
    token: signAdmission({ scope: "ova", instId: session.instId, sid: session.sid, participantId, version: session.version }) };
}
export async function saveOva(token: unknown, input: unknown) {
  const admission = verifyAdmission(token, "ova"); const body = record(input); keys(body, ["revision", "operationId", "progress"]);
  if (!Number.isSafeInteger(body.revision) || Number(body.revision) < 0) throw new AppError("validation", "Revisión inválida.");
  const operationId = textValue(body.operationId, 32, 32);
  if (!/^[a-f0-9]{32}$/.test(operationId)) throw new AppError("validation", "Operación inválida.");
  const progress = validateOvaProgress(body.progress); const ref = adminDb().doc(path(admission.instId, admission.sid));
  const runRef = ref.collection("runs").doc(documentId(admission.participantId));
  const result = await adminDb().runTransaction(async tx => {
    const [session, runDoc] = await Promise.all([tx.get(ref), tx.get(runRef)]); const run = runDoc.data();
    if (!session.data()?.isOpen || !run) throw new AppError("closed", "La sesión está cerrada o el recorrido no existe.", 409);
    if (session.data()?.version !== admission.version) throw new AppError("version", "Versión distinta.", 409);
    const requestHash = digest({ revision: body.revision, progress });
    if (run.lastOperationId === operationId) {
      if (run.lastRequestHash !== requestHash) throw new AppError("conflict", "La operación ya existe con otros datos.", 409);
      return { revision: Number(run.revision), progress: run.progress };
    }
    if (run.revision !== body.revision) throw new AppError("conflict", "Este recorrido cambió en otro equipo. Recupéralo antes de continuar.", 409);
    const old = validateOvaProgress(run.progress);
    const active = Object.values(old.missions).find(m => !m.completed && m.voice !== undefined);
    if (active && old.voicePreference !== progress.voicePreference) throw new AppError("validation", "Puedes cambiar la voz después de completar la misión y volver al mapa.");
    for (const mission of ovaMissions) {
      const before = old.missions[mission.id]; const after = progress.missions[mission.id];
      if (before && !after) throw new AppError("conflict", "No se puede eliminar el progreso de una misión.", 409);
      if (before?.voice !== undefined && after?.voice !== before.voice) throw new AppError("validation", "La voz de una misión iniciada no puede cambiar.");
      if (after?.voice !== undefined && before?.voice === undefined && after.voice !== progress.voicePreference) throw new AppError("validation", "La voz debe coincidir con tu preferencia al iniciar.");
      if (before?.completed && (!after?.completed || digest(before) !== digest(after))) throw new AppError("conflict", "Una misión finalizada no se puede sobrescribir.", 409);
      if (after && after.moment > (before?.moment ?? 1) + 1) throw new AppError("validation", "Avanza un momento por vez.");
      if (before && after && after.moment < before.moment) throw new AppError("validation", "El avance no puede retroceder.");
    }
    const completedCount = Object.values(progress.missions).filter(m => m.completed).length;
    const added = completedCount - Number(run.completedCount || 0);
    if (added < 0 || added > 1) throw new AppError("validation", "Completa una misión por vez.");
    tx.update(runRef, { progress, resourceVersion: ovaResourceVersion, revision: Number(run.revision) + 1, completedCount, lastOperationId: operationId, lastRequestHash: requestHash, updatedAt: FieldValue.serverTimestamp() });
    if (added) tx.update(ref, { completedCount: FieldValue.increment(added) });
    return { revision: Number(run.revision) + 1, progress };
  });
  return result;
}
