import "server-only";
import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { authorize, type Actor } from "./authorization";
import { digest, signAdmission, verifyAdmission } from "./tokens";
import { AppError, documentId, keys, record, textValue } from "@/lib/contracts";
import { getUnit, type UnitAccess, type UnitAdmission, type UnitSession, type UnitRun, type UnitDefinition } from "@/lib/units/catalog";

const sessionPath = (inst: unknown, sid: unknown) => `institutions/${documentId(inst)}/unit_sessions/${documentId(sid)}`;
const versionPath = (id: unknown, version: unknown) => `unit_definitions/${documentId(id)}/versions/${documentId(version)}`;
const iso = (value: unknown): string => value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function" ? value.toDate().toISOString() : "";
function hex(value: unknown, length: number) { const text = textValue(value, length, length); if (!new RegExp(`^[a-f0-9]{${length}}$`).test(text)) throw new AppError("validation", "Acceso de progreso inválido."); return text; }
function publicSession(data: Record<string, unknown>): UnitSession {
  return { instId: String(data.instId), sid: String(data.sid), code: String(data.code), unitId: String(data.unitId), versionId: String(data.versionId), contentHash: String(data.contentHash),
    label: String(data.label), isOpen: data.isOpen === true, startedCount: Number(data.startedCount), completedCount: Number(data.completedCount), createdAt: iso(data.createdAt) };
}
function publicRun(id: string, data: Record<string, unknown>): UnitRun {
  return { participantId: id, revision: Number(data.revision), progress: data.progress as UnitRun["progress"], status: data.status === "completed" ? "completed" : "in_progress",
    startedAt: iso(data.startedAt), updatedAt: iso(data.updatedAt), completedAt: iso(data.completedAt) || null, lastOperationId: typeof data.lastOperationId === "string" ? data.lastOperationId : null };
}
function verifiedDefinition(session: Record<string, unknown>, version: Record<string, unknown> | undefined): UnitDefinition {
  const unit = getUnit(session.unitId, session.versionId);
  if (!version || version.contentHash !== session.contentHash || digest(version.definition) !== session.contentHash || digest(unit.definition) !== session.contentHash) throw new AppError("version", "La versión de esta unidad no está disponible. Avisa al docente.", 409);
  return version.definition as UnitDefinition;
}
export async function createUnitSession(actor: Actor, input: unknown) {
  const body = record(input); keys(body, ["instId", "label", "unitId"]);
  const instId = authorize(actor, body.instId); const unit = getUnit(body.unitId);
  const label = textValue(body.label, 120, 1).trim(); if (!label) throw new AppError("validation", "Escribe un nombre para la sesión.");
  const { definition } = unit; const contentHash = digest(definition); const db = adminDb();
  for (let attempt = 0; attempt < 5; attempt++) {
    const sid = `UNIT_${randomBytes(12).toString("hex")}`; const code = randomBytes(7).toString("hex").toUpperCase();
    const ref = db.doc(sessionPath(instId, sid)); const codeRef = db.doc(`access_codes/${code}`); const versionRef = db.doc(versionPath(definition.id, definition.versionId));
    const session = { instId, sid, code, label, unitId: definition.id, versionId: definition.versionId, contentHash, isOpen: true, startedCount: 0, completedCount: 0 };
    const saved = await db.runTransaction(async tx => {
      const [institution, existingCode, version] = await Promise.all([tx.get(db.doc(`institutions/${instId}`)), tx.get(codeRef), tx.get(versionRef)]);
      if (!institution.exists) throw new AppError("session", "La institución no existe.", 404);
      if (existingCode.exists) return false;
      if (version.exists && (version.data()?.contentHash !== contentHash || digest(version.data()?.definition) !== contentHash)) throw new AppError("version", "Publica una versión nueva antes de cambiar la unidad.", 409);
      if (!version.exists) tx.create(versionRef, { definition, contentHash, publishedAt: FieldValue.serverTimestamp() });
      tx.create(ref, { ...session, createdAt: FieldValue.serverTimestamp() });
      tx.create(codeRef, { type: "didactic_unit", instId, sid }); return true;
    });
    if (saved) return publicSession((await ref.get()).data()!);
  }
  throw new AppError("internal", "No se pudo crear el acceso. Reintenta.", 503);
}
export async function manageUnitSessions(actor: Actor, input: unknown) {
  const body = record(input); keys(body, ["action", "instId", "unitId", "sid", "isOpen"]);
  const instId = authorize(actor, body.instId); const unit = getUnit(body.unitId); const db = adminDb();
  if (body.action === "list") {
    const list = await db.collection(`institutions/${instId}/unit_sessions`).where("unitId", "==", unit.definition.id).orderBy("createdAt", "desc").limit(100).get();
    return { sessions: list.docs.map(doc => publicSession(doc.data())), limit: 100 };
  }
  if (body.action !== "state" || typeof body.isOpen !== "boolean") throw new AppError("validation", "Operación inválida.");
  const ref = db.doc(sessionPath(instId, body.sid));
  await db.runTransaction(async tx => { const session = (await tx.get(ref)).data();
    if (!session || session.unitId !== unit.definition.id) throw new AppError("session", "Sesión de unidad inexistente.", 404);
    tx.update(ref, { isOpen: body.isOpen, updatedAt: FieldValue.serverTimestamp() }); });
  return { ok: true };
}
export async function resolveUnit(codeInput: unknown): Promise<UnitAccess> {
  const code = textValue(codeInput, 14, 14).toUpperCase();
  if (!/^[A-F0-9]{14}$/.test(code)) throw new AppError("session", "No encontramos esa actividad.", 404);
  const db = adminDb(); const target = (await db.doc(`access_codes/${code}`).get()).data();
  if (!target || target.type !== "didactic_unit") throw new AppError("session", "No encontramos esa unidad.", 404);
  const session = (await db.doc(sessionPath(target.instId, target.sid)).get()).data();
  if (!session || session.code !== code) throw new AppError("session", "Acceso de unidad inválido.", 404);
  const version = (await db.doc(versionPath(session.unitId, session.versionId)).get()).data();
  return { session: publicSession(session), definition: verifiedDefinition(session, version) };
}
export async function admitUnit(input: unknown, start = false): Promise<UnitAdmission> {
  const body = record(input); keys(body, ["code", "participantId", "resumeSecret"]);
  const participantId = hex(body.participantId, 32); const secretHash = digest(hex(body.resumeSecret, 64));
  const access = await resolveUnit(body.code); const db = adminDb();
  const sessionRef = db.doc(sessionPath(access.session.instId, access.session.sid)); const ref = sessionRef.collection("runs").doc(participantId);
  await db.runTransaction(async tx => {
    const [session, run] = await Promise.all([tx.get(sessionRef), tx.get(ref)]);
    if (run.exists) { if (run.data()?.secretHash !== secretHash) throw new AppError("authorization", "No tienes el acceso para recuperar este recorrido.", 401); return; }
    if (!start) throw new AppError("session", "No encontramos ese recorrido.", 404);
    if (!session.data()?.isOpen) throw new AppError("closed", "La sesión de unidad está cerrada.", 409);
    tx.create(ref, { secretHash, progress: getUnit(access.session.unitId, access.session.versionId).initialProgress, revision: 0, status: "in_progress", startedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    tx.update(sessionRef, { startedCount: FieldValue.increment(1) });
  });
  return { ...access, run: publicRun(participantId, (await ref.get()).data()!), token: signAdmission({ scope: "unit", instId: access.session.instId, sid: access.session.sid, participantId, version: access.session.contentHash }) };
}
export async function saveUnitProgress(token: unknown, input: unknown) {
  const admission = verifyAdmission(token, "unit"); const participantId = hex(admission.participantId, 32);
  const body = record(input); keys(body, ["operationId", "revision", "progress", "complete"]);
  const operationId = hex(body.operationId, 32);
  if (!Number.isSafeInteger(body.revision) || Number(body.revision) < 0 || typeof body.complete !== "boolean") throw new AppError("validation", "Revisión inválida.");
  const complete = body.complete;
  const db = adminDb(); const sessionRef = db.doc(sessionPath(admission.instId, admission.sid)); const ref = sessionRef.collection("runs").doc(participantId);
  const outcome = await db.runTransaction(async tx => {
    const [sessionDoc, runDoc] = await Promise.all([tx.get(sessionRef), tx.get(ref)]);
    const session = sessionDoc.data(); const run = runDoc.data();
    if (!session || !run) throw new AppError("session", "Recorrido inexistente.", 404);
    const version = (await tx.get(db.doc(versionPath(session.unitId, session.versionId)))).data();
    verifiedDefinition(session, version);
    if (session.contentHash !== admission.version) throw new AppError("version", "La versión no coincide.", 409);
    const progress = getUnit(session.unitId, session.versionId).validateProgress(body.progress, complete);
    const requestHash = digest({ progress, revision: body.revision, complete });
    if (run.lastOperationId === operationId) { if (run.lastRequestHash !== requestHash) throw new AppError("conflict", "Este envío ya llegó con otro contenido.", 409); return { revision: Number(run.revision), status: run.status as UnitRun["status"], progress: run.progress as unknown }; }
    if (run.status === "completed") throw new AppError("conflict", "El recorrido ya fue finalizado y no se sobrescribió.", 409);
    if (!session.isOpen) throw new AppError("closed", "La sesión está cerrada. Tu borrador se conserva.", 409);
    if (run.revision !== body.revision) throw new AppError("conflict", "El progreso cambió en otro lugar. Recupera la última versión guardada.", 409);
    tx.update(ref, { progress, revision: Number(body.revision) + 1, status: complete ? "completed" : "in_progress", lastOperationId: operationId, lastRequestHash: requestHash,
      updatedAt: FieldValue.serverTimestamp(), ...(complete ? { completedAt: FieldValue.serverTimestamp() } : {}) });
    if (complete) tx.update(sessionRef, { completedCount: FieldValue.increment(1) });
    return { revision: Number(body.revision) + 1, status: complete ? "completed" as const : "in_progress" as const, progress };
  });
  const saved = publicRun(participantId, (await ref.get()).data()!);
  return { participantId, revision: outcome.revision, status: outcome.status, completedAt: outcome.status === "completed" ? saved.completedAt : null, progress: outcome.progress };
}
export async function unitResults(actor: Actor, input: unknown) {
  const body = record(input); keys(body, ["instId", "sid", "unitId", "cursor"]);
  const instId = authorize(actor, body.instId); const unit = getUnit(body.unitId); const ref = adminDb().doc(sessionPath(instId, body.sid));
  const session = (await ref.get()).data();
  if (!session || session.unitId !== unit.definition.id) throw new AppError("session", "Sesión de unidad inexistente.", 404);
  const definition = verifiedDefinition(session, (await adminDb().doc(versionPath(session.unitId, session.versionId)).get()).data());
  let query = ref.collection("runs").orderBy("__name__").limit(250);
  if (body.cursor) query = query.startAfter(hex(body.cursor, 32));
  const page = await query.get();
  return { session: publicSession(session), definition, runs: page.docs.map(doc => publicRun(doc.id, doc.data())), nextCursor: page.size === 250 ? page.docs[page.size - 1].id : null };
}
