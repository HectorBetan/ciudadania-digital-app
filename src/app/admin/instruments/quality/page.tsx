"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, H1, H2, Input, Label } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import { getInstrumentSettings, listInstrumentItems, type InstrumentItemDoc } from "@/lib/instruments";
import {
  RECOMMENDED_MIN_EXPERT_REVIEWS,
  evaluateSessionReadiness,
  qualityRowsForCsv,
  statusLabel,
  summarizeInstrumentQuality,
} from "@/lib/instrumentQuality";
import { PCDE_RESERVED_NOTE, RESEARCH_SCOPE } from "@/lib/researchConfig";
import type { CdecVersion, Cycle, DilemmaForm } from "@/lib/types";

function selectClass() {
  return "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm";
}

function statusClass(status: string) {
  if (status === "ready") return "border-emerald-200 bg-emerald-50 text-emerald-900";
  if (status === "low_expert_coverage") return "border-amber-200 bg-amber-50 text-amber-900";
  if (status === "pending_review" || status === "under_threshold") return "border-rose-200 bg-rose-50 text-rose-900";
  if (status === "reserved") return "border-slate-200 bg-slate-50 text-slate-700";
  return "border-slate-200 bg-white text-slate-900";
}

export default function InstrumentQualityPage() {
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
  const [threshold, setThreshold] = React.useState(50);
  const [items, setItems] = React.useState<InstrumentItemDoc[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [note, setNote] = React.useState<string | null>(null);
  const [minReviews, setMinReviews] = React.useState(RECOMMENDED_MIN_EXPERT_REVIEWS);
  const [filter, setFilter] = React.useState("all");
  const [cycle, setCycle] = React.useState<Cycle>("45");
  const [cdecVersion, setCdecVersion] = React.useState<CdecVersion>("full");
  const [dilemmaForm, setDilemmaForm] = React.useState<DilemmaForm>("A");
  const [enableCdec, setEnableCdec] = React.useState(true);
  const [enableDilemmas, setEnableDilemmas] = React.useState(true);
  const [enablePcde, setEnablePcde] = React.useState(false);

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

  const load = React.useCallback(async () => {
    if (!instId) return;
    setLoading(true);
    try {
      const [settings, rows] = await Promise.all([getInstrumentSettings(instId), listInstrumentItems(instId)]);
      setThreshold(settings.validationThreshold);
      setItems(rows);
      setNote(null);
    } catch {
      setNote("No se pudo cargar la calidad del banco. Revisa permisos/reglas de Firestore.");
    } finally {
      setLoading(false);
    }
  }, [instId]);

  React.useEffect(() => { load(); }, [load]);

  const summary = React.useMemo(() => summarizeInstrumentQuality(items, threshold, minReviews), [items, threshold, minReviews]);
  const readiness = React.useMemo(() => evaluateSessionReadiness({
    items,
    threshold,
    cycle,
    cdecVersion,
    dilemmaForm,
    enableCdec,
    enableDilemmas,
    enablePcde,
    recommendedMinReviews: minReviews,
  }), [items, threshold, cycle, cdecVersion, dilemmaForm, enableCdec, enableDilemmas, enablePcde, minReviews]);

  const filteredRows = summary.rows.filter((r) => {
    if (filter === "all") return true;
    if (filter === "thesis") return r.module !== "pcde" && r.includeInThesis;
    if (filter === "ready") return r.status === "ready" || r.status === "low_expert_coverage";
    if (filter === "pending") return r.status === "pending_review";
    if (filter === "under") return r.status === "under_threshold";
    if (filter === "reserved") return r.status === "reserved";
    return true;
  });

  const exportQuality = () => {
    downloadText(`calidad_banco_${instId || "institucion"}.csv`, toCsv(qualityRowsForCsv(filteredRows)), "text/csv;charset=utf-8");
  };

  const exportReadiness = () => {
    const rows = readiness.checks.map((c) => ({
      institucion: instId,
      ciclo: cycle,
      version_cdec: cdecVersion,
      forma_dilemas: dilemmaForm,
      umbral: readiness.threshold,
      estado_general: readiness.status,
      severidad: c.severity,
      verificacion: c.title,
      detalle: c.detail,
      cdec_visibles: readiness.cdecCount,
      dilemas_visibles: readiness.dilemmaCount,
      pcde_reservado_visible: readiness.pcdeCount,
    }));
    downloadText(`alistamiento_sesion_${instId || "institucion"}.csv`, toCsv(rows), "text/csv;charset=utf-8");
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Calidad y alistamiento del instrumento</H1>
        <p className="mt-2 text-sm text-slate-700">
          Este panel ayuda a decidir si el instrumento está listo para aplicarse como pretest/postest: revisa ítems validados, ítems pendientes, cobertura de expertos y conteos que quedarían congelados al crear una sesión.
        </p>
        <p className="mt-2 text-xs text-slate-600">Alcance tesis: {RESEARCH_SCOPE.thesisLabel}. {PCDE_RESERVED_NOTE}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link className="underline text-sm font-medium" href="/admin">Panel docente</Link>
          <Link className="underline text-sm font-medium" href="/admin/instruments">Banco dinámico</Link>
          <Link className="underline text-sm font-medium" href="/admin/instruments/import">Importar/exportar ítems</Link>
          <Link className="underline text-sm font-medium" href="/admin/cvi">CVI</Link>
          <Link className="underline text-sm font-medium" href="/expert">Portal expertos</Link>
        </div>
        {note ? <p className="mt-3 text-sm text-rose-700">{note}</p> : null}
      </Card>

      <Card>
        <H2>Configuración de revisión</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <Label>Institución</Label>
            <select className={selectClass()} value={instId} onChange={(e) => setInstId(e.target.value)}>
              <option value="">— Selecciona —</option>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <Label>Umbral actual</Label>
            <Input value={`${threshold}%`} readOnly />
            <p className="mt-1 text-xs text-slate-600">Se modifica en Banco dinámico / validación.</p>
          </div>
          <div>
            <Label>Mínimo recomendado de expertos</Label>
            <Input type="number" min={1} max={20} value={minReviews} onChange={(e) => setMinReviews(Math.max(1, Number(e.target.value) || 1))} />
            <p className="mt-1 text-xs text-slate-600">No bloquea estudiantes; solo genera alerta metodológica.</p>
          </div>
          <div className="flex items-end">
            <Button variant="ghost" onClick={load} disabled={loading}>{loading ? "Cargando…" : "Recargar"}</Button>
          </div>
        </div>
      </Card>

      <Card>
        <H2>Resumen del banco visible para tesis</H2>
        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <Badge>Total banco: {summary.totalItems}</Badge>
          <Badge>Ítems tesis: {summary.thesisItems}</Badge>
          <Badge>Activos tesis: {summary.activeThesisItems}</Badge>
          <Badge>Listos estudiantes: {summary.readyForStudents}</Badge>
          <Badge>Sin revisión: {summary.pendingReview}</Badge>
          <Badge>Bajo umbral: {summary.underThreshold}</Badge>
          <Badge>Baja cobertura: {summary.readyWithLowCoverage}</Badge>
          <Badge>PCDE reservado: {summary.reserved}</Badge>
          <Badge>Promedio validación: {summary.averageValidation}%</Badge>
          <Badge>CDEC 4º-5º full: {summary.cdecReady45Full}</Badge>
          <Badge>CDEC 4º-5º short: {summary.cdecReady45Short}</Badge>
          <Badge>Dilemas A: {summary.dilemmasReady45A}</Badge>
          <Badge>Dilemas B: {summary.dilemmasReady45B}</Badge>
        </div>
        <p className="mt-3 text-xs text-slate-600">
          “Listo” significa que el ítem está activo y supera el umbral de validación. La baja cobertura experta no lo oculta, pero conviene documentarla antes de aplicación definitiva.
        </p>
      </Card>

      <Card>
        <H2>Simulador de sesión antes de crearla</H2>
        <p className="mt-2 text-sm text-slate-700">
          Simula qué pasaría si hoy crearas una sesión con estos parámetros. El resultado debe ser coherente antes de congelar el snapshot aplicado.
        </p>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div><Label>Ciclo</Label><select className={selectClass()} value={cycle} onChange={(e) => setCycle(e.target.value as Cycle)}><option value="45">4º–5º</option><option value="23">2º–3º</option></select></div>
          <div><Label>Versión CDEC</Label><select className={selectClass()} value={cdecVersion} onChange={(e) => setCdecVersion(e.target.value as CdecVersion)}><option value="full">Completa</option><option value="short">Corta</option></select></div>
          <div><Label>Forma dilemas</Label><select className={selectClass()} value={dilemmaForm} onChange={(e) => setDilemmaForm(e.target.value as DilemmaForm)}><option value="A">A</option><option value="B">B</option></select></div>
          <div className="flex flex-col justify-end gap-1 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={enableCdec} onChange={(e) => setEnableCdec(e.target.checked)} /> CDEC</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={enableDilemmas} onChange={(e) => setEnableDilemmas(e.target.checked)} /> Dilemas</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={enablePcde} onChange={(e) => setEnablePcde(e.target.checked)} /> PCDE reservado</label>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <Badge>Estado: {readiness.status === "ok" ? "listo" : readiness.status === "warning" ? "listo con alertas" : "no recomendado"}</Badge>
          <Badge>CDEC visibles: {readiness.cdecCount}</Badge>
          <Badge>Dilemas visibles: {readiness.dilemmaCount}</Badge>
          {enablePcde ? <Badge>PCDE reservado: {readiness.pcdeCount}</Badge> : null}
        </div>
        <div className="mt-3 space-y-2">
          {readiness.checks.map((c, idx) => (
            <div key={`${c.title}_${idx}`} className={`rounded-xl border p-3 text-sm ${c.severity === "critical" ? "border-rose-200 bg-rose-50 text-rose-900" : c.severity === "warning" ? "border-amber-200 bg-amber-50 text-amber-900" : "border-emerald-200 bg-emerald-50 text-emerald-900"}`}>
              <b>{c.title}:</b> {c.detail}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="ghost" onClick={exportReadiness}>Exportar alistamiento CSV</Button>
          <Link href="/admin"><Button>Crear sesión en panel docente</Button></Link>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <H2>Detalle de ítems</H2>
          <div className="flex flex-wrap gap-2">
            <select className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">Todos</option>
              <option value="thesis">Solo tesis</option>
              <option value="ready">Listos</option>
              <option value="pending">Pendientes de expertos</option>
              <option value="under">Bajo umbral</option>
              <option value="reserved">Reservados</option>
            </select>
            <Button variant="ghost" onClick={exportQuality}>Exportar detalle CSV</Button>
          </div>
        </div>
        <div className="mt-3 space-y-2">
          {filteredRows.map((r) => (
            <div key={r.id} className={`rounded-2xl border p-3 text-sm ${statusClass(r.status)}`}>
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <div className="font-bold">{r.itemId} — {r.title}</div>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs">
                    <Badge>{r.module}</Badge><Badge>ciclo {r.cycle}</Badge><Badge>{statusLabel(r.status)}</Badge><Badge>{r.validationPercent}%</Badge><Badge>{r.reviewCount} experto(s)</Badge>
                  </div>
                </div>
                <div className="text-xs max-w-md">{r.issue}</div>
              </div>
            </div>
          ))}
          {!filteredRows.length ? <p className="text-sm text-slate-600">No hay ítems para este filtro.</p> : null}
        </div>
      </Card>
    </main>
  );
}
