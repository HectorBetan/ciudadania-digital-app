"use client";

import React from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2, Label, Button, Badge, Divider } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import { fleissKappaBinaryByItem } from "@/lib/analytics";
import { PCDE_RESERVED_NOTE, RESEARCH_SCOPE } from "@/lib/researchConfig";

const CRITERIA = [
  { key: "clarity", label: "Claridad" },
  { key: "relevance", label: "Pertinencia" },
  { key: "representativeness", label: "Representatividad" },
] as const;

type Review = {
  instId: string;
  module: "cdec" | "dilemmas" | "pcde";
  cycle: "23" | "45";
  itemId: string;
  itemText?: string;
  clarity: number;
  relevance: number;
  representativeness: number;
  recommendation: string;
  comment?: string;
  expertEmail: string;
  createdAt?: any;
};

function fmt(n: number | null | undefined, digits = 3) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

function computeCvi(reviews: Review[]) {
  const byItem = new Map<string, Review[]>();
  for (const r of reviews) {
    if (!byItem.has(r.itemId)) byItem.set(r.itemId, []);
    byItem.get(r.itemId)!.push(r);
  }
  const itemRows: any[] = [];
  for (const [itemId, rs] of byItem.entries()) {
    const n = rs.length;
    const cvi = (key: keyof Review) => {
      const ok = rs.filter((r) => Number(r[key]) >= 3).length;
      return n ? ok / n : 0;
    };
    const mean = (key: keyof Review) => {
      const xs = rs.map((r) => Number(r[key])).filter((x) => Number.isFinite(x));
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
    };
    const recCounts = rs.reduce((acc: Record<string, number>, r) => {
      acc[r.recommendation] = (acc[r.recommendation] ?? 0) + 1;
      return acc;
    }, {});
    const dominant = Object.entries(recCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
    const comments = rs.map((r) => r.comment?.trim()).filter(Boolean) as string[];
    const minCvi = Math.min(cvi("clarity"), cvi("relevance"), cvi("representativeness"));
    itemRows.push({
      itemId,
      itemText: rs[0]?.itemText ?? "",
      nExperts: n,
      I_CVI_Clarity: cvi("clarity"),
      I_CVI_Relevance: cvi("relevance"),
      I_CVI_Represent: cvi("representativeness"),
      Mean_Clarity: mean("clarity"),
      Mean_Relevance: mean("relevance"),
      Mean_Represent: mean("representativeness"),
      Min_I_CVI: minCvi,
      DominantRecommendation: dominant,
      RecommendationCounts: Object.entries(recCounts).map(([k, v]) => `${k}:${v}`).join("; "),
      CommentsCount: comments.length,
      Comments: comments.join(" | "),
      ReviewFlag: minCvi < 0.78 || dominant !== "conservar" ? "revisar" : "ok"
    });
  }
  const avg = (k: string) => itemRows.reduce((a, r) => a + Number(r[k] ?? 0), 0) / (itemRows.length || 1);
  const experts = Array.from(new Set(reviews.map((r) => r.expertEmail))).sort();
  const progressRows = experts.map((expertEmail) => {
    const rs = reviews.filter((r) => r.expertEmail === expertEmail);
    const uniqueItems = new Set(rs.map((r) => r.itemId)).size;
    return {
      expertEmail,
      reviewedItems: uniqueItems,
      totalReviews: rs.length,
      comments: rs.filter((r) => !!r.comment?.trim()).length,
      recommendationsToAdjust: rs.filter((r) => r.recommendation !== "conservar").length,
      coveragePct: itemRows.length ? uniqueItems / itemRows.length : 0
    };
  });
  const kappaRows = CRITERIA.map((c) => fleissKappaBinaryByItem(
    reviews.map((r) => ({ itemId: r.itemId, rating: (r as any)[c.key] })),
    c.label
  ));
  const summary = {
    nItems: itemRows.length,
    nExperts: experts.length,
    nReviews: reviews.length,
    S_CVI_Ave_Clarity: avg("I_CVI_Clarity"),
    S_CVI_Ave_Relevance: avg("I_CVI_Relevance"),
    S_CVI_Ave_Represent: avg("I_CVI_Represent"),
    itemsToReview: itemRows.filter((r) => r.ReviewFlag === "revisar").length,
  };
  return { itemRows, progressRows, kappaRows, summary };
}

export default function CVIPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin", "expert"]}>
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

  const [module, setModule] = React.useState<"cdec" | "dilemmas" | "pcde">("cdec");
  const [cycle, setCycle] = React.useState<"23" | "45">("45");
  const [reviews, setReviews] = React.useState<Review[]>([]);
  const [note, setNote] = React.useState<string | null>(null);

  const load = async () => {
    if (!instId) return;
    setNote("Cargando revisiones de expertos…");
    const ref = collection(db, "institutions", instId, "expert_reviews");
    const q = query(ref, where("module", "==", module), where("cycle", "==", cycle));
    const snap = await getDocs(q);
    setReviews(snap.docs.map((d) => d.data() as Review));
    setNote(null);
  };

  const { itemRows, progressRows, kappaRows, summary } = computeCvi(reviews);

  const exportDetails = () => {
    downloadText(`CVI_items_${instId}_${module}_${cycle}.csv`, toCsv(itemRows), "text/csv");
  };
  const exportRaw = () => {
    downloadText(`CVI_reviews_${instId}_${module}_${cycle}.json`, JSON.stringify(reviews, null, 2), "application/json");
  };
  const exportProgress = () => {
    downloadText(`CVI_avance_expertos_${instId}_${module}_${cycle}.csv`, toCsv(progressRows), "text/csv");
  };
  const exportComments = () => {
    const commentRows = reviews
      .filter((r) => r.comment?.trim())
      .map((r) => ({
        itemId: r.itemId,
        module: r.module,
        cycle: r.cycle,
        expertEmail: r.expertEmail,
        recommendation: r.recommendation,
        clarity: r.clarity,
        relevance: r.relevance,
        representativeness: r.representativeness,
        comment: r.comment,
        itemText: r.itemText ?? ""
      }));
    downloadText(`CVI_observaciones_${instId}_${module}_${cycle}.csv`, toCsv(commentRows), "text/csv");
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Reporte de Validez de Contenido (CVI)</H1>
        <p className="mt-2 text-sm text-slate-700">
          Calcula I-CVI por ítem y S-CVI/Ave para Claridad, Pertinencia y Representatividad usando criterio ≥ 3. Ahora incluye avance por experto, observaciones y acuerdo exploratorio entre jueces.
        </p>
        <p className="mt-2 text-xs text-slate-600">
          El acuerdo se calcula de forma exploratoria con categorías binarias: válido/relevante si la calificación es 3 o 4; no válido si es 1 o 2.
        </p>
        {!RESEARCH_SCOPE.pcdeVisibleInThesis ? (
          <p className="mt-2 text-xs text-slate-600">{PCDE_RESERVED_NOTE} Por eso no aparece en el selector principal de CVI para tesis.</p>
        ) : null}

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>Institución</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={instId} onChange={(e) => setInstId(e.target.value)}>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <Label>Módulo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={module} onChange={(e) => setModule(e.target.value as any)}>
              <option value="cdec">Escala (CDEC)</option>
              <option value="dilemmas">Dilemas</option>
              {RESEARCH_SCOPE.pcdeVisibleInThesis ? <option value="pcde">PCDE</option> : null}
            </select>
          </div>
          <div>
            <Label>Ciclo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={cycle} onChange={(e) => setCycle(e.target.value as any)}>
              <option value="23">2º–3º</option>
              <option value="45">4º–5º</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={load}>Cargar</Button>
          <Button variant="ghost" onClick={() => window.print()} disabled={!reviews.length}>Imprimir / Guardar PDF</Button>
          <Button variant="ghost" onClick={exportDetails} disabled={!reviews.length}>Export CVI ítems (CSV)</Button>
          <Button variant="ghost" onClick={exportProgress} disabled={!reviews.length}>Export avance expertos (CSV)</Button>
          <Button variant="ghost" onClick={exportComments} disabled={!reviews.length}>Export observaciones (CSV)</Button>
          <Button variant="ghost" onClick={exportRaw} disabled={!reviews.length}>Export reviews (JSON)</Button>
        </div>
        {note ? <p className="mt-2 text-sm text-slate-600">{note}</p> : null}
      </Card>

      <Card>
        <H2>Resumen</H2>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <Badge>Ítems: {summary.nItems}</Badge>
          <Badge>Expertos: {summary.nExperts}</Badge>
          <Badge>Revisiones: {summary.nReviews}</Badge>
          <Badge>Ítems para revisar: {summary.itemsToReview}</Badge>
          <Badge>S-CVI/Ave Claridad: {fmt(summary.S_CVI_Ave_Clarity)}</Badge>
          <Badge>S-CVI/Ave Pertinencia: {fmt(summary.S_CVI_Ave_Relevance)}</Badge>
          <Badge>S-CVI/Ave Representatividad: {fmt(summary.S_CVI_Ave_Represent)}</Badge>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          Recomendación: antes de pilotear, revisa ítems con I-CVI bajo, recomendación dominante distinta de “conservar” o comentarios recurrentes.
        </p>
      </Card>

      <Card>
        <H2>Avance por experto</H2>
        <p className="mt-2 text-xs text-slate-600">Permite verificar si todos los expertos asignados han revisado el mismo banco de ítems.</p>
        <Divider />
        <div className="space-y-2">
          {progressRows.map((r) => (
            <div key={r.expertEmail} className="rounded-xl border border-slate-200 p-3">
              <div className="text-sm font-semibold">{r.expertEmail}</div>
              <div className="mt-1 flex flex-wrap gap-2 text-xs">
                <Badge>Ítems revisados: {r.reviewedItems}</Badge>
                <Badge>Cobertura: {fmt(r.coveragePct * 100, 1)}%</Badge>
                <Badge>Comentarios: {r.comments}</Badge>
                <Badge>Recomienda ajustar/revisar: {r.recommendationsToAdjust}</Badge>
              </div>
            </div>
          ))}
          {!progressRows.length ? <p className="text-sm text-slate-600">No hay avance cargado.</p> : null}
        </div>
      </Card>

      <Card>
        <H2>Acuerdo exploratorio entre expertos</H2>
        <p className="mt-2 text-xs text-slate-600">
          Fleiss/Kappa binario aproximado por criterio. Úsalo como señal complementaria, no como único criterio de decisión.
        </p>
        <Divider />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {kappaRows.map((r) => (
            <div key={r.criterion} className="rounded-xl border border-slate-200 p-3">
              <div className="text-sm font-bold">{r.criterion}</div>
              <div className="mt-1 text-xs text-slate-600">Ítems usados: {r.nItems} · Calificaciones: {r.nRatings}</div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <Badge>P̄: {fmt(r.pBar)}</Badge>
                <Badge>Pe: {fmt(r.pExpected)}</Badge>
                <Badge>Kappa: {fmt(r.kappa)}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <H2>Detalle por ítem (I-CVI)</H2>
        <p className="mt-2 text-xs text-slate-600">Se muestra una vista corta; usa Export CSV para el archivo completo con observaciones.</p>
        <Divider />
        <div className="space-y-2">
          {itemRows.slice(0, 60).map((r) => (
            <div key={r.itemId} className={`rounded-xl border p-3 ${r.ReviewFlag === "revisar" ? "border-amber-300 bg-amber-50" : "border-slate-200"}`}>
              <div className="text-sm font-semibold">{r.itemId}</div>
              <div className="mt-1 flex flex-wrap gap-2 text-xs">
                <Badge>n={r.nExperts}</Badge>
                <Badge>I-CVI C={fmt(r.I_CVI_Clarity, 2)}</Badge>
                <Badge>I-CVI P={fmt(r.I_CVI_Relevance, 2)}</Badge>
                <Badge>I-CVI R={fmt(r.I_CVI_Represent, 2)}</Badge>
                <Badge>{r.DominantRecommendation || "—"}</Badge>
                <Badge>{r.ReviewFlag}</Badge>
                <Badge>Comentarios: {r.CommentsCount}</Badge>
              </div>
              {r.Comments ? <div className="mt-2 text-xs text-slate-700"><b>Comentarios:</b> {r.Comments}</div> : null}
            </div>
          ))}
          {!itemRows.length ? <p className="text-sm text-slate-600">No hay revisiones cargadas.</p> : null}
        </div>
      </Card>
    </main>
  );
}
