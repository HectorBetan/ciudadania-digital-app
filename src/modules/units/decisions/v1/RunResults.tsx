"use client";
import { Card, H2 } from "@/components/ui";
import type { UnitRun } from "@/lib/units/types";
import { getDecisionOption, getStepLabel } from "./lib/narrative";
import { validateDecisionProgress } from "./lib/validation";
export default function RunResults({ run }: { run: UnitRun }) {
  const progress = validateDecisionProgress(run.progress, run.status === "completed");
  return <Card className="space-y-3"><H2>{progress.reflection.studentCode || "Recorrido sin seudónimo todavía"}</H2><p>{run.status === "completed" ? "Finalizado" : "En progreso"} · {getStepLabel(progress.screen)}</p><div className="grid gap-2 sm:grid-cols-3">{(["initial", "second", "review"] as const).map((stage, index) => <p key={stage}>Decisión {index + 1}: {getDecisionOption(stage, [progress.firstDecision, progress.secondDecision, progress.reviewDecision][index])?.shortLabel ?? "Pendiente"}</p>)}</div><p>Perspectivas consultadas: {progress.perspectivesViewed.length} · Apoyos consultados: {progress.supportRequests.length}</p><dl className="space-y-3">{Object.entries({ "Idea del audio": progress.audioIdea, "Nueva información": progress.changedViewAfterNewInfo, "Problema": progress.reflection.mainProblem, "Personas afectadas": progress.reflection.affectedPeople.join(" · "), "Consecuencia": progress.reflection.keyConsequence, "Decisión final": progress.reflection.finalDecision, "Razones": progress.reflection.justification, "Revisión de postura": progress.reflection.changedDecision, "Razón de cambio o mantenimiento": progress.reflection.changeReason }).map(([label, value]) => <div key={label}><dt className="font-semibold">{label}</dt><dd className="whitespace-pre-wrap break-words text-sm">{value || "Pendiente"}</dd></div>)}</dl></Card>;
}
