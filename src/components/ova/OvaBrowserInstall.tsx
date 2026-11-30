"use client";
import { MonitorDown } from "lucide-react";
import { OvaOffline } from "./OvaOffline";

export function OvaBrowserInstall({ standalone, flush }: { standalone: boolean; flush: () => Promise<void> }) {
  return <article className="ova-install-card ova-browser-card" aria-label="Instalación desde el navegador">
    <h4><MonitorDown size={19} aria-hidden="true" /> Desde el navegador (PWA)</h4>
    <p>Una PWA es una aplicación web instalable. Añade Guardianes Digitales a su dispositivo para abrirlo desde un icono, como una aplicación.</p>
    {standalone ? <OvaOffline flush={flush} compact /> : <p className="ova-browser-availability">La demo independiente para instalar desde el navegador todavía no está publicada. Por ahora puede usar las descargas para Windows o Android.</p>}
    <details className="ova-browser-help">
      <summary>Cómo instalar desde el navegador</summary>
      <div>
        <p>Esta instalación se realiza desde el navegador; no descarga un archivo EXE o APK.</p>
        <ol>
          <li>{standalone ? "Con conexión, pulse «Preparar sin conexión» y espere la confirmación de que los recursos están listos." : "Cuando esté publicada, abra la demo independiente con conexión y prepare sus recursos con «Preparar sin conexión»."}</li>
          <li>Si aparece «Instalar Guardianes Digitales», púlselo y confirme la instalación en el navegador.</li>
          <li>Después podrá abrir el juego desde su nuevo icono.</li>
        </ol>
        <p><strong>Si no aparece el botón:</strong></p>
        <ul>
          <li><strong>Computador con Chrome o Edge:</strong> abra el menú del navegador y busque «Instalar aplicación» o el icono de instalación junto a la dirección.</li>
          <li><strong>Android con Chrome:</strong> abra el menú y busque «Instalar aplicación» o «Añadir a pantalla de inicio».</li>
          <li><strong>iPhone o iPad con Safari:</strong> abra «Compartir» y busque «Añadir a pantalla de inicio».</li>
        </ul>
        <p>Las opciones varían según el dispositivo y el navegador. Si ya está instalada, búsquela entre sus aplicaciones.</p>
        {!standalone ? <p>La instalación general de este portal corresponde a los instrumentos. Para instalar solo el juego, utilice su demo independiente o los instaladores Windows y Android.</p> : null}
        <p>El uso sin conexión requiere preparar primero los recursos. Las actividades externas necesitan internet. El progreso se conserva en este dispositivo; borrar sus datos puede eliminarlo.</p>
      </div>
    </details>
  </article>;
}
