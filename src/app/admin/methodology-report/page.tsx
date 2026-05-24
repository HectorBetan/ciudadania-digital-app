"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, H1, H2, Label } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import type { DilemmaCodeDoc, SessionDoc, SubmissionDoc } from "@/lib/types";
import { getInstrumentSnapshot, type InstrumentSnapshotDoc } from "@/lib/instrumentSnapshots";
import { getInstrumentSettings, listInstrumentItems, type InstrumentItemDoc } from "@/lib/instruments";
import { PCDE_RESERVED_NOTE, RESEARCH_SCOPE } from "@/lib/researchConfig";
import {
  buildAnnexRows,
  buildExcludedItems,
  buildMethodologyNarrative,
  summarizeCoding,
  summarizeCvi,
  summarizeSubmissions,
  type MethodologyReviewDoc,
} from "@/lib/methodologyReport";

type LoadState = "idle" | "loading" | "ready" | "error";

function tsLabel(ts: any) {
  const d = ts?.toDate?.() ?? null;
  if (!d) return "—";
  return d.toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
}

function fmt(n: number | null | undefined, digits = 2) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

function qualityFlagRows(flags: Record<string, number>) {
  return Object.entries(flags).sort((a, b) => b[1] - a[1]);
}

export default function MethodologyReportPage() {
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
  const [sid, setSid] = React.useState("");
  const [snapshot, setSnapshot] = React.useState<InstrumentSnapshotDoc | null>(null);
  const [items, setItems] = React.useState<InstrumentItemDoc[]>([]);
  const [submissions, setSubmissions] = React.useState<SubmissionDoc[]>([]);
  const [reviews, setReviews] = React.useState<MethodologyReviewDoc[]>([]);
  const [codes, setCodes] = React.useState<DilemmaCodeDoc[]>([]);
  const [threshold, setThreshold] = React.useState(50);
  const [status, setStatus] = React.useState<LoadState>("idle");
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
      setStatus("loading");
      setNote("Cargando sesiones e instrumento…");
      try {
        const [sessionSnap, settings, instrumentItems] = await Promise.all([
          getDocs(query(collection(db, "institutions", instId, "sessions"), orderBy("createdAt", "desc"))),
          getInstrumentSettings(instId),
          listInstrumentItems(instId),
        ]);
        const sessionRows = sessionSnap.docs.map((d) => d.data() as SessionDoc);
        setSessions(sessionRows);
        setThreshold(settings.validationThreshold);
        setItems(instrumentItems);
        if (!sid && sessionRows.length) setSid(sessionRows[0]!.sid);
        setNote(null);
        setStatus("idle");
      } catch (e: any) {
        setStatus("error");
        setNote(e?.message ?? "No se pudieron cargar las sesiones.");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instId]);

  const selectedSession = React.useMemo(() => sessions.find((s) => s.sid === sid) ?? null, [sessions, sid]);

  const loadReport = async () => {
    if (!instId || !sid) return;
    setStatus("loading");
    setNote("Construyendo informe metodológico…");
    try {
      const [frozen, subSnap, reviewSnap, codeSnap] = await Promise.all([
        getInstrumentSnapshot(instId, sid),
        getDocs(collection(db, "institutions", instId, "submissions")),
        getDocs(collection(db, "institutions", instId, "expert_reviews")),
        getDocs(collection(db, "institutions", instId, "dilemma_codes")),
      ]);
      const subRows = subSnap.docs.map((d) => d.data() as SubmissionDoc).filter((s) => s.sid === sid);
      const codeRows = codeSnap.docs.map((d) => d.data() as DilemmaCodeDoc).filter((c) => c.sid === sid);
      setSnapshot(frozen);
      setSubmissions(subRows);
      setReviews(reviewSnap.docs.map((d) => d.data() as MethodologyReviewDoc));
      setCodes(codeRows);
      setStatus("ready");
      setNote(null);
    } catch (e: any) {
      setStatus("error");
      setNote(e?.message ?? "No se pudo construir el informe.");
    }
  };

  const excluded = React.useMemo(() => buildExcludedItems({
    items,
    snapshot,
    session: selectedSession,
    threshold: snapshot?.validationThreshold ?? selectedSession?.validationThresholdSnapshot ?? threshold,
  }), [items, snapshot, selectedSession, threshold]);

  const cvi = React.useMemo(() => summarizeCvi(reviews, snapshot), [reviews, snapshot]);
  const data = React.useMemo(() => summarizeSubmissions(submissions), [submissions]);
  const coding = React.useMemo(() => summarizeCoding(codes), [codes]);
  const narrative = React.useMemo(() => buildMethodologyNarrative({
    institutionId: instId,
    sessionId: sid,
    session: selectedSession,
    snapshot,
    excluded,
    cvi,
    data,
    coding,
  }), [instId, sid, selectedSession, snapshot, excluded, cvi, data, coding]);
  const annexRows = React.useMemo(() => buildAnnexRows({ snapshot, excluded }), [snapshot, excluded]);

  const exportJson = () => {
    const payload = {
      generatedAtISO: new Date().toISOString(),
      institutionId: instId,
      sessionId: sid,
      session: selectedSession,
      snapshot,
      included: snapshot?.itemIds ?? { cdec: [], dilemmas: [], pcde: [] },
      excluded,
      cvi,
      data,
      coding,
      narrative,
      annexRows,
    };
    downloadText(`informe_metodologico_${instId}_${sid}.json`, JSON.stringify(payload, null, 2), "application/json");
  };

  const exportNarrative = () => {
    downloadText(`narrativa_metodologica_${instId}_${sid}.txt`, narrative, "text/plain");
  };

  const exportAnnex = () => {
    downloadText(`anexo_items_${instId}_${sid}.csv`, toCsv(annexRows), "text/csv");
  };

  const exportExcluded = () => {
    downloadText(`items_excluidos_${instId}_${sid}.csv`, toCsv(excluded), "text/csv");
  };

  return (
    <main className="space-y-4 print:bg-white">
      <Card>
        <H1>Informe metodológico del instrumento aplicado</H1>
        <p className="mt-2 text-sm text-slate-700">
          Documento de trazabilidad para anexos y metodología: sesión, snapshot, hash, umbral de validación, ítems incluidos/excluidos, CVI, alistamiento, envíos anónimos y codificación de dilemas.
        </p>
        <p className="mt-2 text-xs text-slate-600">
          Alcance visible de tesis: {RESEARCH_SCOPE.primaryModules.join(" + ")}. {PCDE_RESERVED_NOTE}
        </p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 print:hidden">
          <div>
            <Label>Institución</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instId} onChange={(e) => { setInstId(e.target.value); setSid(""); }}>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <Label>Sesión</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={sid} onChange={(e) => setSid(e.target.value)}>
              <option value="">— Selecciona —</option>
              {sessions.map((s) => (
                <option key={s.sid} value={s.sid}>
                  {s.sid} · {s.label || "Sin etiqueta"} · {s.mode} · ciclo {s.cycle} · {s.cdecVersion}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 print:hidden">
          <Button onClick={loadReport} disabled={!instId || !sid || status === "loading"}>Generar informe</Button>
          <Button variant="ghost" onClick={() => window.print()} disabled={status !== "ready"}>Imprimir / Guardar PDF</Button>
          <Button variant="ghost" onClick={exportNarrative} disabled={status !== "ready"}>Export narrativa TXT</Button>
          <Button variant="ghost" onClick={exportAnnex} disabled={status !== "ready"}>Export anexo ítems CSV</Button>
          <Button variant="ghost" onClick={exportExcluded} disabled={status !== "ready"}>Export excluidos CSV</Button>
          <Button variant="ghost" onClick={exportJson} disabled={status !== "ready"}>Export informe JSON</Button>
          <Link className="inline-flex" href="/admin"><Button variant="ghost">Volver</Button></Link>
        </div>
        {note ? <p className={`mt-2 text-sm ${status === "error" ? "text-rose-700" : "text-slate-600"}`}>{note}</p> : null}
      </Card>

      <Card>
        <H2>Control ético/documental</H2>
        {selectedSession ? (
          <div className="mt-3 space-y-3 text-sm text-slate-700">
            <div className="flex flex-wrap gap-2">
              <Badge>{(selectedSession as any).ethicsControl?.requireBeforeStart ? "ética exigida" : "ética no bloqueante"}</Badge>
              <Badge>{(selectedSession as any).ethicsControl?.applicationEnabled ? "habilitada" : "pendiente"}</Badge>
              <Badge>autorización: {(selectedSession as any).ethicsControl?.institutionalAuthorizationStatus ?? "sin registro"}</Badge>
              <Badge>consentimientos: {(selectedSession as any).ethicsControl?.consentReceived ?? 0}/{(selectedSession as any).ethicsControl?.consentExpected ?? "—"}</Badge>
              <Badge>asentimientos: {(selectedSession as any).ethicsControl?.assentReceived ?? 0}/{(selectedSession as any).ethicsControl?.assentExpected ?? "—"}</Badge>
            </div>
            <p className="text-xs text-slate-600">
              Este control documenta autorización, consentimientos y asentimientos como datos agregados. No debe contener nombres ni datos personales.
            </p>
          </div>
        ) : <p className="mt-3 text-sm text-slate-600">Selecciona una sesión.</p>}
      </Card>

      <Card>
        <H2>Ficha técnica de sesión</H2>
        {selectedSession ? (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-2 text-sm">
            <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200"><div className="text-xs text-slate-500">Sesión</div><div className="font-semibold">{selectedSession.sid}</div></div>
            <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200"><div className="text-xs text-slate-500">Modo</div><div className="font-semibold">{selectedSession.mode}</div></div>
            <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200"><div className="text-xs text-slate-500">Ciclo</div><div className="font-semibold">{selectedSession.cycle}</div></div>
            <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200"><div className="text-xs text-slate-500">Creada</div><div className="font-semibold">{tsLabel(selectedSession.createdAt)}</div></div>
          </div>
        ) : <p className="mt-3 text-sm text-slate-600">Selecciona una sesión.</p>}
      </Card>

      <Card>
        <H2>Snapshot y trazabilidad del instrumento</H2>
        {snapshot ? (
          <div className="mt-3 space-y-3 text-sm text-slate-700">
            <div className="flex flex-wrap gap-2">
              <Badge>Hash: {snapshot.hash.slice(0, 16)}…</Badge>
              <Badge>Umbral: {snapshot.validationThreshold}%</Badge>
              <Badge>CDEC: {snapshot.itemCounts.cdec}</Badge>
              <Badge>Dilemas: {snapshot.itemCounts.dilemmas}</Badge>
              <Badge>PCDE reservado: {snapshot.itemCounts.pcde}</Badge>
              <Badge>Banco: {snapshot.bankVersion}</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">Fuente CDEC: <strong>{snapshot.source.cdec}</strong></div>
              <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">Fuente dilemas: <strong>{snapshot.source.dilemmas}</strong></div>
              <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">Fuente PCDE: <strong>{snapshot.source.pcde}</strong></div>
            </div>
            {snapshot.notes?.length ? <ul className="list-disc pl-5 text-xs text-amber-800">{snapshot.notes.map((n, i) => <li key={i}>{n}</li>)}</ul> : null}
          </div>
        ) : (
          <p className="mt-3 text-sm text-amber-800">No hay snapshot cargado. Genera el informe o congela el instrumento para sesiones antiguas.</p>
        )}
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <H2>Validación experta</H2>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Badge>Ítems CVI: {cvi.nItems}</Badge>
            <Badge>Expertos: {cvi.nExperts}</Badge>
            <Badge>Revisiones: {cvi.nReviews}</Badge>
            <Badge>Revisar: {cvi.itemsToReview}</Badge>
          </div>
          <p className="mt-3 text-sm text-slate-700">S-CVI/Ave claridad: <strong>{fmt(cvi.sCviAveClarity, 3)}</strong></p>
          <p className="text-sm text-slate-700">S-CVI/Ave pertinencia: <strong>{fmt(cvi.sCviAveRelevance, 3)}</strong></p>
          <p className="text-sm text-slate-700">S-CVI/Ave representatividad: <strong>{fmt(cvi.sCviAveRepresentativeness, 3)}</strong></p>
        </Card>
        <Card>
          <H2>Datos anónimos</H2>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Badge>Envíos: {data.submissions}</Badge>
            <Badge>AnonId únicos: {data.uniqueAnonIds}</Badge>
            <Badge>CDEC: {data.cdecSubmissions}</Badge>
            <Badge>Dilemas: {data.dilemmaSubmissions}</Badge>
          </div>
          <p className="mt-3 text-sm text-slate-700">Duración promedio: <strong>{fmt(data.avgDurationMinutes, 1)} min</strong></p>
          {qualityFlagRows(data.qualityFlags).length ? (
            <div className="mt-2 text-xs text-amber-800">{qualityFlagRows(data.qualityFlags).map(([k, v]) => <div key={k}>{k}: {v}</div>)}</div>
          ) : <p className="mt-2 text-xs text-slate-600">Sin banderas de calidad registradas.</p>}
        </Card>
        <Card>
          <H2>Codificación de dilemas</H2>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Badge>Códigos: {coding.codes}</Badge>
            <Badge>Casos: {coding.codedCases}</Badge>
            <Badge>Codificadores: {coding.coders}</Badge>
            <Badge>Doble codificación: {coding.doubleCodedCases}</Badge>
          </div>
          <p className="mt-3 text-xs text-slate-600">La doble codificación permite revisar acuerdo entre codificadores y fortalecer la confiabilidad del análisis cualitativo.</p>
        </Card>
      </div>

      <Card>
        <H2>Ítems incluidos en el snapshot</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div>
            <h3 className="font-semibold">CDEC-P</h3>
            <div className="mt-2 max-h-72 overflow-auto rounded-xl border border-slate-200">
              {(snapshot?.modules?.cdec?.items ?? []).map((it: any, i: number) => (
                <div key={it.id} className="border-b border-slate-100 p-2 last:border-b-0">
                  <span className="font-medium">{i + 1}. {it.id}</span> · {it.text}
                </div>
              ))}
              {!snapshot?.modules?.cdec?.items?.length ? <p className="p-3 text-slate-600">Sin ítems CDEC en el snapshot.</p> : null}
            </div>
          </div>
          <div>
            <h3 className="font-semibold">Dilemas</h3>
            <div className="mt-2 max-h-72 overflow-auto rounded-xl border border-slate-200">
              {(snapshot?.modules?.dilemmas ?? []).map((it: any, i: number) => (
                <div key={it.id} className="border-b border-slate-100 p-2 last:border-b-0">
                  <span className="font-medium">{i + 1}. {it.id}</span> · {it.title ?? it.id}
                </div>
              ))}
              {!snapshot?.modules?.dilemmas?.length ? <p className="p-3 text-slate-600">Sin dilemas en el snapshot.</p> : null}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <H2>Ítems excluidos o no visibles para esta aplicación</H2>
        <p className="mt-2 text-sm text-slate-600">Incluye ítems del banco dinámico que no entraron al snapshot por umbral, archivo, versión/forma o reserva metodológica.</p>
        <div className="mt-3 max-h-80 overflow-auto rounded-xl border border-slate-200 text-sm">
          {excluded.slice(0, 120).map((it) => (
            <div key={`${it.module}_${it.itemId}`} className="border-b border-slate-100 p-3 last:border-b-0">
              <div className="font-semibold">{it.module} · {it.itemId}</div>
              <div className="text-xs text-slate-600">{it.reason} · Validación {it.validationPercent}% · Expertos {it.reviewCount}</div>
              <div className="mt-1 text-slate-700">{it.text}</div>
            </div>
          ))}
          {!excluded.length ? <p className="p-3 text-slate-600">No hay ítems excluidos para mostrar.</p> : null}
        </div>
      </Card>

      <Card>
        <H2>Narrativa metodológica exportable</H2>
        <div className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-800 ring-1 ring-slate-200">
          {narrative}
        </div>
      </Card>
    </main>
  );
}
