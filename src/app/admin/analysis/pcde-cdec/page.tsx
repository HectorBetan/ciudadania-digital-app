"use client";

import React from "react";
import Link from "next/link";
import { collection, collectionGroup, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2, Label, Button, Badge, Divider } from "@/components/ui";
import type { CdecVersion, Cycle, SessionDoc, SubmissionDoc } from "@/lib/types";
import { buildPcdeCdecCorrelations, buildPcdeCdecGroups } from "@/lib/analytics";
import { downloadText, toCsv } from "@/lib/csv";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { RESEARCH_SCOPE } from "@/lib/researchConfig";

function fmt(n: number | null | undefined, digits = 2) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

function shortText(text: string, max = 95) {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export default function PcdeCdecPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <PcdeCdecInner />
    </AuthGate>
  );
}

function PcdeCdecInner() {

  if (!RESEARCH_SCOPE.pcdeVisibleInThesis) {
    return (
      <main className="space-y-4">
        <Card>
          <H1>Módulo no disponible</H1>
          <p className="mt-2 text-sm text-slate-700">
            Esta ruta queda conservada para una fase futura, pero no forma parte de los análisis visibles de la tesis actual.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link className="underline text-sm font-medium" href="/admin/analysis">Volver al centro de análisis</Link>
            <Link className="underline text-sm font-medium" href="/admin">Panel docente</Link>
          </div>
        </Card>
      </main>
    );
  }

  return <AvailablePcdeCdec />;
}

