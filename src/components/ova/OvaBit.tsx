"use client";
import { BitGuide, PlayerName, AdventureImage } from "./OvaAdventureArt";
import React from "react";
import { OvaModal } from "./OvaModal";
import { Lightbulb } from "lucide-react";
import type { OvaMission } from "@/lib/ova/catalog";
export function OvaBit({ mission, moment, onHint }: { mission?: OvaMission; moment?: number; onHint?: () => void }) {
  const playerName = React.useContext(PlayerName);
  const [open, setOpen] = React.useState(false); const [level, setLevel] = React.useState(0);
  React.useEffect(() => { setOpen(false); setLevel(0); }, [mission?.id, moment]);
  const hints = mission ? ["Haz una pausa. ¿Qué sabes de esta historia y qué te falta escuchar?", mission.steps[Math.min((moment ?? 1) - 1, mission.steps.length - 1)].question] : ["Soy Bit. Ciudad Conecta está llena de historias. Tú eliges cómo explorarlas.", "Puedes escuchar o leer, pedir una pista y volver al inicio cuando quieras."];
  return <aside className="ova-bit-companion" aria-label="Bit, tu compañero"><button className="ova-bit-toggle" aria-expanded={open} aria-controls="bit-dialog" onClick={() => { setOpen(!open); if (!open) onHint?.(); }}><AdventureImage id={moment === 3 ? "gd_bit_escucha" : "gd_bit_reflexiona"} alt="" sizes="64px" /><span><Lightbulb size={18} aria-hidden="true" /> {open ? "Cerrar a Bit" : "Hablar con Bit"}</span></button>{open ? <OvaModal title="Una pista de Bit" onClose={() => setOpen(false)}><div id="bit-dialog" className="ova-bit-bubble"><BitGuide pose={moment === 3 ? "escucha" : "reflexiona"}><p>{playerName ? `${playerName}, ` : ""}{hints[level]}</p></BitGuide><button className="ova-text-link" onClick={() => setLevel((level + 1) % hints.length)}>{level ? "Volver a la primera pista" : "Otra pista"}</button></div></OvaModal> : null}</aside>;
}
