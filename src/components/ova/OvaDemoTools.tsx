"use client";
import React from "react";
import { OvaModal } from "./OvaModal";
import { exportSnapshot } from "@/lib/ova-demo/export-data";
import { newSession, type DurableDemoStore, type LocalSession } from "@/lib/ova-demo/database";
import type { ExportFormat } from "@/lib/ova-demo/exporters";
import type { OvaGameController } from "./useOvaController";
import "./demo-tools.css";
import { OvaOffline } from "./OvaOffline";

export function OvaDemoTools({ game, store, sync }: { game: OvaGameController; store: DurableDemoStore; sync: string }) {
  const [open, setOpen] = React.useState(false); const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState(""); const [archives, setArchives] = React.useState<LocalSession[]>([]);
  const [conflicts, setConflicts] = React.useState<LocalSession[]>([]);
  async function show() {
    setOpen(true); setMessage("");
    try {
      setArchives((await store.db.sessions.toArray()).filter(s => s.archived));
      setConflicts((await store.db.conflicts.toArray()).map(copy => ({ ...newSession(copy.save, game.playerName), id: copy.id, createdAt: copy.savedAt, updatedAt: copy.savedAt })));
    }
    catch { setMessage("El almacenamiento no está disponible; puedes exportar la aventura que está abierta."); }
  }
  async function download(format: ExportFormat, archived?: LocalSession) {
    setBusy(true); setMessage("");
    try {
      let unsaved = false;
      if (!archived) await game.flushLocal().catch(() => { unsaved = true; });
      const session = archived ?? await store.snapshot().catch(() => newSession(game.save, game.playerName));
      const queue = await store.db.outbox.get(session.id).catch(() => undefined);
      const status = unsaved ? "local" : queue?.state === "conflict" ? "conflict" : queue?.state === "confirmed" && !queue.dirty ? "confirmed" : queue ? "pending" : "local";
      const snapshot = exportSnapshot(session, status, archived ? undefined : game.save, archived?.name ?? game.playerName);
      const [{ renderExport }, { saveExport }] = await Promise.all([import("@/lib/ova-demo/exporters"), import("@/lib/ova-demo/files")]);
      const saved = await saveExport(await renderExport(snapshot, format)); setMessage(saved ? "Archivo preparado. Revisa el destino elegido o tus descargas." : "Descarga cancelada. Tu aventura se conserva.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo preparar el archivo. Tu aventura se conserva."); }
    finally { setBusy(false); }
  }
  return <div className="demo-tools"><button type="button" onClick={() => void show()}>Mi aventura y respaldos</button>{sync ? <span role="status">{sync}</span> : null}
    {open ? <OvaModal title="Mi aventura y respaldos" onClose={() => { if (!busy) setOpen(false); }}>
      <p>Descarga tus respuestas y puntos disponibles. Los archivos se crean en este equipo, incluso sin conexión cuando los recursos están preparados.</p>
      <div className="demo-actions">{(["json", "xlsx", "pdf"] as const).map(format => <button key={format} disabled={busy} onClick={() => void download(format)}>Descargar {format === "xlsx" ? "Excel" : format.toUpperCase()}</button>)}</div>
      {message ? <p role="status">{message}</p> : null}
      {archives.length ? <><h3>Aventuras anteriores en este equipo</h3><ul>{archives.map(session => <li key={session.id}><span>{session.name || "Aventura"} · {new Date(session.updatedAt).toLocaleDateString("es-CO")}</span><button disabled={busy} onClick={() => void download("json", session)}>Descargar respaldo</button></li>)}</ul></> : null}
      {conflicts.length ? <><h3>Copias conservadas de otras ventanas</h3><p>Se conservaron por separado para evitar sobrescribir respuestas más recientes.</p><ul>{conflicts.map(session => <li key={session.id}>{new Date(session.updatedAt).toLocaleString("es-CO")} <button disabled={busy} onClick={() => void download("json", session)}>Descargar copia</button></li>)}</ul></> : null}
      <p>El nombre de juego no permite recuperar una aventura desde otro equipo. Conserva tus respaldos.</p>
      <OvaOffline flush={game.flushLocal} />
    </OvaModal> : null}
  </div>;
}
