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
const stages: Record<string, { id: AdventureArtId; alt: string; action: string; steps: [string, string, string] }> = {
  S01: { id: "gd_s01_stage_laboratorio_4p", alt: "Sala de la Galería con cuatro plataformas vacías y grandes arcos iluminados.", action: "Organizar mi ruta", steps: ["Abre las cuatro tarjetas y lee qué significa cada P.", "Usa Subir y Bajar para probar un orden.", "Explica cómo usarías esa ruta con la foto de Luna."] },
  S02: { id: "gd_s02_stage_plaza_apoyo", alt: "Plaza del apoyo con una esfera azul sobre la fuente y bancos alrededor.", action: "Conectar personas y apoyos", steps: ["Elige una persona de la historia.", "Toca una acción de cuidado para conectarla.", "Repite con todas y explica cómo ayudarías sin difundir el audio."] },
  S03: { id: "gd_s03_stage_mesa_pistas", alt: "Mesa de investigación junto al observatorio, con una lupa y una tableta.", action: "Explorar las pistas", steps: ["Abre cada pista del aviso.", "Compara fuente, fecha y pruebas: ¿qué falta?", "Explica dónde comprobarías la información antes de compartirla."] },
  S04: { id: "gd_s04_stage_sala_seguridad", alt: "Sala de la Fortaleza de los Datos con mesa azul y un escudo en la ventana.", action: "Construir mi escudo", steps: ["Elige una solicitud o señal que aparece en la historia.", "Toca una zona del escudo para colocarla.", "Repite con todas y explica cómo Iris puede pedir ayuda."] },
  S05: { id: "gd_s05_stage_taller_puente", alt: "Taller junto al puente dorado, con un camino hacia una torre iluminada.", action: "Construir mi propuesta", steps: ["Lee las piezas del puente de reparación.", "Añádelas en el orden que propones; puedes retirar la última.", "Explica un acuerdo seguro, sin obligar a nadie a perdonar."] },
  S06: { id: "gd_s06_stage_sala_consejo", alt: "Sala circular del Consejo, con asientos vacíos y un aro dorado central.", action: "Decidir las prioridades", steps: ["Hay cinco retos y solo tres fichas: no necesitas dar una a cada reto.", "Lee cada reto y pulsa «Dar una ficha» donde empezarías a ayudar.", "Explica tu elección y quién podría ayudar con los demás retos."] },
};
export function WorkshopStage({ mission, controlsId }: { mission: OvaMission; controlsId: string }) {
  const stage = stages[mission.id];
  return <section className="adventure-stage" aria-label={`Escenario de ${mission.territory}`}>
    <div className="adventure-stage-heading"><span className="adventure-stage-emblem" aria-hidden="true"><Compass size={34} /></span><div><p className="game-kicker"><MapPin size={16} aria-hidden="true" /> {mission.territory} · Actividad 4</p><h4>Tu misión en este taller</h4><p>Estas son las acciones. La ilustración del lugar es opcional y no contiene la respuesta.</p></div></div>
    <ol className="adventure-stage-steps">{stage.steps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol>
    <div className="adventure-stage-dock"><strong>Avanza a tu ritmo. Puedes cambiar tus elecciones.</strong><button onClick={() => { const area = document.getElementById(controlsId); area?.focus(); area?.scrollIntoView({ block: "start", behavior: "auto" }); }}>{stage.action}<span aria-hidden="true"> →</span></button></div>
    <details className="adventure-stage-art"><summary>Ver ilustración del lugar (opcional)</summary><AdventureImage id={stage.id} alt={stage.alt} /><p>Esta imagen muestra el lugar de la historia. Usa los controles del taller para realizar la actividad.</p></details>
  </section>;
}
export function CouncilPeople() {
  const [fallback, setFallback] = React.useState(false);
  const [person, setPerson] = React.useState<typeof characters[number] | null>(null);
  const positions = [88, 96, 80, 88, 96, 80, 78];
  return <section className="council-people"><h3><Users size={22} aria-hidden="true" /> Conoce al Consejo</h3><p>Explora los nombres y las fichas de quienes se reúnen en Ciudad Conecta.</p><div className="council-people-scene"><AdventureImage id="gd_s06_escena_grupal_candidata" onFallback={() => setFallback(true)} alt="Luna, Tomás, Samuel, Mariana, Iris y Zoe se reúnen con Bit en la plaza del Consejo." /><div className="council-hotspots" hidden={fallback} aria-label="Personajes de la escena">{characters.map((c, i) => <button key={c.id} style={{ left: `${c.suggested_hotspot_percent.x}%`, top: `${positions[i]}%` }} onClick={() => setPerson(c)} aria-label={`Conocer a ${c.name}`}>{c.name}</button>)}</div></div><div className="council-people-list" aria-label="Fichas de personajes">{characters.map(c => <button key={c.id} onClick={() => setPerson(c)}>{c.name}</button>)}</div>{person ? <OvaModal title={person.name} onClose={() => setPerson(null)}><div className="character-file"><OvaImage src={installedMedia[`s06_portrait_${person.id}`].url} alt={person.name} /><p>{person.short_description}</p></div></OvaModal> : null}</section>;
}
