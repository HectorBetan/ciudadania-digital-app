"use client";
import React from "react";
import { Button, Input, Label } from "@/components/ui";
import { ovaGames } from "@/lib/ova/games";
import type { OvaMission } from "@/lib/ova/catalog";
import type { MissionProgress } from "@/lib/ova/progress";
import { emptyWorkshop } from "@/lib/ova/progress";
import { nextMomentError } from "@/lib/ova/gameState";
import { OvaCoach } from "./OvaCoach";
import { OvaWorkshop } from "./OvaWorkshop";
import { routePlayerInstruction, routePrompt } from "@/lib/ova/missionGuidance";
import { ArrowLeft, ArrowRight, Route, ScanSearch } from "lucide-react";

export function OvaLab({ mission, entry, update, onContinue }: { mission: OvaMission; entry: MissionProgress; update: (patch: Partial<MissionProgress>) => void; onContinue: () => void }) {
  const game = ovaGames[mission.id];
  const [error, setError] = React.useState("");
  React.useEffect(() => setError(""), [entry.miniGame, entry.routeAnswers]);
  const total = game.cards.length + mission.steps.length;
  const firstPending = React.useMemo(() => {
    const card = game.cards.findIndex((_, i) => !entry.miniGame[i]);
    if (card >= 0) return card;
    const step = mission.steps.findIndex((_, i) => !entry.routeAnswers[i]?.trim());
    return step >= 0 ? game.cards.length + step : total - 1;
  // The cursor starts at the first unfinished task on mission entry.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mission.id]);
  const [cursor, setCursor] = React.useState(entry.activityIndex ?? firstPending);

  const activityHeading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => activityHeading.current?.focus(), [cursor, entry.workshop?.confirmed]);
  const isCard = cursor < game.cards.length;
  const card = isCard ? game.cards[cursor] : null;
  const stepIndex = cursor - game.cards.length;
  const step = isCard ? null : mission.steps[stepIndex];
  const prompt = step ? routePrompt(mission.id, stepIndex, step.question) : null;
  const answer = card ? entry.miniGame[cursor] ?? "" : entry.routeAnswers[stepIndex] ?? "";
  const completed = game.cards.every((_, i) => Boolean(entry.miniGame[i])) && mission.steps.every((_, i) => Boolean(entry.routeAnswers[i]?.trim()));
  if (!entry.workshop?.confirmed) return <OvaWorkshop mission={mission} value={entry.workshop ?? emptyWorkshop()} onChange={workshop => update({ workshop })} />;
  return <section className="ova-lab" aria-label={`Laboratorio ${mission.route}`}>
    <div className="ova-lab-intro"><span className="ova-lab-icon" aria-hidden="true"><ScanSearch size={28} /></span><div><p className="ova-eyebrow">Laboratorio {mission.route}</p><h2>{game.title}</h2><p>Primero elige una opción en cada situación. Después responde con tus palabras los pasos de la ruta. Puedes volver y cambiar tus ideas.</p></div></div>
    <OvaCoach id={`lab-${mission.id}`} scope="activities"><p>Lee la situación, elige una respuesta y pulsa Siguiente tarjeta. Después de las situaciones, escribe una idea para cada paso. Si tienes una duda, abre «Hablar con Bit».</p></OvaCoach>
    <div className="ova-lab-journey" aria-label="Fases del laboratorio"><div className={isCard ? "active" : "done"}><ScanSearch size={20} aria-hidden="true" /><span><strong>Explora situaciones</strong><small>{game.cards.length} tarjetas</small></span></div><div className={isCard ? "" : "active"}><Route size={20} aria-hidden="true" /><span><strong>Construye tu ruta</strong><small>{mission.steps.length} pasos</small></span></div></div>
    <p className="ova-lab-count">Tarjeta {cursor + 1} de {total} · {isCard ? "Tarjeta de exploración" : "Ruta de pensamiento"}</p>
    <progress className="ova-lab-progress" value={cursor + 1} max={total} aria-label="Avance de tarjetas" />
    <div className="ova-lab-card" key={`${mission.id}-${cursor}`}>
      {card ? <><p className="ova-lab-card-label">Situación {cursor + 1} de {game.cards.length}</p><h3 ref={activityHeading} tabIndex={-1}>{card.text}</h3><fieldset className="ova-options"><legend>¿Qué opción describe mejor esta situación?</legend>{game.options.map(option => <label key={option} className="ova-choice"><input type="radio" name={`ova-card-${card.id}`} aria-describedby={error ? "lab-card-error" : undefined} checked={answer === option} onChange={() => { const answers = game.cards.map((_, i) => entry.miniGame[i] ?? ""); answers[cursor] = option; update({ miniGame: answers }); }} /><span>{option}</span></label>)}</fieldset>{answer ? <p className="ova-feedback" role="status"><strong>{answer === card.answer ? "Buena observación" : "Una pista para revisar tu elección"}</strong><span>{card.feedback}</span></p> : null}</> : step && prompt ? <><p className="ova-lab-card-label">Paso {stepIndex + 1} de la ruta {mission.route}</p><h3 ref={activityHeading} tabIndex={-1}>{prompt.label ?? step.label}</h3><p className="ova-step-role">{routePlayerInstruction}</p><p className="ova-step-meaning">{prompt.meaning}</p><p className="ova-step-question">{prompt.question}</p><Label htmlFor={`route-${stepIndex}`}>Mi respuesta</Label><Input id={`route-${stepIndex}`} aria-invalid={Boolean(error)} aria-describedby={error ? "lab-card-error" : undefined} maxLength={500} value={answer} onChange={e => { const answers = mission.steps.map((_, i) => entry.routeAnswers[i] ?? ""); answers[stepIndex] = e.target.value; update({ routeAnswers: answers }); }} /></> : null}
    </div>
    {error ? <p id="lab-card-error" className="activity-error" role="alert">{error}</p> : null}
    <div className="ova-lab-nav"><Button variant="ghost" disabled={cursor === 0} onClick={() => { setError(""); setCursor(cursor - 1); update({ activityIndex: cursor - 1 }); }}><ArrowLeft size={18} aria-hidden="true" /> Anterior</Button><span>{completed ? `Completaste las ${total} tarjetas` : answer.trim() ? "Tu respuesta está guardada. Puedes seguir." : "Elige o escribe tu respuesta"}</span><Button className="game-primary" onClick={() => {
      if (!answer.trim()) { setError(isCard ? "Antes de seguir, elige una acción para esta tarjeta." : "Antes de seguir, escribe tu idea en Mi respuesta."); const target = document.querySelector<HTMLElement>('.ova-lab-card input'); target?.focus(); target?.scrollIntoView({ block: "center" }); return; }
      if (cursor < total - 1) { setCursor(cursor + 1); update({ activityIndex: cursor + 1 }); }
      else if (nextMomentError(mission.id, entry)) { const missing = game.cards.findIndex((_, i) => !entry.miniGame[i]); const pending = missing >= 0 ? missing : game.cards.length + mission.steps.findIndex((_,i) => !entry.routeAnswers[i]?.trim()); setCursor(pending); update({ activityIndex: pending }); setError(`Completa esta tarjeta para terminar la actividad.`); }
      else onContinue();
    }}>{cursor === total - 1 ? "Terminar actividad y continuar" : "Siguiente tarjeta"}<ArrowRight size={18} aria-hidden="true" /></Button></div>
    <details><summary>Revisar el taller de esta misión</summary><p>Conservarás las respuestas de tus tarjetas.</p><Button variant="ghost" onClick={() => update({ workshop: { ...entry.workshop!, confirmed: false } })}>Abrir mi organización</Button></details>
  </section>;
}
