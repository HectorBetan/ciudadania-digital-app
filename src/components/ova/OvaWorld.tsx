"use client";
import React from "react";
import { ArrowRight, Compass, Flag, Gamepad2, Info, MessageCircle, PencilLine, RefreshCcw, Trophy, Users, X } from "lucide-react";
import { MissionEmblem } from "./OvaMissionIdentity";
import { ovaAsset } from "@/lib/ova/assets";
import { ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import { missionStatus, continuingMission } from "@/lib/ova/gameState";
import type { OvaProgress } from "@/lib/ova/progress";
import { OvaGameIcon } from "./OvaGameArt";
import { OvaImage } from "./OvaImage";
import { MissionAccess } from "./OvaMissionAccess";
import { scene } from "@/lib/ova/presentation";
const anchors = [[18, 25], [33, 47], [50, 19], [82, 60], [53, 62], [85, 20]];
const labels = { locked: "Bloqueada", available: "Disponible", inProgress: "En curso", completed: "Completada" };
const questTaglines: Record<string, string> = {
  S01: "Decide cómo cuidar la foto de Luna.", S02: "Acompaña a Samuel ante las burlas.",
  S03: "Comprueba un aviso antes de compartirlo.", S04: "Ayuda a Iris a proteger sus datos.",
  S05: "Escucha y construye una reparación.", S06: "Crea acuerdos para cuidar la ciudad.",
};
const stages = [
  { name: "Descubre", Icon: Compass }, { name: "Decide", Icon: MessageCircle },
  { name: "Escucha", Icon: Users }, { name: "Explora", Icon: Gamepad2 },
  { name: "Crea", Icon: PencilLine }, { name: "Revisa", Icon: RefreshCcw },
  { name: "Recuerda", Icon: Flag },
];
export function OvaWorld({ progress, onEnter, onChallenge, onFinale, busy = false, reviewer = false }: { progress: OvaProgress; onEnter: (id: string) => void; onChallenge: (id: string) => void; onFinale: () => void; busy?: boolean; reviewer?: boolean }) {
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
  function select(id: string) { setNoteRevision(n => n + 1); hoverEpoch.current++; setHovered(null); if (busy) { setLockedNote("Abre o recupera tu aventura para entrar a un territorio."); return; } if (!reviewer && missionStatus(progress, id) === "locked") { setLockedNote(`Para explorar ${ovaMissions.find(m => m.id === id)!.territory}, completa la misión anterior. Los retos extra son opcionales.`); return; } setLockedNote(""); setSelected(id); }
  const m = ovaMissions.find(m => m.id === selected);
  const next = ovaMissions.find(item => !progress.missions[item.id]?.completed);
  const completed = ovaMissions.length - ovaMissions.filter(item => !progress.missions[item.id]?.completed).length;
  return <section className="hub-world" data-review-target="map" aria-label="Mapa de misiones">{!busy && next ? <div className="hub-quest-dock" data-territory={next.id}>
    <span className="hub-quest-emblem"><MissionEmblem id={next.id} size={28} /></span>
    <div className="hub-quest-copy"><span className="game-kicker">Tu próximo destino · Misión {Number(next.id.slice(1))} de 6</span><strong>{next.territory}</strong><span>{missionStatus(progress, next.id) === "inProgress" ? `Retoma la etapa ${progress.missions[next.id].moment} de 7` : questTaglines[next.id]}</span></div>
    <div className="hub-quest-actions"><span className="hub-quest-count">{completed} / 6 misiones</span><button onClick={() => onEnter(next.id)}>{missionStatus(progress, next.id) === "inProgress" ? "Continuar" : "Explorar"}<ArrowRight size={18} aria-hidden="true" /></button></div>
    <div className="hub-quest-trail" aria-hidden="true">{ovaMissions.map(item => <span key={item.id} className={item.id === next.id ? "current" : progress.missions[item.id]?.completed ? "done" : ""} />)}</div>
  </div> : !busy ? <div className="hub-quest-dock all-complete" data-territory="S06">
    <span className="hub-quest-emblem"><Trophy size={28} aria-hidden="true" /></span>
    <div className="hub-quest-copy"><span className="game-kicker">✦ Ciudad Conecta completada · 6 de 6 misiones</span><strong>¡Eres un Guardián Digital!</strong><span>Tu aventura terminó y tus decisiones siguen aquí.</span></div>
    <div className="hub-quest-actions"><button onClick={onFinale}>Ver mi gran final<ArrowRight size={18} aria-hidden="true" /></button></div>
    <div className="hub-quest-trail" aria-hidden="true">{ovaMissions.map(item => <span key={item.id} className="done" />)}</div>
  </div> : null}<div className={`hub-map-frame ${!busy && !next ? "completed-world" : ""}`} ref={map} onKeyDown={e => { if (e.key === "Escape") { setHovered(null); setLockedNote(""); } }}>
    <OvaImage src={ovaAsset("global_mapa").currentUrl!} alt="Ciudad Conecta: seis territorios unidos por jardines, canales y puentes." eager className="hub-map-image" />
    <nav aria-label="Territorios de Ciudad Conecta">{ovaMissions.map((mission, index) => {
      const realStatus = missionStatus(progress, mission.id); const status = reviewer && realStatus === "locked" ? "available" : realStatus; const visible = !selected && !lockedNote && hovered === mission.id; const [x,y] = anchors[index];
      return <div key={mission.id} className="hub-anchor" style={{ left: `${x}%`, top: `${y}%` }}><button aria-disabled={busy} data-mission={mission.id} data-status={status} className={`hub-marker ${status} ${!busy && mission.id === continuingMission(progress) && status !== "completed" ? "suggested" : ""}`} aria-label={`${index + 1}. ${mission.territory}. ${labels[status]}`} aria-describedby={visible ? `map-tip-${mission.id}` : undefined} onPointerEnter={e => { if (e.pointerType !== "mouse") return; setLockedNote(""); const target = e.currentTarget; const epoch = hoverEpoch.current; requestAnimationFrame(() => requestAnimationFrame(() => { if (epoch === hoverEpoch.current && target.matches(":hover")) setHovered(mission.id); })); }} onPointerLeave={() => setHovered(null)} onFocus={e => { setLockedNote(""); const target = e.currentTarget; const epoch = hoverEpoch.current; requestAnimationFrame(() => requestAnimationFrame(() => { if (keyboardMode.current && epoch === hoverEpoch.current && document.activeElement === target) setHovered(mission.id); })); }} onBlur={() => setHovered(null)} onClick={() => select(mission.id)}><span aria-hidden="true">{status === "completed" ? <OvaGameIcon name="check" /> : status === "locked" ? <OvaGameIcon name="lock" /> : index + 1}</span><span className="hub-marker-label">{mission.territory}</span><span className="hub-marker-state">{status === "locked" ? "🔒 " : ""}{labels[status]}</span></button>
      {visible ? <div className={`hub-tooltip ${x > 65 ? "tip-left" : ""} ${y < 35 ? "tip-bottom" : ""}`} role="tooltip" id={`map-tip-${mission.id}`}><strong>{mission.territory} · {mission.route}</strong><p>{mission.purpose}</p><span>{labels[status]}{status === "locked" ? " · Completa la misión anterior" : status === "inProgress" ? ` · Paso ${progress.missions[mission.id].moment} de 7` : status === "completed" ? " · Puedes volver a explorar" : " · Toca para conocer la misión"}</span></div> : null}</div>;
    })}</nav>
    {lockedNote ? <p className="hub-map-note" role="status" onMouseEnter={() => setNotePaused(true)} onMouseLeave={() => setNotePaused(false)} onFocus={() => setNotePaused(true)} onBlur={() => setNotePaused(false)}><Info size={22} aria-hidden="true" /><span>{lockedNote}</span><button aria-label="Cerrar indicación" onClick={() => setLockedNote("")}><X size={20} aria-hidden="true" /></button></p> : null}
    </div>
    <p className="hub-map-legend">○ Disponible <span>◐ En curso</span> <span>✓ Completada</span> <span>🔒 Completa la misión anterior</span></p>
    {m ? <MissionAccess mission={m} progress={progress} reviewer={reviewer} onEnter={onEnter} onChallenge={onChallenge} onClose={() => setSelected(null)} /> : null}
  </section>;
}

export function OvaStageHeader({ mission, moment, reviewer = false, onSelectMoment, visited = [] }: { mission: OvaMission; moment: number; reviewer?: boolean; onSelectMoment?: (moment: number) => void; visited?: number[] }) {
  const current = mission.moments[moment - 1];
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => heading.current?.focus(), [mission.id, moment]);
  return <header className="ova-stage-header">
    <div className="ova-stage-heading"><span className="ova-stage-badge"><MissionEmblem id={mission.id} /> Misión {Number(mission.id.slice(1))}</span><span>{mission.territory}</span></div>
    <h1 ref={heading} tabIndex={-1}>{current.title}</h1>
    <p className="ova-stage-subtitle">Paso {moment} de 7 · {mission.title}</p>
    <ol className={`ova-progress-track ${reviewer ? "reviewer-stage-track" : ""}`} data-review-target="stage-track" aria-label={`Paso ${moment} de 7`}>{mission.moments.map((part, i) => { const Icon = stages[i].Icon; const content = <><span className="stage-step-icon" aria-hidden="true"><Icon size={18} /></span><span className="stage-step-copy"><strong>{stages[i].name}</strong><small>{i + 1} / 7</small></span><span className="sr-only">{part.title}</span></>; return <li key={part.id} className={i + 1 === moment ? "current" : reviewer ? visited.includes(i + 1) ? "review-visited" : "" : i + 1 < moment ? "done" : ""} aria-current={i + 1 === moment ? "step" : undefined}>{reviewer ? <button type="button" onClick={() => onSelectMoment?.(i + 1)} aria-label={`Ir al paso ${i + 1}: ${part.title}`} aria-current={i + 1 === moment ? "step" : undefined}>{content}</button> : content}</li>; })}</ol>
  </header>;
}

export function OvaStageAtmosphere({ mission, moment }: { mission: OvaMission; moment: number }) {
  const captions: Record<number, string> = {
    4: "Explora el taller y descubre nuevas formas de actuar.",
    5: "Crea una propuesta para cuidar a los personajes.",
    6: "Vuelve a decidir con lo que aprendiste.",
    7: "Guarda una idea para tu próxima aventura.",
  };
  const id = `${mission.id.toLowerCase()}_${moment === 5 ? "scene_people" : moment === 7 ? mission.id === "S01" ? "scene_outcome_neutral" : "scene_outcome" : "cover"}`;
  const art = scene(id);
  const Icon = stages[moment - 1].Icon;
  return <div className="game-stage-atmosphere" aria-label={`${mission.territory}, etapa ${moment}`}>
    <OvaImage src={art?.src ?? ovaAsset(`${mission.id.toLowerCase()}_cover`).currentUrl!} alt="" />
    <div className="game-stage-copy"><span className="game-stage-mark" aria-hidden="true"><Icon size={24} /></span><div><span className="game-kicker">Misión {Number(mission.id.slice(1))} · Etapa {moment} de 7</span><p>{captions[moment]}</p></div></div>
  </div>;
}
