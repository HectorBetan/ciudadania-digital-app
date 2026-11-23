"use client";
import React from "react";
import { AdventureImage, BitGuide } from "./OvaAdventureArt";
import { OvaModal } from "./OvaModal";
import type { GameScreen } from "@/lib/ova/gameState";
import { materialPaths } from "@/lib/ova/missionMaterials";
import "./mauricio-guide.css";

type Phase = "welcome" | "features" | "tour" | "finish" | "closed";
type Stop = { title: string; body: string; screen: GameScreen; target: string; action?: "tools" | "case" | "materials" };

const features = [
  { eyebrow: "01 · Aprender haciendo", title: "Una ciudad para tomar decisiones", cards: [
    ["✦", "Seis misiones", "Historias con personajes, decisiones éticas y siete momentos por misión."],
    ["◇", "Bit acompaña", "Pistas, instrucciones y ayuda contextual para avanzar con confianza."],
    ["★", "Desafíos interactivos", "Retos opcionales y actividades complementarias para practicar lo aprendido."],
  ], note: "El propósito es reflexionar, dialogar y desarrollar habilidades de ciudadanía digital, no solo llegar al final." },
  { eyebrow: "02 · En cualquier lugar", title: "Varias formas de entrar", cards: [
    ["▣", "Navegador", "Se abre desde internet en computadores, tabletas y celulares. Recomendamos computador o tableta para apreciar mejor el mapa y los retos."],
    ["↧", "Instalación", "Un navegador compatible permite instalar la experiencia después de preparar sus recursos. También se han creado versiones para Windows y Android, aún sin descarga pública."],
    ["◌", "Sin conexión", "Los recursos propios preparados pueden usarse sin internet. Las actividades externas necesitan conexión."],
  ], note: "En esta demo, la aventura se conserva en este equipo. Una copia remota solo funciona si el servicio está configurado; el nombre por sí solo no recupera partidas en otro dispositivo." },
  { eyebrow: "03 · Acompañar al grupo", title: "Recorrido y recursos para el aula", cards: [
    ["◎", "Sesiones de aula", "En el uso habitual, el docente abre una sesión y cada estudiante puede continuar su experiencia con el acceso correspondiente."],
    ["✧", "Avance y puntos", "Las misiones muestran el progreso; los desafíos opcionales otorgan puntos. La demo no participa en la clasificación oficial."],
    ["▤", "Cuadernos", "Los seis cuadernos del estudiante se descargan juntos para abrir, imprimir o guardar como PDF, sin respuestas personales."],
  ], note: "La exploración libre permite revisar las misiones sin cambiar el avance real de esta demo." },
  { eyebrow: "04 · A tu manera", title: "Una experiencia que se adapta", cards: [
    ["♫", "Escucha o lee", "Puede elegir narración masculina, femenina o solo texto, y ajustar el sonido."],
    ["◐", "Visualización", "Ajustes de tamaño, contraste, movimiento y pantalla completa ayudan a adaptar la vista."],
    ["↗", "Más actividades", "Cada misión propone una actividad externa opcional. Requiere internet y no altera puntos ni desbloqueos."],
  ], note: "Bit y las ayudas de cada pantalla están disponibles durante la aventura; este saludo especial solo pertenece a esta visita guiada." },
  { eyebrow: "05 · Para profundizar", title: "Volver al caso y ampliar la lectura", cards: [
    ["◇", "Recordar con Bit", "En cualquier paso, Bit permite releer el caso y sus personajes sin reiniciar la actividad."],
    ["▤", "Dos PDF por misión", "El caso se puede guardar o imprimir; otra lectura amplía el tema con ejemplos y preguntas."],
    ["✦", "A elección del estudiante", "La lectura complementaria es opcional: enriquece la misión, pero no se necesita para completarla."],
  ], note: "Estas consultas permiten retomar información cuando se necesita, dentro o fuera del aula, sin sumar puntos ni cambiar las respuestas." },
] as const;

