import type { SubmissionDoc } from "./types";
import { withoutUndefined } from "./contracts";

const metaKeys = ["appVersion", "bankVersion", "bankHashOverall", "bankHashCdec", "bankHashDilemmas", "bankHashPcde", "instrumentVersion", "startedAtISO", "finishedAtISO", "durationsMs", "qualityFlags", "validationThreshold", "usingDynamicBank", "usingFrozenSnapshot", "instrumentSnapshotId", "instrumentSnapshotHash", "instrumentSnapshotItemCounts", "administeredItemIds"] as const;

export function legacyExportRow(row: SubmissionDoc) {
  const meta = Object.fromEntries(metaKeys.filter(key => row.meta?.[key] !== undefined).map(key => [key, row.meta![key]]));
  return withoutUndefined({
    attemptId: row.attemptId, anonId: row.anonId, analysisMode: row.analysisMode ?? "legacy",
    instId: row.instId, sid: row.sid, cycle: row.cycle, mode: row.mode, dilemmaForm: row.dilemmaForm, cdecVersion: row.cdecVersion,
    createdAt: row.createdAt?.toDate?.()?.toISOString?.() ?? (typeof row.createdAt === "string" ? row.createdAt : null),
    clientCreatedAtISO: row.clientCreatedAtISO, clientCreatedAtMs: row.clientCreatedAtMs, meta,
    payload: { cdec: row.payload?.cdec, dilemmas: row.payload?.dilemmas, pcde: row.payload?.pcde },
  });
}
