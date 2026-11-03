"use client";
import React from "react";
import { scene } from "@/lib/ova/presentation";
import registry from "@/lib/ova/art.v14.json";
import characters from "@/lib/ova/characters.v14.json";
import { installedMedia } from "@/lib/ova/assets";
import type { OvaMission } from "@/lib/ova/catalog";
import { OvaImage } from "./OvaImage";
import { OvaModal } from "./OvaModal";
import { MapPin, Users, Compass } from "lucide-react";

export const PlayerName = React.createContext("");
export type AdventureArtId = keyof typeof registry;
export function AdventureImage({ id, alt, className = "", sizes = "(max-width:700px) 94vw, 900px", onFallback }: { id: AdventureArtId; alt: string; className?: string; sizes?: string; onFallback?: () => void }) {
  const [failed, setFailed] = React.useState(false);
  const image = React.useRef<HTMLImageElement>(null);
  const notify = React.useRef(onFallback); notify.current = onFallback;
  React.useEffect(() => { setFailed(false); if (image.current?.complete && image.current.currentSrc && !image.current.naturalWidth) { setFailed(true); notify.current?.(); } }, [id]);
  const asset = registry[id]; const variants = asset.variants;
  const fallback = installedMedia[asset.fallback];
  if (failed) return fallback ? <OvaImage className={className} src={fallback.url} alt={alt ? scene(asset.fallback)?.alt ?? alt : ""} /> : <span className="ova-image-fallback">{alt}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={image} data-art={id} className={className} src={variants[0].url} srcSet={variants.map(v => `${v.url} ${v.width}w`).join(", ")} sizes={sizes} width={asset.width} height={asset.height} alt={alt} loading="lazy" decoding="async" onError={() => { setFailed(true); notify.current?.(); }} />;
}
export type BitPose = "bienvenida" | "presenta_mision" | "guia_flotante" | "escucha" | "reflexiona" | "apoyo" | "celebra" | "descubre_pistas";
export function BitGuide({ children, reflective = false, pose }: { children: React.ReactNode; reflective?: boolean; pose?: BitPose }) {
  return <aside className="adventure-bit" aria-label="Bit, tu acompañante"><AdventureImage id={`gd_bit_${pose ?? (reflective ? "reflexiona" : "bienvenida")}`} alt="" sizes="112px" /><div><strong>Bit · Tu compañero de aventura</strong>{children}</div></aside>;
}
const stages: Record<string, { id: AdventureArtId; alt: string; action: string; instruction: string }> = {
  S01: { id: "gd_s01_stage_laboratorio_4p", alt: "Sala de la Galería con cuatro plataformas vacías y grandes arcos iluminados.", action: "Organizar mi ruta", instruction: "Las plataformas te dan espacio para pensar. Ordena las tarjetas de abajo con Subir y Bajar; el escenario no señala un orden correcto." },
  S02: { id: "gd_s02_stage_plaza_apoyo", alt: "Plaza del apoyo con una esfera azul sobre la fuente y bancos alrededor.", action: "Conectar personas y apoyos", instruction: "Escucha una perspectiva y elige una acción de cuidado. Puedes cambiar tus conexiones antes de explicar tu propuesta." },
  S03: { id: "gd_s03_stage_mesa_pistas", alt: "Mesa de investigación junto al observatorio, con una lupa y una tableta.", action: "Explorar las pistas", instruction: "Revisa las pistas una a una. Tu carpeta conservará únicamente las que hayas abierto; la ilustración no demuestra que el aviso sea verdadero o falso." },
  S04: { id: "gd_s04_stage_sala_seguridad", alt: "Sala de la Fortaleza de los Datos con mesa azul y un escudo en la ventana.", action: "Construir mi escudo", instruction: "Selecciona una tarjeta y después una zona del escudo. Trabaja con las situaciones ficticias; no escribas contraseñas ni datos personales reales." },
  S05: { id: "gd_s05_stage_taller_puente", alt: "Taller junto al puente dorado, con un camino hacia una torre iluminada.", action: "Construir mi propuesta", instruction: "Añade las piezas de tu propuesta y revisa el camino. Reparar requiere escuchar y respetar límites; no garantiza el perdón ni obliga a reconciliarse." },
  S06: { id: "gd_s06_stage_sala_consejo", alt: "Sala circular del Consejo, con asientos vacíos y un aro dorado central.", action: "Repartir las fichas de atención", instruction: "Tienes tres fichas para comenzar. Puedes reasignarlas antes de explicar tus prioridades. Los desafíos sin fichas también merecen cuidado." },
};
export function WorkshopStage({ mission, controlsId }: { mission: OvaMission; controlsId: string }) {
  const [open, setOpen] = React.useState(false); const stage = stages[mission.id];
  return <section className="adventure-stage" aria-label={`Escenario de ${mission.territory}`}>
    <AdventureImage id={stage.id} alt={stage.alt} />
    <div className="adventure-stage-dock"><div><p className="game-kicker"><MapPin size={16} aria-hidden="true" /> {mission.territory}</p><strong>Tu taller · {mission.route}</strong></div><button onClick={() => setOpen(true)}><Compass size={20} aria-hidden="true" /> Explorar este lugar</button><button onClick={() => { const area = document.getElementById(controlsId); area?.focus(); area?.scrollIntoView({ block: "start", behavior: "auto" }); }}>{stage.action}<span aria-hidden="true"> →</span></button></div>
    {open ? <OvaModal title={`En ${mission.territory}`} onClose={() => setOpen(false)}><BitGuide reflective><p>{stage.instruction}</p></BitGuide><button className="game-primary" onClick={() => { setOpen(false); requestAnimationFrame(() => document.getElementById(controlsId)?.focus()); }}>Volver a mi taller</button></OvaModal> : null}
  </section>;
}
export function CouncilPeople() {
  const [fallback, setFallback] = React.useState(false);
  const [person, setPerson] = React.useState<typeof characters[number] | null>(null);
  const positions = [88, 96, 80, 88, 96, 80, 78];
  return <section className="council-people"><h3><Users size={22} aria-hidden="true" /> Conoce al Consejo</h3><p>Explora los nombres y las fichas de quienes se reúnen en Ciudad Conecta.</p><div className="council-people-scene"><AdventureImage id="gd_s06_escena_grupal_candidata" onFallback={() => setFallback(true)} alt="Luna, Tomás, Samuel, Mariana, Iris y Zoe se reúnen con Bit en la plaza del Consejo." /><div className="council-hotspots" hidden={fallback} aria-label="Personajes de la escena">{characters.map((c, i) => <button key={c.id} style={{ left: `${c.suggested_hotspot_percent.x}%`, top: `${positions[i]}%` }} onClick={() => setPerson(c)} aria-label={`Conocer a ${c.name}`}>{c.name}</button>)}</div></div><div className="council-people-list" aria-label="Fichas de personajes">{characters.map(c => <button key={c.id} onClick={() => setPerson(c)}>{c.name}</button>)}</div>{person ? <OvaModal title={person.name} onClose={() => setPerson(null)}><div className="character-file"><OvaImage src={installedMedia[`s06_portrait_${person.id}`].url} alt={person.name} /><p>{person.short_description}</p></div></OvaModal> : null}</section>;
}
