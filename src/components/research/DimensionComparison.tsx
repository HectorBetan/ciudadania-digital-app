"use client";

import { Card, H2 } from "@/components/ui";
import type { buildResearchSummary } from "@/lib/researchAnalysis";

type Dimension = ReturnType<typeof buildResearchSummary>["dimensions"][number];

function MeanBar({ label, mean, count, color }: { label: string; mean: number | null; count: number; color: string }) {
  return <div className="space-y-1">
    <div className="flex justify-between gap-3 text-sm"><span>{label}</span><span>{mean === null ? "Aún no disponible" : `${mean.toFixed(2)} · n=${count}`}</span></div>
    <div className="h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
      {mean !== null ? <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, mean / 3 * 100))}%` }} /> : null}
    </div>
  </div>;
}

export function DimensionComparison({ rows }: { rows: Dimension[] }) {
  return <Card className="space-y-4">
    <H2>Comparación visual por dimensión</H2>
    <p className="text-sm text-slate-700">Medias descriptivas de autoinforme Likert, escala 0–3. Cada barra usa participantes con la cobertura mínima de esa dimensión; los tamaños de grupo pueden diferir. La rúbrica de dilemas se presenta aparte.</p>
    <div className="grid gap-4 md:grid-cols-2">
      {rows.map(row => <figure key={row.id} className="space-y-3 rounded-xl border border-slate-200 p-3">
        <figcaption className="font-semibold">{row.name} <span className="text-xs font-normal text-slate-600">({row.variableId})</span></figcaption>
        <MeanBar label="Pretest" mean={row.preMean} count={row.preValidParticipants} color="bg-sky-700" />
        <MeanBar label="Postest" mean={row.postMean} count={row.postValidParticipants} color="bg-teal-700" />
        <p className="text-xs text-slate-600">Cambio pareado: {row.pairedMeanChange === null ? "Aún no disponible" : `${row.pairedMeanChange > 0 ? "+" : ""}${row.pairedMeanChange.toFixed(2)} · n=${row.pairedCount}`}. Relativo a la media inicial de esos pares: {row.pairedRelativeChangePercent === null ? "No calculable" : `${row.pairedRelativeChangePercent.toFixed(1)} %`}.</p>
      </figure>)}
    </div>
  </Card>;
}
