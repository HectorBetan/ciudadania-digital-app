"use client";
import React from "react";
import { createPortal } from "react-dom";
import { Button, Label } from "@/components/ui";
import type { OvaMission } from "@/lib/ova/catalog";
import { OvaImage } from "./OvaImage";
import { installedMedia } from "@/lib/ova/assets";
import { ScrollText } from "lucide-react";

export function OvaProduct({ mission, text, onChange, error = "" }: { mission: OvaMission; text: string; onChange?: (text: string) => void; error?: string }) {
  const [preview, setPreview] = React.useState(false);
  const title = mission.id === "S06" ? "Mi carta de convivencia digital" : mission.creation;
  const dialog = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => { if (preview) dialog.current?.showModal(); }, [preview]);
  function download() {
    const url = URL.createObjectURL(new Blob([`${title}\n${mission.territory}\n\n${text}\n`], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${mission.id}-mi-propuesta.txt`; a.click(); URL.revokeObjectURL(url);
  }
  return <section className="ova-product space-y-3">
    <div className="ova-product-heading"><span aria-hidden="true"><ScrollText size={27} /></span><div><p className="game-kicker">Tu creación · {mission.territory}</p><h2>{title}</h2></div></div>
    {onChange ? <><p>{mission.id === "S06" ? "Redacta tus acuerdos: qué propones, cómo cuida a las personas y cómo revisarías que se cumpla. Puedes editar la carta antes de cerrar la misión." : "Escribe tu propuesta o un guion para explicarla con dibujos, historieta o ayuda de tu docente."} Usa solo personajes y situaciones ficticias.</p><Label htmlFor="ova-creation">Mi propuesta</Label><textarea id="ova-creation" aria-invalid={Boolean(error)} aria-describedby={error ? "mission-step-error" : undefined} className="ova-textarea" maxLength={1200} value={text} onChange={e => onChange(e.target.value)} /></> : <p className="whitespace-pre-wrap">{text}</p>}
    <div className="flex flex-wrap gap-2"><Button variant="ghost" disabled={!text.trim()} onClick={() => setPreview(true)}>Ver e imprimir mi propuesta</Button><Button variant="ghost" disabled={!text.trim()} onClick={download}>Descargar mi propuesta</Button></div>
    {preview ? createPortal(<dialog ref={dialog} className="ova-product-dialog" onCancel={() => setPreview(false)} aria-label={title}>
      <article className="ova-product-print"><h1>{title}</h1><p>{mission.territory} · Guardianes Digitales</p>{mission.id === "S06" ? <OvaImage src={installedMedia.s06_scene_outcome.url} alt="Panel del Consejo, listo para recibir tus acuerdos" /> : null}<p className="ova-written-product">{text}</p></article>
      <div className="ova-no-print flex gap-2"><Button onClick={() => window.print()}>Imprimir / guardar como PDF</Button><Button variant="ghost" onClick={() => setPreview(false)}>Volver a mi propuesta</Button></div>
    </dialog>, document.fullscreenElement ?? document.body) : null}
  </section>;
}
