"use client";
import React from "react";
import { Info, X } from "lucide-react";
import { MissionEmblem } from "./OvaMissionIdentity";
import { ovaAsset } from "@/lib/ova/assets";
import { ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import { missionStatus, continuingMission } from "@/lib/ova/gameState";
import type { OvaProgress } from "@/lib/ova/progress";
import { OvaGameIcon } from "./OvaGameArt";
import { OvaImage } from "./OvaImage";
import { MissionAccess } from "./OvaMissionAccess";
const anchors = [[18, 25], [33, 47], [50, 19], [82, 60], [53, 62], [85, 20]];
const labels = { locked: "Bloqueada", available: "Disponible", inProgress: "En curso", completed: "Completada" };
export function OvaWorld({ progress, onEnter, onChallenge, busy = false }: { progress: OvaProgress; onEnter: (id: string) => void; onChallenge: (id: string) => void; busy?: boolean }) {
  const [hovered, setHovered] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [lockedNote, setLockedNote] = React.useState("");
  const [noteRevision, setNoteRevision] = React.useState(0);
  const [notePaused, setNotePaused] = React.useState(false);
  const hoverEpoch = React.useRef(0);
  const keyboardMode = React.useRef(true);
  React.useEffect(() => { const key = () => { keyboardMode.current = true; }; const pointer = (event: PointerEvent) => { keyboardMode.current = event.pointerType !== "touch" && event.pointerType !== "pen"; }; document.addEventListener("keydown", key, true); document.addEventListener("pointerdown", pointer, true); return () => { document.removeEventListener("keydown", key, true); document.removeEventListener("pointerdown", pointer, true); }; }, []);
  React.useEffect(() => { if (!lockedNote || notePaused) return; const timer = window.setTimeout(() => setLockedNote(""), 9000); return () => clearTimeout(timer); }, [lockedNote, notePaused, noteRevision]);
  const map = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { const close = () => setHovered(null); window.addEventListener("scroll", close, true); return () => window.removeEventListener("scroll", close, true); }, []);
  function select(id: string) { setNoteRevision(n => n + 1); hoverEpoch.current++; setHovered(null); if (busy) { setLockedNote("Abre o recupera tu aventura para entrar a un territorio."); return; } if (missionStatus(progress, id) === "locked") { setLockedNote(`Para explorar ${ovaMissions.find(m => m.id === id)!.territory}, completa la misión anterior. Los retos extra son opcionales.`); return; } setLockedNote(""); setSelected(id); }
  const m = ovaMissions.find(m => m.id === selected);
  return <section className="hub-world" aria-label="Mapa de misiones"><div className="hub-map-frame" ref={map} onKeyDown={e => { if (e.key === "Escape") { setHovered(null); setLockedNote(""); } }}>
    <OvaImage src={ovaAsset("global_mapa").currentUrl!} alt="Ciudad Conecta: seis territorios unidos por jardines, canales y puentes." eager className="hub-map-image" />
    <nav aria-label="Territorios de Ciudad Conecta">{ovaMissions.map((mission, index) => {
      const status = missionStatus(progress, mission.id); const visible = !selected && !lockedNote && hovered === mission.id; const [x,y] = anchors[index];
      return <div key={mission.id} className="hub-anchor" style={{ left: `${x}%`, top: `${y}%` }}><button aria-disabled={busy} data-mission={mission.id} data-status={status} className={`hub-marker ${status} ${!busy && mission.id === continuingMission(progress) && status !== "completed" ? "suggested" : ""}`} aria-label={`${index + 1}. ${mission.territory}. ${labels[status]}`} aria-describedby={visible ? `map-tip-${mission.id}` : undefined} onPointerEnter={e => { if (e.pointerType !== "mouse") return; setLockedNote(""); const target = e.currentTarget; const epoch = hoverEpoch.current; requestAnimationFrame(() => requestAnimationFrame(() => { if (epoch === hoverEpoch.current && target.matches(":hover")) setHovered(mission.id); })); }} onPointerLeave={() => setHovered(null)} onFocus={e => { setLockedNote(""); const target = e.currentTarget; const epoch = hoverEpoch.current; requestAnimationFrame(() => requestAnimationFrame(() => { if (keyboardMode.current && epoch === hoverEpoch.current && document.activeElement === target) setHovered(mission.id); })); }} onBlur={() => setHovered(null)} onClick={() => select(mission.id)}><span aria-hidden="true">{status === "completed" ? <OvaGameIcon name="check" /> : status === "locked" ? <OvaGameIcon name="lock" /> : index + 1}</span><span className="hub-marker-label">{mission.territory}</span><span className="hub-marker-state">{status === "locked" ? "🔒 " : ""}{labels[status]}</span></button>
      {visible ? <div className={`hub-tooltip ${x > 65 ? "tip-left" : ""} ${y < 35 ? "tip-bottom" : ""}`} role="tooltip" id={`map-tip-${mission.id}`}><strong>{mission.territory} · {mission.route}</strong><p>{mission.purpose}</p><span>{labels[status]}{status === "locked" ? " · Completa la misión anterior" : status === "inProgress" ? ` · Paso ${progress.missions[mission.id].moment} de 7` : status === "completed" ? " · Puedes volver a explorar" : " · Toca para conocer la misión"}</span></div> : null}</div>;
    })}</nav>
    {lockedNote ? <p className="hub-map-note" role="status" onMouseEnter={() => setNotePaused(true)} onMouseLeave={() => setNotePaused(false)} onFocus={() => setNotePaused(true)} onBlur={() => setNotePaused(false)}><Info size={22} aria-hidden="true" /><span>{lockedNote}</span><button aria-label="Cerrar indicación" onClick={() => setLockedNote("")}><X size={20} aria-hidden="true" /></button></p> : null}
    </div>
    <p className="hub-map-legend">○ Disponible <span>◐ En curso</span> <span>✓ Completada</span> <span>🔒 Completa la misión anterior</span></p>
    {m ? <MissionAccess mission={m} progress={progress} onEnter={onEnter} onChallenge={onChallenge} onClose={() => setSelected(null)} /> : null}
  </section>;
}

export function OvaStageHeader({ mission, moment }: { mission: OvaMission; moment: number }) {
  const current = mission.moments[moment - 1];
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => heading.current?.focus(), [mission.id, moment]);
  return <header className="ova-stage-header">
    <div className="ova-stage-heading"><span className="ova-stage-badge"><MissionEmblem id={mission.id} /> Misión {Number(mission.id.slice(1))}</span><span>{mission.territory}</span></div>
    <h1 ref={heading} tabIndex={-1}>{current.title}</h1>
    <p className="ova-stage-subtitle">Paso {moment} de 7 · {mission.title}</p>
    <ol className="ova-progress-track" aria-label={`Paso ${moment} de 7`}>{mission.moments.map((part, i) => <li key={part.id} className={i + 1 < moment ? "done" : i + 1 === moment ? "current" : ""} aria-current={i + 1 === moment ? "step" : undefined}><span aria-hidden="true">{i + 1 < moment ? "✓" : i + 1}</span><span className="sr-only">{part.title}</span></li>)}</ol>
  </header>;
}
