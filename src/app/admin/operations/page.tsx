"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, Divider, H1, H2, Label } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import type { SessionDoc, SubmissionDoc } from "@/lib/types";

function formatTs(ts: any) {
  const d = ts?.toDate?.() ?? (typeof ts === "string" ? new Date(ts) : null);
  if (!d || Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
}

function fmt(n: number | null | undefined, digits = 1) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

type OperationRow = {
  sid: string;
  label: string;
  cycle: string;
  mode: string;
  cdecVersion: string;
  isOpen: string;
  expectedParticipants: number | "";
  submissions: number;
  progressPct: number | null;
  qualityFlagged: number;
  kioskWarnings: number;
  avgDurationMin: number | null;
  allowLateOfflineSubmissions: string;
  lateSubmissionUntil: string;
  createdAt: string;
};

export default function OperationsPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <Inner />
    </AuthGate>
  );
}

function Inner() {
  const { grant } = useAuth();
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const grantedInstOptions = grant?.institutionIds ?? [];
  const [instOptions, setInstOptions] = React.useState<string[]>(grantedInstOptions);
  const [instId, setInstId] = React.useState(grantedInstOptions[0] ?? "");
  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [subs, setSubs] = React.useState<SubmissionDoc[]>([]);
  const [note, setNote] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      if (isSuper) {
        const snap = await getDocs(collection(db, "institutions"));
        const ids = snap.docs.map((d) => d.id).sort((a, b) => a.localeCompare(b));
        setInstOptions(ids);
        if (!instId && ids.length) setInstId(ids[0]!);
      } else {
        setInstOptions(grantedInstOptions);
        if (!instId && grantedInstOptions.length) setInstId(grantedInstOptions[0]!);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuper, grantedInstOptions.join("|")]);

  const load = async () => {
    if (!instId) return;
    setNote("Cargando seguimiento operativo…");
    const sessionSnap = await getDocs(query(collection(db, "institutions", instId, "sessions"), orderBy("createdAt", "desc")));
    setSessions(sessionSnap.docs.map((d) => d.data() as SessionDoc));
    const subSnap = await getDocs(query(collection(db, "institutions", instId, "submissions")));
    setSubs(subSnap.docs.map((d) => d.data() as SubmissionDoc));
    setNote(null);
  };

  React.useEffect(() => {
    if (instId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instId]);

  const rows: OperationRow[] = React.useMemo(() => {
    return sessions.map((s) => {
      const ss = subs.filter((sub) => sub.sid === s.sid);
      const expected = typeof s.expectedParticipants === "number" && s.expectedParticipants > 0 ? s.expectedParticipants : null;
      const flagged = ss.filter((sub) => Object.values(sub.meta?.qualityFlags ?? {}).some(Boolean)).length;
      const kioskWarnings = ss.reduce((a, sub) => a + (sub.meta?.kioskExitWarnings ?? 0), 0);
      const durations = ss
        .map((sub) => Number(sub.meta?.durationsMs?.total ?? 0))
        .filter((n) => Number.isFinite(n) && n > 0);
      const avgDurationMin = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length / 60000 : null;
      return {
        sid: s.sid,
        label: s.label ?? "",
        cycle: s.cycle,
        mode: s.mode,
        cdecVersion: s.cdecVersion,
        isOpen: s.isOpen ? "abierta" : "cerrada",
        expectedParticipants: expected ?? "",
        submissions: ss.length,
        progressPct: expected ? ss.length / expected : null,
        qualityFlagged: flagged,
        kioskWarnings,
        avgDurationMin,
        allowLateOfflineSubmissions: s.allowLateOfflineSubmissions ? "sí" : "no",
        lateSubmissionUntil: formatTs(s.lateSubmissionUntil),
        createdAt: formatTs(s.createdAt),
      };
    });
  }, [sessions, subs]);

  const totals = {
    sessions: rows.length,
    open: sessions.filter((s) => s.isOpen).length,
    submissions: subs.length,
    flagged: subs.filter((sub) => Object.values(sub.meta?.qualityFlags ?? {}).some(Boolean)).length,
  };

  const exportRows = () => {
    downloadText(`seguimiento_operativo_${instId}.csv`, toCsv(rows), "text/csv");
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Seguimiento operativo de sesiones</H1>
        <p className="mt-2 text-sm text-slate-700">
          Vista agregada para aplicación escolar: sesiones abiertas/cerradas, envíos recibidos, avance frente al número esperado, banderas de calidad y duración promedio.
        </p>
        <p className="mt-2 text-xs text-slate-600">No muestra nombres ni identifica estudiantes. Solo usa conteos y metadatos anónimos.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link className="underline text-sm font-medium" href="/admin">Panel docente</Link>
          <Link className="underline text-sm font-medium" href="/admin/dashboard">Dashboard</Link>
          <Link className="underline text-sm font-medium" href="/admin/analysis">Análisis</Link>
          <Link className="underline text-sm font-medium" href="/admin/reports">Reportes</Link>
        </div>
      </Card>

      <Card>
        <H2>Institución</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>Institución</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instId} onChange={(e) => setInstId(e.target.value)}>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={load}>Recargar</Button>
          <Button variant="ghost" onClick={exportRows} disabled={!rows.length}>Exportar seguimiento CSV</Button>
        </div>
        {note ? <p className="mt-2 text-sm text-slate-600">{note}</p> : null}
      </Card>

      <Card>
        <H2>Resumen</H2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>Sesiones: {totals.sessions}</Badge>
          <Badge>Abiertas: {totals.open}</Badge>
          <Badge>Envíos: {totals.submissions}</Badge>
          <Badge>Con banderas: {totals.flagged}</Badge>
        </div>
      </Card>

      <Card>
        <H2>Sesiones</H2>
        <Divider />
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.sid} className="rounded-2xl border border-slate-200 p-4">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <div className="text-sm font-bold">{r.sid}{r.label ? ` — ${r.label}` : ""}</div>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs">
                    <Badge>{r.isOpen}</Badge>
                    <Badge>ciclo {r.cycle}</Badge>
                    <Badge>{r.mode}</Badge>
                    <Badge>{r.cdecVersion}</Badge>
                    <Badge>creada: {r.createdAt}</Badge>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge>Envíos: {r.submissions}</Badge>
                  <Badge>Esperados: {r.expectedParticipants || "—"}</Badge>
                  <Badge>Avance: {r.progressPct === null ? "—" : `${fmt(r.progressPct * 100, 1)}%`}</Badge>
                  <Badge>Banderas: {r.qualityFlagged}</Badge>
                  <Badge>Salidas kiosko: {r.kioskWarnings}</Badge>
                  <Badge>Duración prom.: {fmt(r.avgDurationMin, 1)} min</Badge>
                </div>
              </div>
              <div className="mt-2 text-xs text-slate-600">
                Recepción tardía offline: {r.allowLateOfflineSubmissions}. Hasta: {r.lateSubmissionUntil}
              </div>
            </div>
          ))}
          {!rows.length ? <p className="text-sm text-slate-600">No hay sesiones cargadas.</p> : null}
        </div>
      </Card>
    </main>
  );
}
