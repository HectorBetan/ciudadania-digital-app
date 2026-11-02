"use client";
import { Compass } from "lucide-react";
import React from "react";
import { installedMedia } from "@/lib/ova/assets";
import { OvaImage } from "./OvaImage";
export function OvaCoach({ id, scope, children }: { id: string; scope: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const key = `ova-tutorial-v12:${scope}:${id}`;
  React.useEffect(() => { try { setOpen(localStorage.getItem(key) !== "seen"); } catch { setOpen(true); } }, [key]);
  function dismiss() { setOpen(false); try { localStorage.setItem(key, "seen"); } catch { /* Help remains available without storage. */ } }
  return open ? <aside className="game-coach" aria-label="Guía de Bit"><OvaImage src={installedMedia.s01_portrait_bit.url} alt="" /><div><strong>Bit · Guía de controles</strong><div>{children}</div></div><button onClick={dismiss}>Entendido</button></aside> : <button className="coach-reopen" onClick={() => setOpen(true)}><Compass size={20} aria-hidden="true" />¿Cómo se juega aquí?</button>;
}
