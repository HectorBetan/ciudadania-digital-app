import "server-only";
import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { authorize, type Actor } from "./authorization";
import { AppError, documentId, keys, record, textValue } from "@/lib/contracts";
import { idForSession, publishedSurvey, surveyId, surveyCatalog, validPublishedVersion, versionPath } from "./surveyRegistry";
import { validateSurveySubmission } from "@/lib/surveys/validation";
import { digest, signAdmission, verifyAdmission } from "./tokens";

const sessionPath = (inst: string, sid: string) => `institutions/${documentId(inst)}/survey_sessions/${documentId(sid)}`;
const iso = (value: { toDate?: () => Date } | undefined) => value?.toDate?.().toISOString() ?? "";
const shortAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const shortCode = () => Array.from(randomBytes(6), byte => shortAlphabet[byte % shortAlphabet.length]).join("");

export async function createSurveySession(actor: Actor, input: unknown) {
  const body = record(input); keys(body, ["instId", "label", "surveyId"]);
  const instId = authorize(actor, body.instId);
  const label = textValue(body.label, 120, 1).trim(); if (!label) throw new AppError("validation", "Escribe un nombre para la sesión.");
  const id = surveyId(body.surveyId);
  const definition = publishedSurvey(id);
  const type = surveyCatalog[id].type;
  const contentHash = digest(definition);
  const db = adminDb();
  for (let attempt = 0; attempt < 5; attempt++) {
    const sid = `SUR_${randomBytes(12).toString("hex")}`;
    const code = shortCode();
    const ref = db.doc(sessionPath(instId, sid)); const codeRef = db.doc(`access_codes/${code}`); const vref = db.doc(versionPath({ type, versionId: definition.versionId }));
    const session = { instId, sid, label, code, type, isOpen: true, versionId: definition.versionId, contentHash, responseCount: 0 };
    const saved = await db.runTransaction(async tx => {
      const [institution, existingCode, existingVersion] = await Promise.all([tx.get(db.doc(`institutions/${instId}`)), tx.get(codeRef), tx.get(vref)]);
      if (!institution.exists) throw new AppError("session", "La institución no existe.", 404);
      if (existingCode.exists) return false;
      if (existingVersion.exists && (existingVersion.data()?.contentHash !== contentHash || digest(existingVersion.data()?.definition) !== contentHash)) throw new AppError("version", "Esta versión ya fue publicada con otro contenido. Publica una versión nueva.", 409);
      if (!existingVersion.exists) tx.create(vref, { definition, contentHash, publishedAt: FieldValue.serverTimestamp() });
      tx.create(ref, { ...session, createdAt: FieldValue.serverTimestamp() });
      tx.create(codeRef, { type, instId, sid });
      return true;
    });
    if (saved) return { ...session, createdAt: iso((await ref.get()).data()?.createdAt) };
  }
  throw new AppError("internal", "No se pudo generar el acceso. Reintenta.", 503);
}

export async function manageSurveySessions(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "isOpen", "action", "surveyId", "confirmation"]);
  const id = surveyId(b.surveyId);
  const instId = authorize(actor, b.instId); const db = adminDb();
  if (b.action === "list") {
    const list = await db.collection(`institutions/${instId}/survey_sessions`).where("type", "==", surveyCatalog[id].type).orderBy("createdAt", "desc").limit(100).get();
    return { sessions: list.docs.map(d => ({ ...d.data(), createdAt: iso(d.data().createdAt) })), limit: 100 };
  }
  const ref = db.doc(sessionPath(instId, documentId(b.sid)));
  if (b.action === "delete_session") {
    await db.runTransaction(async tx => {
      const session = (await tx.get(ref)).data();
      if (!session || idForSession(session) !== id) throw new AppError("session", "Sesión inexistente.", 404);
      if (session.isOpen) throw new AppError("closed", "Cierra la encuesta antes de eliminarla.", 409);
      if (b.confirmation !== session.code) throw new AppError("validation", "Escribe el código de la sesión para confirmar.");
      const codeRef = db.doc(`access_codes/${session.code}`);
      const access = (await tx.get(codeRef)).data();
      if (access?.instId === instId && access.sid === b.sid) tx.delete(codeRef);
      tx.update(ref, { deleted: true, isOpen: false });
    });
    await db.recursiveDelete(ref); return { ok: true };
  }
  if (b.action !== "state" || typeof b.isOpen !== "boolean") throw new AppError("validation", "Operación inválida.");
  await db.runTransaction(async tx => {
    const session = (await tx.get(ref)).data();
    if (!session || session.deleted) throw new AppError("session", "Sesión inexistente.", 404);
    if (idForSession(session) !== id) throw new AppError("session", "La sesión pertenece a otra encuesta.", 409);
    tx.update(ref, { isOpen: b.isOpen, updatedAt: FieldValue.serverTimestamp() });
  });
  return { ok: true };
}

