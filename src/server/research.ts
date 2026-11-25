import "server-only";
import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { authorize, type Actor } from "./authorization";
import { AppError, documentId, keys, record, textValue } from "@/lib/contracts";
import { assertResearchInstrument, researchForm, researchInstrument, researchVersion, type ResearchPhase, type ResearchInstrument } from "@/lib/researchInstrument";
import { digest, signAdmission, verifyAdmission } from "./tokens";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const randomCode = (length: number) => Array.from(randomBytes(length), byte => alphabet[byte % alphabet.length]).join("");
const sessionPath = (inst: string, sid: string) => `institutions/${documentId(inst)}/research_sessions/${documentId(sid)}`;
const versionPath = (version: string) => `research_instruments/v_${digest(version).slice(0, 32)}`;
const dateISO = (value: { toDate?: () => Date } | undefined) => value?.toDate?.().toISOString() ?? "";
const phaseValue = (value: unknown): ResearchPhase => value === "pretest" || value === "postest" ? value : (() => { throw new AppError("validation", "Fase inválida."); })();

async function verifiedDefinition(session: Record<string, any>): Promise<ResearchInstrument> {
  const published = (await adminDb().doc(versionPath(session.instrumentVersion)).get()).data();
  const definition = published?.definitionJson ? JSON.parse(published.definitionJson) : null;
  if (!published || published.contentHash !== session.instrumentHash || digest(definition) !== session.instrumentHash) throw new AppError("version", "No se pudo verificar la versión aplicada. Consulta al docente.", 409);
  assertResearchInstrument(definition);
  return definition as ResearchInstrument;
}

export async function createResearchSession(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "label", "phase", "site", "modality", "isOpen"]);
  const instId = authorize(actor, b.instId);
  const phase = phaseValue(b.phase);
  const label = textValue(b.label, 120, 1).trim();
  const site = textValue(b.site ?? "", 120).trim();
  const modality = textValue(b.modality ?? "presencial", 80).trim();
  if (b.isOpen !== undefined && typeof b.isOpen !== "boolean") throw new AppError("validation", "Estado inicial inválido.");
  if (!label) throw new AppError("validation", "Escribe un nombre para la sesión.");
  assertResearchInstrument();
  const contentHash = digest(researchInstrument);
  const db = adminDb();
  for (let attempt = 0; attempt < 8; attempt++) {
    const sid = `RES_${randomBytes(12).toString("hex")}`;
    const code = randomCode(6);
    const ref = db.doc(sessionPath(instId, sid));
    const codeRef = db.doc(`access_codes/${code}`);
    const vref = db.doc(versionPath(researchVersion));
    const isOpen = b.isOpen ?? true;
    const session = { instId, sid, code, label, phase, grade: 5, site, modality, isOpen, codePolicy: "session", instrumentVersion: researchVersion, instrumentHash: contentHash, responseCount: 0 };
    const saved = await db.runTransaction(async tx => {
      const [institution, existingCode, existingVersion] = await Promise.all([tx.get(db.doc(`institutions/${instId}`)), tx.get(codeRef), tx.get(vref)]);
      if (!institution.exists) throw new AppError("session", "La institución no existe.", 404);
      if (existingCode.exists) return false;
      if (existingVersion.exists && (existingVersion.data()?.contentHash !== contentHash || digest(JSON.parse(existingVersion.data()?.definitionJson ?? "null")) !== contentHash)) throw new AppError("version", "La versión ya existe con otro contenido. Crea una versión nueva.", 409);
      // Firestore does not support arrays nested inside arrays; JSON preserves the exact source.
      if (!existingVersion.exists) tx.create(vref, { definitionJson: JSON.stringify(researchInstrument), contentHash, publishedAt: FieldValue.serverTimestamp() });
      tx.create(ref, { ...session, createdAt: FieldValue.serverTimestamp(), createdBy: actor.email });
      tx.create(codeRef, { type: "research", instId, sid });
      tx.create(ref.collection("audit_events").doc(), { action: "created", actor: actor.email, at: FieldValue.serverTimestamp(), reason: "Creación de sesión" });
      return true;
    });
    if (saved) return session;
  }
  throw new AppError("internal", "No se pudo generar un código único. Reintenta.", 503);
}

