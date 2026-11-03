"use client";
import { CouncilPeople, BitGuide } from "./OvaAdventureArt";
import React from "react";
import type { OvaMission } from "@/lib/ova/catalog";
import type { MissionProgress } from "@/lib/ova/progress";
import { outcomeScene, scene } from "@/lib/ova/presentation";
import { Label } from "@/components/ui";
import { OvaImage } from "./OvaImage";
import { OvaNarration } from "./OvaNarration";
import { OvaPerspectives } from "./OvaPerspectives";
import { OvaLab } from "./OvaLab";
import { OvaProduct } from "./OvaProduct";
export function OvaMoment({ mission, entry, update, onContinue, error = "" }: { mission: OvaMission; entry: MissionProgress; update: (patch: Partial<MissionProgress>) => void; onContinue: () => void; error?: string }) {
  const choice = mission.choices.find(c => c.id === entry.initialChoice);
  if (entry.moment === 1) return <div className="space-y-3"><BitGuide pose="presenta_mision"><p>{mission.purpose}</p></BitGuide><OvaNarration key={`${mission.id}-intro`} missionId={mission.id} moment={1} voice={entry.voice ?? "none"} /></div>;
  if (entry.moment === 2) return <div className="space-y-3"><OvaNarration key={`${mission.id}-case`} missionId={mission.id} moment={2} voice={entry.voice ?? "none"} /><fieldset className="space-y-2"><legend className="font-semibold">¿Qué harías al principio?</legend>{mission.choices.map(c => <label key={c.id} className="ova-choice"><input type="radio" name="initial-choice" aria-describedby={error ? "mission-step-error" : undefined} checked={entry.initialChoice === c.id} onChange={() => update({ initialChoice: c.id, viewedConsequences: Array.from(new Set([...(entry.viewedConsequences ?? []), c.id])) })} />{c.label}</label>)}</fieldset></div>;
  if (entry.moment === 3) return <div className="space-y-3"><OvaPerspectives missionId={mission.id} />{mission.id === "S06" ? <CouncilPeople /> : null}<p>Tu decisión inicial: <strong>{choice?.label ?? "aún sin elegir"}</strong>.</p><Label htmlFor="ova-initial-reason">¿Por qué la tomaste? ¿A quién puede afectar?</Label><textarea id="ova-initial-reason" aria-invalid={Boolean(error)} aria-describedby={error ? "mission-step-error" : undefined} className="ova-textarea" maxLength={1000} value={entry.initialReason} onChange={e => update({ initialReason: e.target.value })} /><p className="text-sm">Usa personajes ficticios. No cuentes situaciones ni datos privados reales.</p></div>;
  if (entry.moment === 4) return <OvaLab mission={mission} entry={entry} update={update} onContinue={onContinue} />;
  if (entry.moment === 5) return <OvaProduct mission={mission} text={entry.creation} onChange={creation => update({ creation })} error={error} />;
  if (entry.moment === 6) return <div className="space-y-3"><p>Después del laboratorio, puedes mantener o revisar tu decisión inicial.</p><fieldset className="space-y-2"><legend className="font-semibold">¿Qué decidirías ahora?</legend>{mission.choices.map(c => <label key={c.id} className="ova-choice"><input type="radio" name="final-choice" aria-describedby={error && !entry.finalChoice ? "mission-step-error" : undefined} checked={entry.finalChoice === c.id} onChange={() => update({ finalChoice: c.id, viewedConsequences: Array.from(new Set([...(entry.viewedConsequences ?? []), c.id])) })} />{c.label}</label>)}</fieldset>{entry.finalChoice ? <div className="ova-consequence" role="status"><strong>Lo que podría pasar</strong><p>{mission.choices.find(c => c.id === entry.finalChoice)?.consequence}</p><Outcome missionId={mission.id} choiceId={entry.finalChoice} /><p>Considera esta posibilidad al explicar tu decisión. Puedes cambiarla.</p></div> : null}<Label htmlFor="ova-final-reason">¿Qué aprendiste y por qué mantienes o cambias tu decisión?</Label><textarea id="ova-final-reason" aria-invalid={Boolean(error && !entry.finalReason.trim())} aria-describedby={error && !entry.finalReason.trim() ? "mission-step-error" : undefined} className="ova-textarea" maxLength={1000} value={entry.finalReason} onChange={e => update({ finalReason: e.target.value })} /></div>;
  return <div className="space-y-3"><p>Has llegado al cierre de esta misión. La ciudad gana una nueva forma de pensar antes de actuar.</p><Label htmlFor="ova-exit">¿Qué idea te llevarás a otra situación digital?</Label><textarea id="ova-exit" aria-invalid={Boolean(error)} aria-describedby={error ? "mission-step-error" : undefined} className="ova-textarea" maxLength={600} value={entry.exit} onChange={e => update({ exit: e.target.value })} /><details><summary>Ver criterios formativos</summary><ul className="list-disc pl-6">{mission.criteria.map(c => <li key={c}>{c}</li>)}</ul></details></div>;
}

export function OvaStageScene({ mission, entry }: { mission: OvaMission; entry: MissionProgress }) {
  if ([4, 5, 6, 7].includes(entry.moment)) return null;
  const id = `${mission.id.toLowerCase()}_${entry.moment === 1 ? "cover" : entry.moment === 3 ? "scene_people" : "scene_start"}`;
  const image = scene(id);
  return image ? <OvaImage src={image.src} alt={image.alt} className="ova-scene" eager /> : null;
}
function Outcome({ missionId, choiceId }: { missionId: string; choiceId: string }) {
  const image = outcomeScene(missionId, choiceId);
  return image ? <OvaImage key={image.id} src={image.src} alt={image.alt} className="ova-outcome-image" /> : null;
}

export function InitialConsequence({ mission, entry }: { mission: OvaMission; entry: MissionProgress }) {
 const choice = mission.choices.find(c => c.id === entry.initialChoice);
 return <>{choice ? <div className="ova-consequence" role="status"><strong>Lo que podría pasar</strong><p>{choice.consequence}</p><Outcome missionId={mission.id} choiceId={choice.id} /><p>{choice.question}</p><p>Esta es una posibilidad para pensar, no una calificación.</p></div> : null}</>;
}
