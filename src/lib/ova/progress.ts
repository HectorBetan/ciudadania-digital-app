import { AppError, keys, record, textValue } from "@/lib/contracts";
import { ovaMission, ovaMissions } from "./catalog";
import { ovaGames } from "./games";
import { workshops } from "./workshops";

export type WorkshopProgress = { order: string[]; inspected: string[]; reason: string; confirmed: boolean };
export type OvaVoice = "masculina" | "femenina" | "none";
export const emptyWorkshop = (): WorkshopProgress => ({ order: [], inspected: [], reason: "", confirmed: false });
export type MissionProgress = {
  moment: number; initialChoice: string; initialReason: string; routeAnswers: string[]; miniGame: string[];
  creation: string; finalChoice: string; finalReason: string; exit: string; completed: boolean;
  voice?: OvaVoice; workshop?: WorkshopProgress; hints?: number[]; viewedConsequences?: string[];
};
export type OvaProgress = { missionId: string; missions: Record<string, MissionProgress>; voicePreference?: OvaVoice; playMode?: "individual" | "group" };
export const emptyMission = (): MissionProgress => ({ moment: 1, initialChoice: "", initialReason: "", routeAnswers: [], miniGame: [], creation: "", finalChoice: "", finalReason: "", exit: "", completed: false });
export const initialOvaProgress = (): OvaProgress => ({ missionId: "S01", missions: {} });

export function validateOvaProgress(raw: unknown): OvaProgress {
  const body = record(raw); keys(body, ["missionId", "missions", "voicePreference", "playMode"]);
  const voices = ["masculina", "femenina", "none"];
  if (body.voicePreference !== undefined && !voices.includes(String(body.voicePreference))) throw new AppError("validation", "Voz inválida.");
  if (body.playMode !== undefined && !["individual", "group"].includes(String(body.playMode))) throw new AppError("validation", "Modalidad inválida.");
  const missionId = textValue(body.missionId, 3, 3); ovaMission(missionId);
  const submitted = record(body.missions);
  if (Object.keys(submitted).length > 6) throw new AppError("validation", "Progreso inválido.");
  const missions: Record<string, MissionProgress> = {};
  for (const [id, value] of Object.entries(submitted)) {
    const definition = ovaMission(id); const m = record(value);
    keys(m, ["moment", "initialChoice", "initialReason", "routeAnswers", "miniGame", "creation", "finalChoice", "finalReason", "exit", "completed", "voice", "workshop", "hints", "viewedConsequences"]);
    if (!Number.isInteger(m.moment) || Number(m.moment) < 1 || Number(m.moment) > 7 || typeof m.completed !== "boolean") throw new AppError("validation", "Momento inválido.");
    const initialChoice = textValue(m.initialChoice, 100); const finalChoice = textValue(m.finalChoice, 100);
    if ((initialChoice && !definition.choices.some(c => c.id === initialChoice)) || (finalChoice && !definition.choices.some(c => c.id === finalChoice))) throw new AppError("validation", "Decisión inválida.");
    if (!Array.isArray(m.routeAnswers) || m.routeAnswers.length > definition.steps.length || m.routeAnswers.some(a => typeof a !== "string" || a.length > 500)) throw new AppError("validation", "Laboratorio inválido.");
    const game = ovaGames[id];
    if (!Array.isArray(m.miniGame) || m.miniGame.length > game.cards.length || m.miniGame.some(a => typeof a !== "string" || (a !== "" && !game.options.includes(a)))) throw new AppError("validation", "Minijuego inválido.");
    const entry: MissionProgress = { moment: Number(m.moment), initialChoice, initialReason: textValue(m.initialReason, 1000), routeAnswers: m.routeAnswers,
      miniGame: m.miniGame, creation: textValue(m.creation, 1200), finalChoice, finalReason: textValue(m.finalReason, 1000), exit: textValue(m.exit, 600), completed: m.completed };
    if (m.voice !== undefined) {
      if (!voices.includes(String(m.voice))) throw new AppError("validation", "Voz inválida.");
      entry.voice = m.voice as OvaVoice;
    }
    if (m.workshop !== undefined) {
      const w = record(m.workshop); keys(w, ["order", "inspected", "reason", "confirmed"]);
      const maxItems = workshops[id]?.cards?.length ?? definition.steps.length;
      for (const list of [w.order, w.inspected]) if (!Array.isArray(list) || list.length > maxItems || new Set(list).size !== list.length || list.some(x => typeof x !== "string" || !/^\d$/.test(x) || Number(x) >= maxItems)) throw new AppError("validation", "Piezas inválidas.");
      if (typeof w.confirmed !== "boolean") throw new AppError("validation", "Taller inválido.");
      entry.workshop = { order: w.order as string[], inspected: w.inspected as string[], reason: textValue(w.reason, 700), confirmed: w.confirmed };
      if (w.confirmed && (entry.workshop.order.length !== maxItems || !entry.workshop.reason.trim())) throw new AppError("validation", "Completa tu organización.");
      if (m.completed && !w.confirmed) throw new AppError("validation", "Completa el taller.");
    }
    if (m.hints !== undefined) {
      if (!Array.isArray(m.hints) || m.hints.length > 7 || new Set(m.hints).size !== m.hints.length || m.hints.some(x => !Number.isInteger(x) || x < 1 || x > 7)) throw new AppError("validation", "Ayudas inválidas.");
      entry.hints = m.hints;
    }
    if (m.viewedConsequences !== undefined) {
      if (!Array.isArray(m.viewedConsequences) || m.viewedConsequences.length > definition.choices.length || new Set(m.viewedConsequences).size !== m.viewedConsequences.length || m.viewedConsequences.some(x => !definition.choices.some(c => c.id === x))) throw new AppError("validation", "Consecuencia inválida.");
      entry.viewedConsequences = m.viewedConsequences;
    }
    if (entry.completed && (!entry.initialChoice || !entry.initialReason.trim() || entry.routeAnswers.length !== definition.steps.length || entry.routeAnswers.some(a => !a.trim()) || entry.miniGame.length !== game.cards.length || entry.miniGame.some(a => !a) || !entry.creation.trim() || !entry.finalChoice || !entry.finalReason.trim() || !entry.exit.trim())) throw new AppError("validation", "Completa la misión antes de cerrarla.");
    missions[id] = entry;
  }
  for (let i = 1; i < ovaMissions.length; i++) {
    const current = missions[ovaMissions[i].id];
    if (current && !missions[ovaMissions[i - 1].id]?.completed) throw new AppError("validation", "Completa la misión anterior primero.");
  }
  if (missionId !== "S01" && !missions[ovaMissions[ovaMissions.findIndex(m => m.id === missionId) - 1].id]?.completed) throw new AppError("validation", "Esa misión aún no está disponible.");
  return { missionId, missions, ...(body.voicePreference !== undefined ? { voicePreference: body.voicePreference as OvaVoice } : {}), ...(body.playMode !== undefined ? { playMode: body.playMode as "individual" | "group" } : {}) };
}
