"use client";
import React from "react";
import { FileText } from "lucide-react";
import type { OvaMission } from "@/lib/ova/catalog";
import { materialPaths, missionMaterials, type MissionMaterialId } from "@/lib/ova/missionMaterials";
import { isNative } from "@/lib/ova-demo/platform";
import "./mission-materials.css";

export function OvaMissionMaterials({ mission, moment }: { mission: OvaMission; moment: number }) {
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const data = missionMaterials[mission.id as MissionMaterialId];
  const paths = materialPaths(mission.id as MissionMaterialId);
  if (!data) return null;
  async function downloadInApp(event: React.MouseEvent<HTMLAnchorElement>, url: string, filename: string) {
    if (!isNative()) return;
    event.preventDefault();
    if (busy) return;
    setBusy(true); setMessage("Preparando el PDF…");
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("PDF no disponible");
      const { saveExport } = await import("@/lib/ova-demo/files");
      const saved = await saveExport({ bytes: new Uint8Array(await response.arrayBuffer()), filename, mimeType: "application/pdf" });
      setMessage(saved ? "PDF listo para guardar o compartir." : "Descarga cancelada.");
    } catch { setMessage("No se pudo guardar el PDF. Inténtalo de nuevo."); }
    finally { setBusy(false); }
  }
  return <section className="mission-materials" aria-label="Materiales de la misión">
    <div className="mission-materials-intro"><span className="game-kicker">Para consultar cuando lo necesites</span><h2>Materiales de la misión</h2><p>Estos recursos acompañan la historia. Puedes seguir la misión sin descargarlos.</p></div>
    <div className="mission-materials-links">
      {moment >= 2 ? <a href={paths.casePdf} download={`${mission.id}-caso.pdf`} onClick={event => void downloadInApp(event, paths.casePdf, `${mission.id}-caso.pdf`)}><FileText size={21} aria-hidden="true" /><span><strong>Caso de la misión · PDF</strong><small>Recuerda la situación y sus personajes</small></span></a> : <span className="mission-materials-wait"><FileText size={21} aria-hidden="true" /><span><strong>Caso de la misión · PDF</strong><small>Disponible después de conocer el caso en el paso 2</small></span></span>}
      <a href={paths.readingPdf} download={`${mission.id}-lectura-complementaria.pdf`} onClick={event => void downloadInApp(event, paths.readingPdf, `${mission.id}-lectura-complementaria.pdf`)}><FileText size={21} aria-hidden="true" /><span><strong>Lectura complementaria · PDF</strong><small>Opcional: amplía el tema; no se necesita para completar la misión</small></span></a>
    </div>
    {message ? <p className="mission-materials-status" role="status">{message}</p> : null}
  </section>;
}
