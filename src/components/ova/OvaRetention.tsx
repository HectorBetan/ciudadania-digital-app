"use client";
import React from "react";
import { Button, Input, Label } from "@/components/ui";
import { OvaModal } from "./OvaModal";

export function OvaRetention({ session, participantId, busy, run, manage, refresh }: {
  session: { sid: string; retentionDays: number; expiresAt: string | null }; participantId?: string; busy: boolean;
  run: (work: () => Promise<void>) => Promise<void>; manage: (data: Record<string, unknown>) => Promise<unknown>; refresh: () => Promise<void>;
}) {
  const [days, setDays] = React.useState(session.retentionDays ?? 180);
  const [confirm, setConfirm] = React.useState(false); const [typed, setTyped] = React.useState("");
  const expired = Boolean(session.expiresAt && new Date(session.expiresAt).getTime() <= Date.now());
  const target = participantId ?? session.sid;
  return <div className="space-y-2">{!participantId ? <details><summary>Conservación y eliminación</summary><p>Acceso hasta: {session.expiresAt ? new Date(session.expiresAt).toLocaleDateString("es-CO") : "Sin fecha en esta aplicación antigua"}. El vencimiento bloquea el acceso; no sustituye la eliminación definitiva.</p><label>Días desde hoy <input className="rounded border p-2" type="number" min={30} max={730} value={days} onChange={e => setDays(Number(e.target.value))} /></label><Button variant="ghost" disabled={busy || !Number.isInteger(days) || days < 30 || days > 730} onClick={() => void run(async () => { await manage({ action: "retention", retentionDays: days }); await refresh(); })}>Actualizar periodo</Button>{expired ? <Button variant="ghost" disabled={busy} onClick={() => setConfirm(true)}>Eliminar aplicación vencida</Button> : null}</details> : <Button variant="ghost" disabled={busy} onClick={() => setConfirm(true)}>Eliminar este recorrido</Button>}
    {confirm ? <OvaModal title="Confirmar eliminación definitiva" onClose={() => { if (!busy) { setConfirm(false); setTyped(""); } }}><p>Se eliminarán {participantId ? "este recorrido, sus misiones y su acceso privado" : "todos los recorridos y accesos de esta aplicación vencida"}. Exporta previamente lo que debas conservar según la política institucional. Esta acción no se puede deshacer.</p><Label htmlFor="ova-delete-confirm">Escribe {target} para confirmar</Label><Input id="ova-delete-confirm" autoComplete="off" value={typed} onChange={e => setTyped(e.target.value)} /><Button disabled={busy || typed !== target} onClick={() => void run(async () => { await manage({ action: participantId ? "delete_run" : "purge_expired", ...(participantId ? { participantId } : {}), confirmation: typed }); setConfirm(false); setTyped(""); await refresh(); })}>Eliminar definitivamente</Button></OvaModal> : null}
  </div>;
}
