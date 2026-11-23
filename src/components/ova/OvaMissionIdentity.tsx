"use client";
import React from "react";
import { Fingerprint, HeartHandshake, Telescope, ShieldCheck, Waypoints, Landmark, Download, Printer, Map } from "lucide-react";
import { ovaMission } from "@/lib/ova/catalog";
import { installedMedia } from "@/lib/ova/assets";
import type { MissionProgress } from "@/lib/ova/progress";
import { journalHtml, journalSections } from "@/lib/ova/journal";
import { OvaImage } from "./OvaImage";
import { BitGuide } from "./OvaAdventureArt";
import { OvaProduct } from "./OvaProduct";
import { OvaModal } from "./OvaModal";

import { OvaImportedActivities } from "./OvaImportedActivities";

const emblems = [Fingerprint, HeartHandshake, Telescope, ShieldCheck, Waypoints, Landmark];
const keepsakes = ["Una mirada que respeta", "Una voz que acompaña", "Una pista para investigar", "Un escudo para cuidarnos", "Un puente para escuchar", "Un acuerdo para convivir"];
export function MissionEmblem({ id, size = 22 }: { id: string; size?: number }) {
  const Icon = emblems[Number(id.slice(1)) - 1] ?? Landmark;
  return <Icon size={size} aria-hidden="true" />;
}
function TerritoryHero({ id }: { id: string }) {
  const m = ovaMission(id);
  return <header className="territory-hero"><OvaImage src={installedMedia[`${id.toLowerCase()}_cover`].url} alt={m.territory} /><div><span className="territory-emblem"><MissionEmblem id={id} size={36} /></span><p className="game-kicker">Misión {Number(id.slice(1))} · {m.route}</p><h2>{m.territory}</h2><p>{keepsakes[Number(id.slice(1)) - 1]}</p></div></header>;
}
export function MissionCelebration({ id, entry, onMap, onReview, preview = false }: { id: string; entry: MissionProgress; onMap: () => void; onReview: () => void; preview?: boolean }) {
  const m = ovaMission(id);
  return <main className="game-celebration" data-territory={id}><TerritoryHero id={id} /><h1 tabIndex={-1}>{preview ? `Vista previa del cierre de ${m.territory}` : `¡${m.territory} completada!`}</h1><BitGuide pose="celebra"><p>{preview ? `Así se presenta el cierre de ${m.route}. Esta vista de revisión no completa la misión ni guarda resultados.` : `Recorriste los siete momentos de ${m.route}. Tu propuesta ya forma parte de tu bitácora; puedes volver a leerla cuando quieras.`}</p></BitGuide><div className="territory-actions"><button className="game-primary" onClick={onMap}><Map size={20} aria-hidden="true" />Volver al mapa</button>{!preview ? <button className="hub-console-button" onClick={onReview}>Abrir mi bitácora</button> : null}</div>{!preview ? <><OvaProduct mission={m} text={entry.creation} /><OvaImportedActivities missionId={id} /></> : null}</main>;
}
export function MissionReview({ id, entry }: { id: string; entry: MissionProgress }) {
  const m = ovaMission(id);
  const [preview, setPreview] = React.useState(false);
  const sections = journalSections(id, entry);
  function download() {
    const url = URL.createObjectURL(new Blob([journalHtml(id, entry)], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${id}-mi-bitacora.html`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <article className="game-review" data-territory={id}><TerritoryHero id={id} /><h2>{m.title}</h2><BitGuide pose="escucha"><p>Este es tu recorrido. Tus respuestas se conservan tal como las escribiste.</p></BitGuide><div className="territory-actions"><button className="hub-console-button" onClick={() => setPreview(true)}><Printer size={20} aria-hidden="true" />Ver e imprimir mi bitácora</button><button className="hub-console-button" onClick={download}><Download size={20} aria-hidden="true" />Descargar mi bitácora</button></div><details className="journal-section"><summary>Volver a leer la historia</summary><p>{m.dilemma}</p></details><div className="journal-sections">{sections.map((section, i) => <details key={section.title} className="journal-section" open={i === 0 || i === 5}><summary><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{section.title}</summary>{i === 3 ? <OvaProduct mission={m} text={entry.creation} /> : section.lines.map((line, j) => <p key={j}>{line}</p>)}</details>)}</div>{preview ? <OvaModal title={`Mi bitácora · ${m.territory}`} onClose={() => setPreview(false)}><div className="journal-print"><h1>Mi bitácora · {m.territory}</h1><p>Guardianes Digitales · {m.route} · Copia privada</p>{sections.map(s => <section key={s.title}><h2>{s.title}</h2>{s.lines.map((line, i) => <p key={i}>{line}</p>)}</section>)}</div><button className="game-primary" onClick={() => window.print()}><Printer size={20} aria-hidden="true" />Imprimir / guardar como PDF</button></OvaModal> : null}</article>;
}