export async function resolveSurvey(codeInput: unknown) {
  const code = textValue(codeInput, 32, 1).trim().toUpperCase();
  if (!/^(?:[A-HJ-NP-Z2-9]{6}|[A-F0-9]{14})$/.test(code)) throw new AppError("session", "No encontramos esa encuesta. Revisa el código.", 404);
  const db = adminDb(); const target = (await db.doc(`access_codes/${code}`).get()).data();
  if (!target || !["student_characterization", "family_characterization"].includes(target.type)) throw new AppError("session", "No encontramos esa encuesta.", 404);
  const s = (await db.doc(sessionPath(target.instId, target.sid)).get()).data();
  if (!s || s.deleted || s.code !== code) throw new AppError("session", "Sesión inexistente.", 404);
  if (s.type !== target.type) throw new AppError("version", "El acceso no corresponde a esta encuesta.", 409);
  // A closed session can still confirm an already committed attempt. New writes are rejected transactionally.
  const version = (await db.doc(versionPath(s)).get()).data();
  if (!version || !validPublishedVersion(s, version.definition) || version.contentHash !== s.contentHash || digest(version.definition) !== s.contentHash) throw new AppError("version", "La encuesta no está disponible. Avisa al docente.", 409);
  return { session: { instId: s.instId, sid: s.sid, label: s.label, isOpen: s.isOpen, versionId: s.versionId, contentHash: s.contentHash }, definition: version.definition,
    token: signAdmission({ scope: "survey", instId: s.instId, sid: s.sid, version: s.contentHash }) };
}

export async function receiveSurvey(token: unknown, input: unknown) {
  const admission = verifyAdmission(token, "survey"); const db = adminDb();
  const ref = db.doc(sessionPath(admission.instId, admission.sid));
  return db.runTransaction(async tx => {
    const session = (await tx.get(ref)).data(); if (!session || session.deleted) throw new AppError("session", "Sesión inexistente.", 404);
    const v = (await tx.get(db.doc(versionPath(session)))).data();
    if (!v || !validPublishedVersion(session, v.definition) || v.contentHash !== admission.version || v.contentHash !== session.contentHash || digest(v.definition) !== session.contentHash) throw new AppError("version", "La versión no coincide.", 409);
    const normalized = validateSurveySubmission(input, v.definition);
    const responseRef = ref.collection("responses").doc(normalized.responseId);
    const existing = await tx.get(responseRef); const requestHash = digest(normalized);
    if (existing.exists) {
      if (existing.data()?.requestHash !== requestHash) throw new AppError("conflict", "Este envío ya fue recibido con otro contenido. No se sobrescribió.", 409);
      return { received: true, responseId: normalized.responseId, duplicate: true };
    }
    if (!session.isOpen) throw new AppError("closed", "La encuesta está cerrada. Tu respuesta no fue recibida.", 409);
    const answers = Object.values(normalized.answers);
    tx.create(responseRef, { ...normalized, instId: admission.instId, sid: admission.sid, contentHash: session.contentHash, requestHash,
      status: "complete", answerCount: answers.filter(answer => answer.status !== "omitted").length,
      omittedCount: answers.filter(answer => answer.status === "omitted").length, receivedAt: FieldValue.serverTimestamp() });
    tx.update(ref, { responseCount: FieldValue.increment(1) });
    return { received: true, responseId: normalized.responseId, duplicate: false };
  });
}

export async function surveyResults(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "cursor", "surveyId"]);
  const id = surveyId(b.surveyId);
  const instId = authorize(actor, b.instId); const ref = adminDb().doc(sessionPath(instId, documentId(b.sid)));
  const session = (await ref.get()).data(); if (!session) throw new AppError("session", "Sesión inexistente.", 404);
  if (idForSession(session) !== id) throw new AppError("session", "La sesión pertenece a otra encuesta.", 409);
  const version = (await adminDb().doc(versionPath(session)).get()).data();
  if (!version || !validPublishedVersion(session, version.definition) || version.contentHash !== session.contentHash || digest(version.definition) !== session.contentHash) throw new AppError("version", "Definición no disponible.", 409);
  let q = ref.collection("responses").orderBy("__name__").limit(250);
  if (b.cursor) q = q.startAfter(documentId(b.cursor));
  const page = await q.get();
  return { session: { ...session, createdAt: iso(session.createdAt) }, definition: version.definition,
    responses: page.docs.map(d => { const r = d.data(); return { responseId: d.id, instId, sid: session.sid, versionId: r.versionId, contentHash: r.contentHash, receivedAt: iso(r.receivedAt), responseDate: r.responseDate, answers: r.answers,
      status: r.status ?? null, answerCount: Number.isInteger(r.answerCount) ? r.answerCount as number : null, omittedCount: Number.isInteger(r.omittedCount) ? r.omittedCount as number : null }; }),
    nextCursor: page.size === 250 ? page.docs[page.size - 1].id : null };
}
