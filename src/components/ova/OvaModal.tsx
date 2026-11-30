"use client";
import React from "react";
import "./modal.css";
export function OvaModal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  const ref = React.useRef<HTMLDialogElement>(null); const id = React.useId();
  const outside = React.useRef(false);
  React.useEffect(() => { const element = ref.current; const trigger = document.activeElement as HTMLElement | null; const overflow = document.body.style.overflow; document.body.style.overflow = "hidden"; element?.showModal(); return () => { element?.close(); document.body.style.overflow = overflow; if (trigger?.isConnected) trigger.focus(); }; }, []);
  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => { const box = e.currentTarget.getBoundingClientRect(); return e.target === e.currentTarget && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom); };
  return <dialog ref={ref} className="game-modal" aria-modal="true" aria-labelledby={id} onPointerDown={e => { outside.current = isOutside(e); }} onPointerUp={e => { if (outside.current && isOutside(e)) onClose(); outside.current = false; }} onCancel={e => { e.preventDefault(); e.stopPropagation(); onClose(); }}><div className="game-modal-heading"><h2 id={id}>{title}</h2><button onClick={onClose} aria-label="Cerrar diálogo">✕</button></div>{children}</dialog>;
}
