"use client";
import React from "react";
import { installedMedia } from "@/lib/ova/assets";
import { OvaImage } from "./OvaImage";
export function OvaCoach({ id, scope, children }: { id: string; scope: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const key = `ova-tutorial-v12:${scope}:${id}`;
  React.useEffect(() => { try { setOpen(localStorage.getItem(key) !== "seen"); } catch { setOpen(true); } }, [key]);
  function dismiss() { setOpen(false); try { localStorage.setItem(key, "seen"); } catch { /* Help remains available without storage. */ } }
  return open ? <aside className="game-coach" aria-label="Guía de Bit"><OvaImage src={installedMedia.s01_portrait_bit.url} alt="" /><div><strong>Bit te acompaña</strong><div>{children}</div></div><button onClick={dismiss}>Entendido</button></aside> : <button className="game-help-link" onClick={() => setOpen(true)}>¿Cómo se juega aquí?</button>;
}