export async function generateResearchCodes(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "quantity"]);
  const instId = authorize(actor, b.instId);
  const sid = documentId(b.sid);
  const quantity = b.quantity;
  if (!Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > 100) throw new AppError("validation", "Genera entre 1 y 100 códigos por lote.");
  const db = adminDb();
  const sessionRef = db.doc(sessionPath(instId, sid));
  const session = (await sessionRef.get()).data();
  if (!session || session.deleted) throw new AppError("session", "La sesión no existe.", 404);
  const phase = phaseValue(session.phase);
  const codes: string[] = [];
  for (let i = 0; i < (quantity as number); i++) {
    let made = false;
    for (let retry = 0; retry < 8 && !made; retry++) {
      const code = randomCode(8);
      const ref = db.doc(`institutions/${instId}/research_codes/${code}`);
      made = await db.runTransaction(async tx => {
        const [currentSession, existingCode] = await Promise.all([tx.get(sessionRef), tx.get(ref)]);
        if (!currentSession.exists || currentSession.data()?.deleted) throw new AppError("session", "La sesión no existe.", 404);
        if (existingCode.exists) return false;
        tx.create(ref, { code, sessionId: sid, phase, createdAt: FieldValue.serverTimestamp(), createdBy: actor.email, status: "issued" });
        return true;
      });
      if (made) codes.push(code);
    }
    if (!made) throw new AppError("internal", "No se pudo completar el lote. Los códigos ya generados siguen válidos; consulta al docente.", 503);
  }
  return { codes };
}

export async function listResearchCodes(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "cursor"]);
  const instId = authorize(actor, b.instId);
  const sid = documentId(b.sid);
  const session = (await adminDb().doc(sessionPath(instId, sid)).get()).data();
  if (!session) throw new AppError("session", "La sesión no existe.", 404);
  let query = adminDb().collection(`institutions/${instId}/research_codes`).orderBy("__name__").limit(250);
  if (b.cursor) query = query.startAfter(documentId(b.cursor));
  const page = await query.get();
  return {
    codes: page.docs.filter(doc => codeBelongsToSession(doc.data(), session, sid)).map(doc => ({ code: doc.id, createdAt: dateISO(doc.data().createdAt) })),
    nextCursor: page.size === 250 ? page.docs[page.size - 1].id : null
  };
}

function codeBelongsToSession(code: Record<string, any> | undefined, session: Record<string, any>, sid: string): boolean {
  if (!code || code.status !== "issued") return false;
  if (code.sessionId === sid && code.phase === session.phase) return true;
  // Previously issued unscoped codes remain usable only in pretest sessions created before this policy.
  return !session.codePolicy && session.phase === "pretest" && !code.sessionId && !code.phase;
}

export async function listResearchSessions(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId"]);
  const instId = authorize(actor, b.instId);
  const page = await adminDb().collection(`institutions/${instId}/research_sessions`).orderBy("createdAt", "desc").limit(100).get();
  return { sessions: page.docs.map(doc => { const s = doc.data(); return { ...s, createdAt: dateISO(s.createdAt), updatedAt: dateISO(s.updatedAt) }; }), limit: 100 };
}

export async function setResearchSessionState(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "isOpen", "reason"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid);
  if (typeof b.isOpen !== "boolean") throw new AppError("validation", "Estado inválido.");
  const reason = textValue(b.reason, 250, 3).trim();
  const ref = adminDb().doc(sessionPath(instId, sid));
  await adminDb().runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data()?.deleted) throw new AppError("session", "Sesión inexistente.", 404);
    if (snap.data()?.isOpen === b.isOpen) return;
    tx.update(ref, { isOpen: b.isOpen, updatedAt: FieldValue.serverTimestamp() });
    tx.create(ref.collection("audit_events").doc(), { action: b.isOpen ? "opened" : "closed", actor: actor.email, reason, at: FieldValue.serverTimestamp() });
  });
  return { ok: true };
}

export async function deleteResearchSession(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "confirmation"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid);
  const db = adminDb(); const ref = db.doc(sessionPath(instId, sid));
  await db.runTransaction(async tx => {
    const session = (await tx.get(ref)).data();
    if (!session) throw new AppError("session", "Sesión inexistente.", 404);
    if (session.isOpen) throw new AppError("closed", "Cierra la sesión antes de eliminarla.", 409);
    if (b.confirmation !== session.code) throw new AppError("validation", "Escribe el código de la sesión para confirmar.");
    const codeRef = db.doc(`access_codes/${session.code}`);
    const access = (await tx.get(codeRef)).data();
    if (access?.type === "research" && access.instId === instId && access.sid === sid) tx.delete(codeRef);
    tx.update(ref, { deleted: true, isOpen: false });
  });
  const codes = db.collection(`institutions/${instId}/research_codes`);
  while (true) {
    const page = await codes.where("sessionId", "==", sid).limit(250).get();
    if (page.empty) break;
    const batch = db.batch(); page.docs.forEach(doc => batch.delete(doc.ref)); await batch.commit();
  }
  await db.recursiveDelete(ref);
  return { ok: true };
}

