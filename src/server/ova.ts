import "server-only";
import { randomBytes } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { authorize, type Actor } from "./authorization";
import { digest, signAdmission, verifyAdmission } from "./tokens";
import { AppError, documentId, keys, record, textValue } from "@/lib/contracts";
import { ovaMissions, ovaVersion } from "@/lib/ova/catalog";
import { initialOvaProgress, validateOvaProgress } from "@/lib/ova/progress";
import { ovaGames } from "@/lib/ova/games";
import legacyDefinition from "@/lib/ova/legacy-v5.json";
import { ovaResourceVersion } from "@/lib/ova/assets";
import { completedMissions, continuingMission } from "@/lib/ova/gameState";
import { personalChallenges } from "./ovaChallenges";

const shortAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const codePattern = /^(?:[A-HJ-NP-Z2-9]{6}|[A-F0-9]{14})$/;
const shortCode = () => Array.from(randomBytes(6), byte => shortAlphabet[byte % shortAlphabet.length]).join("");
const recoveryPattern = /^[A-F0-9]{24}$/;
const localStoreCode = (code: string, participantId: string, recoveryHash: string) =>
  digest({ scope: "ova-local", code, participantId, recoveryHash }).slice(0, 24).toUpperCase();
const path = (inst: string, sid: string) => `institutions/${inst}/ova_sessions/${sid}`;
const versionHash = digest({ version: ovaVersion, missions: ovaMissions, games: ovaGames });
// Explicit compatibility with the exact definition applied before the media update.
// Unknown versions still fail closed. Original session hashes are never rewritten.
const supportedVersions = new Set([versionHash, digest(legacyDefinition)]);
const stamp = (v: unknown) => v && typeof v === "object" && "toDate" in v && typeof v.toDate === "function" ? v.toDate().toISOString() : null;
function sessionView(data: FirebaseFirestore.DocumentData) {
  return { instId: String(data.instId), sid: String(data.sid), code: String(data.code), label: String(data.label), mode: data.mode as "named" | "anonymous",
    isOpen: data.isOpen === true, startedCount: Number(data.startedCount || 0), completedCount: Number(data.completedCount || 0), version: String(data.version), createdAt: stamp(data.createdAt), retentionDays: Number(data.retentionDays || 180), expiresAt: stamp(data.expiresAt), savePolicy: data.savePolicy ?? "legacy" };
}
function runView(id: string, data: FirebaseFirestore.DocumentData, session: FirebaseFirestore.DocumentData = {}) {
  return { participantId: id, name: data.mode === "named" ? String(data.name) : null, anonymousId: data.mode === "anonymous" ? data.anonymousId ?? null : null, revision: Number(data.revision), progress: data.progress,
    completedCount: Number(data.completedCount || 0), startedAt: stamp(data.startedAt), updatedAt: stamp(data.updatedAt), credentialVersion: Number(data.credentialVersion || 0), challenges: personalChallenges(session, data) };
}
function checkExpiry(data: FirebaseFirestore.DocumentData) {
  if (data.expiresAt?.toMillis?.() <= Date.now()) throw new AppError("closed", "El periodo de acceso de esta aplicación terminó. Consulta a tu docente.", 410);
}
async function sessionFromCode(raw: unknown) {
  const code = textValue(raw, 14, 6).trim().toUpperCase();
  if (!codePattern.test(code)) throw new AppError("session", "Código de aula inválido.", 404);
  const db = adminDb(); const target = (await db.doc(`access_codes/${code}`).get()).data();
  if (!target || target.type !== "ova") throw new AppError("session", "Aplicación OVA inexistente.", 404);
  const ref = db.doc(path(documentId(target.instId), documentId(target.sid)));
  const data = (await ref.get()).data();
  if (!data || data.deleted || data.code !== code || !supportedVersions.has(data.version)) throw new AppError("version", "La versión aplicada no está disponible.", 409);
  checkExpiry(data);
  return { ref, data, session: sessionView(data) };
}
export async function createOvaSession(actor: Actor, input: unknown) {
  const body = record(input); keys(body, ["instId", "label", "mode", "nominalAuthorization", "retentionDays"]);
  const instId = authorize(actor, body.instId); const label = textValue(body.label, 120, 1).trim();
  if (!label) throw new AppError("validation", "Escribe el nombre del grupo.");
  if (body.mode !== "named" && body.mode !== "anonymous") throw new AppError("validation", "Elige una modalidad.");
  if (body.mode === "named" && body.nominalAuthorization !== true) throw new AppError("validation", "Confirma las autorizaciones institucionales para guardar nombres.");
  const retentionDays = body.retentionDays ?? 180;
  if (!Number.isInteger(retentionDays) || Number(retentionDays) < 30 || Number(retentionDays) > 730) throw new AppError("validation", "El periodo debe estar entre 30 y 730 días.");
  const db = adminDb();
  for (let i = 0; i < 5; i++) {
    const sid = `OVA_${randomBytes(12).toString("hex")}`; const code = shortCode();
    const ref = db.doc(path(instId, sid)); const codeRef = db.doc(`access_codes/${code}`);
    const success = await db.runTransaction(async tx => {
      const [inst, existing] = await Promise.all([tx.get(db.doc(`institutions/${instId}`)), tx.get(codeRef)]);
      if (!inst.exists) throw new AppError("session", "Institución inexistente.", 404);
      if (existing.exists) return false;
      tx.create(ref, { instId, sid, code, label, mode: body.mode, version: versionHash, savePolicy: "mission-checkpoint-v7", retentionDays, expiresAt: Timestamp.fromMillis(Date.now() + Number(retentionDays) * 86400000), isOpen: true, startedCount: 0, completedCount: 0, createdAt: FieldValue.serverTimestamp(), createdBy: actor.email });
      tx.create(codeRef, { type: "ova", instId, sid }); return true;
    });
    if (success) return sessionView((await ref.get()).data()!);
  }
  throw new AppError("internal", "No se pudo generar el acceso.", 503);
}
export async function adminOva(actor: Actor, input: unknown) {
  const body = record(input); keys(body, ["action", "instId", "sid", "isOpen", "cursor", "participantId", "retentionDays", "confirmation"]);
  const instId = authorize(actor, body.instId); const db = adminDb();
  if (body.action === "list") {
    const page = await db.collection(`institutions/${instId}/ova_sessions`).orderBy("createdAt", "desc").limit(100).get();
    return { sessions: page.docs.map(doc => sessionView(doc.data())) };
  }
  const sid = documentId(body.sid); const ref = db.doc(path(instId, sid)); const data = (await ref.get()).data();
  if (!data) throw new AppError("session", "Aplicación inexistente.", 404);
  if (body.action === "delete_session") {
    if (body.confirmation !== data.code) throw new AppError("validation", "Escribe el código de la aplicación para confirmar.");
    await db.runTransaction(async tx => {
      const current = (await tx.get(ref)).data();
      if (!current) throw new AppError("session", "Aplicación inexistente.", 404);
      if (current.isOpen) throw new AppError("closed", "Cierra la aplicación antes de eliminarla.", 409);
      const codeRef = db.doc(`access_codes/${current.code}`);
      const access = (await tx.get(codeRef)).data();
      if (access?.type === "ova" && access.instId === instId && access.sid === sid) tx.delete(codeRef);
      tx.update(ref, { deleted: true, isOpen: false });
    });
    await db.recursiveDelete(ref); return { ok: true };
  }
  if (data.deleted) throw new AppError("session", "Aplicación inexistente.", 404);
  if (body.action === "retention") {
    const days = body.retentionDays;
    if (!Number.isInteger(days) || Number(days) < 30 || Number(days) > 730) throw new AppError("validation", "Elige entre 30 y 730 días.");
    await ref.update({ retentionDays: days, expiresAt: Timestamp.fromMillis(Date.now() + Number(days) * 86400000), updatedAt: FieldValue.serverTimestamp() }); return { ok: true };
  }
  if (body.action === "delete_run") {
    const id = documentId(body.participantId);
    if (body.confirmation !== id) throw new AppError("validation", "Confirma el recorrido que se eliminará.");
    const runRef = ref.collection("runs").doc(id);
    await db.runTransaction(async tx => {
      const row = (await tx.get(runRef)).data();
      if (!row || row.deleted) return;
      if (row.recoveryHash) tx.delete(ref.collection("recovery_keys").doc(String(row.recoveryHash)));
      tx.update(runRef, { deleted: true });
      tx.update(ref, { startedCount: FieldValue.increment(-1), completedCount: FieldValue.increment(-Number(row.completedCount || 0)) });
    });
    await db.recursiveDelete(runRef); return { ok: true };
  }
  if (body.action === "purge_expired") {
    if (body.confirmation !== sid || data.isOpen || !data.expiresAt || data.expiresAt.toMillis() > Date.now()) throw new AppError("validation", "Solo se puede purgar una aplicación cerrada, vencida y confirmada.");
    await ref.update({ isOpen: false, deleted: true });
    await db.doc(`access_codes/${data.code}`).delete(); await db.recursiveDelete(ref); return { ok: true };
  }
  if (body.action === "state") {
    if (typeof body.isOpen !== "boolean") throw new AppError("validation", "Estado inválido.");
    await db.runTransaction(async tx => {
      const current = (await tx.get(ref)).data();
      if (!current || current.deleted) throw new AppError("session", "Aplicación inexistente.", 404);
      tx.update(ref, { isOpen: body.isOpen, updatedAt: FieldValue.serverTimestamp() });
    }); return { ok: true };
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
      tx.update(runRef, { recoveryHash: hash, credentialVersion: Number(run.credentialVersion || 0) + 1, recoveryResetAt: FieldValue.serverTimestamp() });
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
  return startAssignedOva(input, false);
}
async function startAssignedOva(input: unknown, assigned: boolean) {
  const body = record(input); keys(body, ["code", "name", "participantId", "recoveryCode"]);
  const { ref, session } = await sessionFromCode(body.code);
  if (!assigned && session.savePolicy === "mission-checkpoint-v7") throw new AppError("version", "Recarga el juego para iniciar una aventura con la versión actual.", 409);
  const requestedId = textValue(body.participantId, 32, 32).toLowerCase();
  const recoveryCode = textValue(body.recoveryCode, 24, 24).toUpperCase();
  if (!/^[a-f0-9]{32}$/.test(requestedId) || !recoveryPattern.test(recoveryCode)) throw new AppError("validation", "Credenciales de inicio inválidas.");
  const name = session.mode === "named" ? textValue(body.name, 80, 2).trim().replace(/\s+/g, " ") : "";
  if (session.mode === "named" && name.length < 2) throw new AppError("validation", "Escribe tu nombre.");
  if (session.mode === "anonymous" && body.name !== undefined) throw new AppError("validation", "Esta aplicación no recoge nombres.");
  const participantId = assigned && session.mode === "named" ? digest({ scope: "ova-named-run", code: session.code, name: name.toLocaleLowerCase("es") }).slice(0, 32) : requestedId;
  const db = adminDb(); const hash = digest(recoveryCode); const runRef = ref.collection("runs").doc(participantId); const recoveryRef = ref.collection("recovery_keys").doc(hash);
  if (session.mode === "named") {
    const matches = await ref.collection("runs").where("name", "==", name).get();
    if (matches.docs.some(doc => doc.id !== participantId && !doc.data().deleted)) throw new AppError("conflict", "Ese nombre de usuario ya tiene una aventura en esta sesión. Elige Continuar aventura.", 409);
  }
  const progress = initialOvaProgress(); const publicAlias = `Guardián-${randomBytes(4).toString("hex").toUpperCase()}`;
  const result = await db.runTransaction(async tx => {
    const [current, existing] = await Promise.all([tx.get(ref), tx.get(runRef)]);
    if (existing.exists) {
      const run = existing.data()!;
      if (run.recoveryHash !== hash || run.mode !== session.mode || (session.mode === "named" && run.name !== name)) throw new AppError("authorization", "Este inicio ya existe con otras credenciales.", 401);
      if (run.deleted) throw new AppError("authorization", "Este recorrido ya no está disponible.", 401);
      return runView(participantId, run, current.data());
    }
    if (!current.data()?.isOpen) throw new AppError("closed", "La aplicación está cerrada.", 409);
    const nextAnonNumber = Number(current.data()?.nextAnonNumber || 1);
    if (session.mode === "anonymous" && (!Number.isSafeInteger(nextAnonNumber) || nextAnonNumber > 999999)) throw new AppError("closed", "No hay más usuarios anónimos disponibles en esta sesión.", 409);
    const anonymousId = session.mode === "anonymous" ? `anon${String(nextAnonNumber).padStart(2, "0")}` : null;
    tx.create(runRef, { publicAlias, mode: session.mode, ...(session.mode === "named" ? { name } : { anonymousId }), progress, revision: 0, completedCount: 0, recoveryHash: hash, startedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    tx.create(recoveryRef, { participantId });
    tx.update(ref, { startedCount: FieldValue.increment(1), ...(anonymousId ? { nextAnonNumber: nextAnonNumber + 1 } : {}) });
    return { participantId, name: session.mode === "named" ? name : null, anonymousId, progress, revision: 0, credentialVersion: 0, challenges: personalChallenges(current.data()!, { publicAlias }) };
  });
  return { session: { code: session.code, label: session.label, mode: session.mode, isOpen: session.isOpen }, run: result, recoveryCode,
    localCode: localStoreCode(session.code, participantId, hash),
    token: signAdmission({ scope: "ova", instId: session.instId, sid: session.sid, participantId, version: session.version, credentialVersion: result.credentialVersion }) };
}
export async function beginOva(input: unknown) {
  const body = record(input); keys(body, ["code", "name", "requestId", "recoveryCode"]);
  const requestId = textValue(body.requestId, 32, 32);
  if (!/^[a-f0-9]{32}$/.test(requestId)) throw new AppError("validation", "Solicitud de inicio inválida.");
  // The server assigns the participant ID. Retries with the same secret/request are idempotent.
  const participantId = digest({ code: body.code, requestId, recoveryCode: body.recoveryCode }).slice(0, 32);
  return startAssignedOva({ code: body.code, participantId, recoveryCode: body.recoveryCode, ...(body.name === undefined ? {} : { name: body.name }) }, true);
}
export async function resumeOva(input: unknown) {
  const body = record(input); keys(body, ["code", "name", "anonymousId", "recoveryCode"]);
  const { ref, session } = await sessionFromCode(body.code);
  if (body.name !== undefined) {
    if (session.mode !== "named" || body.recoveryCode !== undefined) throw new AppError("validation", "Acceso inválido para esta aventura.");
    const name = textValue(body.name, 80, 2).trim().replace(/\s+/g, " ");
    if (name.length < 2) throw new AppError("validation", "Escribe tu nombre de usuario.");
    const matches = await ref.collection("runs").where("name", "==", name).get();
    const runs = matches.docs.filter(doc => !doc.data().deleted && doc.data().mode === "named");
    if (runs.length !== 1) throw new AppError("authorization", runs.length > 1 ? "Hay varias aventuras con ese nombre. Pide ayuda a tu docente." : "No encontramos una aventura con ese nombre de usuario.", 401);
    const run = runs[0]; const data = run.data();
    return { session: { code: session.code, label: session.label, mode: session.mode, isOpen: session.isOpen }, run: runView(run.id, data, (await ref.get()).data()),
      localCode: localStoreCode(session.code, run.id, String(data.recoveryHash)),
      token: signAdmission({ scope: "ova", instId: session.instId, sid: session.sid, participantId: run.id, version: session.version, credentialVersion: Number(data.credentialVersion || 0) }) };
  }
  if (body.anonymousId !== undefined) {
    if (session.mode !== "anonymous" || body.recoveryCode !== undefined) throw new AppError("validation", "Acceso inválido para esta aventura.");
    const anonymousId = textValue(body.anonymousId, 10, 6).trim().toLowerCase();
    if (!/^anon\d{2,6}$/.test(anonymousId)) throw new AppError("validation", "Escribe tu usuario anónimo, por ejemplo anon06.");
    const matches = await ref.collection("runs").where("anonymousId", "==", anonymousId).get();
    const runs = matches.docs.filter(doc => !doc.data().deleted && doc.data().mode === "anonymous");
    if (runs.length !== 1) throw new AppError("authorization", "No encontramos una aventura con ese usuario anónimo.", 401);
    const run = runs[0]; const data = run.data();
    return { session: { code: session.code, label: session.label, mode: session.mode, isOpen: session.isOpen }, run: runView(run.id, data, (await ref.get()).data()),
      localCode: localStoreCode(session.code, run.id, String(data.recoveryHash)),
      token: signAdmission({ scope: "ova", instId: session.instId, sid: session.sid, participantId: run.id, version: session.version, credentialVersion: Number(data.credentialVersion || 0) }) };
  }
  const recoveryCode = textValue(body.recoveryCode, 24, 24).toUpperCase();
  if (!recoveryPattern.test(recoveryCode)) throw new AppError("authorization", "Código de recuperación inválido.", 401);
  const entry = (await ref.collection("recovery_keys").doc(digest(recoveryCode)).get()).data();
  if (!entry) throw new AppError("authorization", "No encontramos ese recorrido.", 401);
  const participantId = documentId(entry.participantId); const data = (await ref.collection("runs").doc(participantId).get()).data();
  if (!data || data.deleted || data.recoveryHash !== digest(recoveryCode)) throw new AppError("authorization", "No encontramos ese recorrido.", 401);
  return { session: { code: session.code, label: session.label, mode: session.mode, isOpen: session.isOpen }, run: runView(participantId, data, (await ref.get()).data()),
    token: signAdmission({ scope: "ova", instId: session.instId, sid: session.sid, participantId, version: session.version, credentialVersion: Number(data.credentialVersion || 0) }) };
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
    if (!session.data()?.isOpen || !run || run.deleted) throw new AppError("closed", "La sesión está cerrada o el recorrido no existe.", 409);
    checkExpiry(session.data()!);
    if ((admission.credentialVersion ?? 0) !== Number(run.credentialVersion || 0)) throw new AppError("authorization", "El acceso fue renovado. Usa el nuevo código privado.", 401);
    if (session.data()?.savePolicy === "mission-checkpoint-v7" || run.savePolicy === "mission-checkpoint-v7") throw new AppError("version", "Esta aventura guarda al completar la misión. Recarga el juego para continuar.", 409);
    if (session.data()?.version !== admission.version) throw new AppError("version", "Versión distinta.", 409);
    const requestHash = digest({ revision: body.revision, progress });
    if (run.lastOperationId === operationId) {
      if (run.lastRequestHash !== requestHash) throw new AppError("conflict", "La operación ya existe con otros datos.", 409);
      return { revision: Number(run.revision), progress: run.progress };
    }
    if (run.revision !== body.revision) throw new AppError("conflict", "Este recorrido cambió en otro equipo. Recupéralo antes de continuar.", 409);
    const old = validateOvaProgress(run.progress);
    for (const mission of ovaMissions) {
      const before = old.missions[mission.id]; const after = progress.missions[mission.id];
      if (before && !after) throw new AppError("conflict", "No se puede eliminar el progreso de una misión.", 409);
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

/** V7 writes one consolidated, immutable mission checkpoint. No intermediate clicks. */
export async function checkpointOva(token: unknown, input: unknown) {
  const admission = verifyAdmission(token, "ova"); const body = record(input);
  keys(body, ["revision", "operationId", "missionId", "progress"]);
  if (!Number.isSafeInteger(body.revision) || Number(body.revision) < 0) throw new AppError("validation", "Revisión inválida.");
  const operationId = textValue(body.operationId, 32, 32);
  if (!/^[a-f0-9]{32}$/.test(operationId)) throw new AppError("validation", "Operación inválida.");
  const missionId = textValue(body.missionId, 3, 3); const progress = validateOvaProgress(body.progress);
  if (!ovaMissions.some(m => m.id === missionId) || !progress.missions[missionId]?.completed || progress.missions[missionId].moment !== 7 || Object.values(progress.missions).some(m => !m.completed)) throw new AppError("validation", "Envía únicamente una misión terminada y los cierres anteriores.");
  const db = adminDb(); const ref = db.doc(path(admission.instId, admission.sid));
  const runRef = ref.collection("runs").doc(documentId(admission.participantId));
  const checkpointRef = runRef.collection("mission_checkpoints").doc(missionId);
  const requestHash = digest(body);
  return db.runTransaction(async tx => {
    const [sessionDoc, runDoc, checkpointDoc] = await Promise.all([tx.get(ref), tx.get(runRef), tx.get(checkpointRef)]);
    const session = sessionDoc.data(); const run = runDoc.data(); const previous = checkpointDoc.data();
    if (!session || !run || session.deleted || run.deleted) throw new AppError("authorization", "Esta aventura ya no está disponible.", 401);
    if ((admission.credentialVersion ?? 0) !== Number(run.credentialVersion || 0)) throw new AppError("authorization", "El acceso fue renovado. Usa tu nuevo código privado.", 401);
    if (session.version !== admission.version) throw new AppError("version", "Versión de aventura distinta.", 409);
    // Acknowledgement recovery remains possible after the teacher closes admission.
    if (previous) {
      if (previous.operationId !== operationId || previous.requestHash !== requestHash) throw new AppError("conflict", "Esta misión ya se guardó con otra versión. Recupera la aventura para comparar.", 409);
      return { revision: previous.revision as number, progress: previous.progress as typeof progress };
    }
    checkExpiry(session);
    if (!session.isOpen) throw new AppError("closed", "Tu docente cerró la aplicación. El cierre permanece en este dispositivo.", 409);
    if (run.revision !== body.revision) throw new AppError("conflict", "La nube cambió en otro equipo. Recupera la aventura antes de sincronizar.", 409);
    const old = validateOvaProgress(run.progress); const count = completedMissions(old);
    if (ovaMissions[count]?.id !== missionId || completedMissions(progress) !== count + 1 || progress.missionId !== continuingMission(progress)) throw new AppError("validation", "Completa las misiones en su orden.");
    for (const mission of ovaMissions.slice(0, count)) if (digest(old.missions[mission.id]) !== digest(progress.missions[mission.id])) throw new AppError("conflict", "Los cierres anteriores se conservan sin sobrescribir.", 409);
    const entry = progress.missions[missionId];
    if (!entry.workshop?.confirmed || !entry.voice || entry.voice !== progress.voicePreference) throw new AppError("validation", "Completa la actividad y conserva tu preferencia de narración.");
    const revision = Number(run.revision) + 1;
    tx.create(checkpointRef, { operationId, requestHash, revision, missionId, progress, contentVersion: session.version, resourceVersion: ovaResourceVersion, schema: 7, createdAt: FieldValue.serverTimestamp() });
    tx.update(runRef, { progress, revision, completedCount: count + 1, savePolicy: "mission-checkpoint-v7", resourceVersion: ovaResourceVersion, updatedAt: FieldValue.serverTimestamp() });
    tx.update(ref, { completedCount: FieldValue.increment(1) });
    return { revision, progress };
  });
}
