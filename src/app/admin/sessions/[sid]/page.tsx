"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { collection, doc, getDoc, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate } from "@/components/auth";
import { Card, H1, H2, Button, Badge } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import type { SessionDoc, SubmissionDoc } from "@/lib/types";
import { getInstrumentSnapshot, InstrumentSnapshotDoc } from "@/lib/instrumentSnapshots";

export default function SessionSubmissionsPage({ params }: { params: { sid: string } }) {
  return (
    <AuthGate requireRoles={["teacher","superadmin"]}>
      <Inner sid={params.sid} />
    </AuthGate>
  );
}

function Inner({ sid }: { sid: string }) {
  const sp = useSearchParams();
  const inst = sp.get("inst") ?? "";
  const [rows, setRows] = React.useState<SubmissionDoc[]>([]);
  const [session, setSession] = React.useState<SessionDoc | null>(null);
  const [snapshot, setSnapshot] = React.useState<InstrumentSnapshotDoc | null>(null);
  const [note, setNote] = React.useState<string | null>(null);

  const load = async () => {
    if (!inst) return;
    const [sessionSnap, submissionsSnap] = await Promise.all([
      getDoc(doc(db, "institutions", inst, "sessions", sid)),
      getDocs(query(collection(db, "institutions", inst, "submissions"), orderBy("createdAt", "desc"))),
    ]);
    const sessionDoc = sessionSnap.exists() ? (sessionSnap.data() as SessionDoc) : null;
    setSession(sessionDoc);
    const frozen = sessionDoc?.instrumentSnapshotId
      ? await getInstrumentSnapshot(inst, sid, sessionDoc.instrumentSnapshotId)
      : null;
    setSnapshot(frozen);
    const list = submissionsSnap.docs.map(d => d.data() as SubmissionDoc).filter(s => s.sid === sid);
    setRows(list);
  };

  React.useEffect(() => { load(); }, [inst, sid]);

  const exportCsv = () => {
    const flat = rows.map(r => ({
      attemptId: r.attemptId,
      anonId: r.anonId,
      sid: r.sid,
      instId: r.instId,
      cycle: r.cycle,
      mode: r.mode,
      form: r.dilemmaForm,
      cdecVersion: r.cdecVersion,
      createdAt: (r as any).createdAt?.toDate?.()?.toISOString?.() ?? "",
      deviceId: r.deviceId
    }));
    downloadText(`submissions_${inst}_${sid}.csv`, toCsv(flat), "text/csv");
  };

  const exportJson = () => {
    downloadText(`submissions_${inst}_${sid}.json`, JSON.stringify(rows, null, 2), "application/json");
  };

  const exportSnapshot = () => {
    if (!snapshot) return;
    downloadText(`instrument_snapshot_${inst}_${sid}.json`, JSON.stringify(snapshot, null, 2), "application/json");
  };

  const exportReadiness = () => {
    if (!session?.readinessSnapshot) return;
    downloadText(`readiness_${inst}_${sid}.json`, JSON.stringify(session.readinessSnapshot, null, 2), "application/json");
  };

  const exportEthics = () => {
    if (!(session as any)?.ethicsControl) return;
    downloadText(`control_etico_${inst}_${sid}.json`, JSON.stringify((session as any).ethicsControl, null, 2), "application/json");
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Envíos</H1>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <Badge>Institución: {inst || "—"}</Badge>
          <Badge>SID: {sid}</Badge>
          <Badge>Total: {rows.length}</Badge>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="ghost" onClick={load}>Recargar</Button>
          <Button onClick={exportCsv} disabled={!rows.length}>Export CSV (metadatos)</Button>
          <Button onClick={exportJson} disabled={!rows.length}>Export JSON (completo)</Button>
          <Button variant="ghost" onClick={exportSnapshot} disabled={!snapshot}>Export snapshot instrumento</Button>
          <Button variant="ghost" onClick={exportReadiness} disabled={!session?.readinessSnapshot}>Export alistamiento</Button>
          <Button variant="ghost" onClick={exportEthics} disabled={!(session as any)?.ethicsControl}>Export control ético</Button>
          <Link className="inline-flex" href="/admin"><Button variant="ghost">Volver</Button></Link>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          Nota: El JSON incluye el payload completo disponible. PCDE puede aparecer solo en sesiones antiguas o reservadas; no forma parte visible del alcance actual de tesis.
        </p>
      </Card>

      <Card>
        <H2>Instrumento aplicado congelado</H2>
        {snapshot ? (
          <div className="mt-3 space-y-3 text-sm text-slate-700">
            <div className="flex flex-wrap gap-2">
              <Badge>Snapshot: {snapshot.id}</Badge>
              <Badge>Hash: {snapshot.hash.slice(0, 16)}…</Badge>
              <Badge>Umbral: {snapshot.validationThreshold}%</Badge>
              <Badge>CDEC: {snapshot.itemCounts.cdec}</Badge>
              <Badge>Dilemas: {snapshot.itemCounts.dilemmas}</Badge>
              <Badge>PCDE: {snapshot.itemCounts.pcde}</Badge>
            </div>
            <p>
              Este snapshot conserva los ítems exactos que vio el estudiante. Si después cambias preguntas,
              validaciones o umbrales, esta sesión mantiene su instrumento aplicado para trazabilidad metodológica.
            </p>
            {snapshot.notes?.length ? (
              <ul className="list-disc pl-5 text-xs text-amber-800">
                {snapshot.notes.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            ) : null}
          </div>
        ) : (
          <p className="mt-3 text-sm text-amber-800">
            Esta sesión no tiene snapshot congelado. Probablemente fue creada antes de la versión 1.8.0.
          </p>
        )}
      </Card>



      <Card>
        <H2>Alistamiento registrado al crear la sesión</H2>
        {session?.readinessSnapshot ? (
          <div className="mt-3 space-y-3 text-sm text-slate-700">
            <div className="flex flex-wrap gap-2">
              <Badge>Estado: {session.readinessSnapshot.status}</Badge>
              <Badge>Umbral: {session.readinessSnapshot.threshold}%</Badge>
              <Badge>CDEC: {session.readinessSnapshot.cdecCount}</Badge>
              <Badge>Dilemas: {session.readinessSnapshot.dilemmaCount}</Badge>
              <Badge>PCDE reservado: {session.readinessSnapshot.pcdeCount}</Badge>
              <Badge>Alertas: {session.readinessSnapshot.warningCount ?? 0}</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">Fuente CDEC: <strong>{session.readinessSnapshot.source?.cdec ?? "—"}</strong></div>
              <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">Fuente dilemas: <strong>{session.readinessSnapshot.source?.dilemmas ?? "—"}</strong></div>
              <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">Fuente PCDE: <strong>{session.readinessSnapshot.source?.pcde ?? "—"}</strong></div>
            </div>
            <p className="text-xs text-slate-600">
              Este registro permite documentar que, antes de aplicar, se verificó el estado del instrumento, el umbral de validación y la cantidad de ítems visibles. En sesiones antiguas puede no aparecer.
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-amber-800">
            Esta sesión no tiene alistamiento registrado. Probablemente fue creada antes de la versión 1.13.0.
          </p>
        )}
      </Card>

      <Card>
        <H2>Control ético/documental</H2>
        {(session as any)?.ethicsControl ? (
          <div className="mt-3 space-y-3 text-sm text-slate-700">
            <div className="flex flex-wrap gap-2">
              <Badge>{(session as any).ethicsControl.requireBeforeStart ? "ética exigida" : "ética no bloqueante"}</Badge>
              <Badge>{(session as any).ethicsControl.applicationEnabled ? "habilitada" : "pendiente"}</Badge>
              <Badge>autorización: {(session as any).ethicsControl.institutionalAuthorizationStatus ?? "pendiente"}</Badge>
              <Badge>consentimientos: {(session as any).ethicsControl.consentReceived ?? 0}/{(session as any).ethicsControl.consentExpected ?? "—"}</Badge>
              <Badge>asentimientos: {(session as any).ethicsControl.assentReceived ?? 0}/{(session as any).ethicsControl.assentExpected ?? "—"}</Badge>
            </div>
            <p className="text-xs text-slate-600">
              Este registro usa solo conteos agregados y estados documentales. No debe contener nombres, correos, teléfonos, fotos ni documentos de estudiantes o acudientes.
            </p>
            <div className="flex flex-wrap gap-2 print:hidden">
              <Link className="inline-flex" href="/admin/ethics"><Button variant="ghost">Editar control ético</Button></Link>
            </div>
          </div>
        ) : (
          <div className="mt-3 text-sm text-amber-800">
            Esta sesión todavía no tiene control ético/documental registrado. Puedes crearlo desde <Link className="underline" href="/admin/ethics">/admin/ethics</Link>.
          </div>
        )}
      </Card>

      <Card>
        <H2>Vista rápida</H2>
        <div className="mt-3 space-y-2">
          {rows.slice(0, 20).map(r => (
            <div key={r.attemptId} className="rounded-xl border border-slate-200 p-3">
              <div className="text-sm font-semibold">{r.anonId} <span className="text-slate-500 font-normal">({r.attemptId})</span></div>
              <div className="mt-1 flex flex-wrap gap-2 text-xs">
                <Badge>{r.mode}</Badge>
                <Badge>ciclo {r.cycle}</Badge>
                <Badge>forma {r.dilemmaForm}</Badge>
                <Badge>{r.cdecVersion}</Badge>
              </div>
            </div>
          ))}
          {!rows.length ? <p className="text-sm text-slate-600">No hay envíos aún.</p> : null}
        </div>
      </Card>
    </main>
  );
}