export async function resolveResearch(codeInput: unknown) {
  const code = textValue(codeInput, 6, 6).trim().toUpperCase();
  if (!/^[A-Z2-9]{6}$/.test(code)) throw new AppError("session", "No encontramos esa sesión.", 404);
  const target = (await adminDb().doc(`access_codes/${code}`).get()).data();
  if (target?.type !== "research") throw new AppError("session", "No encontramos esa sesión.", 404);
  const session = (await adminDb().doc(sessionPath(target.instId, target.sid)).get()).data();
  if (!session || session.deleted || session.code !== code) throw new AppError("session", "Sesión inexistente.", 404);
  const definition = await verifiedDefinition(session);
  return { session: { instId: session.instId, sid: session.sid, code, label: session.label, phase: session.phase, isOpen: session.isOpen, instrumentVersion: session.instrumentVersion, instrumentHash: session.instrumentHash },
    form: researchForm(definition, phaseValue(session.phase)), token: signAdmission({ scope: "research", instId: session.instId, sid: session.sid, version: session.instrumentHash }) };
}

export async function beginResearch(token: unknown) {
  const admission = verifyAdmission(token, "research");
  const db = adminDb();
  const sessionRef = db.doc(sessionPath(admission.instId, admission.sid));
  for (let retry = 0; retry < 8; retry++) {
    const participantCode = randomCode(8);
    const codeRef = db.doc(`institutions/${admission.instId}/research_codes/${participantCode}`);
    const issued = await db.runTransaction(async tx => {
      const [sessionSnap, codeSnap] = await Promise.all([tx.get(sessionRef), tx.get(codeRef)]);
      const session = sessionSnap.data();
      if (!session || session.instrumentHash !== admission.version) throw new AppError("version", "La sesión cambió. Vuelve a entrar con el enlace del docente.", 409);
      if (!session.isOpen) throw new AppError("closed", "La sesión está cerrada. Consulta al docente.", 409);
      if (codeSnap.exists) return false;
      tx.create(codeRef, { code: participantCode, sessionId: admission.sid, phase: phaseValue(session.phase), createdAt: FieldValue.serverTimestamp(), issuedBy: "participant" , status: "issued" });
      return true;
    });
    if (issued) return { participantCode };
  }
  throw new AppError("internal", "No se pudo preparar tu acceso. Reintenta.", 503);
}

export async function checkResearchCode(token: unknown, input: unknown) {
  const admission = verifyAdmission(token, "research");
  const b = record(input); keys(b, ["participantCode", "pendingAttemptId"]);
  const participantCode = textValue(b.participantCode, 8, 8).trim().toUpperCase();
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(participantCode)) throw new AppError("validation", "Revisa el código de investigación de ocho caracteres.");
  const pendingAttemptId = b.pendingAttemptId === undefined ? null : textValue(b.pendingAttemptId, 80, 8);
  if (pendingAttemptId && !/^att_[a-z0-9]{12,40}$/.test(pendingAttemptId)) throw new AppError("validation", "El intento pendiente no es válido.");
  const db = adminDb();
  const sessionSnap = await db.doc(sessionPath(admission.instId, admission.sid)).get();
  const session = sessionSnap.data();
  if (!session || session.instrumentHash !== admission.version) throw new AppError("version", "La sesión cambió. Vuelve a entrar con el enlace del docente.", 409);
  const phase = phaseValue(session.phase);
  const [codeSnap, claimSnap] = await Promise.all([
    db.doc(`institutions/${admission.instId}/research_codes/${participantCode}`).get(),
    db.doc(`institutions/${admission.instId}/research_claims/${phase}_${participantCode}`).get()
  ]);
  const claim = claimSnap.data();
  const existingAttempt = claim && claim.sessionId === admission.sid && claim.attemptId === pendingAttemptId;
  if (!codeBelongsToSession(codeSnap.data(), session, admission.sid) && !existingAttempt) throw new AppError("authorization", "Ese código no fue emitido para esta sesión. Consulta al docente.", 403);
  if (claim && (claim.sessionId !== admission.sid || claim.attemptId !== pendingAttemptId)) throw new AppError("conflict", "Este código ya tiene una respuesta registrada para esta fase. Consulta al docente.", 409);
  if (!session.isOpen && !pendingAttemptId) throw new AppError("closed", "La sesión está cerrada. Consulta al docente.", 409);
  return { valid: true };
}

