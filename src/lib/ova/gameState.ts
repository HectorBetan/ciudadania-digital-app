import { ovaMissions } from "./catalog";
import { emptyMission, initialOvaProgress, validateOvaProgress, type MissionProgress, type OvaProgress } from "./progress";
import { ovaGames } from "./games";
import { canonical } from "../contracts";
import { parseChallenges, type ChallengeBook } from "./challenges";

export type GameScreen = "hubMap" | "missions" | "mission" | "celebration" | "finale" | "journal" | "challenges" | "challenge";
export function missionStatus(p: OvaProgress, id: string): "locked" | "available" | "inProgress" | "completed" {
  const index = ovaMissions.findIndex(m => m.id === id);
  if (index < 0 || (index > 0 && !p.missions[ovaMissions[index - 1].id]?.completed)) return "locked";
  return p.missions[id]?.completed ? "completed" : p.missions[id] ? "inProgress" : "available";
}
export type Checkpoint = { operationId: string; revision: number; missionId: string; progress: OvaProgress };
export type GameSave = { schema: 7; progress: OvaProgress; revision: number; pending: Checkpoint[]; updatedAt: string; participantId?: string; challenges?: ChallengeBook; finaleSeen?: boolean };
export const newGameSave = (): GameSave => ({ schema: 7, progress: initialOvaProgress(), revision: 0, pending: [], updatedAt: new Date().toISOString() });
export const completedMissions = (p: OvaProgress) => ovaMissions.filter(m => p.missions[m.id]?.completed).length;
export const grandFinalUnlocked = (p: OvaProgress) => completedMissions(p) === ovaMissions.length;
export function continuingMission(p: OvaProgress): string {
  return ovaMissions.find(m => !p.missions[m.id]?.completed)?.id ?? "S06";
}
export function patchMission(p: OvaProgress, id: string, patch: Partial<MissionProgress>): OvaProgress {
  if (p.missions[id]?.completed) throw new Error("Las respuestas de una misión completada se conservan para consulta.");
  return { ...p, missionId: id, missions: { ...p.missions, [id]: { ...emptyMission(), ...p.missions[id], ...patch } } };
}
export function nextMomentError(id: string, p: MissionProgress): string | null {
  const mission = ovaMissions.find(m => m.id === id)!;
  if (p.moment === 2 && !p.initialChoice) return "Elige una decisión para descubrir qué podría pasar.";
  if (p.moment === 3 && !p.initialReason.trim()) return "Cuéntanos qué te hizo tomar esa decisión.";
  if (p.moment === 4 && (!p.workshop?.confirmed || p.routeAnswers.length !== mission.steps.length || p.routeAnswers.some(a => !a.trim()) || p.miniGame.length !== ovaGames[id].cards.length || p.miniGame.some(a => !a))) return "Termina tu exploración y la ruta de pensamiento.";
  if (p.moment === 5 && !p.creation.trim()) return "Añade tu propuesta para la ciudad.";
  if (p.moment === 6 && (!p.finalChoice || !p.finalReason.trim())) return "Elige de nuevo y explica qué aprendiste.";
  if (p.moment === 7 && !p.exit.trim()) return "Comparte una idea que te llevas de esta misión.";
  return null;
}
export function completedSnapshot(p: OvaProgress): OvaProgress {
  const missions = Object.fromEntries(Object.entries(p.missions).filter(([, m]) => m.completed));
  return validateOvaProgress({ ...p, missionId: continuingMission({ ...p, missions }), missions });
}
export function parseGameSave(raw: unknown): GameSave {
  if (!raw || typeof raw !== "object") throw new Error("Partida local inválida.");
  const v = raw as Partial<GameSave>;
  // The previous demo stored OvaProgress directly. Keep its decisions intact.
  if (!("schema" in v)) return { ...newGameSave(), progress: validateOvaProgress(raw) };
  if (v.schema !== 7 || !Number.isSafeInteger(v.revision) || v.revision! < 0 || !Array.isArray(v.pending) || v.pending.length > 6) throw new Error("Versión local no compatible.");
  const pending = v.pending.map((c, i) => {
    if (!c || !/^[a-f0-9]{32}$/.test(c.operationId) || c.revision !== v.revision! + i || !ovaMissions.some(m => m.id === c.missionId)) throw new Error("Punto de guardado inválido.");
    const progress = validateOvaProgress(c.progress);
    if (!progress.missions[c.missionId]?.completed || Object.values(progress.missions).some(m => !m.completed)) throw new Error("Punto de guardado incompleto.");
    return { ...c, progress };
  });
  return { schema: 7, progress: validateOvaProgress(v.progress), revision: v.revision!, pending, updatedAt: typeof v.updatedAt === "string" ? v.updatedAt : new Date().toISOString(), ...(v.challenges ? { challenges: parseChallenges(v.challenges) } : {}), ...(typeof v.participantId === "string" ? { participantId: v.participantId } : {}), ...(v.finaleSeen === true ? { finaleSeen: true } : {}) };
}
export function reconcileSave(local: GameSave, remote: { participantId: string; progress: OvaProgress; revision: number }): { save: GameSave; conflict: boolean } {
  const fresh = { ...newGameSave(), participantId: remote.participantId, progress: validateOvaProgress(remote.progress), revision: remote.revision };
  if (local.participantId !== remote.participantId || remote.revision < local.revision) return { save: fresh, conflict: true };
  const confirmedMatch = Object.entries(remote.progress.missions).filter(([, entry]) => entry.completed).every(([id, entry]) => canonical(entry) === canonical(local.progress.missions[id]));
  if (remote.revision === local.revision) return { save: confirmedMatch ? local : fresh, conflict: !confirmedMatch };
  const acknowledged = local.pending.filter(c => c.revision < remote.revision);
  const matching = acknowledged.length === remote.revision - local.revision && confirmedMatch;
  if (matching) return { save: { ...local, revision: remote.revision, pending: local.pending.filter(c => c.revision >= remote.revision) }, conflict: false };
  return { save: fresh, conflict: true };
}
