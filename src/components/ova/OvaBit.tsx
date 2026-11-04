"use client";
import React from "react";
import { ArrowRight, BookOpen, Compass, Lightbulb, Sparkles } from "lucide-react";
import type { OvaMission } from "@/lib/ova/catalog";
import type { MissionProgress } from "@/lib/ova/progress";
import { bitSupport, type BitSupport } from "@/lib/ova/bitSupport";
import { BitGuide, PlayerName, AdventureImage } from "./OvaAdventureArt";
import { OvaModal } from "./OvaModal";

type HelpMode = "action" | "clue" | "example";
const helpModes: { id: HelpMode; label: string; icon: typeof Compass }[] = [
  { id: "action", label: "¿Qué hago ahora?", icon: Compass },
  { id: "clue", label: "Pista de la historia", icon: Lightbulb },
  { id: "example", label: "Dame un ejemplo", icon: BookOpen },
];

export function OvaBit({ mission, moment, entry, onHint }: { mission?: OvaMission; moment?: number; entry?: MissionProgress; onHint?: () => void }) {
  const playerName = React.useContext(PlayerName);
  const [open, setOpen] = React.useState(false);
  const [mode, setMode] = React.useState<HelpMode>("action");
  const seen = React.useRef(new Map<string, number>());
  const support: BitSupport = mission && entry ? bitSupport(mission, entry) : {
    key: "map", context: "Mapa de Ciudad Conecta", action: "Elige un territorio disponible en el mapa. Puedes abrirlo y ver qué misión te espera.",
    clue: "Las misiones se abren en orden. Los desafíos extra son opcionales.",
    example: "Si es tu primera visita, toca el territorio 1 y luego «Comenzar misión».", target: ".hub-marker.available",
  };
  React.useEffect(() => { setMode("action"); }, [support.key]);
  function show() {
    const count = seen.current.get(support.key) ?? 0;
    setMode(helpModes[count % helpModes.length].id);
    seen.current.set(support.key, count + 1);
    setOpen(true);
    onHint?.();
  }
  function goToTask() {
    setOpen(false);
    window.setTimeout(() => {
      const target = document.querySelector<HTMLElement>(support.target);
      if (!target) return;
      if (!target.matches("input,textarea,button,[tabindex]")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "center", behavior: "auto" });
    }, 30);
  }
  const selectedIndex = helpModes.findIndex(item => item.id === mode);
  const text = support[mode];
  return <aside className="ova-bit-companion" aria-label="Bit, tu compañero">
    <button className="ova-bit-toggle" aria-expanded={open} aria-controls="bit-dialog" onClick={() => open ? setOpen(false) : show()}>
      <AdventureImage id={moment === 3 ? "gd_bit_escucha" : "gd_bit_reflexiona"} alt="" sizes="64px" />
      <span><Lightbulb size={18} aria-hidden="true" /> {open ? "Cerrar a Bit" : "Hablar con Bit"}</span>
    </button>
    {open ? <OvaModal title={`Bit · ${support.context}`} onClose={() => setOpen(false)}><div id="bit-dialog" className="bit-console">
      <BitGuide pose={moment === 3 ? "escucha" : "apoyo"}><p>{playerName ? `${playerName}, ` : ""}estoy contigo en esta parte de la aventura. Elige la ayuda que necesitas.</p></BitGuide>
      <div className="bit-help-modes" role="group" aria-label="Elige cómo te ayuda Bit">{helpModes.map(item => { const Icon = item.icon; return <button key={item.id} aria-pressed={mode === item.id} onClick={() => setMode(item.id)}><Icon size={20} aria-hidden="true" />{item.label}</button>; })}</div>
      <div className="bit-help-answer" role="status"><span><Sparkles size={18} aria-hidden="true" /> {helpModes[selectedIndex].label}</span><p>{text}</p></div>
      <div className="bit-help-actions"><button className="bit-next-hint" onClick={() => setMode(helpModes[(selectedIndex + 1) % helpModes.length].id)}>Otra pista <ArrowRight size={17} aria-hidden="true" /></button><button className="bit-go-task" onClick={goToTask}>Ir a mi actividad <Compass size={17} aria-hidden="true" /></button></div>
    </div></OvaModal> : null}
  </aside>;
}
