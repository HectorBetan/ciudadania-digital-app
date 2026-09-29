"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, Divider, H1, H2, Label, ProgressBar, StatCard } from "@/components/ui";
import { loadExpertProgressSummary, type ExpertProgressSummary } from "@/lib/expertProgress";

export default function ExpertPage() {
  return (
    <AuthGate requireRoles={["expert", "superadmin", "teacher"]}>
      <Inner />
    </AuthGate>
  );
}

function percentClass(percent: number) {
  if (percent >= 100) return "bg-emerald-600";
  if (percent >= 60) return "bg-amber-500";
  return "bg-slate-400";
}

function Inner() {
  const { grant, user } = useAuth();
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const grantedInstOptions = grant?.institutionIds ?? [];
  const [instOptions, setInstOptions] = React.useState<string[]>(grantedInstOptions);
  const [instId, setInstId] = React.useState(grantedInstOptions[0] ?? "");
  const [summary, setSummary] = React.useState<ExpertProgressSummary | null>(null);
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
    if (!instId || !user?.email) {
      setSummary(null);
      return;
    }
    setLoading(true);
    setNote(null);
    try {
      const next = await loadExpertProgressSummary(instId, user.email, false);
      setSummary(next);
    } catch (err) {
      console.error(err);
      setSummary(null);
      setNote("No se pudo consultar tu avance. Reintenta; si continúa, avisa a la administración de tu institución.");
    } finally {
      setLoading(false);
    }
  }, [instId, user?.email]);

  React.useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const firstPending = summary?.units.find((unit) => unit.pending > 0 && unit.total > 0);

  return (
    <main className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <H1>Portal de expertos</H1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-700">
              Tu revisión ayuda a validar la claridad, pertinencia y representatividad del instrumento.
              Revisa los pendientes y guarda una valoración por criterio.
            </p>
          </div>
          {firstPending ? (
            <Link href={firstPending.hrefPending}><Button disabled={!instId}>Continuar revisión</Button></Link>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <Label htmlFor="expert-institution">Institución</Label>
            <select
              id="expert-institution"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={instId}
              onChange={(event) => setInstId(event.target.value)}
            >
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <H2>CDEC-P</H2>
            <p className="mt-1 text-xs leading-5 text-slate-600">Escala tipo Likert para ciudadanía digital.</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <H2>Dilemas</H2>
            <p className="mt-1 text-xs leading-5 text-slate-600">Situaciones ético-convivenciales para validar.</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="ghost" onClick={loadProgress} disabled={loading || !instId}>
            {loading ? "Actualizando..." : "Actualizar avance"}
          </Button>
          <Link href="/admin/cvi"><Button variant="ghost">Ver CVI</Button></Link>
          {(grant?.roles ?? []).some((role) => role === "teacher" || role === "superadmin") ? (
            <Link href="/admin/instruments"><Button variant="ghost">Banco de instrumento</Button></Link>
          ) : null}
        </div>

        {note ? <p role="alert" className="mt-3 text-sm text-amber-700">{note}</p> : null}
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <H2>Mi avance de revisión</H2>
          {summary ? <Badge>{summary.reviewedItems}/{summary.totalItems} revisados</Badge> : null}
        </div>
        <Divider />
        {!summary && !loading ? (
          <p className="text-sm text-slate-600">Selecciona tu institución. Si no hay preguntas disponibles, solicita a la administración que prepare el instrumento.</p>
        ) : null}
        {loading ? <p role="status" className="text-sm text-slate-600">Cargando avance…</p> : null}
        {summary ? (
          <>
            <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-4">
              <StatCard label="Avance global" value={`${summary.percent}%`} />
              <StatCard label="Pendientes" value={summary.pendingItems} />
              <StatCard label="Con puntajes bajos" value={summary.lowScores} />
              <StatCard label="Con comentario" value={summary.withComments} />
            </div>

            <div className="mt-4">
              <ProgressBar value={summary.percent} />
            </div>

            <div className="mt-4 space-y-3">
              {summary.units.map((unit) => (
                <div key={`${unit.module}_${unit.cycle}`} className="rounded-2xl border border-slate-200 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900">{unit.label}</div>
                      <div className="mt-1 text-xs text-slate-600">
                        {unit.reviewed}/{unit.total} revisados · {unit.pending} pendientes · {unit.withComments} comentarios
                      </div>
                    </div>
                    <Badge>{unit.percent}%</Badge>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full ${percentClass(unit.percent)}`} style={{ width: `${Math.min(100, Math.max(0, unit.percent))}%` }} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={unit.hrefPending}><Button variant="ghost" disabled={!unit.pending}>Pendientes</Button></Link>
                    <Link href={unit.hrefCompleted}><Button variant="ghost" disabled={!unit.reviewed}>Revisados</Button></Link>
                    <Link href={unit.hrefAll}><Button variant="ghost" disabled={!unit.total}>Todos</Button></Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </Card>
    </main>
  );
}
