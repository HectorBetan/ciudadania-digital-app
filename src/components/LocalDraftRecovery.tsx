"use client";

import React from "react";
import Link from "next/link";
import { Button, Card, H1 } from "./ui";

export function LocalDraftRecovery({ title, continueLabel, pending, busy = false, error, onContinue, onDiscard }: {
  title: string;
  continueLabel: string;
  pending: boolean;
  busy?: boolean;
  error?: string;
  onContinue: () => void | Promise<void>;
  onDiscard: () => boolean | Promise<boolean>;
}) {
  const [confirming, setConfirming] = React.useState(false);
  const [working, setWorking] = React.useState(false);
  const [failure, setFailure] = React.useState("");
  const heading = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { heading.current?.focus(); }, [confirming]);
  async function run(action: () => void | Promise<void>) {
    if (working || busy) return;
    setWorking(true); setFailure("");
    try { await action(); }
    catch { setFailure("No se pudo completar la acción. La copia local se conserva; vuelve a intentarlo."); }
    finally { setWorking(false); }
  }
  return <Card className="space-y-4" aria-busy={busy || working}>
    <div ref={heading} tabIndex={-1}><H1>{confirming ? "Borrar solo la copia de este equipo" : title}</H1></div>
    {confirming ? <>
      <p>Se borrará el acceso y el borrador de este navegador. Lo recibido en el servidor permanece guardado.</p>
      {pending ? <p>Hay un envío o avance pendiente de confirmación. Pudo haber llegado al servidor. Borrar esta copia no lo retira y perderás la posibilidad de confirmarlo con este acceso.</p> : null}
      <div className="flex flex-wrap gap-3"><Button variant="danger" disabled={busy || working} onClick={() => void run(async () => { if (!await onDiscard()) setFailure("No se pudo borrar la copia. Borra los datos de este sitio en el navegador antes de compartir el equipo."); })}>Borrar copia local y preparar equipo</Button><Button variant="ghost" disabled={busy || working} onClick={() => { setConfirming(false); setFailure(""); }}>Conservar la copia</Button></div>
    </> : <>
      <p>En un equipo compartido, continúa solo si este recorrido o borrador es tuyo. Tus respuestas no se mostrarán hasta que elijas continuar.</p>
      {pending ? <p>Hay un envío o avance pendiente. Si es tuyo, continúa para confirmar el mismo intento y evitar duplicarlo.</p> : null}
      <div className="flex flex-wrap gap-3"><Button disabled={busy || working} onClick={() => void run(onContinue)}>{working ? "Abriendo…" : continueLabel}</Button><Button variant="ghost" disabled={busy || working} onClick={() => setConfirming(true)}>Borrar copia local</Button></div>
    </>}
    {failure || error ? <p role="alert" className="text-rose-800">{failure || error}</p> : null}
    <Link href="/participar" className="platform-link bg-slate-100">Salir sin abrir la copia</Link>
  </Card>;
}
