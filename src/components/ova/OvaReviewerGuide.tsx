"use client";
import React from "react";
import { AdventureImage } from "./OvaAdventureArt";
import type { GameScreen } from "@/lib/ova/gameState";

const lessons = [
  { title: "Bienvenido a la exploración libre", body: "Puedes conocer todo el videojuego a tu ritmo. No necesitas completar las actividades para avanzar.", target: "review-toggle" },
  { title: "El mapa de Ciudad Conecta", body: "Cada territorio representa una misión. Selecciona cualquiera de las seis, sin importar el orden.", target: "map" },
  { title: "Elige una misión", body: "Abre la misión que quieras para conocer su historia, actividades y desafíos. La guía continuará dentro de ella.", target: "map" },
  { title: "Los pasos de la misión", body: "Esta barra muestra los siete pasos. Pulsa cualquiera para ir directamente a esa actividad, aunque no hayas completado las anteriores.", target: "stage-track" },
  { title: "Prueba las actividades", body: "Puedes probar los controles y observar mensajes y pistas. También puedes cambiar de actividad sin resolver la actual.", target: "stage-track" },
  { title: "Cambia de misión", body: "Pulsa Mapa para elegir otro territorio y continuar tu revisión cuando quieras.", target: "map-button" },
  { title: "Vuelve al recorrido normal", body: "Desactiva Exploración libre para restaurar el recorrido normal de la aventura. Puedes abrir esta Guía de Bit de nuevo cuando la necesites.", target: "review-toggle" },
  { title: "¡Todo listo!", body: "Ahora puedes descubrir Ciudad Conecta a tu manera. Gracias por conocer nuestro videojuego educativo.", target: "" },
] as const;

export function OvaReviewerGuide({ step, screen, onStart, onDismiss, onNext, onPrevious }: { step: number | null; screen: GameScreen; onStart: () => void; onDismiss: () => void; onNext: () => void; onPrevious: () => void }) {
  const panel = React.useRef<HTMLElement>(null);
  const lesson = step === null ? null : lessons[Math.min(step, lessons.length - 1)];
  React.useEffect(() => {
    if (step === null) return;
    panel.current?.querySelector<HTMLElement>("h2")?.focus();
    const target = lesson?.target ? document.querySelector<HTMLElement>(`[data-review-target="${lesson.target}"]`) : null;
    target?.classList.add("reviewer-highlight");
    return () => target?.classList.remove("reviewer-highlight");
  }, [step, screen, lesson]);
  if (!lesson) return null;
  const currentStep = step ?? 0;
  const inMission = screen === "mission";
  const waitingForMission = currentStep === 2 && !inMission;
  const missingMission = (currentStep === 3 || currentStep === 4 || currentStep === 5) && !inMission;
  return <aside className="reviewer-guide" ref={panel} aria-label="Guía de Bit para exploración libre">
    <div className="reviewer-guide-head"><AdventureImage id="gd_bit_guia_flotante" alt="Bit te acompaña" className="reviewer-guide-bit" sizes="84px" /><div><span className="game-kicker">Guía de Bit · {currentStep + 1} de {lessons.length}</span><h2 tabIndex={-1}>{lesson.title}</h2></div><button type="button" className="reviewer-guide-close" onClick={onDismiss} aria-label="Cerrar guía">×</button></div>
    <p>{lesson.body}</p>
    {currentStep === 0 ? <div className="reviewer-guide-actions"><button type="button" className="game-primary" onClick={onStart}>Iniciar recorrido guiado</button><button type="button" onClick={onDismiss}>Explorar por mi cuenta</button></div> : <>
      {waitingForMission ? <p className="reviewer-guide-hint">Elige una misión en el mapa para continuar la guía.</p> : null}
      {missingMission ? <p className="reviewer-guide-hint">Abre una misión para ver este control. Puedes seguir leyendo la guía desde aquí.</p> : null}
      <div className="reviewer-guide-actions"><button type="button" onClick={onPrevious}>Anterior</button>{currentStep === lessons.length - 1 ? <button type="button" className="game-primary" onClick={onDismiss}>Comenzar a explorar</button> : <button type="button" className="game-primary" onClick={onNext} disabled={waitingForMission}>Siguiente</button>}<button type="button" onClick={onDismiss}>Omitir guía</button></div>
    </>}
  </aside>;
}
