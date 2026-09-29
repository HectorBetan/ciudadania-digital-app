import { toCsv } from "@/lib/csv";
import { getUnit, type UnitDefinition, type UnitRun, type UnitSession } from "./catalog";

export function unitExportRows(session: UnitSession, runs: UnitRun[]) {
  return runs.map(run => {
    return { instId: session.instId, sid: session.sid, unitId: session.unitId, versionId: session.versionId, contentHash: session.contentHash,
      participantId: run.participantId, status: run.status, revision: run.revision, startedAt: run.startedAt, updatedAt: run.updatedAt, completedAt: run.completedAt,
      ...getUnit(session.unitId, session.versionId).exportEvidence(run.progress) };
  });
}
export function unitCsv(session: UnitSession, runs: UnitRun[]) { return toCsv(unitExportRows(session, runs)); }
export type UnitResults = { session: UnitSession; definition: UnitDefinition; runs: UnitRun[]; nextCursor: string | null };
