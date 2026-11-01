"use client";
import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui";
import { ovaAsset } from "@/lib/ova/assets";
import { ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import type { OvaProgress } from "@/lib/ova/progress";
import { OvaImage } from "./OvaImage";

const symbols = ["▣", "✦", "◈", "⌁", "◇", "★"];
// Approximate interface anchors, checked against the supplied master map.
const anchors = [[18, 25], [33, 47], [50, 19], [82, 60], [53, 62], [85, 20]];
export function OvaWorld({ progress, onEnter, onResetDemo }: { progress: OvaProgress; onEnter: (id: string) => void; onResetDemo?: () => void }) {
  const finished = ovaMissions.filter(m => progress.missions[m.id]?.completed).length;
  const [resetConfirm, setResetConfirm] = React.useState(false);
  return <section className="ova-world" aria-label="Mapa de misiones">
    <header className="ova-world-hero">
      <div><p className="ova-eyebrow">Tu aventura en seis territorios</p><h1>Mapa de Ciudad Conecta</h1><p>Cada misión te invita a pensar, decidir y cuidar a otras personas en el mundo digital.</p><div className="ova-world-count" role="status">{finished} de 6 misiones terminadas</div></div>
      <span className="ova-city-seal" aria-hidden="true">✦</span>
    </header>
    <div className="ova-map-canvas"><OvaImage src={ovaAsset("global_mapa").currentUrl!} alt="Ciudad Conecta: una ciudad con seis territorios unidos por caminos y puentes. Elige un territorio en el mapa o en las tarjetas." className="ova-city-map" eager />
      <nav aria-label="Territorios de Ciudad Conecta">{ovaMissions.map((mission, index) => {
        const complete = Boolean(progress.missions[mission.id]?.completed);
        const available = index === 0 || Boolean(progress.missions[ovaMissions[index - 1].id]?.completed);
        return <button key={mission.id} className="ova-hotspot" style={{ left: `${anchors[index][0]}%`, top: `${anchors[index][1]}%` }} disabled={!available || complete} onClick={() => onEnter(mission.id)} aria-label={`${index + 1}. ${mission.territory}${complete ? ". Completada" : !available ? ". Por descubrir" : ""}`}><span>{complete ? "✓" : index + 1}</span><span className="ova-hotspot-label">{mission.territory}</span></button>;
      })}</nav>
    </div>
    <details className="ova-cast"><summary>Conoce a Bit y al equipo de la ciudad</summary><p>Bit te ayuda a explorar; las decisiones son tuyas. Luna, Tomás, Samuel, Mariana, Iris y Zoe te acompañan en esta aventura. Las historias son ficticias.</p><OvaImage src={ovaAsset("global_personajes").currentUrl!} alt="Hoja de personajes: Luna, Tomás, Samuel, Bit, Mariana, Iris y Zoe, con distintas expresiones." /><details><summary>Conoce a Bit</summary><OvaImage src={ovaAsset("global_mascota").currentUrl!} alt="Bit, robot en tonos crema, azul y dorado, escucha, orienta y reflexiona." /></details></details>
    <ol className="ova-mission-grid">{ovaMissions.map((mission, index) => {
      const completed = Boolean(progress.missions[mission.id]?.completed);
      const available = index === 0 || Boolean(progress.missions[ovaMissions[index - 1].id]?.completed);
      const started = Boolean(progress.missions[mission.id]);
      const status = completed ? "Completada" : available ? started ? "En camino" : "Disponible" : "Por descubrir";
      return <li key={mission.id} className={`ova-mission-card ova-mission-${index + 1} ${!available ? "ova-locked" : ""}`}>
        <OvaImage src={ovaAsset(`${mission.id.toLowerCase()}_cover`).currentUrl!} alt={`Entrada a ${mission.territory}`} className="ova-territory-cover" />
        <div className="ova-mission-top"><span className="ova-mission-symbol" aria-hidden="true">{symbols[index]}</span><span className="ova-level">Nivel {index + 1}</span><span className="ova-status">{status}</span></div>
        <p className="ova-territory">{mission.territory}</p><h2>{mission.title}</h2>
        <p className="ova-mission-summary">{mission.purpose}</p>
        <div className="ova-mission-actions"><Button disabled={!available || completed} onClick={() => onEnter(mission.id)}>{completed ? "Completada" : "Entrar"}</Button><Link href={`/ova/imprimir/${mission.id}`} className="ova-text-link">Materiales imprimibles</Link></div>
      </li>;
    })}</ol>
    {onResetDemo ? <div>{resetConfirm ? <div className="ova-reset-confirm"><p>Se borrará solo el avance de esta demo en este navegador.</p><Button onClick={() => { onResetDemo(); setResetConfirm(false); }}>Confirmar reinicio</Button><Button variant="ghost" onClick={() => setResetConfirm(false)}>Conservar mi demo</Button></div> : <button className="ova-reset" onClick={() => setResetConfirm(true)}>Reiniciar demo</button>}</div> : null}
  </section>;
}

export function OvaStageHeader({ mission, moment }: { mission: OvaMission; moment: number }) {
  const current = mission.moments[moment - 1];
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => heading.current?.focus(), [mission.id, moment]);
  return <header className="ova-stage-header">
    <div className="ova-stage-heading"><span className="ova-stage-badge">Misión {Number(mission.id.slice(1))}</span><span>{mission.territory}</span><span aria-hidden="true">•</span><span>{current.minutes} min aprox.</span></div>
    <h1 ref={heading} tabIndex={-1}>{current.title}</h1>
    <p className="ova-stage-subtitle">Paso {moment} de 7 · {mission.title}</p>
    <ol className="ova-progress-track" aria-label={`Paso ${moment} de 7`}>{mission.moments.map((part, i) => <li key={part.id} className={i + 1 < moment ? "done" : i + 1 === moment ? "current" : ""} aria-current={i + 1 === moment ? "step" : undefined}><span aria-hidden="true">{i + 1 < moment ? "✓" : i + 1}</span><span className="sr-only">{part.title}</span></li>)}</ol>
  </header>;
}
