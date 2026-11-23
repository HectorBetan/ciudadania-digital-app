"use client";
import React from "react";
import { OvaPortalLink } from "./OvaNavigation";

// Stable touch capability survives a mouse/stylus changing the primary pointer.
// A narrow non-touch desktop window or browser zoom remains usable.
const portraitTouch = "(max-width: 1024px) and (orientation: portrait)";

export function OvaOrientationGate({ content }: { content: React.RefObject<HTMLDivElement> }) {
  const dialog = React.useRef<HTMLDialogElement>(null);
  const title = React.useId();
  React.useEffect(() => {
    const query = window.matchMedia(portraitTouch);
    const touchDevice = navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches;
    const panel = dialog.current!; const inner = content.current!;
    let blocked = false; let previous: HTMLElement | null = null;
    let overflow = "";
    function bringToFront() {
      if (!blocked) return;
      if (panel.open) panel.close();
      panel.showModal(); panel.focus({ preventScroll: true });
    }
    function update() {
      const shouldBlock = touchDevice && query.matches;
      if (shouldBlock === blocked) return;
      blocked = shouldBlock;
      inner.classList.toggle("orientation-blocked", blocked);
      if (blocked) {
        previous = document.activeElement as HTMLElement | null;
        overflow = document.body.style.overflow; document.body.style.overflow = "hidden";
        inner.inert = true;
        inner.querySelectorAll<HTMLMediaElement>("audio,video").forEach(media => media.pause());
        bringToFront();
      } else {
        inner.inert = false; panel.close(); document.body.style.overflow = overflow;
        if (previous?.isConnected) previous.focus({ preventScroll: true });
      }
    }
    // A late admission response may open a game dialog while the device is vertical.
    const observer = new MutationObserver(records => {
      if (blocked && records.some(r => r.type === "attributes" && r.target instanceof HTMLDialogElement && r.target.open || r.type === "childList" && Array.from(r.addedNodes).some(n => n instanceof Element && (n.matches("dialog[open]") || n.querySelector("dialog[open]"))))) bringToFront();
    });
    observer.observe(inner, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
    query.addEventListener("change", update); update();
    return () => { query.removeEventListener("change", update); observer.disconnect(); inner.classList.remove("orientation-blocked"); inner.inert = false; panel.close(); if (blocked) document.body.style.overflow = overflow; };
  }, [content]);
  return <dialog ref={dialog} className="orientation-gate" role="alertdialog" aria-modal="true" aria-labelledby={title} aria-describedby={`${title}-description`} tabIndex={-1} onCancel={event => event.preventDefault()}>
    <div className="orientation-card"><p className="game-kicker">Ciudad Conecta te espera</p>
      <svg className="orientation-device" viewBox="0 0 240 170" fill="none" aria-hidden="true" focusable="false">
        <path d="M57 45C85 7 154 8 182 45m-3-21 4 23-23-4" stroke="#f3ce79" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <g className="orientation-phone"><rect x="33" y="63" width="174" height="91" rx="17" fill="#153c50" stroke="#a1e4de" strokeWidth="4" /><rect x="49" y="73" width="140" height="71" rx="8" fill="#e0f0e8" /><path d="m70 120 30-29 28 25 23-18 19 22" stroke="#276d74" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><circle cx="166" cy="89" r="8" fill="#e3ad48" /><path d="M198 101v16" stroke="#a1e4de" strokeWidth="3" strokeLinecap="round" /></g>
      </svg>
      <h1 id={title}>Gira tu dispositivo para jugar</h1>
      <p id={`${title}-description`}>Colócalo en horizontal para ver el tablero y manejar los controles. Tu aventura sigue abierta en el mismo punto.</p>
      <p className="orientation-tip">Si la pantalla no gira, activa la rotación automática de tu dispositivo.</p>
      <OvaPortalLink>Volver al portal</OvaPortalLink>
    </div>
  </dialog>;
}