const stops: Stop[] = [
  { title: "El mapa de Ciudad Conecta", body: "Aquí se reúnen los territorios. Cada uno representa una misión y permite entrar en su historia. Durante la exploración libre podrá visitar cualquiera.", screen: "hubMap", target: ".hub-heading" },
  { title: "Las seis misiones", body: "En Misiones aparecen sus rutas, contenidos y estados. Puede consultar cada tarjeta sin comenzar una actividad ni modificar el progreso.", screen: "missions", target: ".mission-card-grid article:first-child" },
  { title: "Desafíos y actividades", body: "Los desafíos propios ofrecen otras formas de practicar. Las actividades importadas son complementarias: se abren fuera del OVA y necesitan conexión.", screen: "challenges", target: ".challenge-room header" },
  { title: "Bit está cerca", body: "Bit ofrece orientación contextual en los espacios de la ciudad. Su acompañamiento habitual continúa igual para todos; este recorrido es una invitación especial de la demo.", screen: "hubMap", target: ".game-coach, .coach-reopen" },
  { title: "Progreso y continuidad", body: "Esta franja muestra puntos y estado de guardado. En la demo independiente el avance se conserva localmente y puede exportarse; la copia remota depende de que el servicio esté configurado. Las sesiones de aula tienen su propio seguimiento.", screen: "hubMap", target: ".game-save-line" },
  { title: "Ajustes de la experiencia", body: "Desde Ajustes puede adaptar sonido, lectura y visualización. El botón contiguo permite probar la pantalla completa cuando el dispositivo lo admite.", screen: "hubMap", target: ".game-hud nav button:nth-child(4)" },
  { title: "Exploración libre", body: "Este control abre el modo de revisión. Permite recorrer las seis misiones y sus pasos sin alterar el avance de la aventura. Puede desactivarlo cuando quiera.", screen: "hubMap", target: ".reviewer-toggle" },
  { title: "Cuadernos para imprimir", body: "Aquí puede descargar un ZIP real con los seis cuadernos del estudiante. Son materiales independientes de las respuestas de la partida, útiles dentro y fuera del aula.", screen: "missions", target: ".student-download" },
  { title: "Recordar el caso con Bit", body: "En una misión, abra a Bit y elija «Recordar el caso». Verá el relato y los personajes sin perder respuestas ni avance. Puede probarlo ahora; después, cierre el panel y pulse «Continuar guía».", screen: "mission", target: ".game-mission-footer .ova-bit-toggle", action: "case" },
  { title: "Materiales de cada misión", body: "Esta sección ofrece el caso en PDF y una lectura complementaria. La lectura es opcional y no forma parte de los requisitos para completar la misión. Puede abrir cualquiera de los archivos reales.", screen: "mission", target: ".mission-materials", action: "materials" },
  { title: "Instalación y uso sin conexión", body: "En la demo independiente, «Mi aventura y respaldos» ofrece preparación sin conexión, instalación desde un navegador compatible y exportación de la partida. Windows y Android cuentan con instaladores locales, pero todavía no hay enlaces públicos para descargarlos.", screen: "hubMap", target: ".demo-tools > button, .game-save-line", action: "tools" },
];

