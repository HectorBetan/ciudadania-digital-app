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
  async function retrySync() {
    setBusy(true); setMessage("");
    try {
      await game.flushLocal();
      const { configuredCloud } = await import("@/lib/ova-demo/cloud"); const cloud = configuredCloud();
      if (!cloud) throw new Error("La conexión con Firebase no está configurada.");
      const session = await store.snapshot(); const queue = await store.db.outbox.get(session.id);
      if (queue?.state === "conflict") throw new Error("Se conservaron dos versiones. Descarga tu respaldo antes de recuperar otra copia.");
      if (queue) await store.db.outbox.update(session.id, { retryAt: 0 });
      const { syncDemo } = await import("@/lib/ova-demo/sync"); await syncDemo(store.db, cloud, setMessage);
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo sincronizar todavía."); }
    finally { setBusy(false); }
  }
  async function importFile(file?: File) {
    if (!file) return; setBusy(true); setMessage("");
    try {
      if (file.size > 1_000_000) throw new Error("El respaldo supera el tamaño permitido.");
      await game.flushLocal(); await store.importBackup(JSON.parse(await file.text()));
      await game.refreshIndependent(); setOpen(false);
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo abrir el respaldo."); }
    finally { setBusy(false); }
  }
  async function restoreCloud() {
    setBusy(true); setMessage("");
    try {
      await game.flushLocal(); const { configuredCloud } = await import("@/lib/ova-demo/cloud");
      const cloud = configuredCloud(); if (!cloud?.read) throw new Error("La conexión con Firebase no está configurada.");
      const session = await store.snapshot(); const uid = await cloud.identity();
      const copy = await cloud.read(session.id, uid); if (!copy) throw new Error("Esta aventura aún no tiene una copia sincronizada.");
      await store.restoreCloud(copy.payload, copy.revision, uid); await game.refreshIndependent(); setOpen(false);
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo recuperar la copia. Tu avance sigue disponible."); }
    finally { setBusy(false); }
  }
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
  return <div className="demo-tools"><button type="button" onClick={() => void show()}>Mi aventura y respaldos</button>
    {open ? <OvaModal title="Mi aventura y respaldos" onClose={() => { if (!busy) setOpen(false); }}>
      <p>Descarga tus respuestas y puntos disponibles. Los archivos se crean en este equipo, incluso sin conexión cuando los recursos están preparados.</p>
      <p role="status">{sync || "Tu aventura se guarda mientras juegas."}</p><button disabled={busy} onClick={() => void retrySync()}>Sincronizar ahora</button>
      <div className="demo-actions">{(["json", "xlsx", "pdf"] as const).map(format => <button key={format} disabled={busy} onClick={() => void download(format)}>Descargar {format === "xlsx" ? "Excel" : format.toUpperCase()}</button>)}</div>
      <div className="demo-actions"><label>Importar respaldo JSON <input type="file" accept="application/json,.json" disabled={busy} onChange={event => { void importFile(event.target.files?.[0]); event.target.value = ""; }} /></label><button disabled={busy} onClick={() => void restoreCloud()}>Recuperar copia de Firebase</button></div>
      {message ? <p role="status">{message}</p> : null}
      {archives.length ? <><h3>Aventuras anteriores en este equipo</h3><ul>{archives.map(session => <li key={session.id}><span>{session.name || "Aventura"} · {new Date(session.updatedAt).toLocaleDateString("es-CO")}</span><button disabled={busy} onClick={() => void download("json", session)}>Descargar respaldo</button></li>)}</ul></> : null}
      {conflicts.length ? <><h3>Copias conservadas de otras ventanas</h3><p>Se conservaron por separado para evitar sobrescribir respuestas más recientes.</p><ul>{conflicts.map(session => <li key={session.id}>{new Date(session.updatedAt).toLocaleString("es-CO")} <button disabled={busy} onClick={() => void download("json", session)}>Descargar copia</button></li>)}</ul></> : null}
      <p>Para llevar tu aventura a otro equipo, descarga el respaldo JSON e impórtalo allí. El nombre por sí solo no abre las partidas de otras personas.</p>
      <OvaOffline flush={game.flushLocal} />
    </OvaModal> : null}
  </div>;
}
