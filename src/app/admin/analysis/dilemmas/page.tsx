"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, Divider, H1, H2, Label } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import type { DilemmaForm, SessionDoc, SubmissionDoc } from "@/lib/types";
import {
  buildDilemmaItemSummary,
  buildDilemmaResponseRows,
  buildDilemmaSignalSummary,
} from "@/lib/analytics";

function fmt(n: number | null | undefined, digits = 2) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

export default function DilemmaAnalysisPage() {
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
  const [sid, setSid] = React.useState("all");
  const [cycle, setCycle] = React.useState<"all" | "23" | "45">("45");
  const [form, setForm] = React.useState<"all" | DilemmaForm>("all");
  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [subs, setSubs] = React.useState<SubmissionDoc[]>([]);
  const [loaded, setLoaded] = React.useState(false);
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
    setNote("Cargando respuestas de dilemas…");
    const sessionsSnap = await getDocs(query(collection(db, "institutions", instId, "sessions"), orderBy("createdAt", "desc")));
    const sessionList = sessionsSnap.docs.map((d) => d.data() as SessionDoc);
    setSessions(sessionList);

    const ref = collection(db, "institutions", instId, "submissions");
    const constraints = [] as any[];
    if (sid !== "all") constraints.push(where("sid", "==", sid));
    if (cycle !== "all") constraints.push(where("cycle", "==", cycle));
    if (form !== "all") constraints.push(where("dilemmaForm", "==", form));
    const snap = await getDocs(constraints.length ? query(ref, ...constraints) : query(ref));
    setSubs(snap.docs.map((d) => d.data() as SubmissionDoc));
    setLoaded(true);
    setNote(null);
  };

  React.useEffect(() => {
    if (instId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instId]);

  const rows = React.useMemo(() => buildDilemmaResponseRows(subs, cycle, form), [subs, cycle, form]);
  const signalSummary = React.useMemo(() => buildDilemmaSignalSummary(rows), [rows]);
  const itemSummary = React.useMemo(() => buildDilemmaItemSummary(rows), [rows]);
  const answeredRows = rows.filter((r) => r.wordCount > 0);
  const avgWords = answeredRows.length
    ? answeredRows.reduce((a, r) => a + r.wordCount, 0) / answeredRows.length
    : null;

  const exportResponses = () => {
    downloadText(`dilemas_respuestas_${instId}_${sid}_${cycle}_${form}.csv`, toCsv(rows), "text/csv");
  };
  const exportSummary = () => {
    downloadText(`dilemas_resumen_${instId}_${sid}_${cycle}_${form}.csv`, toCsv(itemSummary), "text/csv");
  };
  const exportSignals = () => {
    downloadText(`dilemas_senales_${instId}_${sid}_${cycle}_${form}.csv`, toCsv(signalSummary), "text/csv");
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Análisis de dilemas ético-convivenciales</H1>
        <p className="mt-2 text-sm text-slate-700">
          Revisa respuestas abiertas anónimas, extensión de las respuestas y señales exploratorias de empatía, ayuda, reparación, privacidad, autocontrol, no difusión y diálogo.
        </p>
        <p className="mt-2 text-xs text-amber-800">
          Nota metodológica: las señales son una ayuda por palabras clave para exploración inicial. No reemplazan la codificación docente ni la rúbrica cualitativa.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link className="underline text-sm font-medium" href="/admin/analysis">Centro de análisis</Link>
          <Link className="underline text-sm font-medium" href="/admin/dashboard">Dashboard</Link>
          <Link className="underline text-sm font-medium" href="/admin/reports">Reportes</Link>
          <Link className="underline text-sm font-medium" href="/admin/analysis/dilemmas/coding">Codificación manual con rúbrica</Link>
        </div>
      </Card>

      <Card>
        <H2>Filtros</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <Label>Institución</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instId} onChange={(e) => setInstId(e.target.value)}>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <Label>Sesión</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={sid} onChange={(e) => setSid(e.target.value)}>
              <option value="all">Todas</option>
              {sessions.map((s) => <option key={s.sid} value={s.sid}>{s.sid}{s.label ? ` — ${s.label}` : ""}</option>)}
            </select>
          </div>
          <div>
            <Label>Ciclo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={cycle} onChange={(e) => setCycle(e.target.value as any)}>
              <option value="all">Todos</option>
              <option value="23">2º–3º</option>
              <option value="45">4º–5º</option>
            </select>
          </div>
          <div>
            <Label>Forma</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={form} onChange={(e) => setForm(e.target.value as any)}>
              <option value="all">Todas</option>
              <option value="A">A</option>
              <option value="B">B</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={load}>Cargar</Button>
          <Button variant="ghost" onClick={exportResponses} disabled={!rows.length}>Exportar respuestas CSV</Button>
          <Button variant="ghost" onClick={exportSummary} disabled={!itemSummary.length}>Exportar resumen CSV</Button>
          <Button variant="ghost" onClick={exportSignals} disabled={!signalSummary.length}>Exportar señales CSV</Button>
          <Link href="/admin/analysis/dilemmas/coding"><Button variant="ghost">Abrir codificación manual</Button></Link>
        </div>
        {note ? <p className="mt-2 text-sm text-slate-600">{note}</p> : null}
      </Card>

      <Card>
        <H2>Resumen general</H2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Badge>Envíos con dilemas: {subs.filter((s) => !!s.payload?.dilemmas).length}</Badge>
          <Badge>Filas pregunta-respuesta: {rows.length}</Badge>
          <Badge>Respuestas contestadas: {answeredRows.length}</Badge>
          <Badge>Promedio palabras: {fmt(avgWords, 1)}</Badge>
          <Badge>Dilemas distintos: {itemSummary.length}</Badge>
        </div>
      </Card>

      <Card>
        <H2>Señales exploratorias detectadas</H2>
        <p className="mt-2 text-xs text-slate-600">Cuenta cuántas respuestas contienen palabras o expresiones asociadas a cada señal. Una respuesta puede tener varias señales.</p>
        <Divider />
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={signalSummary.map((r) => ({ ...r, short: r.label.split(" /")[0] }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="short" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip formatter={(value: any) => [value, "Respuestas"]} />
              <Bar dataKey="nResponses" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
          {signalSummary.map((r) => (
            <div key={r.signal} className="rounded-xl border border-slate-200 p-3 text-sm">
              <b>{r.label}</b>
              <div className="mt-1 text-xs text-slate-600">{r.nResponses} respuestas · {fmt(r.pctResponses * 100, 1)}%</div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <H2>Resumen por dilema</H2>
        <Divider />
        <div className="space-y-2">
          {itemSummary.map((r) => (
            <div key={r.dilemmaId} className="rounded-xl border border-slate-200 p-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <div className="text-sm font-bold">{r.dilemmaId} — {r.dilemmaTitle}</div>
                  <div className="mt-1 text-xs text-slate-600">{r.block}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge>Participantes: {r.uniqueAnon}</Badge>
                  <Badge>Prom. palabras: {fmt(r.avgWords, 1)}</Badge>
                  <Badge>Códigos: {r.suggestedCodes || "—"}</Badge>
                </div>
              </div>
              <div className="mt-2 text-xs text-slate-700"><b>Señales frecuentes:</b> {r.detectedSignals || "—"}</div>
            </div>
          ))}
          {loaded && !itemSummary.length ? <p className="text-sm text-slate-600">No hay respuestas de dilemas con estos filtros.</p> : null}
        </div>
      </Card>

      <Card>
        <H2>Muestra de respuestas anónimas</H2>
        <p className="mt-2 text-xs text-slate-600">Vista limitada para lectura rápida. Exporta CSV para revisar todo el corpus.</p>
        <Divider />
        <div className="space-y-3">
          {rows.filter((r) => r.wordCount > 0).slice(0, 25).map((r, i) => (
            <div key={`${r.sid}-${r.anonId}-${r.dilemmaId}-${r.questionKey}-${i}`} className="rounded-xl border border-slate-200 p-3">
              <div className="flex flex-wrap gap-2 text-xs"><Badge>{r.sid}</Badge><Badge>{r.mode}</Badge><Badge>{r.dilemmaId}</Badge><Badge>{r.questionKey}</Badge><Badge>{r.wordCount} palabras</Badge></div>
              <div className="mt-2 text-xs text-slate-600">{r.questionText}</div>
              <p className="mt-2 text-sm text-slate-800 whitespace-pre-wrap">{r.response}</p>
              <div className="mt-2 text-xs text-slate-600"><b>Señales:</b> {r.detectedSignalLabels || "—"}</div>
            </div>
          ))}
        </div>
      </Card>
    </main>
  );
}
