"use client";
import React from "react";
import "./modal.css";
export function OvaModal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  const ref = React.useRef<HTMLDialogElement>(null); const id = React.useId();
  React.useEffect(() => { const element = ref.current; const trigger = document.activeElement as HTMLElement | null; element?.showModal(); return () => { element?.close(); trigger?.focus(); }; }, []);
  return <dialog ref={ref} className="game-modal" aria-labelledby={id} onCancel={e => { e.preventDefault(); onClose(); }}><div className="game-modal-heading"><h2 id={id}>{title}</h2><button onClick={onClose} aria-label="Cerrar diálogo">✕</button></div>{children}</dialog>;
}
