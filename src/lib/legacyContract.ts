import { AppError, keys, record, textValue, withoutUndefined } from "./contracts";
import type { SessionDoc } from "./types";
export type LegacyPublicSession = Pick<SessionDoc, "instId"|"sid"|"cycle"|"mode"|"dilemmaForm"|"cdecVersion"|"enableCdec"|"enableDilemmas"|"enablePcde"|"pcdeIncludeGuardian23"|"isOpen"|"allowMultiAttempts"|"kioskMode"|"allowLateOfflineSubmissions"|"analysisMode"> & { participationEnabled: boolean; hasResetToken: boolean; lateSubmissionUntil?: string };
export type LegacyInstrument = { cdec: { scale: string; items: { id: string; text: string }[] } | null; dilemmas: { id: string; title: string; questions: string[]; situation23?: string; situation45?: string }[]; pcde: { id: string }[] };

export function validateLegacyPayload(input: unknown, session: LegacyPublicSession, instrument: LegacyInstrument) {
  const b = record(withoutUndefined(input));
  keys(b, ["attemptId","instId","sid","anonId","deviceId","cycle","mode","dilemmaForm","cdecVersion","clientCreatedAtISO","clientCreatedAtMs","meta","payload"]);
  const independent = session.analysisMode === "independent";
  const attemptId = textValue(b.attemptId, 80, 8);
  const anonId = independent ? undefined : textValue(b.anonId,100,5);
  const deviceId = independent ? undefined : textValue(b.deviceId,100,5);
  if (!/^att_[a-zA-Z0-9_-]+$/.test(attemptId) || (!independent && (!/^anon_[a-zA-Z0-9_-]+$/.test(anonId!) || !/^dev_[a-zA-Z0-9_-]+$/.test(deviceId!)))) throw new AppError("validation", "Identificador del instrumento inválido.");
  for (const key of ["instId","sid","cycle","mode","dilemmaForm","cdecVersion"] as const) if (b[key] !== session[key]) throw new AppError("validation", "El envío no corresponde a esta sesión.");
  const p = record(b.payload); keys(p, ["cdec","dilemmas","pcde"]);
  if ((!session.enableCdec && !session.enableDilemmas) || (session.enableCdec && !instrument.cdec?.items.length) || (session.enableDilemmas && !instrument.dilemmas.length)) throw new AppError("version", "La sesión no tiene contenido aplicable. Consulta al docente.", 409);
  const cdec = record(p.cdec ?? {}); keys(cdec, instrument.cdec?.items.map(i => i.id) ?? []);
  for (const q of instrument.cdec?.items ?? []) if (!Number.isInteger(cdec[q.id]) || ![1,2,3,4].includes(cdec[q.id] as number)) throw new AppError("validation", "Revisa las respuestas de la escala.");
  const dilemmas = record(p.dilemmas ?? {}); keys(dilemmas, instrument.dilemmas.map(i => i.id));
  for (const q of instrument.dilemmas) { const a = record(dilemmas[q.id]); keys(a,["q1","q2","q3"]); for (const key of ["q1","q2","q3"]) if (!textValue(a[key],4000,1).trim()) throw new AppError("validation", "Completa las respuestas de las situaciones."); }
  // PCDE is reserved in the current UI. It is never silently accepted as another survey.
  if (p.pcde !== undefined) throw new AppError("validation", "El módulo reservado no está habilitado para recepción.");
  const meta = record(b.meta ?? {});
  keys(meta,["appVersion","bankVersion","bankHashOverall","bankHashCdec","bankHashDilemmas","bankHashPcde","instrumentVersion","startedAtISO","finishedAtISO","durationsMs","kioskMode","kioskExitWarnings","qualityFlags","qualityNotes","validationThreshold","usingDynamicBank","usingFrozenSnapshot","instrumentSnapshotId","instrumentSnapshotHash","instrumentSnapshotItemCounts","administeredItemIds"]);
  const durations = record(meta.durationsMs ?? {}); keys(durations,["cdec","dilemmas","pcde","review","total"]);
  for (const n of Object.values(durations)) if (typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 31536000000) throw new AppError("validation", "Duración inválida.");
  const flags = record(meta.qualityFlags ?? {}); keys(flags,["cdecStraightlining","cdecAlternating","tooFastCdec","tooFastTotal","kioskExitWarnings"]);
  if (Object.values(flags).some(v => typeof v !== "boolean")) throw new AppError("validation", "Indicador inválido.");
  const ms = b.clientCreatedAtMs;
  if (ms !== undefined && (typeof ms !== "number" || !Number.isFinite(ms))) throw new AppError("validation", "Fecha inválida.");
  const date = (value: unknown) => { const t = textValue(value,40); if (Number.isNaN(Date.parse(t))) throw new AppError("validation", "Fecha inválida."); return t; };
  return withoutUndefined({ attemptId, anonId, deviceId, instId: session.instId, sid: session.sid, cycle: session.cycle, mode: session.mode, dilemmaForm: session.dilemmaForm, cdecVersion: session.cdecVersion,
    clientCreatedAtMs: ms, clientCreatedAtISO: b.clientCreatedAtISO === undefined ? undefined : date(b.clientCreatedAtISO),
    meta: { durationsMs: durations, qualityFlags: flags, startedAtISO: meta.startedAtISO === undefined ? undefined : date(meta.startedAtISO), finishedAtISO: meta.finishedAtISO === undefined ? undefined : date(meta.finishedAtISO) },
    payload: { ...(session.enableCdec ? { cdec } : {}), ...(session.enableDilemmas ? { dilemmas } : {}) } });
}