function normalizeResearchSubmission(input: unknown, definition: ResearchInstrument, phase: ResearchPhase) {
  const b = record(input); keys(b, ["attemptId", "participantCode", "likert", "dilemmas"]);
  const attemptId = textValue(b.attemptId, 80, 8);
  if (!/^att_[a-z0-9]{12,40}$/.test(attemptId)) throw new AppError("validation", "Identificador de intento inválido.");
  const participantCode = textValue(b.participantCode, 8, 8).trim().toUpperCase();
  if (!/^[A-Z2-9]{8}$/.test(participantCode)) throw new AppError("validation", "Código de investigación inválido.");
  const form = researchForm(definition, phase);
  const likert = record(b.likert); const dilemmas = record(b.dilemmas);
  const expectedItems = new Set(form.likert.map(item => item.id));
  const expectedDilemmas = new Set(form.dilemmas.map(item => item.id));
  if (Object.keys(likert).length !== 36 || Object.keys(dilemmas).length !== 6 || Object.keys(likert).some(id => !expectedItems.has(id)) || Object.keys(dilemmas).some(id => !expectedDilemmas.has(id))) throw new AppError("validation", "Revisa las respuestas incompletas.");
  const validatedLikert: Record<string, number | null> = {};
  for (const item of form.likert) {
    const answer = likert[item.id];
    if (!(Number.isInteger(answer) && [0, 1, 2, 3].includes(answer as number)) && !(answer === null && item.allowNotApplicable)) throw new AppError("validation", `Revisa la afirmación ${item.id}.`);
    validatedLikert[item.id] = answer as number | null;
  }
  const validatedDilemmas: Record<string, Record<string, string>> = {};
  for (const item of form.dilemmas) {
    const answers = record(dilemmas[item.id]);
    if (Object.keys(answers).length !== 3 || Object.keys(answers).some(id => !item.questionIds.includes(id))) throw new AppError("validation", `Revisa el caso ${item.id}.`);
    validatedDilemmas[item.id] = {};
    for (const id of item.questionIds) {
      const answer = textValue(answers[id], 4000, 1).trim();
      if (!answer) throw new AppError("validation", `Completa el caso ${item.id}.`);
      validatedDilemmas[item.id][id] = answer;
    }
  }
  return { attemptId, participantCode, likert: validatedLikert, dilemmas: validatedDilemmas };
}

