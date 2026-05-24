"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, H1, H2, Label } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import type { Cycle, DilemmaCodeDoc, DilemmaForm, SessionDoc } from "@/lib/types";
import { buildDilemmaAgreement } from "@/lib/dilemmaAgreement";

function fmt(n: number | null | undefined, digits = 2) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

function pct(n: number | null | undefined, digits = 0) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return `${(n * 100).toFixed(digits)}%`;
}

export default function DilemmaAgreementPage() {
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
  const [cycle, setCycle] = React.useState<"all" | Cycle>("45");
  const [mode, setMode] = React.useState<"all" | "pre" | "post">("all");
  const [form, setForm] = React.useState<"all" | DilemmaForm>("all");
  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [codes, setCodes] = React.useState<DilemmaCodeDoc[]>([]);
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

  React.useEffect(() => {
    (async () => {
      if (!instId) return;
      const sessionSnap = await getDocs(collection(db, "institutions", instId, "sessions"));
      setSessions(sessionSnap.docs.map((d) => d.data() as SessionDoc).sort((a, b) => String(a.sid).localeCompare(String(b.sid))));
    })();
  }, [instId]);

  const load = async () => {
    if (!instId) return;
    setLoading(true);
    setNote("Cargando codificaciones de dilemas…");
    try {
      const snap = await getDocs(collection(db, "institutions", instId, "dilemma_codes"));
      let list = snap.docs.map((d) => d.data() as DilemmaCodeDoc);
      if (sid !== "all") list = list.filter((c) => c.sid === sid);
      if (cycle !== "all") list = list.filter((c) => c.cycle === cycle);
      if (mode !== "all") list = list.filter((c) => c.mode === mode);
      if (form !== "all") list = list.filter((c) => c.dilemmaForm === form);
      setCodes(list);
      setNote(`✅ Codificaciones cargadas: ${list.length}.`);
    } catch (error) {
      console.error(error);
      setNote("⚠️ No se pudieron cargar las codificaciones. Revisa permisos o reglas de Firestore.");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (instId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instId]);

  const agreement = React.useMemo(() => buildDilemmaAgreement(codes), [codes]);

  const exportDimensionSummary = () => {
    downloadText(`acuerdo_dilemas_dimensiones_${instId}_${sid}_${cycle}_${mode}_${form}.csv`, toCsv(agreement.dimensions), "text/csv");
  };

  const exportPairSummary = () => {
    downloadText(`acuerdo_dilemas_pares_codificadores_${instId}_${sid}_${cycle}_${mode}_${form}.csv`, toCsv(agreement.coderPairs), "text/csv");
  };

  const exportDisagreements = () => {
    downloadText(`acuerdo_dilemas_desacuerdos_${instId}_${sid}_${cycle}_${mode}_${form}.csv`, toCsv(agreement.disagreements), "text/csv");
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Acuerdo entre codificadores de dilemas</H1>
        <p className="mt-2 text-sm text-slate-700">
          Calcula acuerdo porcentual, acuerdo ponderado y kappa exploratorio para las codificaciones manuales de dilemas. Solo usa códigos anónimos, sin nombres de estudiantes.
        </p>
        <p className="mt-2 text-xs text-amber-800">
          Nota metodológica: el kappa se presenta como indicador exploratorio. Es más defendible cuando varios codificadores evalúan los mismos casos con la misma rúbrica.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link className="underline text-sm font-medium" href="/admin/analysis/dilemmas/coding">Codificación manual</Link>
          <Link className="underline text-sm font-medium" href="/admin/analysis/dilemmas">Análisis de dilemas</Link>
          <Link className="underline text-sm font-medium" href="/admin/thesis-report">Reporte tesis</Link>
          <Link className="underline text-sm font-medium" href="/admin/analysis">Centro de análisis</Link>
        </div>
      </Card>

      <Card>
        <H2>Filtros</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-5 gap-3">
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
              {sessions.map((s) => <option key={s.sid} value={s.sid}>{s.label ? `${s.label} — ` : ""}{s.sid}</option>)}
            </select>
          </div>
          <div>
            <Label>Ciclo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={cycle} onChange={(e) => setCycle(e.target.value as any)}>
              <option value="all">Todos</option>
              <option value="45">4º–5º</option>
              <option value="23">2º–3º</option>
            </select>
          </div>
          <div>
            <Label>Medición</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={mode} onChange={(e) => setMode(e.target.value as any)}>
              <option value="all">Todas</option>
              <option value="pre">Pretest</option>
              <option value="post">Postest</option>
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
          <Button onClick={load} disabled={loading || !instId}>{loading ? "Cargando…" : "Calcular acuerdo"}</Button>
          <Button variant="ghost" onClick={exportDimensionSummary} disabled={!agreement.dimensions.length}>Exportar dimensiones CSV</Button>
          <Button variant="ghost" onClick={exportPairSummary} disabled={!agreement.coderPairs.length}>Exportar pares CSV</Button>
          <Button variant="ghost" onClick={exportDisagreements} disabled={!agreement.disagreements.length}>Exportar desacuerdos CSV</Button>
        </div>
        {note ? <p className="mt-2 text-sm text-slate-700">{note}</p> : null}
      </Card>

      <Card>
        <H2>Resumen</H2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>Codificaciones: {agreement.totalCodes}</Badge>
          <Badge>Codificadores: {agreement.totalCoders}</Badge>
          <Badge>Casos codificados: {agreement.totalCases}</Badge>
          <Badge>Casos con doble codificación: {agreement.doubleCodedCases}</Badge>
          <Badge>Desacuerdos detectados: {agreement.disagreements.length}</Badge>
        </div>
        {agreement.doubleCodedCases < 1 ? (
          <p className="mt-3 text-sm text-amber-800">
            Todavía no hay casos codificados por dos o más personas. Para calcular acuerdo, al menos dos codificadores deben revisar los mismos dilemas anónimos.
          </p>
        ) : null}
      </Card>

      <Card>
        <H2>Acuerdo por dimensión de la rúbrica</H2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3">Dimensión</th>
                <th className="py-2 pr-3">Escala</th>
                <th className="py-2 pr-3">Casos 2+ cod.</th>
                <th className="py-2 pr-3">Pares</th>
                <th className="py-2 pr-3">Acuerdo exacto</th>
                <th className="py-2 pr-3">Acuerdo ponderado</th>
                <th className="py-2 pr-3">Kappa</th>
                <th className="py-2 pr-3">Lectura</th>
              </tr>
            </thead>
            <tbody>
              {agreement.dimensions.map((r) => (
                <tr key={r.key} className="border-b">
                  <td className="py-2 pr-3 font-medium">{r.label}</td>
                  <td className="py-2 pr-3">{r.scale}</td>
                  <td className="py-2 pr-3">{r.nCasesWithTwoOrMoreCoders}</td>
                  <td className="py-2 pr-3">{r.nPairs}</td>
                  <td className="py-2 pr-3">{pct(r.exactAgreement)}</td>
                  <td className="py-2 pr-3">{pct(r.weightedAgreement)}</td>
                  <td className="py-2 pr-3">{fmt(r.kappa, 3)}</td>
                  <td className="py-2 pr-3">{r.interpretation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <H2>Acuerdo por pares de codificadores</H2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3">Codificador A</th>
                <th className="py-2 pr-3">Codificador B</th>
                <th className="py-2 pr-3">Casos comunes</th>
                <th className="py-2 pr-3">Comparaciones</th>
                <th className="py-2 pr-3">Acuerdo exacto</th>
                <th className="py-2 pr-3">Acuerdo ponderado</th>
              </tr>
            </thead>
            <tbody>
              {agreement.coderPairs.map((r) => (
                <tr key={`${r.coderA}__${r.coderB}`} className="border-b">
                  <td className="py-2 pr-3">{r.coderA}</td>
                  <td className="py-2 pr-3">{r.coderB}</td>
                  <td className="py-2 pr-3">{r.nCommonCases}</td>
                  <td className="py-2 pr-3">{r.nComparedRatings}</td>
                  <td className="py-2 pr-3">{pct(r.exactAgreement)}</td>
                  <td className="py-2 pr-3">{pct(r.weightedAgreement)}</td>
                </tr>
              ))}
              {!agreement.coderPairs.length ? <tr><td className="py-4 text-slate-600" colSpan={6}>No hay pares de codificadores sobre los mismos casos.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <H2>Casos con desacuerdo para reconciliación</H2>
        <p className="mt-2 text-xs text-slate-600">
          Esta tabla ayuda a identificar qué casos conviene revisar en reunión de codificadores. No muestra nombres de estudiantes.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3">Sesión</th>
                <th className="py-2 pr-3">Medición</th>
                <th className="py-2 pr-3">Dilema</th>
                <th className="py-2 pr-3">Dimensión</th>
                <th className="py-2 pr-3">Codificadores</th>
                <th className="py-2 pr-3">Rango</th>
                <th className="py-2 pr-3">Puntajes</th>
              </tr>
            </thead>
            <tbody>
              {agreement.disagreements.slice(0, 80).map((r) => (
                <tr key={`${r.caseKey}__${r.dimension}`} className="border-b">
                  <td className="py-2 pr-3">{r.sid}</td>
                  <td className="py-2 pr-3">{r.mode}</td>
                  <td className="py-2 pr-3">{r.dilemmaId}</td>
                  <td className="py-2 pr-3">{r.label}</td>
                  <td className="py-2 pr-3">{r.nCoders}</td>
                  <td className="py-2 pr-3">{r.min}–{r.max}</td>
                  <td className="py-2 pr-3 text-xs">{r.ratings}</td>
                </tr>
              ))}
              {!agreement.disagreements.length ? <tr><td className="py-4 text-slate-600" colSpan={7}>Sin desacuerdos detectados con los filtros actuales.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
