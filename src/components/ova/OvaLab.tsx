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
  const answer = card ? entry.miniGame[cursor] ?? "" : entry.routeAnswers[stepIndex] ?? "";
  const completed = game.cards.every((_, i) => Boolean(entry.miniGame[i])) && mission.steps.every((_, i) => Boolean(entry.routeAnswers[i]?.trim()));
  if (!entry.workshop?.confirmed) return <OvaWorkshop mission={mission} value={entry.workshop ?? emptyWorkshop()} onChange={workshop => update({ workshop })} />;
  return <section className="ova-lab" aria-label={`Laboratorio ${mission.route}`}>
    <div className="ova-lab-intro"><span className="ova-lab-icon" aria-hidden="true">◈</span><div><p className="ova-eyebrow">Laboratorio {mission.route}</p><h2>{game.title}</h2><p>{game.instructions}</p></div></div>
    <OvaCoach id={`lab-${mission.id}`} scope="activities"><p>1. Lee y responde la tarjeta. 2. Pulsa Siguiente tarjeta. Al terminar las {total}, continúa la misión. La pista es una idea general, no una calificación de tu elección.</p></OvaCoach>
    <p className="ova-lab-count">Tarjeta {cursor + 1} de {total} · {isCard ? "Tarjeta de exploración" : "Ruta de pensamiento"}</p>
    <div className="ova-lab-card" key={`${mission.id}-${cursor}`}>
      {card ? <><p className="ova-lab-card-label">Tarjeta {cursor + 1}</p><h3 ref={activityHeading} tabIndex={-1}>{card.text}</h3><fieldset className="ova-options"><legend>¿Qué eliges?</legend>{game.options.map(option => <label key={option} className="ova-choice"><input type="radio" name={`ova-card-${card.id}`} aria-describedby={error ? "lab-card-error" : undefined} checked={answer === option} onChange={() => { const answers = game.cards.map((_, i) => entry.miniGame[i] ?? ""); answers[cursor] = option; update({ miniGame: answers }); }} /><span>{option}</span></label>)}</fieldset>{answer ? <p className="ova-feedback" role="status"><strong>Pista para pensar sobre esta situación</strong><span>{card.feedback}</span></p> : null}</> : step ? <><p className="ova-lab-card-label">Paso {stepIndex + 1} de la ruta {mission.route}</p><h3 ref={activityHeading} tabIndex={-1}>{step.label}</h3><p>{step.question}</p><Label htmlFor={`route-${stepIndex}`}>Mi respuesta</Label><Input id={`route-${stepIndex}`} aria-invalid={Boolean(error)} aria-describedby={error ? "lab-card-error" : undefined} maxLength={500} value={answer} onChange={e => { const answers = mission.steps.map((_, i) => entry.routeAnswers[i] ?? ""); answers[stepIndex] = e.target.value; update({ routeAnswers: answers }); }} /></> : null}
    </div>
    {error ? <p id="lab-card-error" className="activity-error" role="alert">{error}</p> : null}
    <div className="ova-lab-nav"><Button variant="ghost" disabled={cursor === 0} onClick={() => { setError(""); setCursor(cursor - 1); update({ activityIndex: cursor - 1 }); }}>Anterior</Button><span>{completed ? `Completaste las ${total} tarjetas` : answer.trim() ? "Tu respuesta está guardada. Puedes seguir." : "Elige o escribe tu respuesta"}</span><Button className="game-primary" onClick={() => {
      if (!answer.trim()) { setError(isCard ? "Antes de seguir, elige una acción para esta tarjeta." : "Antes de seguir, escribe tu idea en Mi respuesta."); const target = document.querySelector<HTMLElement>('.ova-lab-card input'); target?.focus(); target?.scrollIntoView({ block: "center" }); return; }
      if (cursor < total - 1) { setCursor(cursor + 1); update({ activityIndex: cursor + 1 }); }
      else if (nextMomentError(mission.id, entry)) { const missing = game.cards.findIndex((_, i) => !entry.miniGame[i]); const pending = missing >= 0 ? missing : game.cards.length + mission.steps.findIndex((_,i) => !entry.routeAnswers[i]?.trim()); setCursor(pending); update({ activityIndex: pending }); setError(`Completa esta tarjeta para terminar la actividad.`); }
      else onContinue();
    }}>{cursor === total - 1 ? "Terminar actividad y continuar" : "Siguiente tarjeta"}</Button></div>
    <details><summary>Revisar el taller de esta misión</summary><p>Conservarás las respuestas de tus tarjetas.</p><Button variant="ghost" onClick={() => update({ workshop: { ...entry.workshop!, confirmed: false } })}>Abrir mi organización</Button></details>
  </section>;
}