export async function receiveResearch(token: unknown, input: unknown) {
  const admission = verifyAdmission(token, "research");
  const db = adminDb(); const ref = db.doc(sessionPath(admission.instId, admission.sid));
  let recovery: { path: string; requestHash: string; attemptId: string } | null = null;
  try { return await db.runTransaction(async tx => {
    const session = (await tx.get(ref)).data();
    if (!session) throw new AppError("session", "Sesión inexistente.", 404);
    if (session.instrumentHash !== admission.version) throw new AppError("version", "La versión aplicada cambió.", 409);
    const published = (await tx.get(db.doc(versionPath(session.instrumentVersion)))).data();
    const definition = published?.definitionJson ? JSON.parse(published.definitionJson) : null;
    if (!published || published.contentHash !== session.instrumentHash || digest(definition) !== session.instrumentHash) throw new AppError("version", "No se pudo verificar el instrumento.", 409);
    const normalized = normalizeResearchSubmission(input, definition, phaseValue(session.phase));
    const requestHash = digest(normalized);
    const codeRef = db.doc(`institutions/${admission.instId}/research_codes/${normalized.participantCode}`);
    const claimRef = db.doc(`institutions/${admission.instId}/research_claims/${session.phase}_${normalized.participantCode}`);
    const responseRef = ref.collection("responses").doc(normalized.attemptId);
    recovery = { path: responseRef.path, requestHash, attemptId: normalized.attemptId };
    const [code, claim, prior] = await Promise.all([tx.get(codeRef), tx.get(claimRef), tx.get(responseRef)]);
    if (prior.exists) {
      if (prior.data()?.requestHash !== requestHash) throw new AppError("conflict", "El intento ya existe con otro contenido.", 409);
      return { received: true, duplicate: true, attemptId: normalized.attemptId };
    }
    if (!codeBelongsToSession(code.data(), session, admission.sid)) throw new AppError("authorization", "Ese código de investigación no está disponible para esta sesión. Consulta al docente.", 403);
    if (claim.exists) throw new AppError("conflict", "Este código ya tiene una respuesta registrada para esta fase. Consulta al docente.", 409);
    if (!session.isOpen) throw new AppError("closed", "La sesión está cerrada. La respuesta no fue recibida.", 409);
    tx.create(responseRef, { ...normalized, submissionId: normalized.attemptId, institutionId: admission.instId, sessionId: admission.sid, phase: session.phase, instrumentVersion: session.instrumentVersion, instrumentHash: session.instrumentHash, applicationContext: { site: session.site, modality: session.modality, grade: session.grade }, responseCount: 54, missingCount: 0, status: "complete", requestHash, serverSubmittedAt: FieldValue.serverTimestamp() });
    tx.create(claimRef, { phase: session.phase, participantCode: normalized.participantCode, sessionId: admission.sid, attemptId: normalized.attemptId, createdAt: FieldValue.serverTimestamp() });
    tx.update(ref, { responseCount: FieldValue.increment(1) });
    return { received: true, duplicate: false, attemptId: normalized.attemptId };
  }); } catch (error) {
    // The emulator (and an interrupted network) can close a concurrent transaction
    // after its peer has committed. Only acknowledge the exact persisted payload.
    if (recovery && /Transaction is invalid or closed/i.test(error instanceof Error ? error.message : "")) {
      const { path, requestHash, attemptId } = recovery;
      const stored = (await db.doc(path).get()).data();
      if (stored?.requestHash === requestHash) return { received: true, duplicate: true, attemptId };
    }
    throw error;
  }
}

export async function researchResults(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "cursor"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid);
  const ref = adminDb().doc(sessionPath(instId, sid));
  const session = (await ref.get()).data();
  if (!session) throw new AppError("session", "Sesión inexistente.", 404);
  const definition = await verifiedDefinition(session);
  let query = ref.collection("responses").orderBy("__name__").limit(250);
  if (b.cursor) query = query.startAfter(documentId(b.cursor));
  const page = await query.get();
  return { session: { ...session, createdAt: dateISO(session.createdAt) }, form: researchForm(definition, phaseValue(session.phase)),
    responses: page.docs.map(doc => { const r = doc.data(); return { ...r, serverSubmittedAt: dateISO(r.serverSubmittedAt) }; }), nextCursor: page.size === 250 ? page.docs[page.size - 1].id : null };
}

export async function researchDefinition(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid);
  const session = (await adminDb().doc(sessionPath(instId, sid)).get()).data();
  if (!session) throw new AppError("session", "Sesión inexistente.", 404);
  return { definition: await verifiedDefinition(session) };
}

export async function researchCodings(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "cursor"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid);
  const ref = adminDb().doc(sessionPath(instId, sid));
  if (!(await ref.get()).exists) throw new AppError("session", "Sesión inexistente.", 404);
  let query = ref.collection("codings").orderBy("__name__").limit(250);
  if (b.cursor) query = query.startAfter(documentId(b.cursor));
  const page = await query.get();
  return { codings: page.docs.map(doc => { const data = doc.data(); return { ...data, updatedAt: dateISO(data.updatedAt) }; }), nextCursor: page.size === 250 ? page.docs[page.size - 1].id : null };
}

export async function researchAudit(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "cursor"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid);
  const ref = adminDb().doc(sessionPath(instId, sid));
  if (!(await ref.get()).exists) throw new AppError("session", "Sesión inexistente.", 404);
  let query = ref.collection("audit_events").orderBy("__name__").limit(250);
  if (b.cursor) query = query.startAfter(documentId(b.cursor));
  const page = await query.get();
  return { events: page.docs.map(doc => { const data = doc.data(); return { eventId: doc.id, ...data, at: dateISO(data.at) }; }), nextCursor: page.size === 250 ? page.docs[page.size - 1].id : null };
}

