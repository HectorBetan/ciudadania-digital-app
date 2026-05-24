"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2, Button, Badge, Divider } from "@/components/ui";
import { PCDE_RESERVED_NOTE, RESEARCH_SCOPE } from "@/lib/researchConfig";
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
  const [includeReserved, setIncludeReserved] = React.useState(false);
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
      const next = await loadExpertProgressSummary(instId, user.email, includeReserved);
      setSummary(next);
    } catch (err) {
      console.error(err);
      setSummary(null);
      setNote("No se pudo cargar el avance. Revisa que el banco dinámico exista y que las reglas de Firestore estén publicadas.");
    } finally {
      setLoading(false);
    }
  }, [instId, user?.email, includeReserved]);

  React.useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const firstPending = summary?.units.find((unit) => unit.pending > 0 && unit.total > 0);

  return (
    <main className="space-y-4">
      <Card>
        <H1>Portal de expertos</H1>
        <p className="mt-2 text-sm text-slate-700">
          Los expertos ingresan con Google/Firebase igual que los docentes. Deben existir previamente en <code className="text-xs">role_grants</code> con rol <code className="text-xs">expert</code>, creado por superadmin o por un docente autorizado de la institución.
        </p>
        <p className="mt-2 text-sm text-slate-700">
          Este módulo permite emitir juicio de expertos sobre claridad, pertinencia y representatividad. Los ítems siguen apareciendo para expertos aunque no superen el umbral; para estudiantes solo se muestran cuando cumplen el porcentaje de validación configurado.
        </p>

        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <H2>Institución</H2>
            <select
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={instId}
              onChange={(e) => setInstId(e.target.value)}
            >
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <H2>Alcance</H2>
            <label className="mt-2 flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="mt-1"
                checked={includeReserved}
                onChange={(e) => setIncludeReserved(e.target.checked)}
              />
              <span>Mostrar también módulos reservados. Para la tesis actual, PCDE permanece oculto por defecto.</span>
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {firstPending ? (
            <Link href={firstPending.hrefPending}><Button disabled={!instId}>Continuar pendientes</Button></Link>
          ) : null}
          <Button variant="ghost" onClick={loadProgress} disabled={loading || !instId}>{loading ? "Actualizando…" : "Actualizar avance"}</Button>
          <Link href="/admin/cvi"><Button variant="ghost">Ver CVI</Button></Link>
          {(grant?.roles ?? []).some((r) => r === "teacher" || r === "superadmin") ? (
            <Link href="/admin/instruments"><Button variant="ghost">Banco dinámico</Button></Link>
          ) : null}
        </div>

        {note ? <p className="mt-3 text-sm text-amber-700">{note}</p> : null}
        {!RESEARCH_SCOPE.pcdeVisibleInThesis ? <p className="mt-3 text-xs text-slate-600">{PCDE_RESERVED_NOTE}</p> : null}
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <H2>Mi avance de revisión</H2>
          {summary ? <Badge>{summary.reviewedItems}/{summary.totalItems} revisados</Badge> : null}
        </div>
        <Divider />
        {!summary && !loading ? (
          <p className="text-sm text-slate-600">Selecciona una institución o siembra el banco dinámico para ver el avance.</p>
        ) : null}
        {loading ? <p className="text-sm text-slate-600">Cargando avance…</p> : null}
        {summary ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
              <div className="rounded-xl border border-slate-200 p-3">
                <div className="text-xs text-slate-500">Avance global</div>
                <div className="mt-1 text-2xl font-bold">{summary.percent}%</div>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <div className="text-xs text-slate-500">Pendientes</div>
                <div className="mt-1 text-2xl font-bold">{summary.pendingItems}</div>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <div className="text-xs text-slate-500">Con puntajes bajos</div>
                <div className="mt-1 text-2xl font-bold">{summary.lowScores}</div>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <div className="text-xs text-slate-500">Con comentario</div>
                <div className="mt-1 text-2xl font-bold">{summary.withComments}</div>
              </div>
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
