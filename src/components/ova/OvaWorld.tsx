"use client";
import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui";
import { ovaAsset } from "@/lib/ova/assets";
import { ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import type { OvaProgress } from "@/lib/ova/progress";

const symbols = ["▣", "✦", "◈", "⌁", "◇", "★"];
export function OvaWorld({ progress, onEnter, onResetDemo }: { progress: OvaProgress; onEnter: (id: string) => void; onResetDemo?: () => void }) {
  const finished = ovaMissions.filter(m => progress.missions[m.id]?.completed).length;
  return <section className="ova-world" aria-label="Mapa de misiones">
    <header className="ova-world-hero">
      <div><p className="ova-eyebrow">Tu aventura en seis territorios</p><h1>Mapa de Ciudad Conecta</h1><p>Cada misión te invita a pensar, decidir y cuidar a otras personas en el mundo digital.</p><div className="ova-world-count" role="status">{finished} de 6 misiones terminadas</div></div>
      <img src={ovaAsset("global_mascota").currentUrl!} alt="Chispa, guía ficticia de Ciudad Conecta" className="ova-mascot" />
    </header>
    <img src={ovaAsset("global_mapa").currentUrl!} alt={ovaAsset("global_mapa").alt} className="ova-city-map" />
    <ol className="ova-mission-grid">{ovaMissions.map((mission, index) => {
      const completed = Boolean(progress.missions[mission.id]?.completed);
      const available = index === 0 || Boolean(progress.missions[ovaMissions[index - 1].id]?.completed);
      const started = Boolean(progress.missions[mission.id]?.moment && progress.missions[mission.id]!.moment > 1);
      const status = completed ? "Completada" : available ? started ? "En camino" : "Disponible" : "Por descubrir";
      return <li key={mission.id} className={`ova-mission-card ova-mission-${index + 1} ${!available ? "ova-locked" : ""}`}>
        <div className="ova-mission-top"><span className="ova-mission-symbol" aria-hidden="true">{symbols[index]}</span><span className="ova-level">Nivel {index + 1}</span><span className="ova-status">{status}</span></div>
        <p className="ova-territory">{mission.territory}</p><h2>{mission.title}</h2>
        <p className="ova-mission-summary">{mission.purpose}</p>
        <div className="ova-mission-actions"><Button disabled={!available || completed} onClick={() => onEnter(mission.id)}>{completed ? "Completada" : "Entrar"}</Button><Link href={`/ova/imprimir/${mission.id}`} className="ova-text-link">Materiales imprimibles</Link></div>
      </li>;
    })}</ol>
    {onResetDemo ? <button className="ova-reset" onClick={onResetDemo}>Reiniciar demo</button> : null}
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
