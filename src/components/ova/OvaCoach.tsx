"use client";
import { Gamepad2 } from "lucide-react";
import React from "react";
import { AdventureImage } from "./OvaAdventureArt";
export function OvaCoach({ id, scope, children }: { id: string; scope: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const key = `ova-tutorial-v12:${scope}:${id}`;
  React.useEffect(() => { try { setOpen(localStorage.getItem(key) !== "seen"); } catch { setOpen(true); } }, [key]);
  function dismiss() { setOpen(false); try { localStorage.setItem(key, "seen"); } catch { /* Help remains available without storage. */ } }
  return open ? <aside className="game-coach" aria-label="Guía de Bit"><AdventureImage id="gd_bit_guia_flotante" alt="" sizes="64px" /><div><strong><Gamepad2 size={20} aria-hidden="true" /> Bit · Guía de controles</strong><div>{children}</div></div><button onClick={dismiss}>Entendido</button></aside> : <button className="coach-reopen" onClick={() => setOpen(true)}><Gamepad2 size={20} aria-hidden="true" />¿Cómo se juega aquí?</button>;
}
