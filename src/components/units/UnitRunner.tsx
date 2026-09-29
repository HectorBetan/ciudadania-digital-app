"use client";

import React from "react";
import Link from "next/link";
import { api } from "@/lib/apiClient";
import { AppError, canonical } from "@/lib/contracts";
import { sha256Hex } from "@/lib/crypto";
import { getUnit, type UnitAccess, type UnitAdmission, type UnitSave } from "@/lib/units/catalog";
import { getUnitExperience } from "./renderers";
import { Button, Card, H1 } from "@/components/ui";
import { LocalDraftRecovery } from "@/components/LocalDraftRecovery";

const randomHex = (bytes: number) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), n => n.toString(16).padStart(2, "0")).join("");
type Pending = { operationId: string; revision: number; progress: unknown; complete: boolean };
type LocalRun = { schema: 1; versionId: string; participantId: string; resumeSecret: string; revision: number; progress?: unknown; pending?: Pending };

export function UnitRunner({ code }: { code: string }) {
  const storageKey = `unit:1:${code.toUpperCase()}`;
  const [access, setAccess] = React.useState<UnitAccess>();
  const [admission, setAdmission] = React.useState<UnitAdmission>();
  const [local, setLocal] = React.useState<LocalRun>();
  const [recovered, setRecovered] = React.useState<LocalRun>();
  const [preparing, setPreparing] = React.useState(false);
  const [error, setError] = React.useState("");
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [conflict, setConflict] = React.useState(false);
  const current = React.useRef<LocalRun>();
  const token = React.useRef("");
  const completed = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>();
  const saving = React.useRef<Promise<void>>();
  const queue = React.useRef<Promise<void>>(Promise.resolve());
  const live = React.useRef(true);
  const operation = React.useRef(false);

  const persist = React.useCallback((value: LocalRun) => {
    current.current = value;
    try { localStorage.setItem(storageKey, JSON.stringify(value)); }
    catch { if (live.current) setNote("Este navegador no conserva el borrador. Mantén la página abierta hasta confirmar el guardado."); }
    if (live.current) setLocal({ ...value });
  }, [storageKey]);

  React.useEffect(() => {
    live.current = true;
    let active = true;
    (async () => {
      try {
        const found = await api<UnitAccess>("/api/participation/unit", { action: "resolve", code });
        const renderer = getUnit(found.session.unitId, found.session.versionId);
        if (await sha256Hex(canonical(found.definition)) !== found.session.contentHash || await sha256Hex(canonical(renderer.definition)) !== found.session.contentHash) throw new Error("La versión de la historia no coincide. Avisa al docente.");
        if (!active) return; setAccess(found);
        let stored: LocalRun | undefined;
        try { stored = JSON.parse(localStorage.getItem(storageKey) ?? "null") ?? undefined; } catch { /* Start is still available without local storage. */ }
        if (!stored) return;
        setRecovered(stored);
      } catch (e) { if (active) setError(e instanceof Error ? e.message : "No se pudo abrir la unidad."); }
    })();
    return () => { active = false; live.current = false; if (timer.current) clearTimeout(timer.current); };
  }, [code, persist, storageKey]);

  async function continueRecovered() {
    if (!access || !recovered || operation.current) return;
    operation.current = true; setBusy(true); setError("");
    try {
      let stored = recovered;
      if (stored.schema !== 1 || stored.versionId !== access.session.versionId) throw new Error("El borrador corresponde a otra versión. Conserva sus datos y avisa al docente.");
      const resumed = await api<UnitAdmission>("/api/participation/unit", { action: "start", code, participantId: stored.participantId, resumeSecret: stored.resumeSecret });
      const finished = resumed.run.status === "completed";
      if (stored.pending?.operationId === resumed.run.lastOperationId) stored = { ...stored, revision: resumed.run.revision, pending: undefined };
      else if (stored.revision !== resumed.run.revision) { setConflict(true); setError("Hay un progreso más reciente en el servidor. Descarga tu borrador si lo necesitas antes de recuperarlo."); }
      const progress = getUnit(access.session.unitId, access.session.versionId).validateProgress(finished ? resumed.run.progress : stored.progress ?? resumed.run.progress, finished);
      token.current = resumed.token; completed.current = finished; setAdmission(resumed); persist({ ...stored, progress }); setRecovered(undefined);
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo abrir el recorrido. La copia se conserva."); }
    finally { setBusy(false); operation.current = false; }
  }

  async function start() {
    if (!access || operation.current) return;
    operation.current = true; setBusy(true); setError("");
    try {
      const draft: LocalRun = current.current ?? { schema: 1, versionId: access.session.versionId, participantId: randomHex(16), resumeSecret: randomHex(32), revision: 0 };
      persist(draft);
      const admitted = await api<UnitAdmission>("/api/participation/unit", { action: "start", code, participantId: draft.participantId, resumeSecret: draft.resumeSecret });
      token.current = admitted.token; setAdmission(admitted); persist({ ...draft, progress: admitted.run.progress, revision: admitted.run.revision });
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo iniciar. Reintenta con el mismo acceso."); }
    finally { setBusy(false); operation.current = false; }
  }

  const savePending = React.useCallback(async () => {
    if (saving.current) return saving.current;
    const draft = current.current;
    if (!draft?.pending) return;
    const pending = draft.pending;
    const work = (async () => {
      setNote("Guardando avance…");
      let result: UnitSave;
      try {
        try { result = await api<UnitSave>("/api/participation/unit", { action: "save", token: token.current, data: pending }); }
        catch (e) {
          if (!(e instanceof AppError) || e.code !== "authorization") throw e;
          const resumed = await api<UnitAdmission>("/api/participation/unit", { action: "resume", code, participantId: draft.participantId, resumeSecret: draft.resumeSecret });
          token.current = resumed.token;
          result = await api<UnitSave>("/api/participation/unit", { action: "save", token: resumed.token, data: pending });
        }
      } catch (e) { if (e instanceof AppError && e.code === "conflict") setConflict(true); throw e; }
      if (result.participantId !== draft.participantId || result.revision !== pending.revision + 1) throw new Error("Falta una confirmación válida. Conserva el borrador y reintenta.");
      completed.current = result.status === "completed";
      persist({ ...current.current!, revision: result.revision, pending: undefined, ...(completed.current ? { progress: result.progress } : {}) });
      setError(""); setNote(completed.current ? "Recorrido recibido y finalizado." : "Avance guardado en el servidor.");
    })();
    saving.current = work;
    try { await work; } finally { saving.current = undefined; }
  }, [code, persist]);

  const flush = React.useCallback((complete = false) => {
    const work = queue.current.catch(() => {}).then(async () => {
      if (current.current?.pending) await savePending();
      if (completed.current || !current.current?.progress) return;
      const draft = current.current;
      persist({ ...draft, pending: { operationId: randomHex(16), revision: draft.revision, progress: draft.progress!, complete } });
      await savePending();
    });
    queue.current = work;
    return work;
  }, [persist, savePending]);

  const onProgressChange = React.useCallback((progress: unknown) => {
    if (!current.current || completed.current || current.current.pending?.complete || conflict) return;
    if (canonical(current.current.progress) === canonical(progress)) return;
    persist({ ...current.current, progress });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { void flush().catch(e => setError(e instanceof Error ? e.message : "El avance sigue pendiente. Reintenta.")); }, 1500);
  }, [conflict, flush, persist]);

  async function complete(progress: unknown) {
    if (timer.current) clearTimeout(timer.current);
    persist({ ...current.current!, progress });
    try { await flush(true); } catch (e) { setError(e instanceof Error ? e.message : "No se pudo confirmar la finalización."); throw e; }
    return "El servidor confirmó tu recorrido. Gracias por participar.";
  }
  async function confirmPending() {
    if (operation.current) return;
    operation.current = true; setBusy(true);
    try { await savePending(); }
    catch (e) { setError(e instanceof Error ? e.message : "No pudimos confirmar el envío. Reintenta."); }
    finally { setBusy(false); operation.current = false; }
  }
  async function recoverServer() {
    if (!current.current || operation.current) return;
    operation.current = true; setBusy(true);
    if (timer.current) clearTimeout(timer.current);
    try {
      await queue.current.catch(() => {});
      const draft = current.current;
      const latest = await api<UnitAdmission>("/api/participation/unit", { action: "resume", code, participantId: draft.participantId, resumeSecret: draft.resumeSecret });
      token.current = latest.token; completed.current = latest.run.status === "completed";
      persist({ ...draft, revision: latest.run.revision, progress: latest.run.progress, pending: undefined });
      setAdmission(latest); setConflict(false); setError(""); setNote("Recuperamos el último avance guardado.");
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo recuperar el avance. Tu borrador se conserva."); }
    finally { setBusy(false); operation.current = false; }
  }
  function reset(): boolean {
    if (timer.current) clearTimeout(timer.current);
    try { localStorage.removeItem(storageKey); }
    catch { setError("No se pudo borrar el acceso local. Borra los datos de este sitio antes de compartir el equipo."); return false; }
    current.current = undefined; token.current = ""; completed.current = false; setLocal(undefined); setRecovered(undefined); setPreparing(false); setAdmission(undefined); setConflict(false); setNote(""); setError("");
    return true;
  }

  if (!access) return <Card><H1>Unidad didáctica</H1>{error ? <><p role="alert">{error}</p><Button onClick={() => window.location.reload()}>Reintentar acceso</Button></> : <p role="status">Cargando actividad…</p>}<Link href="/participar" className="platform-link">Volver al acceso</Link></Card>;
  const Experience = getUnitExperience(access.session.versionId);
  if (!Experience) return <Card>Esta versión de la unidad no está disponible. Avisa al docente.</Card>;
  if (recovered || preparing) return <LocalDraftRecovery title="Hay un recorrido guardado en este equipo" continueLabel="Continuar mi recorrido" pending={!!(recovered?.pending ?? local?.pending)} busy={busy} error={error} onContinue={preparing ? () => setPreparing(false) : continueRecovered} onDiscard={async () => { await queue.current.catch(() => {}); return reset(); }} />;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 print:hidden"><Link href="/participar" className="platform-link text-blue-800">← Volver al acceso</Link><p className="text-sm">{access.session.label}</p>{admission ? <Button variant="ghost" disabled={busy} onClick={() => { if (timer.current) clearTimeout(timer.current); setPreparing(true); }}>Preparar este equipo para otra persona</Button> : null}</div>
    {error ? <p role="alert" className="rounded-xl bg-amber-50 p-4">{error}</p> : null}
    {note ? <p role="status" className="rounded-xl bg-blue-50 p-3 text-sm print:hidden">{note}</p> : null}
    {conflict && admission ? <Card className="space-y-3"><p>Conservamos el borrador de este dispositivo.</p><Button onClick={() => { const blob = new Blob([JSON.stringify(current.current?.progress, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "borrador-unidad.json"; link.click(); URL.revokeObjectURL(url); }}>Descargar mi borrador</Button><Button variant="ghost" disabled={busy} onClick={() => void recoverServer()}>Continuar desde el servidor</Button></Card>
      : local?.pending?.complete ? <Card className="space-y-3"><H1>Finalización pendiente de confirmación</H1><p>Tu recorrido está conservado. Confirma el mismo envío para evitar duplicarlo.</p><Button disabled={busy} onClick={() => void confirmPending()}>Confirmar finalización pendiente</Button></Card>
      : admission && local?.progress ? <><Experience key={`${local.participantId}:${completed.current ? "completed" : "active"}:${conflict}`} initial={local.progress} completed={completed.current} onProgressChange={onProgressChange} onComplete={complete} onReset={reset} />{!completed.current ? <div className="flex flex-wrap gap-3 print:hidden"><Button disabled={busy} onClick={() => { setBusy(true); void flush().catch(e => setError(e instanceof Error ? e.message : "No se pudo guardar.")).finally(() => setBusy(false)); }}>Guardar avance ahora</Button><p className="text-sm">Usa un código o seudónimo propio de esta unidad. Evita nombres y datos personales.</p></div> : null}</>
      : <Card className="space-y-4"><H1>{access.definition.title}</H1><p>{access.definition.description}</p><p>Tu recorrido se guarda con un acceso propio en este dispositivo. Usa un código o seudónimo distinto al de las encuestas y los instrumentos pre/post.</p>{access.session.isOpen ? <Button disabled={busy} onClick={() => void start()}>Comenzar unidad</Button> : <p role="status">Esta sesión de unidad está cerrada.</p>}</Card>}
  </div>;
}
