"use client";

import React from "react";
import Link from "next/link";
import { collection, collectionGroup, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2, Label, Button, Badge, Divider } from "@/components/ui";
import type { CdecVersion, Cycle, SessionDoc, SubmissionDoc } from "@/lib/types";
import { buildCdecItemAnalysis, cronbachAlpha, buildCdecMatrix } from "@/lib/analytics";
import { downloadText, toCsv } from "@/lib/csv";

function fmt(n: number | null | undefined, digits = 2) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

function shortText(text: string, max = 110) {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export default function ItemAnalysisPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <ItemAnalysisInner />
    </AuthGate>
  );
}

function ItemAnalysisInner() {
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
      setNote(`✅ Envíos CDEC cargados: ${filtered.length}`);
    } catch (e) {
      setNote("⚠️ No se pudieron cargar los datos. Revisa permisos e índices de Firestore.");
    } finally {
      setLoading(false);
    }
  };

  const itemRows = React.useMemo(() => buildCdecItemAnalysis(subs, cycle, version), [subs, cycle, version]);
  const alpha = React.useMemo(() => {
    const { rows } = buildCdecMatrix(subs, cycle, version);
    return cronbachAlpha(rows);
  }, [subs, cycle, version]);
  const weakItems = React.useMemo(() => itemRows.filter(r => (r.itemTotalCorr !== null && r.itemTotalCorr < 0.15) || r.missingPct > 0.2), [itemRows]);

  const exportRows = () => {
    downloadText(`cdec_item_analysis_${cycle}_${version}_${Date.now()}.csv`, toCsv(itemRows as any[]), "text/csv");
  };

  return (
    <main className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <H1>Análisis por ítems CDEC</H1>
            <p className="mt-2 text-sm text-slate-700">
              Revisión psicométrica exploratoria para tesis: media por ítem, faltantes, correlación ítem-total corregida y alfa si se elimina el ítem.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link className="underline text-sm font-medium" href="/admin">Panel docente</Link>
              <Link className="underline text-sm font-medium" href="/admin/analysis">Análisis</Link>
              <Link className="underline text-sm font-medium" href="/admin/dashboard">Dashboard</Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Envíos: {subs.length}</Badge>
            <Badge>Ítems: {itemRows.length}</Badge>
            <Badge>α total: {fmt(alpha)}</Badge>
            <Badge>Alertas: {weakItems.length}</Badge>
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
            <Button variant="ghost" onClick={exportRows} disabled={!itemRows.length}>Export CSV</Button>
          </div>
        </div>
        {note ? <p className="mt-3 text-sm text-slate-700">{note}</p> : null}
      </Card>

      <Card>
        <H2>Lectura rápida</H2>
        <p className="mt-2 text-sm text-slate-700">
          La correlación ítem-total corregida ayuda a detectar ítems que se comportan distinto al conjunto de la escala. Como criterio exploratorio, conviene revisar ítems con valores bajos, negativos o con muchos faltantes. No los elimines automáticamente: primero revisa redacción, comprensión infantil y coherencia pedagógica.
        </p>
        {weakItems.length ? (
          <div className="mt-3 space-y-2">
            {weakItems.slice(0, 8).map(r => (
              <div key={r.itemId} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
                <b>{r.itemId}</b> · r ítem-total: {fmt(r.itemTotalCorr)} · faltantes: {(r.missingPct * 100).toFixed(0)}%<br />
                <span className="text-slate-700">{shortText(r.text, 160)}</span>
              </div>
            ))}
          </div>
        ) : <p className="mt-3 text-sm text-slate-600">Sin alertas exploratorias con los datos cargados.</p>}
      </Card>

      <Card>
        <H2>Tabla de ítems</H2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3">Ítem</th>
                <th className="py-2 pr-3">Subescala</th>
                <th className="py-2 pr-3">n</th>
                <th className="py-2 pr-3">Media</th>
                <th className="py-2 pr-3">DE</th>
                <th className="py-2 pr-3">Faltantes</th>
                <th className="py-2 pr-3">r ítem-total</th>
                <th className="py-2 pr-3">α si elimina</th>
                <th className="py-2 pr-3">Texto</th>
              </tr>
            </thead>
            <tbody>
              {itemRows.map(r => (
                <tr key={r.itemId} className="border-b align-top">
                  <td className="py-2 pr-3 font-medium">{r.itemId}</td>
                  <td className="py-2 pr-3">{r.subscaleId}</td>
                  <td className="py-2 pr-3">{r.n}</td>
                  <td className="py-2 pr-3">{fmt(r.mean)}</td>
                  <td className="py-2 pr-3">{fmt(r.sd)}</td>
                  <td className="py-2 pr-3">{(r.missingPct * 100).toFixed(0)}%</td>
                  <td className="py-2 pr-3">{fmt(r.itemTotalCorr)}</td>
                  <td className="py-2 pr-3">{fmt(r.alphaIfDeleted)}</td>
                  <td className="py-2 pr-3 min-w-[360px]">{r.text}</td>
                </tr>
              ))}
              {!itemRows.length ? (
                <tr><td className="py-4 text-slate-600" colSpan={9}>Carga datos para ver el análisis.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <Divider />
        <p className="text-xs text-slate-600">
          Este análisis es exploratorio. Para decisiones definitivas del instrumento, combina estos datos con juicio de expertos, entrevistas cognitivas/piloto y criterios pedagógicos.
        </p>
      </Card>
    </main>
  );
}
