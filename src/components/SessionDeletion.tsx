"use client";
import React from "react";
import { Button, Input, Label } from "@/components/ui";

export function SessionDeletion({ code, busy, onDelete }: { code: string; busy: boolean; onDelete: () => Promise<void> }) {
  const [confirmation, setConfirmation] = React.useState("");
  return <details className="rounded-xl border border-rose-200 p-3">
    <summary className="cursor-pointer font-semibold text-rose-800">Eliminar sesión cerrada</summary>
    <p className="mt-2 text-sm">Se borrarán definitivamente la sesión, sus respuestas o recorridos y su acceso. Exporta antes los datos que debas conservar. Esta acción no se puede deshacer.</p>
    <div className="mt-3 max-w-sm space-y-2"><Label htmlFor={`delete-${code}`}>Escribe {code} para confirmar</Label><Input id={`delete-${code}`} autoComplete="off" value={confirmation} onChange={event => setConfirmation(event.target.value.toUpperCase())} disabled={busy} /><Button type="button" variant="ghost" disabled={busy || confirmation !== code} onClick={() => void onDelete()}>Eliminar definitivamente</Button></div>
  </details>;
}
