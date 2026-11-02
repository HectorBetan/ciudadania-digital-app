"use client";
import { BitGuide, PlayerName } from "./OvaAdventureArt";
import React from "react";
import { OvaModal } from "./OvaModal";
import { OvaImage } from "./OvaImage";
import { installedMedia } from "@/lib/ova/assets";
import type { OvaMission } from "@/lib/ova/catalog";
export function OvaBit({ mission, moment, onHint }: { mission?: OvaMission; moment?: number; onHint?: () => void }) {
  const playerName = React.useContext(PlayerName);
  const [open, setOpen] = React.useState(false); const [level, setLevel] = React.useState(0);
  React.useEffect(() => { setOpen(false); setLevel(0); }, [mission?.id, moment]);
  const hints = mission ? ["Haz una pausa. ¿Qué sabes de esta historia y qué te falta escuchar?", mission.steps[Math.min((moment ?? 1) - 1, mission.steps.length - 1)].question] : ["Soy Bit. Ciudad Conecta está llena de historias. Tú eliges cómo explorarlas.", "Puedes escuchar o leer, pedir una pista y volver al inicio cuando quieras."];
  return <aside className="ova-bit-companion" aria-label="Bit, tu compañero"><button className="ova-bit-toggle" aria-expanded={open} aria-controls="bit-dialog" onClick={() => { setOpen(!open); if (!open) onHint?.(); }}><OvaImage src={installedMedia.s01_portrait_bit.url} alt="" /><span><span aria-hidden="true">💡</span> {open ? "Cerrar a Bit" : "Hablar con Bit"}</span></button>{open ? <OvaModal title="Una pista de Bit" onClose={() => setOpen(false)}><div id="bit-dialog" className="ova-bit-bubble"><BitGuide reflective><p>{playerName ? `${playerName}, ` : ""}{hints[level]}</p></BitGuide><button className="ova-text-link" onClick={() => setLevel((level + 1) % hints.length)}>{level ? "Volver a la primera pista" : "Otra pista"}</button></div></OvaModal> : null}</aside>;
}
