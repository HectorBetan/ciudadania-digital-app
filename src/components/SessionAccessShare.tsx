"use client";

import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui";

type Props = {
  code: string;
  participantPath: string;
  label: string;
  requiresPassword?: boolean;
  isOpen?: boolean;
  disabled?: boolean;
};

export function SessionAccessShare({ code, participantPath, label, requiresPassword = false, isOpen = true, disabled = false }: Props) {
  const [origin, setOrigin] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const operation = React.useRef(false);
  const qr = React.useRef<SVGSVGElement>(null);
  React.useEffect(() => { setOrigin(window.location.origin); }, []);
  React.useEffect(() => { setMessage(""); }, [participantPath]);
  const url = origin ? new URL(participantPath, origin).href : "";

  async function run(action: () => Promise<void>, error: string) {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);
    setMessage("");
    try { await action(); }
    catch { setMessage(error); }
    finally { operation.current = false; setBusy(false); }
  }

  async function downloadQr() {
    if (!qr.current) throw new Error("QR no disponible");
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(qr.current))}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Imagen no disponible");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `qr-sesion-${code.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80)}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setMessage("QR descargado.");
  }

  return <section aria-label={`Acceso a ${label}`} className="rounded-xl bg-blue-50 p-4">
    <div className="flex flex-wrap items-center gap-5">
      <div className="min-w-0 flex-1 basis-56 space-y-2">
        <p className="text-sm text-blue-900">Código para el grupo</p>
        <strong className="block break-all text-xl tracking-wider text-[var(--platform-navy)]">{code}</strong>
        <p className="text-sm leading-6 text-slate-700">Escanea el QR con la cámara del celular para abrir esta actividad.</p>
        {requiresPassword ? <p className="text-sm leading-6 text-slate-700">Al entrar, escribe la contraseña de sesión que te entregó tu docente.</p> : null}
        {!isOpen ? <p className="text-sm font-semibold text-slate-700">La sesión está cerrada. Ábrela para recibir nuevas respuestas.</p> : null}
        <a href={participantPath} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm text-blue-800 underline">Abrir actividad en otra pestaña</a>
        {url ? <p className="break-all text-xs text-slate-600">{url}</p> : null}
      </div>
      <figure className="max-w-full shrink-0 space-y-2">
        {url ? <QRCodeSVG ref={qr} value={url} size={208} marginSize={4} level="M" bgColor="#FFFFFF" fgColor="#000000" role="img" aria-label={`QR para ${label}`} title={`QR para ${label}`} className="h-auto max-w-full" /> : <div role="status" className="grid h-52 w-52 max-w-full place-items-center bg-white text-sm">Preparando QR…</div>}
        <figcaption className="text-center text-sm font-semibold text-blue-900">Escanea para participar</figcaption>
      </figure>
    </div>
    <div className="mt-3 flex flex-wrap gap-3 print:hidden">
      <Button type="button" variant="ghost" disabled={disabled || busy || !url} onClick={() => void run(async () => { await navigator.clipboard.writeText(url); setMessage("Enlace copiado."); }, "No se pudo copiar. Selecciona y copia el enlace que aparece arriba.")}>Copiar enlace</Button>
      <Button type="button" variant="ghost" disabled={disabled || busy || !url} onClick={() => void run(downloadQr, "No se pudo descargar el QR. Inténtalo de nuevo.")}>Descargar QR</Button>
    </div>
    {message ? <p role="status" className="mt-2 text-sm text-blue-900">{message}</p> : null}
  </section>;
}
