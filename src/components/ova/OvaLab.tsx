"use client";
import React from "react";
import { Button, Input, Label } from "@/components/ui";
import { ovaGames } from "@/lib/ova/games";
import type { OvaMission } from "@/lib/ova/catalog";
import type { MissionProgress } from "@/lib/ova/progress";
import { emptyWorkshop } from "@/lib/ova/progress";
import { OvaWorkshop } from "./OvaWorkshop";

export function OvaLab({ mission, entry, update }: { mission: OvaMission; entry: MissionProgress; update: (patch: Partial<MissionProgress>) => void }) {
  const game = ovaGames[mission.id];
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
    <p className="ova-lab-count">Actividad {cursor + 1} de {total} · {isCard ? "Tarjeta de exploración" : "Ruta de pensamiento"}</p>
    <div className="ova-lab-card" key={`${mission.id}-${cursor}`}>
      {card ? <><p className="ova-lab-card-label">Tarjeta {cursor + 1}</p><h3 ref={activityHeading} tabIndex={-1}>{card.text}</h3><fieldset className="ova-options"><legend>¿Qué eliges?</legend>{game.options.map(option => <label key={option} className="ova-choice"><input type="radio" name={`ova-card-${card.id}`} checked={answer === option} onChange={() => { const answers = game.cards.map((_, i) => entry.miniGame[i] ?? ""); answers[cursor] = option; update({ miniGame: answers }); }} /><span>{option}</span></label>)}</fieldset>{answer ? <p className="ova-feedback" role="status"><strong>Compara tu clasificación</strong><span>{card.feedback}</span></p> : null}</> : step ? <><p className="ova-lab-card-label">Paso {stepIndex + 1} de la ruta {mission.route}</p><h3 ref={activityHeading} tabIndex={-1}>{step.label}</h3><p>{step.question}</p><Label htmlFor={`route-${stepIndex}`}>Mi respuesta</Label><Input id={`route-${stepIndex}`} maxLength={500} value={answer} onChange={e => { const answers = mission.steps.map((_, i) => entry.routeAnswers[i] ?? ""); answers[stepIndex] = e.target.value; update({ routeAnswers: answers }); }} /></> : null}
    </div>
    <div className="ova-lab-nav"><Button variant="ghost" disabled={cursor === 0} onClick={() => { setCursor(cursor - 1); update({ activityIndex: cursor - 1 }); }}>Anterior</Button><span>{completed ? "Exploración completada" : "Puedes revisar tus respuestas"}</span><Button variant="ghost" disabled={cursor === total - 1 || !answer.trim()} onClick={() => { setCursor(cursor + 1); update({ activityIndex: cursor + 1 }); }}>Siguiente actividad</Button></div>
    <Button variant="ghost" onClick={() => update({ workshop: { ...entry.workshop!, confirmed: false } })}>Revisar mi organización</Button>
  </section>;
}
