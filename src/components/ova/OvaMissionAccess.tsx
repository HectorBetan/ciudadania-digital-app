"use client";
import React from "react";
import { LockKeyhole, BookOpen, ArrowRight, Download } from "lucide-react";
import { ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import type { OvaProgress } from "@/lib/ova/progress";
import { missionStatus } from "@/lib/ova/gameState";
import { challenges } from "@/lib/ova/challenges";
import { ovaAsset } from "@/lib/ova/assets";
import { OvaImage } from "./OvaImage";
import { OvaModal } from "./OvaModal";

export const missionStateLabels = { locked: "Bloqueada", available: "Disponible", inProgress: "En curso", completed: "Completada" };
export function MissionAccess({ mission: m, progress, onEnter, onChallenge, onClose }: { mission: OvaMission; progress: OvaProgress; onEnter: (id: string) => void; onChallenge: (id: string) => void; onClose: () => void }) {
  const state = missionStatus(progress, m.id);
  return <OvaModal title={m.territory} onClose={onClose}><OvaImage className="hub-dialog-art" src={ovaAsset(`${m.id.toLowerCase()}_cover`).currentUrl!} alt="" /><p className="game-kicker">Misión {Number(m.id.slice(1))} · {m.route}</p><p>{m.purpose}</p><p>{state === "locked" ? "Completa la misión anterior para abrir este territorio. Los desafíos extra no son obligatorios." : state === "inProgress" ? `Retomarás el paso ${progress.missions[m.id].moment} de 7 disponible en este equipo.` : state === "completed" ? "Tu misión está completada. Puedes repasar tus respuestas y explorar los extras sin cambiar lo que guardaste." : "Siete momentos para explorar, escuchar y construir tu propia propuesta."}</p>{state !== "locked" ? <button className="game-primary" onClick={() => { onClose(); onEnter(m.id); }}>{state === "completed" ? "Volver a explorar" : state === "inProgress" ? "Continuar misión" : "Comenzar misión"}<ArrowRight size={20} aria-hidden="true" /></button> : null}<button className="game-help-link" onClick={onClose}>Cancelar</button>{state !== "locked" ? <details><summary>Desafíos opcionales de esta misión</summary><div className="hub-extra-links">{challenges.filter(c => c.missionId === m.id).map(c => <button key={c.id} onClick={() => { onClose(); onChallenge(c.id); }}>{c.title}</button>)}</div></details> : null}</OvaModal>;
}
export function MissionLibrary({ progress, onEnter, onChallenge }: { progress: OvaProgress; onEnter: (id: string) => void; onChallenge: (id: string) => void }) {
  const [selected, setSelected] = React.useState<OvaMission | null>(null);
  const [downloadState, setDownloadState] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => heading.current?.focus(), []);
  async function download() {
    setBusy(true); setDownloadState("Preparando tus seis cuadernos…");
    try { const { downloadStudentNotebooks } = await import("@/lib/ova/studentNotebooks"); downloadStudentNotebooks(); setDownloadState("ZIP listo: seis cuadernos HTML para abrir sin conexión, imprimir o guardar como PDF."); }
    catch { setDownloadState("No pudimos preparar el ZIP. Puedes abrir cada cuaderno por separado."); }
    finally { setBusy(false); }
  }
  return <main className="mission-library"><header><p className="game-kicker">Seis territorios · Tu recorrido</p><h1 ref={heading} tabIndex={-1}>Misiones de Ciudad Conecta</h1><p>Cada misión abre un nuevo lugar. Tus decisiones y propuestas quedan en tu recorrido.</p></header><div className="mission-card-grid">{ovaMissions.map((m, i) => {
    const state = missionStatus(progress, m.id);
    return <article className={`mission-card state-${state}`} key={m.id}><button className="mission-card-open" onClick={() => setSelected(m)} aria-label={`${m.territory}. ${missionStateLabels[state]}`}><OvaImage src={ovaAsset(`${m.id.toLowerCase()}_cover`).currentUrl!} alt="" /><span className="mission-card-number">{state === "locked" ? <LockKeyhole size={20} aria-hidden="true" /> : String(i + 1).padStart(2, "0")}</span><span className="mission-card-text"><span className="game-kicker">{m.route} · {missionStateLabels[state]}</span><strong>{m.territory}</strong><span>{m.purpose}</span><span className="mission-card-cta">{state === "inProgress" ? `Continuar · paso ${progress.missions[m.id].moment}/7` : state === "completed" ? "Revisar mi recorrido" : state === "locked" ? "Consultar cómo desbloquear" : "Descubrir la misión"}<ArrowRight size={18} aria-hidden="true" /></span></span></button><a className="mission-print-link" href={`/ova/imprimir/${m.id}?tipo=cuaderno_estudiante`} target="_blank" rel="noopener noreferrer"><BookOpen size={18} aria-hidden="true" /> Cuaderno imprimible <span className="sr-only">de {m.territory}, nueva pestaña</span></a></article>;
  })}</div><section className="student-download"><div><h2>La aventura también continúa en papel</h2><p>Cuadernos del estudiante, sin datos de tu partida ni respuestas precargadas.</p></div><button disabled={busy} onClick={() => void download()}><Download size={20} aria-hidden="true" /> Descargar los seis cuadernos</button>{downloadState ? <p role="status">{downloadState}</p> : null}</section>{selected ? <MissionAccess mission={selected} progress={progress} onEnter={onEnter} onChallenge={onChallenge} onClose={() => setSelected(null)} /> : null}</main>;
}
