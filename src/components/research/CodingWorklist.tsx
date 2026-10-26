"use client";

import React from "react";
import { Badge, Button, Card, H2, Input, Label } from "@/components/ui";
import type { researchDilemmaRows } from "@/lib/researchAnalysis";

type Row = ReturnType<typeof researchDilemmaRows>[number];

export function CodingWorklist({ rows, dimensions, onSelect }: { rows: Row[]; dimensions: { id: string; name: string }[]; onSelect: (attemptId: string, dilemmaId: string) => void }) {
  const [code, setCode] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [dilemmaId, setDilemmaId] = React.useState("");
  const [dimensionId, setDimensionId] = React.useState("");
  const [limit, setLimit] = React.useState(100);
  const dilemmas = Array.from(new Set(rows.map(row => row.dilemma_id)));
  const filtered = rows.filter(row => row.participant_code.includes(code.trim().toUpperCase())
    && (status === "all" || row.coding_status === status)
    && (!dilemmaId || row.dilemma_id === dilemmaId)
    && (!dimensionId || row.applicable_criteria.split("|").includes(dimensionId)));
  return <Card className="space-y-4">
    <H2>Casos por revisar y codificar</H2>
    <p className="text-sm">Una fila corresponde a un dilema recibido. «Pendiente» significa que aún no tiene codificación válida; una exclusión documentada no borra el caso. La lista usa solo códigos seudónimos.</p>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div><Label htmlFor="worklist-code">Código de investigación</Label><Input id="worklist-code" value={code} onChange={event => { setCode(event.target.value); setLimit(100); }} placeholder="Filtrar código" /></div>
      <div><Label htmlFor="worklist-status">Estado</Label><select id="worklist-status" className="min-h-11 w-full rounded-xl border p-2" value={status} onChange={event => { setStatus(event.target.value); setLimit(100); }}><option value="all">Todos</option><option value="pending">Pendientes</option><option value="coded">Codificados</option></select></div>
      <div><Label htmlFor="worklist-dilemma">Filtrar dilema</Label><select id="worklist-dilemma" className="min-h-11 w-full rounded-xl border p-2" value={dilemmaId} onChange={event => { setDilemmaId(event.target.value); setLimit(100); }}><option value="">Todos</option>{dilemmas.map(id => <option key={id} value={id}>{id}</option>)}</select></div>
      <div><Label htmlFor="worklist-dimension">Criterio de rúbrica</Label><select id="worklist-dimension" className="min-h-11 w-full rounded-xl border p-2" value={dimensionId} onChange={event => { setDimensionId(event.target.value); setLimit(100); }}><option value="">Todos</option>{dimensions.map(dimension => <option key={dimension.id} value={dimension.id}>{dimension.name}</option>)}</select></div>
    </div>
    <p className="text-sm" role="status">{filtered.length} casos encontrados · {filtered.filter(row => row.coding_status === "pending").length} pendientes · {filtered.filter(row => row.coding_status === "coded").length} codificados.</p>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th>Código</th><th>Dilema</th><th>Estado</th><th>En análisis</th><th>Acción</th></tr></thead><tbody>{filtered.slice(0, limit).map(row => <tr key={`${row.attempt_id}:${row.dilemma_id}`} className="border-t"><td className="font-mono">{row.participant_code}</td><td>{row.dilemma_id} · {row.dilemma_title}</td><td><Badge>{row.coding_status === "coded" ? "Codificado" : "Pendiente"}</Badge></td><td>{row.excluded_from_analysis ? "Excluido" : "Incluido"}</td><td><Button variant="ghost" onClick={() => onSelect(row.attempt_id, row.dilemma_id)}>Abrir caso</Button></td></tr>)}</tbody></table></div>
    {filtered.length > limit ? <Button variant="ghost" onClick={() => setLimit(current => current + 100)}>Mostrar 100 casos más</Button> : null}
  </Card>;
}
