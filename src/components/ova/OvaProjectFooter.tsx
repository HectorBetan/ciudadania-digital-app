"use client";
import React from "react";
import { CirclePlus } from "lucide-react";
import { authorNames } from "@/lib/ova/credits";
import { OvaAuthors } from "./OvaAuthors";
import "./project-footer.css";

export function OvaProjectFooter({ onAuthors, className = "platform-authors" }: { onAuthors?: () => void; className?: string }) {
  const [open, setOpen] = React.useState(false);
  return <>
    <footer className={`${className} ova-project-footer`} aria-label="Información académica y autores">
      <strong>Guardianes Digitales · Cada decisión cuenta</strong>
      <p>Diseñado y desarrollado por:</p>
      <p className="ova-footer-names"><span>{authorNames}</span><span aria-hidden="true"> — </span><button type="button" onClick={onAuthors ?? (() => setOpen(true))} aria-haspopup="dialog">Ver más <CirclePlus size={14} aria-hidden="true" /></button></p>
      <p>Maestría en Pedagogía para la Era Digital</p>
      <p>Universidad Libre · Seccional Bogotá</p>
    </footer>
    {open ? <OvaAuthors onClose={() => setOpen(false)} /> : null}
  </>;
}
