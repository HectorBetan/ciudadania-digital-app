"use client";
import React from "react";
import { ArrowRight, Check, Map, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { ovaMissions } from "@/lib/ova/catalog";
import { ovaAsset } from "@/lib/ova/assets";
import { AdventureImage } from "./OvaAdventureArt";
import { MissionEmblem } from "./OvaMissionIdentity";
import { OvaImage } from "./OvaImage";

import { OvaImportedActivities, InterlandInvitation } from "./OvaImportedActivities";

const places = [[18, 25], [33, 47], [50, 19], [82, 60], [53, 62], [85, 20]];

export function OvaGrandFinal({ name, onMap, onAuthors, preview = false }: { name: string; onMap: () => void; onAuthors: () => void; preview?: boolean }) {
  const [scene, setScene] = React.useState(0);
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => { heading.current?.focus(); }, [scene]);
  return <main className="grand-final" data-scene={scene}>
    <div className="grand-final-sky" aria-hidden="true"><span /><span /><span /><span /><span /><span /></div>
    <header className="grand-final-top"><span className="game-kicker"><Sparkles size={18} aria-hidden="true" /> Gran final · Guardianes Digitales{preview ? " · Vista previa de revisión" : ""}</span><span className="grand-final-progress">{scene + 1} de 3 momentos</span></header>
    <div className="grand-final-stage" role="img" aria-label="Ciudad Conecta con sus seis territorios completados y conectados">
      <OvaImage src={ovaAsset("global_mapa").currentUrl!} alt="" eager className="grand-final-map" />
      <svg className="grand-final-connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M18 25 L50 19 L85 20 L82 60 L53 62 L33 47 Z M50 19 L53 62 M18 25 L33 47" /></svg>
      {places.map(([x, y], index) => <span className="grand-final-beacon" style={{ left: `${x}%`, top: `${y}%` }} key={index} aria-hidden="true"><Check size={19} /></span>)}
      <span className="grand-final-map-caption">6 territorios unidos · Una ciudad que cuida</span>
    </div>
    <section className="grand-final-story">
      {scene === 0 ? <><div className="grand-final-seal small" aria-hidden="true"><ShieldCheck size={49} /></div><div className="grand-final-copy"><p className="game-kicker">La ciudad despierta</p><h1 ref={heading} tabIndex={-1}>Tus decisiones iluminaron Ciudad Conecta</h1><p>En cada territorio dejaste una huella de respeto, cuidado y colaboración. Mira cómo las seis misiones se unen en una sola ciudad.</p></div></> : null}
      {scene === 1 ? <><AdventureImage id="gd_bit_celebra" alt="Bit celebra contigo el final de la aventura." className="grand-final-bit" sizes="(max-width:700px) 120px, 180px" /><div className="grand-final-copy"><p className="game-kicker">Un mensaje de Bit</p><h1 ref={heading} tabIndex={-1}>¡Lo conseguimos!</h1><p>Las seis misiones están completas. Gracias a tus decisiones, Ciudad Conecta es un lugar mejor. ¡Sabía que podía contar contigo!</p></div></> : null}
      {scene === 2 ? <><div className="grand-final-seal" aria-hidden="true"><ShieldCheck size={70} /><span>6 / 6</span></div><div className="grand-final-copy"><p className="game-kicker">Aventura completada</p><h1 ref={heading} tabIndex={-1}>¡Lo lograste, Guardián Digital!</h1><h2>¡Ciudad Conecta está en buenas manos!</h2>{name.trim() ? <p className="grand-final-name">Esta ciudad también lleva tu huella, {name.trim()}.</p> : null}</div></> : null}
    </section>
    {scene === 2 ? <section className="grand-final-thanks" aria-label="Reconocimiento final"><p>Cada decisión que tomaste dejó una huella en Ciudad Conecta. Aprendiste que tus palabras y acciones pueden hacer del mundo digital un lugar mejor.</p><p>Has completado esta gran aventura. ¡Gracias por ayudar a construir una ciudad más segura, respetuosa y conectada!</p><strong>6 DE 6 MISIONES COMPLETADAS</strong><ol aria-label="Las seis misiones completadas">{ovaMissions.map((mission, index) => <li key={mission.id}><span><MissionEmblem id={mission.id} size={21} /></span><span><small>Misión {index + 1}</small>{mission.territory}</span><Check size={18} aria-label="Completada" /></li>)}</ol></section> : null}
    {scene === 2 && !preview ? <><OvaImportedActivities missionId="S06" /><InterlandInvitation /></> : null}
    <nav className="grand-final-actions" aria-label="Controles del gran final">{scene < 2 ? <><button className="game-primary" onClick={() => setScene(scene + 1)}>{scene === 0 ? "Escuchar a Bit" : "Ver reconocimiento"}<ArrowRight size={20} aria-hidden="true" /></button>{scene === 0 ? <button className="grand-final-skip" onClick={() => setScene(2)}>Ver reconocimiento ahora</button> : null}</> : <><button className="game-primary" onClick={onMap}><Map size={20} aria-hidden="true" />Volver a Ciudad Conecta</button><button className="game-secondary-button grand-final-authors" onClick={onAuthors}><UsersRound size={20} aria-hidden="true" />Ver autores</button></>}</nav>
  </main>;
}
