"use client";
import React from "react";
import { ovaAsset } from "@/lib/ova/assets";
import { ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import { missionStatus, continuingMission } from "@/lib/ova/gameState";
import { challenges } from "@/lib/ova/challenges";
import type { OvaProgress } from "@/lib/ova/progress";
import { OvaGameIcon } from "./OvaGameArt";
import { OvaImage } from "./OvaImage";
import { OvaModal } from "./OvaModal";
const anchors = [[18, 25], [33, 47], [50, 19], [82, 60], [53, 62], [85, 20]];
const labels = { locked: "Bloqueada", available: "Disponible", inProgress: "En curso", completed: "Completada" };
export function OvaWorld({ progress, onEnter, onChallenge, busy = false }: { progress: OvaProgress; onEnter: (id: string) => void; onChallenge: (id: string) => void; busy?: boolean }) {
  const [hovered, setHovered] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [lockedNote, setLockedNote] = React.useState("");
  const map = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { const close = () => setHovered(null); window.addEventListener("scroll", close, true); return () => window.removeEventListener("scroll", close, true); }, []);
  function select(id: string) { setHovered(null); if (busy) { setLockedNote("Abre o recupera tu aventura para entrar a un territorio."); return; } if (missionStatus(progress, id) === "locked") { setLockedNote(`Para explorar ${ovaMissions.find(m => m.id === id)!.territory}, completa la misión anterior. Los retos extra son opcionales.`); return; } setLockedNote(""); setSelected(id); }
  const m = ovaMissions.find(m => m.id === selected);
  const state = m ? missionStatus(progress, m.id) : "available";
  return <section className="hub-world" aria-label="Mapa de misiones"><div className="hub-map-frame" ref={map} onKeyDown={e => { if (e.key === "Escape") { setHovered(null); setLockedNote(""); } }}>
    <OvaImage src={ovaAsset("global_mapa").currentUrl!} alt="Ciudad Conecta: seis territorios unidos por jardines, canales y puentes." eager className="hub-map-image" />
    <nav aria-label="Territorios de Ciudad Conecta">{ovaMissions.map((mission, index) => {
      const status = missionStatus(progress, mission.id); const visible = hovered === mission.id; const [x,y] = anchors[index];
      return <div key={mission.id} className="hub-anchor" style={{ left: `${x}%`, top: `${y}%` }}><button aria-disabled={busy} data-mission={mission.id} data-status={status} className={`hub-marker ${status} ${!busy && mission.id === continuingMission(progress) && status !== "completed" ? "suggested" : ""}`} aria-label={`${index + 1}. ${mission.territory}. ${labels[status]}`} aria-describedby={visible ? `map-tip-${mission.id}` : undefined} onMouseEnter={e => { const target = e.currentTarget; requestAnimationFrame(() => requestAnimationFrame(() => { if (target.matches(":hover")) setHovered(mission.id); })); }} onMouseLeave={() => setHovered(null)} onFocus={e => { const target = e.currentTarget; requestAnimationFrame(() => requestAnimationFrame(() => { if (document.activeElement === target) setHovered(mission.id); })); }} onBlur={() => setHovered(null)} onClick={() => select(mission.id)}><span aria-hidden="true">{status === "completed" ? <OvaGameIcon name="check" /> : status === "locked" ? <OvaGameIcon name="lock" /> : index + 1}</span><span className="hub-marker-label">{mission.territory}</span><span className="hub-marker-state">{status === "locked" ? "🔒 " : ""}{labels[status]}</span></button>
      {visible ? <div className={`hub-tooltip ${x > 65 ? "tip-left" : ""} ${y < 35 ? "tip-bottom" : ""}`} role="tooltip" id={`map-tip-${mission.id}`}><strong>{mission.territory} · {mission.route}</strong><p>{mission.purpose}</p><span>{labels[status]}{status === "locked" ? " · Completa la misión anterior" : status === "inProgress" ? ` · Paso ${progress.missions[mission.id].moment} de 7` : status === "completed" ? " · Puedes volver a explorar" : " · Toca para conocer la misión"}</span></div> : null}</div>;
    })}</nav></div>
    {lockedNote ? <p className="hub-map-note" role="status">{lockedNote}<button aria-label="Cerrar indicación" onClick={() => setLockedNote("")}>✕</button></p> : null}
    <p className="hub-map-legend">○ Disponible <span>◐ En curso</span> <span>✓ Completada</span> <span>🔒 Completa la misión anterior</span></p>
    {m ? <OvaModal title={m.territory} onClose={() => setSelected(null)}><OvaImage className="hub-dialog-art" src={ovaAsset(`${m.id.toLowerCase()}_cover`).currentUrl!} alt="" /><p className="game-kicker">Misión {Number(m.id.slice(1))} · {m.route}</p><p>{m.purpose}</p><p>{state === "inProgress" ? `Retomarás el paso ${progress.missions[m.id].moment} de 7 disponible en este equipo.` : state === "completed" ? "Tu misión está completada. Puedes repasar tus respuestas y explorar los extras sin cambiar lo que guardaste." : "Siete momentos para explorar, escuchar y construir tu propia propuesta."}</p><button className="game-primary" onClick={() => { setSelected(null); onEnter(m.id); }}>{state === "completed" ? "Volver a explorar" : state === "inProgress" ? "Continuar misión" : "Comenzar misión"}</button><button className="game-help-link" onClick={() => setSelected(null)}>Cancelar</button><details><summary>Desafíos opcionales de esta misión</summary><div className="hub-extra-links">{challenges.filter(c => c.missionId === m.id).map(c => <button key={c.id} onClick={() => { setSelected(null); onChallenge(c.id); }}>{c.title}</button>)}</div></details></OvaModal> : null}
  </section>;
}

export function OvaStageHeader({ mission, moment }: { mission: OvaMission; moment: number }) {
  const current = mission.moments[moment - 1];
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => heading.current?.focus(), [mission.id, moment]);
  return <header className="ova-stage-header">
    <div className="ova-stage-heading"><span className="ova-stage-badge">Misión {Number(mission.id.slice(1))}</span><span>{mission.territory}</span></div>
    <h1 ref={heading} tabIndex={-1}>{current.title}</h1>
    <p className="ova-stage-subtitle">Paso {moment} de 7 · {mission.title}</p>
    <ol className="ova-progress-track" aria-label={`Paso ${moment} de 7`}>{mission.moments.map((part, i) => <li key={part.id} className={i + 1 < moment ? "done" : i + 1 === moment ? "current" : ""} aria-current={i + 1 === moment ? "step" : undefined}><span aria-hidden="true">{i + 1 < moment ? "✓" : i + 1}</span><span className="sr-only">{part.title}</span></li>)}</ol>
  </header>;
}
