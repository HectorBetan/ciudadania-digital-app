"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2, Button, Badge, Divider } from "@/components/ui";
import { downloadText } from "@/lib/csv";
import { listInstrumentItems } from "@/lib/instruments";
import { buildExpertProgressSummary, type ExpertProgressSummary, type ExpertReviewDoc } from "@/lib/expertProgress";
import { PCDE_RESERVED_NOTE } from "@/lib/researchConfig";

export default function ExpertProgressPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <Inner />
    </AuthGate>
  );
}

function percentTone(percent: number) {
  if (percent >= 100) return "text-emerald-700";
  if (percent >= 60) return "text-amber-700";
  return "text-slate-700";
}

function Inner() {
  const { grant } = useAuth();
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const grantedInstOptions = grant?.institutionIds ?? [];
  const [instOptions, setInstOptions] = React.useState<string[]>(grantedInstOptions);
  const [instId, setInstId] = React.useState(grantedInstOptions[0] ?? "");
  const [summaries, setSummaries] = React.useState<ExpertProgressSummary[]>([]);
  const [loading, setLoading] = React.useState(false);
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

  const loadProgress = React.useCallback(async () => {
    if (!instId) return;
    setLoading(true);
    setNote(null);
    try {
      const [items, reviewsSnap] = await Promise.all([
        listInstrumentItems(instId),
        getDocs(collection(db, "institutions", instId, "expert_reviews")),
      ]);
      const reviews = reviewsSnap.docs.map((d) => d.data() as ExpertReviewDoc);
      const emails = Array.from(new Set(reviews.map((r) => r.expertEmail?.toLowerCase()).filter(Boolean) as string[])).sort((a, b) => a.localeCompare(b));
      const rows = emails.map((email) => buildExpertProgressSummary({
        instId,
        expertEmail: email,
        items,
        reviews: reviews.filter((r) => r.expertEmail?.toLowerCase() === email),
        includeReserved: false,
      })).sort((a, b) => b.percent - a.percent || a.expertEmail.localeCompare(b.expertEmail));
      setSummaries(rows);
    } catch (err) {
      console.error(err);
      setNote("No se pudo cargar el avance de expertos. Revisa permisos, banco dinámico y reglas de Firestore.");
    } finally {
      setLoading(false);
    }
  }, [instId]);

  React.useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const exportCsv = () => {
    const header = ["institucion", "experto", "avance_pct", "revisados", "total", "pendientes", "puntajes_bajos", "comentarios"];
    const lines = summaries.map((row) => [
      row.instId,
      row.expertEmail,
      row.percent,
      row.reviewedItems,
      row.totalItems,
      row.pendingItems,
      row.lowScores,
      row.withComments,
    ].map((value) => JSON.stringify(value ?? "")).join(","));
    downloadText(`avance_expertos_${instId}.csv`, [header.join(","), ...lines].join("\n"), "text/csv;charset=utf-8");
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Seguimiento de expertos</H1>
        <p className="mt-2 text-sm text-slate-700">
          Monitorea el avance de las revisiones expertas por institución. Este panel se construye a partir de las revisiones guardadas en <code className="text-xs">expert_reviews</code>; si un experto ya fue creado pero todavía no ha calificado ningún ítem, puede no aparecer hasta registrar su primera revisión.
        </p>
        <p className="mt-2 text-xs text-slate-600">{PCDE_RESERVED_NOTE}</p>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <H2>Institución</H2>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instId} onChange={(e) => setInstId(e.target.value)}>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <Button onClick={loadProgress} disabled={loading || !instId}>{loading ? "Cargando…" : "Actualizar"}</Button>
            <Button variant="ghost" onClick={exportCsv} disabled={!summaries.length}>Exportar CSV</Button>
            <Link href="/admin/institutions"><Button variant="ghost">Crear expertos</Button></Link>
          </div>
        </div>
        {note ? <p className="mt-3 text-sm text-amber-700">{note}</p> : null}
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <H2>Avance por experto</H2>
          <Badge>{summaries.length} experto(s) con revisiones</Badge>
        </div>
        <Divider />
        {loading ? <p className="text-sm text-slate-600">Cargando…</p> : null}
        {!loading && !summaries.length ? (
          <p className="text-sm text-slate-600">Todavía no hay revisiones expertas registradas para esta institución.</p>
        ) : null}
        <div className="space-y-3">
          {summaries.map((summary) => (
            <div key={summary.expertEmail} className="rounded-2xl border border-slate-200 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900">{summary.expertEmail}</div>
                  <div className="mt-1 text-xs text-slate-600">
                    {summary.reviewedItems}/{summary.totalItems} revisados · {summary.pendingItems} pendientes · {summary.withComments} comentarios · {summary.lowScores} con puntajes bajos
                  </div>
                </div>
                <div className={`text-2xl font-bold ${percentTone(summary.percent)}`}>{summary.percent}%</div>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full bg-slate-700" style={{ width: `${Math.min(100, Math.max(0, summary.percent))}%` }} />
              </div>
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {summary.units.map((unit) => (
                  <div key={`${summary.expertEmail}_${unit.module}_${unit.cycle}`} className="rounded-xl border border-slate-100 p-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-800">{unit.label}</span>
                      <span>{unit.percent}%</span>
                    </div>
                    <div className="mt-1 text-slate-600">{unit.reviewed}/{unit.total} revisados · {unit.pending} pendientes</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </main>
  );
}
