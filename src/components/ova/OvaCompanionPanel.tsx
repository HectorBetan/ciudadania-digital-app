"use client";
import type { OvaMission } from "@/lib/ova/catalog";
import type { MissionProgress } from "@/lib/ova/progress";
import { bitSupport } from "@/lib/ova/bitSupport";
import { OvaBit } from "./OvaBit";

export function OvaCompanionPanel({ mission, entry, onHint }: { mission: OvaMission; entry: MissionProgress; onHint: () => void }) {
  const support = bitSupport(mission, entry);
  return <aside className="game-companion-panel" aria-label="Ayuda de Bit para esta etapa">
    <p className="game-kicker">Bit te acompaña</p>
    <h2>{support.context}</h2>
    <p>{support.action}</p>
    <OvaBit mission={mission} moment={entry.moment} entry={entry} onHint={onHint} />
  </aside>;
}
