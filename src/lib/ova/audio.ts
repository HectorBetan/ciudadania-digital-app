import { installedMedia } from "./assets";
import transcripts from "./transcripts.generated.json";
import type { OvaVoice } from "./progress";

export const voiceLabels: Record<OvaVoice, string> = { masculina: "Voz masculina · Jhonatan", femenina: "Voz femenina · Pilar Durán", none: "Lectura sin audio" };
export function narration(missionId: string, moment: number, voice: OvaVoice) {
  const id = `${missionId.toLowerCase()}_${moment === 1 ? "intro" : "case"}_audio`;
  return { id, text: (transcripts as Record<string, string>)[id] ?? "", url: voice === "none" ? null : installedMedia[`${id}_${voice}`]?.url ?? null };
}