function AvailablePcdeCdec() {
  const { grant } = useAuth();
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const teacherInstIds = grant?.institutionIds ?? [];

  const [instOptions, setInstOptions] = React.useState<string[]>(teacherInstIds);
  const [instMode, setInstMode] = React.useState<"single" | "mine_all" | "all">(teacherInstIds.length > 1 ? "mine_all" : "single");
  const [instId, setInstId] = React.useState(teacherInstIds[0] ?? "");
  const [sidFilter, setSidFilter] = React.useState("");
  const [cycle, setCycle] = React.useState<Cycle>("45");
  const [version, setVersion] = React.useState<CdecVersion>("full");
  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [subs, setSubs] = React.useState<SubmissionDoc[]>([]);
  const [selectedItem, setSelectedItem] = React.useState<string>("C1_05");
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

  const effectiveInstIds = React.useMemo(() => {
    if (isSuper && instMode === "all") return ["__ALL__"];
    if (instMode === "mine_all") return teacherInstIds;
    return instId ? [instId] : [];
  }, [isSuper, instMode, teacherInstIds, instId]);

  React.useEffect(() => {
    (async () => {
      try {
        const ids = effectiveInstIds.filter(x => x !== "__ALL__");
        const all: SessionDoc[] = [];
        for (const id of ids) {
          const snap = await getDocs(query(collection(db, "institutions", id, "sessions"), orderBy("createdAt", "desc")));
          all.push(...snap.docs.map(d => d.data() as SessionDoc));
        }
        setSessions(all);
      } catch {
        setSessions([]);
      }
    })();
  }, [effectiveInstIds.join("|")]);

  const load = async () => {
    setLoading(true);
    setNote(null);
    try {
      const list: SubmissionDoc[] = [];
      if (effectiveInstIds.includes("__ALL__")) {
        const snap = await getDocs(query(collectionGroup(db, "submissions"), where("cycle", "==", cycle), where("cdecVersion", "==", version), orderBy("createdAt", "desc")));
        snap.docs.forEach(d => list.push(d.data() as SubmissionDoc));
      } else {
        for (const id of effectiveInstIds) {
          const snap = await getDocs(query(collection(db, "institutions", id, "submissions"), where("cycle", "==", cycle), where("cdecVersion", "==", version), orderBy("createdAt", "desc")));
          snap.docs.forEach(d => list.push(d.data() as SubmissionDoc));
        }
      }
      const filtered = sidFilter ? list.filter(s => s.sid === sidFilter) : list;
      setSubs(filtered);
      setNote(`✅ Envíos cargados con CDEC/PCDE: ${filtered.filter(s => s.payload?.cdec && s.payload?.pcde).length}`);
    } catch {
      setNote("⚠️ No se pudieron cargar los datos. Revisa permisos e índices de Firestore.");
    } finally {
      setLoading(false);
    }
  };

  const groupRows = React.useMemo(() => buildPcdeCdecGroups(subs, cycle, version), [subs, cycle, version]);
  const corrRows = React.useMemo(() => buildPcdeCdecCorrelations(subs, cycle, version), [subs, cycle, version]);
  const itemOptions = React.useMemo(() => Array.from(new Map(groupRows.map(r => [r.pcdeItemId, r])).values()), [groupRows]);
  const selectedGroups = React.useMemo(() => groupRows.filter(r => r.pcdeItemId === selectedItem), [groupRows, selectedItem]);
  const strongest = React.useMemo(() => corrRows.filter(r => r.r !== null).sort((a,b) => Math.abs(b.r ?? 0) - Math.abs(a.r ?? 0)).slice(0, 8), [corrRows]);

  React.useEffect(() => {
    if (itemOptions.length && !itemOptions.some(r => r.pcdeItemId === selectedItem)) setSelectedItem(itemOptions[0]!.pcdeItemId);
  }, [itemOptions, selectedItem]);

  const exportGroups = () => downloadText(`pcde_cdec_groups_${cycle}_${version}_${Date.now()}.csv`, toCsv(groupRows as any[]), "text/csv");
  const exportCorr = () => downloadText(`pcde_cdec_correlations_${cycle}_${version}_${Date.now()}.csv`, toCsv(corrRows as any[]), "text/csv");

  return (
    <main className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <H1>Cruces PCDE × CDEC</H1>
            <p className="mt-2 text-sm text-slate-700">
              Análisis exploratorio entre perfil de consumo digital y ciudadanía digital. Los datos siguen siendo anónimos y se presentan de forma agregada.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link className="underline text-sm font-medium" href="/admin">Panel docente</Link>
              <Link className="underline text-sm font-medium" href="/admin/analysis">Análisis</Link>
              <Link className="underline text-sm font-medium" href="/admin/dashboard">Dashboard</Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Envíos cargados: {subs.length}</Badge>
            <Badge>Grupos PCDE: {groupRows.length}</Badge>
            <Badge>Correlaciones: {corrRows.length}</Badge>
          </div>
        </div>
      </Card>

      <Card>
        <H2>Filtros</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>Ámbito</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instMode} onChange={(e) => setInstMode(e.target.value as any)}>
              <option value="single">Una institución</option>
              {teacherInstIds.length > 1 ? <option value="mine_all">Todas mis instituciones</option> : null}
              {isSuper ? <option value="all">Todas las instituciones</option> : null}
            </select>
          </div>
          <div>
            <Label>Institución</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instId} onChange={(e) => setInstId(e.target.value)} disabled={instMode !== "single"}>
              <option value="">— Selecciona —</option>
              {instOptions.map(id => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <Label>Sesión opcional</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={sidFilter} onChange={(e) => setSidFilter(e.target.value)}>
              <option value="">— Todas —</option>
              {[...new Set(sessions.map(s => s.sid))].map(sid => <option key={sid} value={sid}>{sid}</option>)}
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
            <Button onClick={load} disabled={loading || !effectiveInstIds.length}>{loading ? "Cargando…" : "Cargar"}</Button>
            <Button variant="ghost" onClick={exportGroups} disabled={!groupRows.length}>Export grupos</Button>
            <Button variant="ghost" onClick={exportCorr} disabled={!corrRows.length}>Export r</Button>
          </div>
        </div>
        {note ? <p className="mt-3 text-sm text-slate-700">{note}</p> : null}
      </Card>

      <Card>
        <H2>Promedio CDEC por respuesta PCDE</H2>
        <div className="mt-3 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div>
            <Label>Ítem PCDE</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={selectedItem} onChange={(e) => setSelectedItem(e.target.value)}>
              {itemOptions.map(r => <option key={r.pcdeItemId} value={r.pcdeItemId}>{r.pcdeItemId} — {shortText(r.itemText, 60)}</option>)}
            </select>
            {selectedGroups[0] ? (
              <p className="mt-2 text-sm text-slate-700">{selectedGroups[0].itemText}</p>
            ) : <p className="mt-2 text-sm text-slate-600">Carga datos para elegir un ítem.</p>}
          </div>
          <div className="lg:col-span-2 h-72">
            {selectedGroups.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={selectedGroups}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="answer" />
                  <YAxis domain={[1,4]} />
                  <Tooltip formatter={(v: any) => fmt(Number(v))} />
                  <Bar dataKey="cdecMean" name="Promedio CDEC" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-600">Sin datos para graficar.</div>
            )}
          </div>
        </div>
        <Divider />
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3">Respuesta</th>
                <th className="py-2 pr-3">n</th>
                <th className="py-2 pr-3">CDEC media</th>
                <th className="py-2 pr-3">DE</th>
              </tr>
            </thead>
            <tbody>
              {selectedGroups.map(r => (
                <tr key={`${r.pcdeItemId}-${r.answer}`} className="border-b">
                  <td className="py-2 pr-3">{r.answer}</td>
                  <td className="py-2 pr-3">{r.n}</td>
                  <td className="py-2 pr-3">{fmt(r.cdecMean)}</td>
                  <td className="py-2 pr-3">{fmt(r.cdecSd)}</td>
                </tr>
              ))}
              {!selectedGroups.length ? <tr><td className="py-4 text-slate-600" colSpan={4}>Carga datos para ver resultados.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <H2>Correlaciones exploratorias PCDE ordinal × CDEC</H2>
        <p className="mt-2 text-sm text-slate-700">
          Solo se calculan en ítems PCDE ordinales. En 4º–5º la interpretación es más directa para ítems Likert. En 2º–3º los ítems con “Sí/A veces/No” deben interpretarse por redacción, no como escala general.
        </p>
        <div className="mt-3 space-y-2">
          {strongest.map(r => (
            <div key={r.pcdeItemId} className="rounded-xl border border-slate-200 p-3 text-sm">
              <div className="font-medium">{r.pcdeItemId} · r={fmt(r.r)} · n={r.n}</div>
              <div className="text-slate-700">{r.itemText}</div>
            </div>
          ))}
          {!strongest.length ? <p className="text-sm text-slate-600">Sin correlaciones suficientes con los datos cargados.</p> : null}
        </div>
        <Divider />
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3">Ítem</th>
                <th className="py-2 pr-3">Sección</th>
                <th className="py-2 pr-3">n</th>
                <th className="py-2 pr-3">Media PCDE</th>
                <th className="py-2 pr-3">Media CDEC</th>
                <th className="py-2 pr-3">r</th>
                <th className="py-2 pr-3">Texto</th>
              </tr>
            </thead>
            <tbody>
              {corrRows.map(r => (
                <tr key={r.pcdeItemId} className="border-b align-top">
                  <td className="py-2 pr-3 font-medium">{r.pcdeItemId}</td>
                  <td className="py-2 pr-3">{r.section}</td>
                  <td className="py-2 pr-3">{r.n}</td>
                  <td className="py-2 pr-3">{fmt(r.pcdeMean)}</td>
                  <td className="py-2 pr-3">{fmt(r.cdecMean)}</td>
                  <td className="py-2 pr-3">{fmt(r.r)}</td>
                  <td className="py-2 pr-3 min-w-[360px]">{r.itemText}</td>
                </tr>
              ))}
              {!corrRows.length ? <tr><td className="py-4 text-slate-600" colSpan={7}>Carga datos para ver correlaciones.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
