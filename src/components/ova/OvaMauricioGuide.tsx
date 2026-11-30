"use client";
import React from "react";
import { createPortal } from "react-dom";
import { AdventureImage, BitGuide } from "./OvaAdventureArt";
import { OvaModal } from "./OvaModal";
import type { GameScreen } from "@/lib/ova/gameState";
import { materialPaths } from "@/lib/ova/missionMaterials";
import { isNative } from "@/lib/ova-demo/platform";
import { MAURICIO_VISIT_KEY, mauricioFunctions, mauricioStops, readVisitMemory, type VisitDestination, type VisitMemory } from "@/lib/ova/mauricioVisit";
import { useVisitSpotlight } from "./useVisitSpotlight";
import "./mauricio-guide.css";
import { OvaVisitPersistence, useStandaloneOva } from "./OvaNavigation";

type Phase = "loading" | "welcome" | "tour" | "closed" | "finish";
type Props = {
  screen: GameScreen; moment: number; missionId: string; preview: boolean; hasDecision: boolean;
  navigate: (destination: VisitDestination) => void; restore: () => void;
  onSettings: () => void; onAuthors: () => void;
};

export function OvaMauricioGuide({ screen, moment, missionId, preview, hasDecision, navigate, restore, onSettings, onAuthors }: Props) {
  const persistence = React.useContext(OvaVisitPersistence);
  const standalone = useStandaloneOva();
  const [phase, setPhase] = React.useState<Phase>("loading");
  const [stop, setStop] = React.useState(0);
  const [memory, setMemory] = React.useState<VisitMemory | null>(null);
  const [panel, setPanel] = React.useState<"functions" | "index" | null>(null);
  const [returnPhase, setReturnPhase] = React.useState<Phase>("closed");
  const [compact, setCompact] = React.useState(false);
  const [controlsHost, setControlsHost] = React.useState<HTMLElement | null>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const toolbar = React.useRef<HTMLButtonElement>(null);
  const original = mauricioStops[stop];
  const current = standalone ? { ...original,
    body: original.id === "progress" ? "Su aventura y el punto de la visita se guardan en este equipo y se respaldan cuando hay conexión. En «Mi aventura y respaldos» puede consultar el estado y descargar una copia para conservarla o llevarla a otro equipo." : original.body.replace(/demo independiente/g, "aplicación").replace(/la demo/g, "la aplicación"),
    invitation: original.invitation.replace(/la demo/g, "la aplicación").replace(/ranking oficial/g, "avance de la aventura"),
  } : original;
  const matching = screen === current.screen && (screen !== "mission" || (moment === current.moment && missionId === current.missionId));
  const rect = useVisitSpotlight(current.target, phase === "tour" && !panel && matching, `${current.id}-${screen}-${moment}`);

  React.useEffect(() => {
    setControlsHost(document.getElementById("ova-visit-controls"));
    let alive = true;
    void (async () => {
      let saved: VisitMemory | null = null;
      try { saved = persistence ? await persistence.read() : readVisitMemory(JSON.parse(localStorage.getItem(MAURICIO_VISIT_KEY) ?? "null")); } catch { /* The visit remains usable. */ }
      if (!alive) return;
      setMemory(saved);
      if (saved) setStop(mauricioStops.findIndex(item => item.id === saved.stop));
      if (saved?.mode === "explore") navigate({ screen: "hubMap" });
      setPhase(saved ? "closed" : "welcome");
    })();
    return () => { alive = false; };
  }, [navigate, persistence]);
  function remember(index: number, mode: VisitMemory["mode"]) {
    const saved: VisitMemory = { version: 2, stop: mauricioStops[index].id, mode };
    setMemory(saved);
    if (persistence) void persistence.write(saved).catch(() => { /* The visit remains usable; durable writes report their own status. */ });
    else try { localStorage.setItem(MAURICIO_VISIT_KEY, JSON.stringify(saved)); } catch { /* Keep the session usable without storage. */ }
  }
  function go(index: number) {
    const next = Math.max(0, Math.min(mauricioStops.length - 1, index));
    setPanel(null); setStop(next); setCompact(false); setPhase("tour"); remember(next, "paused"); navigate(mauricioStops[next]);
  }
  function pause() { remember(stop, "paused"); setPanel(null); setPhase("closed"); restore(); }
  function explore() { remember(stop, "explore"); setPanel(null); setPhase("closed"); navigate({ screen: "hubMap" }); }
  function finish() { remember(stop, "completed"); setPhase("finish"); restore(); }
  function showPanel(next: "functions" | "index") { setReturnPhase(phase); setPanel(next); }
  function closePanel() { setPanel(null); setPhase(returnPhase); }
  function chooseFunction(id: string) {
    if (id === "authors") { onAuthors(); return; }
    const index = mauricioStops.findIndex(item => item.id === id);
    if (index >= 0) { go(index); if (id === "accessibility" || id === "installation") onSettings(); }
  }
  function openBit() {
    const target = document.querySelector<HTMLButtonElement>(current.target);
    if (target && target.getClientRects().length && !target.disabled) target.click();
  }
  function openMaterial(event: React.MouseEvent<HTMLAnchorElement>, url: string) {
    if (!isNative()) return;
    event.preventDefault();
    const link = document.querySelector<HTMLAnchorElement>(`.mission-materials a[href="${url}"]`);
    if (link) link.click(); else navigate(current);
  }
  React.useEffect(() => {
    if (phase === "tour" && !panel) heading.current?.focus({ preventScroll: true });
    else if (phase === "closed" && !panel) toolbar.current?.focus({ preventScroll: true });
  }, [phase, stop, panel]);
  React.useEffect(() => {
    // Leaving review mode from the application's own controls also pauses the visit.
    if (phase === "tour" && !preview) { setPhase("closed"); setPanel(null); }
  }, [phase, preview]);
  React.useEffect(() => {
    if (phase !== "tour" || panel) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
      event.preventDefault(); remember(stop, "paused"); setPhase("closed"); restore();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
    // The stored step changes only through the explicit navigation controls.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, panel, stop, restore]);

  if (phase === "loading") return null;
  return <>
    {phase === "closed" && !panel && controlsHost ? createPortal(<div className="mauricio-replay-actions" aria-label="Visita guiada para el profesor Mauricio">
      <span>Profesor Mauricio{preview ? " · Exploración temporal" : ""}</span>
      <button ref={toolbar} className="mauricio-replay" onClick={() => go(memory?.mode === "completed" ? 0 : stop)}>{memory?.mode === "completed" ? "Repetir visita guiada" : "Retomar visita guiada"}</button>
      <button className="mauricio-resume" onClick={() => showPanel("functions")}>Explorar funciones</button>
      {preview ? <button className="mauricio-resume" onClick={restore}>Volver a mi partida</button> : null}
    </div>, controlsHost) : null}

    {phase === "welcome" && !panel ? <OvaModal title="¡Bienvenido, profesor Mauricio!" onClose={pause}>
      <div className="mauricio-welcome"><p className="game-kicker">Visita especial · Mauricio Esteban Buitrago Ropero</p>
        <BitGuide pose="bienvenida"><p>Soy Bit, su compañero de recorrido por Ciudad Conecta.</p><p>Héctor y Paula preparamos esta visita para mostrarle cómo las decisiones de los estudiantes se convierten en oportunidades para aprender ciudadanía digital.</p><p>Esta es una exploración del proyecto de maestría, no una evaluación. Puede probar, pausar y volver cuando quiera.</p></BitGuide>
        <p className="mauricio-feature-note">Le recomendamos la visita: combina orientación y actividades reales, con elecciones temporales que no cambian su partida.</p>
        <div className="mauricio-actions"><button className="game-primary" onClick={() => go(0)}>Comenzar visita guiada</button><button onClick={explore}>Explorar libremente</button><button onClick={() => showPanel("functions")}>Ver funciones del OVA</button></div>
      </div>
    </OvaModal> : null}

    {phase === "tour" && preview && !panel ? <div className="mauricio-tour" aria-label="Visita guiada para el profesor Mauricio">
      {rect ? <div className="mauricio-tour-focus" style={rect} aria-hidden="true" /> : null}
      <aside className={`mauricio-tour-card ${compact ? "mauricio-compact" : ""}`} aria-label={`Etapa ${stop + 1} de ${mauricioStops.length}`}>
        <header><AdventureImage id="gd_bit_guia_flotante" alt="" sizes="56px" /><div><span className="game-kicker">Profesor Mauricio · {stop + 1} de {mauricioStops.length}</span><h2 ref={heading} tabIndex={-1}>{current.title}</h2></div><button className="mauricio-close" aria-label="Pausar visita guiada" onClick={pause}>×</button></header>
        <button className="mauricio-compact-toggle" aria-expanded={!compact} onClick={() => setCompact(value => !value)}>{compact ? "Ampliar explicación" : "Reducir guía para probar"}</button>
        <div className="mauricio-explanation" hidden={compact}><p className="mauricio-stage-group">{current.group}</p><p>{current.body}</p><p className="mauricio-invitation">{current.invitation}</p></div>
        {!matching ? <div className="mauricio-recovery"><p>Está explorando otra vista. Puede seguir probando o regresar a esta explicación.</p><button onClick={() => navigate(current)}>Volver a esta etapa</button></div> : !rect ? <p role="status" className="mauricio-recovery">El elemento no está visible en esta vista. Puede continuar o <button onClick={() => navigate(current)}>volver a mostrarlo</button>.</p> : null}
        <div className="mauricio-context-actions">
          {current.id === "decision" ? <button disabled={!matching || !hasDecision} onClick={() => document.querySelector(".ova-consequence")?.scrollIntoView({ block: "start", behavior: "instant" })}>Ver consecuencia de mi elección</button> : null}
          {current.action === "bit" ? <button disabled={!matching || !rect} onClick={openBit}>Abrir ayuda de Bit</button> : null}
          {current.action === "settings" ? <button onClick={onSettings}>Abrir Ajustes</button> : null}
          {current.action === "materials" ? <><a href={materialPaths("S01").casePdf} onClick={event => openMaterial(event, materialPaths("S01").casePdf)} target="_blank" rel="noopener noreferrer">Abrir caso PDF</a><a href={materialPaths("S01").readingPdf} onClick={event => openMaterial(event, materialPaths("S01").readingPdf)} target="_blank" rel="noopener noreferrer">Abrir lectura opcional PDF</a></> : null}
        </div>
        <progress value={stop + 1} max={mauricioStops.length} aria-label="Avance de la visita" />
        <nav aria-label="Pasos de la visita"><button disabled={stop === 0} onClick={() => go(stop - 1)}>Anterior</button><button className="game-primary" onClick={() => stop === mauricioStops.length - 1 ? finish() : go(stop + 1)}>{stop === mauricioStops.length - 1 ? "Finalizar visita" : "Siguiente"}</button><button onClick={() => stop === mauricioStops.length - 1 ? finish() : go(stop + 1)}>Omitir etapa</button></nav>
        <div className="mauricio-utilities"><button onClick={() => showPanel("index")}>Índice de la visita</button><button onClick={() => showPanel("functions")}>Explorar funciones</button><button onClick={pause}>Pausar</button></div>
      </aside>
    </div> : null}

    {panel ? <OvaModal title={panel === "index" ? "Elija una etapa de la visita" : "Conocer el OVA · Explorar funciones"} onClose={closePanel}>
      <p>Profesor Mauricio, consulte lo que necesite y pruebe las herramientas reales. Las demostraciones mantienen separada su partida.</p>
      {panel === "index" ? <ol className="mauricio-index">{mauricioStops.map((item, index) => <li key={item.id}><button aria-current={index === stop ? "step" : undefined} onClick={() => go(index)}><span>{String(index + 1).padStart(2, "0")}</span><span><small>{item.group}</small>{item.title}</span></button></li>)}</ol> : <div className="mauricio-function-grid">{mauricioFunctions.map(item => <article key={item.title}><span aria-hidden="true">{item.icon}</span><h3>{item.title}</h3><p>{item.body}</p><button onClick={() => chooseFunction(item.stop)}>{item.action}</button></article>)}</div>}
      <div className="mauricio-actions"><button className="game-primary" onClick={closePanel}>{returnPhase === "tour" ? "Volver a la visita" : "Volver"}</button><button onClick={() => go(0)}>Reiniciar visita guiada</button></div>
    </OvaModal> : null}

    {phase === "finish" && !panel ? <OvaModal title="Recorrido completado, profesor Mauricio" onClose={() => setPhase("closed")}><div className="mauricio-finish"><BitGuide pose="celebra"><p>Ya conoce las principales herramientas de Ciudad Conecta. Puede explorar las seis misiones y experimentar cómo las situaciones cotidianas se convierten en oportunidades para aprender.</p><p>Héctor y Paula agradecemos su visita a nuestro proyecto de la Maestría en Pedagogía para la Era Digital, Universidad Libre · Seccional Bogotá.</p></BitGuide><div className="mauricio-actions"><button className="game-primary" onClick={explore}>Explorar Ciudad Conecta</button><button onClick={() => go(0)}>Repetir visita guiada</button><button onClick={() => showPanel("functions")}>Ver todas las funciones</button><button onClick={onAuthors}>Conocer a los autores</button></div></div></OvaModal> : null}
  </>;
}
