"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2, Label, Button, Badge, Divider } from "@/components/ui";
import type { CdecVersion, Cycle, SessionDoc, SubmissionDoc } from "@/lib/types";
import { buildCdecItemAnalysis, buildCdecMatrix, buildPcdeCdecGroups, computeCdecScores, cronbachAlpha } from "@/lib/analytics";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { PCDE_RESERVED_NOTE, RESEARCH_SCOPE } from "@/lib/researchConfig";

function fmt(n: number | null | undefined, digits = 2) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

function isLowQuality(s: SubmissionDoc) {
  const flags = (s as any).meta?.qualityFlags;
  if (!flags || typeof flags !== "object") return false;
  return Object.values(flags).some(Boolean);
}

function mean(xs: number[]) {
  const vals = xs.filter(Number.isFinite);
  return vals.length ? vals.reduce((a,b)=>a+b,0) / vals.length : null;
}

function reportNarrative(args: { n: number; cdecMean: number | null; alpha: number | null; lowQuality: number; itemAlerts: number; }) {
  const parts: string[] = [];
  if (!args.n) return "Aún no hay datos suficientes para generar una lectura de resultados.";
  if (args.cdecMean === null) {
    parts.push("Los envíos cargados no contienen respuestas CDEC suficientes para calcular un promedio agregado.");
  } else if (args.cdecMean >= 3.2) {
    parts.push("El promedio agregado de ciudadanía digital se ubica en un nivel alto dentro de la escala 1 a 4, lo que sugiere una percepción frecuente de conductas de cuidado, respeto y responsabilidad digital.");
  } else if (args.cdecMean >= 2.5) {
    parts.push("El promedio agregado de ciudadanía digital se ubica en un nivel intermedio, con presencia de prácticas positivas, pero también con oportunidades pedagógicas de fortalecimiento.");
  } else {
    parts.push("El promedio agregado de ciudadanía digital se ubica en un nivel bajo o inicial, por lo que conviene priorizar acciones pedagógicas de acompañamiento, convivencia digital y toma de decisiones responsables.");
  }
  if (args.alpha !== null) {
    if (args.alpha >= 0.7) parts.push("La consistencia interna exploratoria del CDEC es aceptable para análisis grupales iniciales.");
    else parts.push("La consistencia interna exploratoria del CDEC requiere revisión; se recomienda contrastar con el análisis por ítems y el juicio de expertos antes de tomar decisiones instrumentales.");
  }
  if (args.lowQuality > 0) parts.push(`Se detectaron ${args.lowQuality} envío(s) con banderas de calidad, por lo que es recomendable revisarlos antes de análisis finales.`);
  if (args.itemAlerts > 0) parts.push(`El análisis por ítems marca ${args.itemAlerts} ítem(s) que podrían revisarse por baja correlación ítem-total o porcentaje de faltantes.`);
  return parts.join(" ");
}

export default function ReportsPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <ReportsInner />
    </AuthGate>
  );
}

