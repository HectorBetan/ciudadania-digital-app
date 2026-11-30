"use client";
import React from "react";
import { OvaOrientationGate } from "./OvaOrientationGate";
import { OvaProjectFooter } from "./OvaProjectFooter";
import "./landscape.css";

import { defaultSettings, type GameSettings } from "@/lib/ova/preferences";
export { defaultSettings, type GameSettings };
export function useGameFullscreen(ref: React.RefObject<HTMLElement>) {
  const [fullscreen, setFullscreen] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  React.useEffect(() => {
    const change = () => setFullscreen(document.fullscreenElement === ref.current);
    const error = () => setNotice("Puedes seguir jugando en esta ventana.");
    document.addEventListener("fullscreenchange", change); document.addEventListener("fullscreenerror", error);
    return () => { document.removeEventListener("fullscreenchange", change); document.removeEventListener("fullscreenerror", error); };
  }, [ref]);
  function enter() {
    setNotice("");
    // Invoke directly inside the click handler, before an await loses user activation.
    try { const result = ref.current?.requestFullscreen?.(); if (result) void result.catch(() => setNotice("Puedes seguir jugando en esta ventana.")); else setNotice("La pantalla completa no está disponible aquí. Puedes seguir jugando."); }
    catch { setNotice("Puedes seguir jugando en esta ventana."); }
  }
  function exit() { if (document.fullscreenElement) void document.exitFullscreen().catch(() => setNotice("Puedes salir de pantalla completa con Esc.")); }
  return { fullscreen, notice, enter, exit };
}
export function OvaGameShell({ children, settings, root, onAuthors }: { children: React.ReactNode; settings: GameSettings; root: React.RefObject<HTMLDivElement>; onAuthors: () => void }) {
  const content = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { document.body.classList.add("ova-game-active"); return () => document.body.classList.remove("ova-game-active"); }, []);
  return <div ref={root} className={`ova-shell ova-game-shell ${settings.largeText ? "ova-large" : ""} ${settings.contrast ? "ova-contrast" : ""} ${settings.lowMotion || settings.visualMode === "calm" ? "ova-low-motion" : ""} ${settings.visualMode === "calm" ? "ova-calm" : ""}`}><div ref={content} className="ova-game-inner">{children}</div><OvaOrientationGate content={content} /><OvaProjectFooter className="ova-authors" onAuthors={onAuthors} /></div>;
}
