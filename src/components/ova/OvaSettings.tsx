"use client";
import React from "react";
import { Eye, Contrast, Leaf, Type, Waves, Volume2, Download, UsersRound } from "lucide-react";
import type { GameSettings, VisualMode } from "@/lib/ova/preferences";
import { nativeDownloads, currentNativeDownloads, type NativeDownload } from "@/lib/ova/installLinks";
import { isNative } from "@/lib/ova-demo/platform";
import { OvaModal } from "./OvaModal";
import { OvaBrowserInstall } from "./OvaBrowserInstall";
import "./install-and-authors.css";

function DownloadCard({ title, file }: { title: string; file: NativeDownload | null }) {
  return <article className="ova-install-card">
    <h4>{title}</h4>
    {file ? <>
      <p>Versión {file.version} · {file.size}</p>
      <a href={file.url} target="_blank" rel="noopener noreferrer" download>Descargar {title}</a>
    </> : <p>El instalador aún no tiene una descarga pública verificada.</p>}
  </article>;
}

export function OvaSettings({ value, onChange, onClose, onAuthors, standalone, flush, tools }: {
  value: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
  onAuthors: () => void;
  standalone: boolean;
  flush: () => Promise<void>;
  tools?: React.ReactNode;
}) {
  const installRef = React.useRef<HTMLElement>(null);
  const [downloads, setDownloads] = React.useState(nativeDownloads);
  React.useEffect(() => {
    if (!isNative()) return;
    let active = true;
    void currentNativeDownloads().then(value => { if (active) setDownloads(value); });
    return () => { active = false; };
  }, []);
  const modes = [
    { id: "normal", title: "Normal", text: "El color y la luz de Ciudad Conecta.", icon: Eye },
    { id: "contrast", title: "Alto contraste", text: "Paneles opacos, bordes y texto bien definidos.", icon: Contrast },
    { id: "calm", title: "Baja estimulación visual", text: "Arte suave, sin animaciones ni efectos sonoros.", icon: Leaf },
  ] as const;
  function mode(visualMode: VisualMode) { onChange({ ...value, visualMode, contrast: visualMode === "contrast" }); }
  return <OvaModal title="A tu manera" onClose={onClose}>
    <p>Elige cómo explorar. Puedes cambiar estos ajustes en cualquier momento.</p>
    <button type="button" className="game-secondary-button ova-install-jump" onClick={() => installRef.current?.scrollIntoView({ block: "start", behavior: "smooth" })}><Download size={19} aria-hidden="true" /> Instalar o descargar Guardianes Digitales</button>
    <fieldset className="visual-mode-picker">
      <legend>Modo visual</legend>
      {modes.map(({ id, title, text, icon: Icon }) => <label key={id}>
        <input type="radio" name="visual-mode" aria-label={title} value={id} checked={value.visualMode === id} onChange={() => mode(id)} />
        <Icon size={24} aria-hidden="true" /><span><strong>{title}</strong><small>{text}</small></span>
      </label>)}
    </fieldset>
    <div className="hub-settings">{([
      { key: "largeText", label: "Letra grande", icon: Type },
      { key: "lowMotion", label: "Reducir movimiento", icon: Waves },
      { key: "effects", label: "Sonidos suaves", icon: Volume2 },
    ] as const).map(({ key, label, icon: Icon }) => <label key={key}>
      <Icon size={20} aria-hidden="true" /><span>{label}</span>
      <input type="checkbox" checked={value[key]} onChange={e => onChange({ ...value, [key]: e.target.checked })} />
    </label>)}</div>
    <p className="settings-footnote">La narración se elige en el mapa. Se respeta la preferencia de movimiento reducido del dispositivo.</p>
    {tools ? <section aria-label="Guardado y respaldos">{tools}</section> : null}

    <section ref={installRef} className="ova-install-settings" aria-labelledby="ova-install-heading">
      <h3 id="ova-install-heading"><Download size={20} aria-hidden="true" /> Instalar o descargar</h3>
      <div className="ova-install-grid">
        <DownloadCard title="Windows (EXE)" file={downloads.windows} />
        <DownloadCard title="Android (APK)" file={downloads.android} />
        <OvaBrowserInstall standalone={standalone} flush={flush} />
      </div>
      <p className="ova-install-note">Las descargas de instaladores y las actividades externas necesitan internet. Recomendamos usar Guardianes Digitales en computador o tableta.</p>
    </section>
    <div className="ova-settings-actions">
      <button type="button" className="game-secondary-button" onClick={onAuthors}><UsersRound size={19} aria-hidden="true" /> Ver autores</button>
      <button type="button" className="game-primary" onClick={onClose}>Cerrar ajustes</button>
    </div>
  </OvaModal>;
}