function ReportsInner() {
  const { grant } = useAuth();
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const teacherInstIds = grant?.institutionIds ?? [];

  const [instOptions, setInstOptions] = React.useState<string[]>(teacherInstIds);
  const [instId, setInstId] = React.useState(teacherInstIds[0] ?? "");
  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [sid, setSid] = React.useState("");
  const [cycle, setCycle] = React.useState<Cycle>("45");
  const [version, setVersion] = React.useState<CdecVersion>("full");
  const [subs, setSubs] = React.useState<SubmissionDoc[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [note, setNote] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      if (!isSuper) {
        setInstOptions(teacherInstIds);
        if (!instId && teacherInstIds.length) setInstId(teacherInstIds[0]!);
        return;
      }
      const snap = await getDocs(collection(db, "institutions"));
      const ids = snap.docs.map(d => d.id).sort((a,b) => a.localeCompare(b));
      setInstOptions(ids);
      if (!instId && ids.length) setInstId(ids[0]!);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuper, teacherInstIds.join("|")]);

  React.useEffect(() => {
    (async () => {
      if (!instId) return;
      try {
        const snap = await getDocs(query(collection(db, "institutions", instId, "sessions"), orderBy("createdAt", "desc")));
        const list = snap.docs.map(d => d.data() as SessionDoc);
        setSessions(list);
      } catch {
        setSessions([]);
      }
    })();
  }, [instId]);

  const load = async () => {
    if (!instId) return;
    setLoading(true);
    setNote(null);
    try {
      const clauses: any[] = [where("cycle", "==", cycle), where("cdecVersion", "==", version)];
      if (sid) clauses.push(where("sid", "==", sid));
      const snap = await getDocs(query(collection(db, "institutions", instId, "submissions"), ...clauses, orderBy("createdAt", "desc")));
      const list = snap.docs.map(d => d.data() as SubmissionDoc);
      setSubs(list);
      setNote(`✅ Datos cargados: ${list.length} envío(s).`);
    } catch {
      setNote("⚠️ No se pudieron cargar los datos. Revisa permisos e índices de Firestore.");
    } finally {
      setLoading(false);
    }
  };

  const cdecSubs = React.useMemo(() => subs.filter(s => !!s.payload?.cdec && s.cycle === cycle && s.cdecVersion === version), [subs, cycle, version]);
  const cdecScores = React.useMemo(() => cdecSubs.map(s => computeCdecScores(s.payload.cdec, s.cycle, s.cdecVersion)), [cdecSubs]);
  const totalMean = React.useMemo(() => mean(cdecScores.map(sc => sc.totalMean).filter((x): x is number => typeof x === "number")), [cdecScores]);
  const lowQuality = React.useMemo(() => subs.filter(isLowQuality).length, [subs]);
  const avgMinutes = React.useMemo(() => {
    const vals = subs.map(s => (s as any).meta?.durationsMs?.total).filter((x): x is number => typeof x === "number" && Number.isFinite(x)).map(ms => ms / 60000);
    return mean(vals);
  }, [subs]);
  const alpha = React.useMemo(() => {
    const { rows } = buildCdecMatrix(cdecSubs, cycle, version);
    return cronbachAlpha(rows);
  }, [cdecSubs, cycle, version]);
  const itemRows = React.useMemo(() => buildCdecItemAnalysis(cdecSubs, cycle, version), [cdecSubs, cycle, version]);
  const itemAlerts = React.useMemo(() => itemRows.filter(r => (r.itemTotalCorr !== null && r.itemTotalCorr < 0.15) || r.missingPct > 0.2), [itemRows]);

  const domainRows = React.useMemo(() => {
    const by: Record<string, number[]> = {};
    for (const sc of cdecScores) {
      for (const [k, v] of Object.entries(sc.domainMeans)) if (typeof v === "number") (by[k] ??= []).push(v);
    }
    return Object.entries(by).map(([domain, vals]) => ({ domain, mean: mean(vals), n: vals.length }));
  }, [cdecScores]);

  const subRows = React.useMemo(() => {
    const by: Record<string, number[]> = {};
    for (const sc of cdecScores) {
      for (const [k, v] of Object.entries(sc.subscaleMeans)) if (typeof v === "number") (by[k] ??= []).push(v);
    }
    return Object.entries(by).map(([subId, vals]) => ({ subId, mean: mean(vals), n: vals.length })).sort((a,b) => a.subId.localeCompare(b.subId));
  }, [cdecScores]);

  const pcdeGroups = React.useMemo(() => buildPcdeCdecGroups(subs, cycle, version), [subs, cycle, version]);
  const timeGroups = React.useMemo(() => pcdeGroups.filter(r => ["C1_05", "C1_06", "B2_01", "B2_02"].includes(r.pcdeItemId)), [pcdeGroups]);
  const narrative = React.useMemo(() => reportNarrative({ n: subs.length, cdecMean: totalMean, alpha, lowQuality, itemAlerts: itemAlerts.length }), [subs.length, totalMean, alpha, lowQuality, itemAlerts.length]);
  const selectedSession = sessions.find(s => s.sid === sid);

  return (
    <main className="space-y-4 report-root">
      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .report-root { max-width: none !important; }
          .report-root > div { box-shadow: none !important; border: 1px solid #e2e8f0 !important; break-inside: avoid; }
        }
      `}</style>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <H1>Reporte de resultados</H1>
            <p className="mt-2 text-sm text-slate-700">
              Informe agregado por institución o sesión. No incluye identificación de estudiantes.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 no-print">
              <Link className="underline text-sm font-medium" href="/admin">Panel docente</Link>
              <Link className="underline text-sm font-medium" href="/admin/analysis">Análisis</Link>
              <Link className="underline text-sm font-medium" href="/admin/dashboard">Dashboard</Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <Button variant="ghost" onClick={() => window.print()} disabled={!subs.length}>Imprimir / guardar PDF</Button>
          </div>
        </div>
      </Card>

      <Card>
        <H2>Configuración del reporte</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 no-print">
          <div>
            <Label>Institución</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instId} onChange={(e) => setInstId(e.target.value)}>
              <option value="">— Selecciona —</option>
              {instOptions.map(id => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <Label>Sesión opcional</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={sid} onChange={(e) => setSid(e.target.value)}>
              <option value="">— Toda la institución —</option>
              {sessions.map(s => <option key={s.sid} value={s.sid}>{s.label ? `${s.label} — ` : ""}{s.sid}</option>)}
            </select>
          </div>
          <div>
            <Label>Ciclo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={cycle} onChange={(e) => setCycle(e.target.value as Cycle)}>
              <option value="23">2º–3º</option>
              <option value="45">4º–5º</option>
            </select>
          </div>
          <div>
            <Label>Versión CDEC</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={version} onChange={(e) => setVersion(e.target.value as CdecVersion)}>
              <option value="full">Full</option>
              <option value="short">Short</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <Button onClick={load} disabled={loading || !instId}>{loading ? "Cargando…" : "Generar reporte"}</Button>
          </div>
        </div>
        {note ? <p className="mt-3 text-sm text-slate-700 no-print">{note}</p> : null}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
          <p><b>Institución:</b> {instId || "—"}</p>
          <p><b>Sesión:</b> {sid || "Todas"} {selectedSession?.label ? `(${selectedSession.label})` : ""}</p>
          <p><b>Ciclo:</b> {cycle === "45" ? "4º–5º" : "2º–3º"}</p>
          <p><b>Versión CDEC:</b> {version}</p>
          <p><b>Fecha de generación:</b> {new Date().toLocaleString("es-CO")}</p>
        </div>
      </Card>

      <Card>
        <H2>Resumen ejecutivo</H2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>Envíos: {subs.length}</Badge>
          <Badge>CDEC válidos: {cdecSubs.length}</Badge>
          <Badge>Media CDEC: {fmt(totalMean)}</Badge>
          <Badge>α CDEC: {fmt(alpha)}</Badge>
          <Badge>Calidad marcada: {lowQuality}</Badge>
          <Badge>Duración prom.: {fmt(avgMinutes)} min</Badge>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-800">{narrative}</p>
      </Card>

      <Card>
        <H2>Resultados CDEC por dominio</H2>
        <div className="mt-3 h-72">
          {domainRows.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={domainRows}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="domain" />
                <YAxis domain={[1,4]} />
                <Tooltip formatter={(v: any) => fmt(Number(v))} />
                <Bar dataKey="mean" name="Promedio" />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-full flex items-center justify-center text-sm text-slate-600">Sin datos CDEC.</div>}
        </div>
      </Card>

      <Card>
        <H2>Resultados CDEC por subescala</H2>
        <div className="mt-3 h-[420px]">
          {subRows.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subRows} layout="vertical" margin={{ left: 70 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[1,4]} />
                <YAxis type="category" dataKey="subId" width={60} />
                <Tooltip formatter={(v: any) => fmt(Number(v))} />
                <Bar dataKey="mean" name="Promedio" />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-full flex items-center justify-center text-sm text-slate-600">Sin datos de subescalas.</div>}
        </div>
      </Card>

      {RESEARCH_SCOPE.pcdeVisibleInThesis ? (
        <Card>
          <H2>PCDE: tiempo de pantallas y CDEC</H2>
          <p className="mt-2 text-sm text-slate-700">
            Lectura exploratoria: compara el promedio CDEC según categorías de tiempo de pantalla reportadas en PCDE.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2 pr-3">Ítem PCDE</th>
                  <th className="py-2 pr-3">Respuesta</th>
                  <th className="py-2 pr-3">n</th>
                  <th className="py-2 pr-3">Media CDEC</th>
                  <th className="py-2 pr-3">DE</th>
                </tr>
              </thead>
              <tbody>
                {timeGroups.map(r => (
                  <tr key={`${r.pcdeItemId}-${r.answer}`} className="border-b">
                    <td className="py-2 pr-3">{r.pcdeItemId}</td>
                    <td className="py-2 pr-3">{r.answer}</td>
                    <td className="py-2 pr-3">{r.n}</td>
                    <td className="py-2 pr-3">{fmt(r.cdecMean)}</td>
                    <td className="py-2 pr-3">{fmt(r.cdecSd)}</td>
                  </tr>
                ))}
                {!timeGroups.length ? <tr><td className="py-4 text-slate-600" colSpan={5}>Sin datos PCDE de tiempo para este reporte.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card>
          <H2>Módulo PCDE reservado</H2>
          <p className="mt-2 text-sm text-slate-700">{PCDE_RESERVED_NOTE}</p>
          <p className="mt-2 text-xs text-slate-600">Por coherencia con el alcance actual de tesis, este reporte no incluye perfiles de consumo digital.</p>
        </Card>
      )}

      <Card>
        <H2>Alertas para revisión instrumental</H2>
        <div className="mt-3 space-y-2">
          {itemAlerts.slice(0, 10).map(r => (
            <div key={r.itemId} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
              <b>{r.itemId}</b> · r ítem-total: {fmt(r.itemTotalCorr)} · faltantes: {(r.missingPct * 100).toFixed(0)}%<br />
              <span>{r.text}</span>
            </div>
          ))}
          {!itemAlerts.length ? <p className="text-sm text-slate-600">No se detectan alertas exploratorias con los criterios actuales.</p> : null}
        </div>
      </Card>

      <Card>
        <H2>Notas metodológicas</H2>
        <ul className="mt-2 list-disc pl-5 text-sm leading-6 text-slate-700">
          <li>El reporte es agregado y anónimo; no debe usarse para clasificar estudiantes individualmente.</li>
          <li>Las gráficas describen tendencias del grupo; requieren interpretación pedagógica y contextual.</li>
          <li>El alfa de Cronbach y la correlación ítem-total son evidencias exploratorias, no sustituyen la validación de contenido por expertos ni el pilotaje con estudiantes.</li>
          <li>Para guardar en PDF, usa el botón de impresión del navegador y selecciona “Guardar como PDF”.</li>
        </ul>
      </Card>
    </main>
  );
}