export async function researchExclusions(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "cursor"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid);
  const ref = adminDb().doc(sessionPath(instId, sid));
  if (!(await ref.get()).exists) throw new AppError("session", "Sesión inexistente.", 404);
  let query = ref.collection("exclusions").orderBy("__name__").limit(250);
  if (b.cursor) query = query.startAfter(documentId(b.cursor));
  const page = await query.get();
  return { exclusions: page.docs.map(doc => { const data = doc.data(); return { ...data, updatedAt: dateISO(data.updatedAt) }; }), nextCursor: page.size === 250 ? page.docs[page.size - 1].id : null };
}

export async function setResearchExclusion(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "attemptId", "excluded", "reason"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid); const attemptId = documentId(b.attemptId);
  if (typeof b.excluded !== "boolean") throw new AppError("validation", "Estado de exclusión inválido.");
  const reason = textValue(b.reason, 500, 5).trim();
  const ref = adminDb().doc(sessionPath(instId, sid));
  return adminDb().runTransaction(async tx => {
    if (!(await tx.get(ref)).exists) throw new AppError("session", "Sesión inexistente.", 404);
    if (!(await tx.get(ref.collection("responses").doc(attemptId))).exists) throw new AppError("session", "Envío inexistente.", 404);
    const exclusionRef = ref.collection("exclusions").doc(attemptId);
    const previous = (await tx.get(exclusionRef)).data();
    if (previous?.excluded === b.excluded) throw new AppError("conflict", "El envío ya tiene ese estado. No se creó otro evento.", 409);
    const revision = (previous?.revision ?? 0) + 1;
    tx.set(exclusionRef, { attemptId, excluded: b.excluded, reason, actor: actor.email, revision, updatedAt: FieldValue.serverTimestamp() });
    tx.create(ref.collection("audit_events").doc(), { action: b.excluded ? "excluded" : "reinstated", attemptId, reason, actor: actor.email, revision, at: FieldValue.serverTimestamp() });
    return { saved: true, revision };
  });
}

export async function saveResearchCoding(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["instId", "sid", "attemptId", "dilemmaId", "scores", "notes"]);
  const instId = authorize(actor, b.instId); const sid = documentId(b.sid);
  const attemptId = documentId(b.attemptId); const dilemmaId = documentId(b.dilemmaId);
  const notes = textValue(b.notes ?? "", 2000).trim();
  const scores = record(b.scores);
  const ref = adminDb().doc(sessionPath(instId, sid));
  return adminDb().runTransaction(async tx => {
    const session = (await tx.get(ref)).data();
    if (!session) throw new AppError("session", "Sesión inexistente.", 404);
    const published = (await tx.get(adminDb().doc(versionPath(session.instrumentVersion)))).data();
    const definition = published?.definitionJson ? JSON.parse(published.definitionJson) as ResearchInstrument : null;
    if (!definition || digest(definition) !== session.instrumentHash) throw new AppError("version", "No se pudo verificar la rúbrica aplicada.", 409);
    const item = definition.dilemmas.items.find(candidate => candidate.id === dilemmaId && candidate.form === session.phase);
    if (!item) throw new AppError("validation", "Este dilema no pertenece a la sesión.");
    const response = (await tx.get(ref.collection("responses").doc(attemptId))).data();
    if (!response || response.status !== "complete" || !response.dilemmas?.[dilemmaId]) throw new AppError("validation", "Respuesta no evaluable.");
    const required = item.scoredDimensionIds;
    if (Object.keys(scores).length !== required.length || Object.keys(scores).some(id => !required.includes(id)) || required.some(id => scores[id] !== null && (!Number.isInteger(scores[id]) || ![0, 1, 2].includes(scores[id] as number)))) throw new AppError("validation", "Puntúa de 0 a 2 o marca sin evidencia evaluable en cada criterio aplicable.");
    const codingRef = ref.collection("codings").doc(`${attemptId}_${dilemmaId}`);
    const previous = (await tx.get(codingRef)).data();
    const revision = (previous?.revision ?? 0) + 1;
    const event = { action: previous ? "recoded" : "coded", attemptId, dilemmaId, scores, notes, coderEmail: actor.email, revision, at: FieldValue.serverTimestamp() };
    tx.set(codingRef, { attemptId, dilemmaId, scores, notes, coderEmail: actor.email, revision, updatedAt: FieldValue.serverTimestamp() });
    tx.create(ref.collection("audit_events").doc(), event);
    return { saved: true, revision };
  });
}