export function OvaMauricioGuide({ screen, navigate, hasTools }: { screen: GameScreen; navigate: (screen: GameScreen) => void; hasTools: boolean }) {
  const [phase, setPhase] = React.useState<Phase>("welcome");
  const [feature, setFeature] = React.useState(0);
  const [stop, setStop] = React.useState(0);
  const [pausedStop, setPausedStop] = React.useState<number | null>(null);
  const [rect, setRect] = React.useState<DOMRect | null>(null);
  const [placement, setPlacement] = React.useState<"above" | "below" | "side">("below");
  const heading = React.useRef<HTMLHeadingElement>(null);
  const tourCard = React.useRef<HTMLElement>(null);
  const replay = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (phase !== "tour") return;
    const current = stops[stop];
    if (screen !== current.screen) { navigate(current.screen); return; }
    let cancelled = false;
    const update = () => {
      const selector = current.action === "tools" && !hasTools ? ".game-save-line" : current.target;
      const target = document.querySelector<HTMLElement>(selector);
      if (!target || cancelled) { setRect(null); return; }
      const box = target.getBoundingClientRect();
      if (box.bottom < 90 || box.top > window.innerHeight - 100) {
        target.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }
      const next = target.getBoundingClientRect();
      setRect(next);
      setPlacement(window.innerWidth > 980 && next.right < window.innerWidth - 370 ? "side" : next.top > 340 ? "above" : "below");
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener("resize", update); window.addEventListener("scroll", update, true);
    return () => { cancelled = true; cancelAnimationFrame(frame); window.removeEventListener("resize", update); window.removeEventListener("scroll", update, true); };
  }, [phase, stop, screen, navigate, hasTools]);

  React.useEffect(() => {
    if (phase !== "tour") return;
    heading.current?.focus();
    const key = (event: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (event.key === "Escape") { event.preventDefault(); setPausedStop(stop); setPhase("closed"); if (screen === "mission") navigate("hubMap"); }
      if (event.key === "Tab") {
        const controls = Array.from(tourCard.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? []);
        if (!controls.length) return;
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === heading.current)) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [phase, stop, screen, navigate]);
  React.useEffect(() => { if (phase === "closed") replay.current?.focus(); }, [phase]);

  function startTour() { setPausedStop(null); setPhase("tour"); setStop(0); navigate(stops[0].screen); }
  function dismissTour() { setPausedStop(stop); setPhase("closed"); if (screen === "mission") navigate("hubMap"); }
  function tryCase() { setPausedStop(stop); setPhase("closed"); window.setTimeout(() => document.querySelector<HTMLButtonElement>(".game-mission-footer .ova-bit-toggle")?.click(), 30); }
  function changeStop(next: number) { if (next >= stops.length) { setPausedStop(null); setPhase("finish"); return; } setStop(next); navigate(stops[next].screen); }
  const page = features[feature]; const current = stops[stop];
  const box = rect ? { top: Math.max(4, rect.top - 6), left: Math.max(4, rect.left - 6), width: Math.min(window.innerWidth - 8, rect.width + 12), height: rect.height + 12 } : undefined;
  const cardPosition: React.CSSProperties | undefined = rect && placement === "side" ? { top: Math.max(12, Math.min(window.innerHeight - 350, rect.top)), left: Math.min(window.innerWidth - 350, rect.right + 18) } : rect && placement === "above" ? { bottom: Math.max(12, window.innerHeight - rect.top + 18), left: Math.max(12, Math.min(window.innerWidth - 350, rect.left)) } : rect ? { top: Math.min(window.innerHeight - 200, rect.bottom + 18), left: Math.max(12, Math.min(window.innerWidth - 350, rect.left)) } : undefined;

  return <>
    {phase === "closed" ? <div className="mauricio-replay-actions"><button ref={replay} className="mauricio-replay" type="button" onClick={() => { navigate("hubMap"); setPausedStop(null); setFeature(0); setPhase("welcome"); }}>✦ Recorrido para Mauricio</button>{pausedStop !== null ? <button className="mauricio-resume" type="button" onClick={() => { setStop(pausedStop); navigate(stops[pausedStop].screen); setPhase("tour"); }}>Continuar guía</button> : null}</div> : null}
    {phase === "welcome" ? <OvaModal title="Bienvenido, profesor Mauricio Esteban Buitrago Ropero" onClose={() => setPhase("closed")}><div className="mauricio-welcome"><BitGuide pose="bienvenida"><p>¡Hola, profesor Mauricio! Soy Bit y me alegra acompañarlo.</p><p>Preparamos esta visita para Taller de Innovación en OVA, de la Maestría en Pedagogía para la Era Digital de la Universidad Libre.</p><p>Primero conocerá las posibilidades de Guardianes Digitales; luego exploraremos juntos dónde encontrarlas. ¿Comenzamos?</p></BitGuide><div className="mauricio-actions"><button className="game-primary" onClick={() => setPhase("features")}>Comenzar recorrido</button><button onClick={() => setPhase("closed")}>Explorar por mi cuenta</button></div></div></OvaModal> : null}
    {phase === "features" ? <OvaModal title={page.title} onClose={() => setPhase("closed")}><div className="mauricio-features"><p className="game-kicker">Bit presenta · {page.eyebrow} · {feature + 1} de {features.length}</p><div className="mauricio-feature-grid">{page.cards.map(([icon, title, body]) => <article key={title}><span aria-hidden="true">{icon}</span><h3>{title}</h3><p>{body}</p></article>)}</div><p className="mauricio-feature-note">{page.note}</p><div className="mauricio-actions"><button disabled={feature === 0} onClick={() => setFeature(feature - 1)}>Anterior</button><button className="game-primary" onClick={() => feature === features.length - 1 ? startTour() : setFeature(feature + 1)}>{feature === features.length - 1 ? "Recorrer la aplicación" : "Siguiente"}</button><button onClick={() => setPhase("closed")}>Omitir</button></div></div></OvaModal> : null}
    {phase === "tour" ? <div className="mauricio-tour" aria-label="Recorrido guiado por Guardianes Digitales"><div className="mauricio-tour-shade" aria-hidden="true" />{box ? <div className="mauricio-tour-focus" style={box} aria-hidden="true" /> : null}<aside ref={tourCard} className="mauricio-tour-card" style={cardPosition} role="dialog" aria-modal="true" aria-label={`Estación ${stop + 1} de ${stops.length}`}><header><AdventureImage id="gd_bit_guia_flotante" alt="" sizes="56px" /><div><span className="game-kicker">Bit · Estación {stop + 1} de {stops.length}</span><h2 ref={heading} tabIndex={-1}>{current.title}</h2></div><button className="mauricio-close" aria-label="Cerrar recorrido" onClick={dismissTour}>×</button></header><p>{current.body}</p>{current.action === "case" ? <button className="mauricio-tools-action" onClick={tryCase}>Probar consulta con Bit</button> : null}{current.action === "materials" ? <div className="mauricio-material-actions"><a href={materialPaths("S01").casePdf} target="_blank" rel="noopener noreferrer">Abrir caso PDF</a><a href={materialPaths("S01").readingPdf} target="_blank" rel="noopener noreferrer">Abrir lectura opcional PDF</a></div> : null}{current.action === "tools" && hasTools ? <button className="mauricio-tools-action" onClick={() => document.querySelector<HTMLButtonElement>(".demo-tools > button")?.click()}>Abrir instalación y respaldos</button> : null}<div className="mauricio-tour-progress" aria-label={`Estación ${stop + 1} de ${stops.length}`}><span style={{ width: `${(stop + 1) / stops.length * 100}%` }} /></div><nav aria-label="Pasos del recorrido"><button disabled={stop === 0} onClick={() => changeStop(stop - 1)}>Anterior</button><button className="game-primary" onClick={() => changeStop(stop + 1)}>{stop === stops.length - 1 ? "Finalizar" : "Siguiente"}</button><button onClick={dismissTour}>Omitir</button></nav></aside></div> : null}
    {phase === "finish" ? <OvaModal title="¡Excelente, profesor Mauricio Esteban Buitrago Ropero!" onClose={() => setPhase("closed")}><div className="mauricio-finish"><BitGuide pose="celebra"><p>Ya conoce los espacios y herramientas de Guardianes Digitales. Ahora puede explorar las misiones, probar los desafíos y pensar cómo acompañar con ellos el aprendizaje de ciudadanía digital.</p><p>Gracias por recorrer Ciudad Conecta conmigo. ¡Nos vemos en la aventura!</p></BitGuide><div className="mauricio-actions"><button className="game-primary" onClick={() => setPhase("closed")}>Explorar Guardianes Digitales</button><button onClick={() => { setFeature(0); setPhase("welcome"); }}>Repetir recorrido</button></div></div></OvaModal> : null}
  </>;
}
