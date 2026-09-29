import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { AppError, documentId, record, textValue, withoutUndefined } from "@/lib/contracts";
import { getCdecItems, getDilemmasForSession } from "@/lib/banks";
import { cdecDocToBank, dilemmaDocToBank, itemIsVisibleForStudents } from "@/lib/instrumentDomain";
import { BANK_HASHES, BANK_VERSION, INSTRUMENT_VERSION } from "@/lib/bankMeta";
import type { InstrumentItemDoc } from "@/lib/instruments";
import type { SessionDoc } from "@/lib/types";
import { validateLegacyPayload, type LegacyPublicSession, type LegacyInstrument } from "@/lib/legacyContract";
import { digest, signAdmission, verifyAdmission } from "./tokens";

const path = (inst: string, sid: string) => `institutions/${documentId(inst)}/sessions/${documentId(sid)}`;
function publicSession(s: SessionDoc): LegacyPublicSession {
  return withoutUndefined({ instId:s.instId,sid:s.sid,cycle:s.cycle,mode:s.mode,dilemmaForm:s.dilemmaForm,cdecVersion:s.cdecVersion,enableCdec:s.enableCdec,enableDilemmas:s.enableDilemmas,enablePcde:false,pcdeIncludeGuardian23:false,isOpen:s.isOpen,allowMultiAttempts:s.allowMultiAttempts,kioskMode:s.kioskMode,
    analysisMode:s.analysisMode,allowLateOfflineSubmissions:s.allowLateOfflineSubmissions,lateSubmissionUntil:s.lateSubmissionUntil?.toDate?.().toISOString(),participationEnabled:!s.ethicsControl?.requireBeforeStart || s.ethicsControl?.applicationEnabled === true,hasResetToken:!!s.resetToken });
}
function permitted(s: SessionDoc, late = false) {
  if (!publicSession(s).participationEnabled) throw new AppError("ethics", "La actividad todavía no está habilitada. Consulta al docente.",409);
  if (!s.isOpen && !(late && s.allowLateOfflineSubmissions && s.lateSubmissionUntil?.toMillis?.() >= Date.now())) throw new AppError("closed", "La sesión está cerrada.",409);
}
export async function legacyDescription(inst: unknown, sidInput: unknown) {
  const instId = documentId(inst), sid = documentId(sidInput); const db = adminDb();
  const data = (await db.doc(path(instId,sid)).get()).data(); if (!data) throw new AppError("session", "Sesión no encontrada.",404);
  const s = { ...data, instId, sid } as SessionDoc;
  if (s.analysisMode !== undefined && s.analysisMode !== "independent") throw new AppError("version", "La política de análisis de esta sesión no está habilitada.",409);
  let instrument: LegacyInstrument; let info;
  if (s.instrumentSnapshotId) {
    const snapshot = (await db.doc(`${path(instId,sid)}/instrument_snapshots/${documentId(s.instrumentSnapshotId)}`).get()).data();
    if (!snapshot || snapshot.hash !== s.instrumentSnapshotHash) throw new AppError("version", "No se pudo verificar el instrumento aplicado. Consulta al docente.",409);
    const { hash, createdAt, createdBy, createdByRole, ...snapshotContent } = snapshot;
    if (digest(snapshotContent) !== hash) throw new AppError("version", "El contenido del snapshot no coincide con su huella. Consulta al docente.",409);
    for (const key of ["instId", "sid", "cycle", "mode", "cdecVersion", "dilemmaForm"] as const) {
      if (snapshot[key] !== undefined && snapshot[key] !== s[key]) throw new AppError("version", "El snapshot pertenece a otra configuración de sesión.",409);
    }
    if (!snapshot.modules || !snapshot.source || typeof snapshot.modules !== "object" || typeof snapshot.source !== "object") throw new AppError("version", "La versión aplicada está incompleta.",409);
    instrument = { cdec:s.enableCdec ? snapshot.modules.cdec ?? null : null,dilemmas:s.enableDilemmas ? snapshot.modules.dilemmas ?? [] : [],pcde:[] };
    info = withoutUndefined({ validationThreshold:snapshot.validationThreshold,usingDynamicBank:{cdec:snapshot.source.cdec === "dynamic",dilemmas:snapshot.source.dilemmas === "dynamic"},usingFrozenSnapshot:true,instrumentSnapshotId:s.instrumentSnapshotId,instrumentSnapshotHash:snapshot.hash,instrumentSnapshotItemCounts:snapshot.itemCounts,bankVersion:snapshot.bankVersion,bankHashOverall:snapshot.bankHashes?.overall,instrumentVersion:snapshot.instrumentVersion });
  } else {
    const [settings, bank] = await Promise.all([db.doc(`institutions/${instId}/settings/instrument`).get(), db.collection(`institutions/${instId}/instrument_items`).get()]);
    const threshold = settings.data()?.validationThreshold ?? 50; const all = bank.docs.map(d => d.data() as InstrumentItemDoc).filter(i => i.cycle === s.cycle);
    const c = all.filter(i => i.module === "cdec"); const d = all.filter(i => i.module === "dilemmas");
    instrument = { cdec:s.enableCdec ? c.length ? cdecDocToBank(c.filter(i => itemIsVisibleForStudents(i,threshold)),s.cdecVersion) : getCdecItems(s.cycle,s.cdecVersion) : null,
      dilemmas:s.enableDilemmas ? d.length ? dilemmaDocToBank(d.filter(i => itemIsVisibleForStudents(i,threshold)),s.cycle,s.dilemmaForm) : getDilemmasForSession(s.cycle,s.dilemmaForm) : [],pcde:[] };
    info = { validationThreshold:threshold,usingDynamicBank:{cdec:!!c.length,dilemmas:!!d.length},usingFrozenSnapshot:false,bankVersion:BANK_VERSION,bankHashOverall:BANK_HASHES.overall,instrumentVersion:INSTRUMENT_VERSION };
  }
  // Whitelist the public instrument, including no author or administrative metadata.
  instrument = { cdec: instrument.cdec ? { scale:instrument.cdec.scale,items:instrument.cdec.items.map(i => ({id:i.id,text:i.text})) } : null,
    dilemmas:instrument.dilemmas.map(i => ({id:i.id,title:i.title,questions:i.questions,situation23:i.situation23,situation45:i.situation45})),pcde:[] };
  return { session:publicSession(s),instrument:withoutUndefined(instrument),info,privateSession:s,version:digest(withoutUndefined({ passwordHash:s.passwordHash,instrument:withoutUndefined(instrument),analysisMode:s.analysisMode })) };
}
export async function describeLegacy(inst: unknown, sid: unknown) {
  const { session,instrument,info } = await legacyDescription(inst,sid); return { session,instrument,info };
}
function equal(a: string, b: string) { const aa = Buffer.from(a), bb = Buffer.from(b); return aa.length === bb.length && timingSafeEqual(aa,bb); }
export async function admitLegacy(input: unknown) {
  const b = record(input); let instId = documentId(b.instId), sid = documentId(b.code ?? b.sid);
  if (b.code) {
    const direct = await adminDb().doc(path(instId,sid)).get();
    if (!direct.exists) { const matches = await adminDb().collection(`institutions/${instId}/sessions`).where("sessionCode","==",sid.toUpperCase()).limit(2).get(); if (matches.size !== 1) throw new AppError("session","Sesión no encontrada o código ambiguo.",404); sid = matches.docs[0].id; }
  }
  const data = await legacyDescription(instId,sid); const s = data.privateSession;
  const password = textValue(b.password,256,1).trim(); const computed = createHash("sha256").update(`${s.passwordSalt}:${password}`).digest("hex");
  if (!equal(computed,s.passwordHash)) throw new AppError("authorization","La contraseña no coincide.",401);
  permitted(s,true);
  return { instId,sid,token:signAdmission({scope:"legacy",instId,sid,version:data.version}) };
}
export async function resetLegacy(inst: unknown,sid: unknown,token: unknown) {
  const s = (await legacyDescription(inst,sid)).privateSession;
  if (!s.resetToken || !equal(textValue(token,100).trim(),s.resetToken.trim())) throw new AppError("authorization","Código de reinicio incorrecto.",401);
  return { ok:true };
}
export async function receiveLegacy(token: unknown,input: unknown) {
  const a = verifyAdmission(token,"legacy"); const d = await legacyDescription(a.instId,a.sid);
  if (d.version !== a.version) throw new AppError("version","El instrumento cambió. Vuelve a entrar con la contraseña.",409);
  const normalized = validateLegacyPayload(input,d.session,d.instrument); const requestHash = digest(normalized); const db = adminDb();
  const ref = db.doc(`institutions/${a.instId}/submissions/${normalized.attemptId}`);
  return db.runTransaction(async tx => {
    const [current,existing,historical] = await Promise.all([tx.get(db.doc(path(a.instId,a.sid))),tx.get(ref),tx.get(db.collection(`institutions/${a.instId}/submissions`).where("attemptId","==",normalized.attemptId).limit(2))]);
    const stored = existing.exists ? existing.data() : historical.docs[0]?.data();
    if (stored) {
      if (stored.sid !== a.sid || (stored.requestHash ? stored.requestHash !== requestHash : digest(stored.payload) !== digest(normalized.payload))) throw new AppError("conflict","Este intento ya existe con otro contenido.",409);
      return { received:true,duplicate:true,attemptId:normalized.attemptId };
    }
    if (!current.exists) throw new AppError("session","Sesión inexistente.",404);
    const currentSession = current.data() as SessionDoc;
    if (currentSession.passwordHash !== d.privateSession.passwordHash || currentSession.instrumentSnapshotHash !== d.privateSession.instrumentSnapshotHash || currentSession.analysisMode !== d.privateSession.analysisMode) throw new AppError("version","La sesión cambió durante el envío.",409);
    permitted(currentSession,true);
    const independent = currentSession.analysisMode === "independent";
    tx.create(ref,withoutUndefined({ ...normalized,analysisMode:independent ? "independent" : "legacy",anonId:independent ? `anon_${digest({instId:a.instId,sid:a.sid,attemptId:normalized.attemptId}).slice(0,32)}` : normalized.anonId,meta:{...normalized.meta,...d.info,administeredItemIds:{cdec:d.instrument.cdec?.items.map(i => i.id) ?? [],dilemmas:d.instrument.dilemmas.map(i => i.id),pcde:[]}},requestHash,createdAt:FieldValue.serverTimestamp() }));
    return { received:true,duplicate:false,attemptId:normalized.attemptId };
  });
}
