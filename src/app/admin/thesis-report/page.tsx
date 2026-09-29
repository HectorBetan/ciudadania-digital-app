"use client";

import React from "react";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, H1, H2, Label } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import type { CdecVersion, Cycle, DilemmaCodeDoc, SessionDoc, SubmissionDoc } from "@/lib/types";
import { buildCdecItemAnalysis, buildCdecMatrix, computeCdecScores, cronbachAlpha } from "@/lib/analytics";
import { DILEMMA_RUBRIC_DIMENSIONS, dilemmaScoreSum } from "@/lib/dilemmaRubric";
import { RESEARCH_SCOPE } from "@/lib/researchConfig";
import { buildDilemmaAgreement } from "@/lib/dilemmaAgreement";
import { LegacyAnalysisNotice } from "@/components/LegacyAnalysisNotice";

type ReviewDoc = {
  instId: string;
  module: "cdec" | "dilemmas" | "pcde";
  cycle: Cycle;
  itemId: string;
  itemText?: string;
  clarity: number;
  relevance: number;
  representativeness: number;
  recommendation: "conservar" | "ajustar" | "revisar" | "reubicar" | "eliminar" | string;
  comment?: string;
  expertEmail: string;
  createdAt?: any;
};

type PairedRow = {
  anonId: string;
  pre: number;
  post: number;
  delta: number;
};

function fmt(n: number | null | undefined, digits = 2) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

function pct(n: number | null | undefined, digits = 0) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return `${(n * 100).toFixed(digits)}%`;
}

function mean(xs: number[]) {
  const vals = xs.filter(Number.isFinite);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

function sd(xs: number[]) {
  const vals = xs.filter(Number.isFinite);
  if (vals.length < 2) return null;
  const m = mean(vals) as number;
  return Math.sqrt(vals.reduce((a, x) => a + (x - m) ** 2, 0) / (vals.length - 1));
}

function toDateMs(v: any) {
  const d = v?.toDate?.() ?? (typeof v === "string" ? new Date(v) : null);
  return d && !Number.isNaN(d.getTime()) ? d.getTime() : 0;
}

function latestByAnonMode(subs: SubmissionDoc[]) {
  const map = new Map<string, SubmissionDoc>();
  for (const s of subs) {
    if (s.analysisMode === "independent") continue;
    const key = `${s.anonId}__${s.mode}`;
    const prev = map.get(key);
    if (!prev || toDateMs((s as any).createdAt) >= toDateMs((prev as any).createdAt)) map.set(key, s);
  }
  return map;
}

function pairedCdecRows(subs: SubmissionDoc[], cycle: Cycle, version: CdecVersion): PairedRow[] {
  const latest = latestByAnonMode(subs.filter((s) => !!s.payload?.cdec && s.cycle === cycle && s.cdecVersion === version));
  const ids = Array.from(new Set(Array.from(latest.values()).map((s) => s.anonId)));
  const rows: PairedRow[] = [];
  for (const anonId of ids) {
    const pre = latest.get(`${anonId}__pre`);
    const post = latest.get(`${anonId}__post`);
    if (!pre || !post) continue;
    const preScore = computeCdecScores(pre.payload.cdec, cycle, version).totalMean;
    const postScore = computeCdecScores(post.payload.cdec, cycle, version).totalMean;
    if (typeof preScore === "number" && typeof postScore === "number") rows.push({ anonId, pre: preScore, post: postScore, delta: postScore - preScore });
  }
  return rows;
}

function pairedDomainRows(subs: SubmissionDoc[], cycle: Cycle, version: CdecVersion) {
  const latest = latestByAnonMode(subs.filter((s) => !!s.payload?.cdec && s.cycle === cycle && s.cdecVersion === version));
  const ids = Array.from(new Set(Array.from(latest.values()).map((s) => s.anonId)));
  const domains = new Set<string>();
  for (const s of latest.values()) Object.keys(computeCdecScores(s.payload.cdec, cycle, version).domainMeans).forEach((d) => domains.add(d));
  return Array.from(domains).sort().map((domain) => {
    const deltas: number[] = [];
    for (const anonId of ids) {
      const pre = latest.get(`${anonId}__pre`);
      const post = latest.get(`${anonId}__post`);
      if (!pre || !post) continue;
      const preVal = computeCdecScores(pre.payload.cdec, cycle, version).domainMeans[domain];
      const postVal = computeCdecScores(post.payload.cdec, cycle, version).domainMeans[domain];
      if (typeof preVal === "number" && typeof postVal === "number") deltas.push(postVal - preVal);
    }
    return { domain, deltaMean: mean(deltas), n: deltas.length };
  });
}

function summarizeModeScores(subs: SubmissionDoc[], cycle: Cycle, version: CdecVersion, mode: "pre" | "post") {
  const scores = subs
    .filter((s) => s.mode === mode && !!s.payload?.cdec && s.cycle === cycle && s.cdecVersion === version)
    .map((s) => computeCdecScores(s.payload.cdec, cycle, version).totalMean)
    .filter((x): x is number => typeof x === "number");
  return { n: scores.length, mean: mean(scores), sd: sd(scores) };
}

function summarizeDilemmaCodes(codes: DilemmaCodeDoc[], mode: "pre" | "post") {
  const rows = codes.filter((c) => c.mode === mode);
  const totals = rows.map((c) => dilemmaScoreSum(c.scores)).filter(Number.isFinite);
  const levels = rows.map((c) => Number(c.globalLevel)).filter((n) => Number.isFinite(n));
  const byDim = DILEMMA_RUBRIC_DIMENSIONS.map((dim) => {
    const vals = rows.map((c) => Number((c.scores as any)?.[dim.key] ?? 0)).filter(Number.isFinite);
    return { key: dim.key, label: dim.label, mean: mean(vals), n: vals.length };
  });
  return { n: rows.length, avgTotal: mean(totals), avgLevel: mean(levels), byDim };
}

function buildCviSummary(reviews: ReviewDoc[]) {
  const validReviews = reviews.filter((r) => r.module !== "pcde");
  const byItem = new Map<string, ReviewDoc[]>();
  for (const r of validReviews) {
    const key = `${r.module}__${r.cycle}__${r.itemId}`;
    if (!byItem.has(key)) byItem.set(key, []);
    byItem.get(key)!.push(r);
  }
  const itemRows = Array.from(byItem.entries()).map(([key, rs]) => {
    const n = rs.length;
    const cvi = (field: "clarity" | "relevance" | "representativeness") => n ? rs.filter((r) => Number(r[field]) >= 3).length / n : 0;
    const minCvi = Math.min(cvi("clarity"), cvi("relevance"), cvi("representativeness"));
    const module = rs[0]?.module ?? "cdec";
    const cycle = rs[0]?.cycle ?? "45";
    const recommendationCounts = rs.reduce((acc: Record<string, number>, r) => {
      acc[r.recommendation] = (acc[r.recommendation] ?? 0) + 1;
      return acc;
    }, {});
    const dominant = Object.entries(recommendationCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
    return {
      key,
      module,
      cycle,
      itemId: rs[0]?.itemId ?? "",
      nExperts: n,
      clarity: cvi("clarity"),
      relevance: cvi("relevance"),
      representativeness: cvi("representativeness"),
      minCvi,
      dominant,
      flag: minCvi < 0.78 || dominant !== "conservar" ? "revisar" : "ok",
      comments: rs.filter((r) => r.comment?.trim()).length,
    };
  });
  const experts = new Set(validReviews.map((r) => r.expertEmail));
  const avg = (field: "clarity" | "relevance" | "representativeness") => mean(itemRows.map((r) => r[field]).filter(Number.isFinite));
  return {
    nItems: itemRows.length,
    nExperts: experts.size,
    nReviews: validReviews.length,
    cviClarity: avg("clarity"),
    cviRelevance: avg("relevance"),
    cviRepresentativeness: avg("representativeness"),
    itemsToReview: itemRows.filter((r) => r.flag === "revisar").length,
    itemRows,
  };
}

function buildNarrative(args: {
  preN: number;
  postN: number;
  pairedN: number;
  preMean: number | null;
  postMean: number | null;
  deltaMean: number | null;
  dz: number | null;
  alphaPre: number | null;
  alphaPost: number | null;
  codedPre: number;
  codedPost: number;
  cviItems: number;
  cviItemsToReview: number;
  doubleCodedCases: number;
  avgKappa: number | null;
}) {
  const paragraphs: string[] = [];
  paragraphs.push("El reporte integra los resultados de la escala CDEC-P y la codificación de dilemas ético-convivenciales para apoyar una lectura pretest/postest de carácter descriptivo e interpretativo. La información se presenta de manera agregada y anónima, por lo que no debe utilizarse para clasificar o señalar estudiantes de forma individual.");
  if (args.preN || args.postN) {
    paragraphs.push(`En la medición inicial se registran ${args.preN} envío(s) CDEC y en la medición final ${args.postN} envío(s). La media inicial es ${fmt(args.preMean)} y la media final es ${fmt(args.postMean)} en escala 1 a 4.`);
  } else {
    paragraphs.push("Aún no se han cargado envíos suficientes para interpretar tendencias cuantitativas de CDEC-P.");
  }
  if (args.pairedN > 0) {
    const direction = (args.deltaMean ?? 0) > 0 ? "un aumento" : (args.deltaMean ?? 0) < 0 ? "una disminución" : "un cambio neutro";
    paragraphs.push(`La comparación pareada por anonId incluye ${args.pairedN} participante(s) anónimo(s) con pretest y postest. El cambio promedio es ${fmt(args.deltaMean)}, lo que describe ${direction} en la tendencia grupal. Cohen dz se estima en ${fmt(args.dz)}, solo como indicador exploratorio del tamaño del cambio dentro del grupo.`);
  } else {
    paragraphs.push("No hay suficientes registros históricos emparejables para estimar cambio pareado. Las sesiones nuevas comparan resultados de grupo y se excluyen del pareado. El identificador histórico del navegador no acredita que haya respondido la misma persona.");
  }
  if (args.alphaPre !== null || args.alphaPost !== null) {
    paragraphs.push(`La consistencia interna exploratoria muestra α pretest = ${fmt(args.alphaPre)} y α postest = ${fmt(args.alphaPost)}. Estos valores deben leerse junto con el análisis por ítems y la validación por expertos, no como criterio único de calidad del instrumento.`);
  }
  if (args.codedPre || args.codedPost) {
    paragraphs.push(`En dilemas se cuenta con ${args.codedPre} codificación(es) para pretest y ${args.codedPost} para postest. Estas codificaciones permiten interpretar cambios en empatía, privacidad, búsqueda de ayuda, reparación, autocontrol, no difusión y diálogo.`);
    if (args.doubleCodedCases > 0) {
      paragraphs.push(`La confiabilidad de la codificación cualitativa cuenta con ${args.doubleCodedCases} caso(s) doblemente codificado(s). El kappa promedio exploratorio por dimensiones es ${fmt(args.avgKappa, 3)}, indicador que debe interpretarse como apoyo metodológico y no como decisión automática.`);
    } else {
      paragraphs.push("Aún no hay doble codificación suficiente para estimar acuerdo entre codificadores. Se recomienda que dos o más docentes investigadores codifiquen una muestra común de dilemas antes del cierre del análisis cualitativo.");
    }
  } else {
    paragraphs.push("Las respuestas abiertas de dilemas todavía requieren codificación manual con rúbrica para fortalecer el componente cualitativo del análisis.");
  }
  if (args.cviItems) {
    paragraphs.push(`El juicio de expertos incluye ${args.cviItems} ítem(s) revisado(s). Hay ${args.cviItemsToReview} ítem(s) marcados para revisión por bajo CVI mínimo o recomendación diferente a conservar.`);
  }
  return paragraphs;
}

export default function ThesisReportPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <ThesisReportInner />
    </AuthGate>
  );
}

function ThesisReportInner() {
  const { grant } = useAuth();
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const grantedInstOptions = grant?.institutionIds ?? [];
  const [instOptions, setInstOptions] = React.useState<string[]>(grantedInstOptions);
  const [instId, setInstId] = React.useState(grantedInstOptions[0] ?? "");
  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [preSid, setPreSid] = React.useState("all");
  const [postSid, setPostSid] = React.useState("all");
  const [cycle, setCycle] = React.useState<Cycle>("45");
  const [version, setVersion] = React.useState<CdecVersion>("full");
  const [subs, setSubs] = React.useState<SubmissionDoc[]>([]);
  const [codes, setCodes] = React.useState<DilemmaCodeDoc[]>([]);
  const [reviews, setReviews] = React.useState<ReviewDoc[]>([]);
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
      const snap = await getDocs(collection(db, "institutions", instId, "sessions"));
      const list = snap.docs.map((d) => d.data() as SessionDoc).sort((a, b) => String(a.sid).localeCompare(String(b.sid)));
      setSessions(list);
    })();
  }, [instId]);

  const load = async () => {
    if (!instId) return;
    setLoading(true);
    setNote("Cargando datos integrados…");
    try {
      const subSnap = await getDocs(query(collection(db, "institutions", instId, "submissions"), where("cycle", "==", cycle), where("cdecVersion", "==", version)));
      let subList = subSnap.docs.map((d) => d.data() as SubmissionDoc);
      if (preSid !== "all") subList = subList.filter((s) => s.mode !== "pre" || s.sid === preSid);
      if (postSid !== "all") subList = subList.filter((s) => s.mode !== "post" || s.sid === postSid);
      setSubs(subList);

      const codeSnap = await getDocs(query(collection(db, "institutions", instId, "dilemma_codes"), where("cycle", "==", cycle)));
      let codeList = codeSnap.docs.map((d) => d.data() as DilemmaCodeDoc);
      if (preSid !== "all") codeList = codeList.filter((c) => c.mode !== "pre" || c.sid === preSid);
      if (postSid !== "all") codeList = codeList.filter((c) => c.mode !== "post" || c.sid === postSid);
      setCodes(codeList);

      const reviewSnap = await getDocs(query(collection(db, "institutions", instId, "expert_reviews"), where("cycle", "==", cycle)));
      setReviews(reviewSnap.docs.map((d) => d.data() as ReviewDoc).filter((r) => r.module !== "pcde"));
      setNote(`✅ Reporte cargado: ${subList.length} envío(s), ${codeList.length} codificación(es), ${reviewSnap.size} revisión(es) expertas.`);
    } catch (error) {
      console.error(error);
      setNote("⚠️ No se pudo cargar el reporte integrado. Revisa permisos, reglas de Firestore o índices.");
    } finally {
      setLoading(false);
    }
  };

  const preSummary = React.useMemo(() => summarizeModeScores(subs, cycle, version, "pre"), [subs, cycle, version]);
  const postSummary = React.useMemo(() => summarizeModeScores(subs, cycle, version, "post"), [subs, cycle, version]);
  const paired = React.useMemo(() => pairedCdecRows(subs, cycle, version), [subs, cycle, version]);
  const pairedDeltaMean = React.useMemo(() => mean(paired.map((r) => r.delta)), [paired]);
  const pairedDeltaSd = React.useMemo(() => sd(paired.map((r) => r.delta)), [paired]);
  const dz = React.useMemo(() => (pairedDeltaMean !== null && pairedDeltaSd && pairedDeltaSd > 0 ? pairedDeltaMean / pairedDeltaSd : null), [pairedDeltaMean, pairedDeltaSd]);
  const domainDeltas = React.useMemo(() => pairedDomainRows(subs, cycle, version), [subs, cycle, version]);

  const preCdecSubs = React.useMemo(() => subs.filter((s) => s.mode === "pre" && !!s.payload?.cdec), [subs]);
  const postCdecSubs = React.useMemo(() => subs.filter((s) => s.mode === "post" && !!s.payload?.cdec), [subs]);
  const alphaPre = React.useMemo(() => cronbachAlpha(buildCdecMatrix(preCdecSubs, cycle, version).rows), [preCdecSubs, cycle, version]);
  const alphaPost = React.useMemo(() => cronbachAlpha(buildCdecMatrix(postCdecSubs, cycle, version).rows), [postCdecSubs, cycle, version]);
  const itemRows = React.useMemo(() => buildCdecItemAnalysis(subs.filter((s) => !!s.payload?.cdec), cycle, version), [subs, cycle, version]);
  const itemAlerts = React.useMemo(() => itemRows.filter((r) => (r.itemTotalCorr !== null && r.itemTotalCorr < 0.15) || r.missingPct > 0.2), [itemRows]);

  const dilemmaPre = React.useMemo(() => summarizeDilemmaCodes(codes, "pre"), [codes]);
  const dilemmaPost = React.useMemo(() => summarizeDilemmaCodes(codes, "post"), [codes]);
  const dilemmaDimRows = React.useMemo(() => DILEMMA_RUBRIC_DIMENSIONS.map((dim) => {
    const pre = dilemmaPre.byDim.find((r) => r.key === dim.key)?.mean ?? null;
    const post = dilemmaPost.byDim.find((r) => r.key === dim.key)?.mean ?? null;
    return { dimension: dim.label, pre, post, delta: typeof pre === "number" && typeof post === "number" ? post - pre : null };
  }), [dilemmaPre, dilemmaPost]);

  const cvi = React.useMemo(() => buildCviSummary(reviews), [reviews]);
  const dilemmaAgreement = React.useMemo(() => buildDilemmaAgreement(codes), [codes]);
  const avgDilemmaKappa = React.useMemo(() => {
    const vals = dilemmaAgreement.dimensions.map((r) => r.kappa).filter((n): n is number => typeof n === "number" && Number.isFinite(n));
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  }, [dilemmaAgreement]);
  const narrative = React.useMemo(() => buildNarrative({
    preN: preSummary.n,
    postN: postSummary.n,
    pairedN: paired.length,
    preMean: preSummary.mean,
    postMean: postSummary.mean,
    deltaMean: pairedDeltaMean,
    dz,
    alphaPre,
    alphaPost,
    codedPre: dilemmaPre.n,
    codedPost: dilemmaPost.n,
    cviItems: cvi.nItems,
    cviItemsToReview: cvi.itemsToReview,
    doubleCodedCases: dilemmaAgreement.doubleCodedCases,
    avgKappa: avgDilemmaKappa,
  }), [preSummary, postSummary, paired.length, pairedDeltaMean, dz, alphaPre, alphaPost, dilemmaPre.n, dilemmaPost.n, cvi.nItems, cvi.itemsToReview, dilemmaAgreement.doubleCodedCases, avgDilemmaKappa]);

  const exportSummary = () => {
    const rows = [
      { section: "CDEC", metric: "n_pre", value: preSummary.n },
      { section: "CDEC", metric: "n_post", value: postSummary.n },
      { section: "CDEC", metric: "mean_pre", value: preSummary.mean ?? "" },
      { section: "CDEC", metric: "mean_post", value: postSummary.mean ?? "" },
      { section: "CDEC", metric: "paired_n", value: paired.length },
      { section: "CDEC", metric: "paired_delta_mean", value: pairedDeltaMean ?? "" },
      { section: "CDEC", metric: "cohen_dz", value: dz ?? "" },
      { section: "CDEC", metric: "alpha_pre", value: alphaPre ?? "" },
      { section: "CDEC", metric: "alpha_post", value: alphaPost ?? "" },
      { section: "Dilemas", metric: "coded_pre", value: dilemmaPre.n },
      { section: "Dilemas", metric: "coded_post", value: dilemmaPost.n },
      { section: "Dilemas", metric: "avg_level_pre", value: dilemmaPre.avgLevel ?? "" },
      { section: "Dilemas", metric: "avg_level_post", value: dilemmaPost.avgLevel ?? "" },
      { section: "Dilemas", metric: "double_coded_cases", value: dilemmaAgreement.doubleCodedCases },
      { section: "Dilemas", metric: "avg_kappa_exploratorio", value: avgDilemmaKappa ?? "" },
      { section: "CVI", metric: "n_items", value: cvi.nItems },
      { section: "CVI", metric: "n_experts", value: cvi.nExperts },
      { section: "CVI", metric: "items_to_review", value: cvi.itemsToReview },
    ];
    downloadText(`reporte_tesis_resumen_${instId}_${cycle}_${version}.csv`, toCsv(rows), "text/csv");
  };

  const exportNarrative = () => {
    const text = [
      "Reporte integrado de resultados para tesis",
      `Institución: ${instId}`,
      `Ciclo: ${cycle === "45" ? "4º–5º" : "2º–3º"}`,
      `Versión CDEC: ${version}`,
      `Pretest: ${preSid === "all" ? "todas las sesiones pre" : preSid}`,
      `Postest: ${postSid === "all" ? "todas las sesiones post" : postSid}`,
      "",
      ...narrative,
      "",
      "Nota ética: reporte agregado y anónimo. No incluye nombres, correos, teléfonos, fotos ni datos identificables de estudiantes.",
    ].join("\n\n");
    downloadText(`reporte_tesis_narrativa_${instId}_${cycle}_${version}.txt`, text, "text/plain");
  };

  const exportPaired = () => {
    downloadText(`reporte_tesis_pareado_${instId}_${cycle}_${version}.csv`, toCsv(paired), "text/csv");
  };

  const preSessions = sessions.filter((s) => s.mode === "pre" && s.cycle === cycle);
  const postSessions = sessions.filter((s) => s.mode === "post" && s.cycle === cycle);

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
            <H1>Reporte integrado de tesis</H1>
            <p className="mt-2 text-sm text-slate-700">
              Integra CDEC-P, comparación pretest/postest, codificación de dilemas, CVI de expertos, calidad de ítems y narrativa metodológica exportable.
            </p>
            <p className="mt-2 text-xs text-slate-600">Alcance visible de tesis: {RESEARCH_SCOPE.primaryModules.join(" + ")}.</p>
            <div className="mt-3 flex flex-wrap gap-2 no-print">
              <Link className="underline text-sm font-medium" href="/admin/analysis">Centro de análisis</Link>
              <Link className="underline text-sm font-medium" href="/admin/reports">Reporte por sesión</Link>
              <Link className="underline text-sm font-medium" href="/admin/cvi">CVI</Link>
              <Link className="underline text-sm font-medium" href="/admin/analysis/dilemmas/coding">Codificación de dilemas</Link>
              <Link className="underline text-sm font-medium" href="/admin/analysis/dilemmas/agreement">Acuerdo codificadores</Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <Button variant="ghost" onClick={() => window.print()} disabled={!subs.length && !codes.length && !reviews.length}>Imprimir / guardar PDF</Button>
            <Button variant="ghost" onClick={exportSummary} disabled={!subs.length && !codes.length && !reviews.length}>Export resumen CSV</Button>
            <Button variant="ghost" onClick={exportNarrative} disabled={!subs.length && !codes.length && !reviews.length}>Export narrativa TXT</Button>
            <Button variant="ghost" onClick={exportPaired} disabled={!paired.length}>Export pareado CSV</Button>
          </div>
        </div>
      </Card>

      <LegacyAnalysisNotice />
      <Card>
        <H2>Configuración del reporte</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 no-print">
          <div>
            <Label>Institución</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instId} onChange={(e) => setInstId(e.target.value)}>
              <option value="">— Selecciona —</option>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <Label>Ciclo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={cycle} onChange={(e) => setCycle(e.target.value as Cycle)}>
              <option value="45">4º–5º</option>
              <option value="23">2º–3º</option>
            </select>
          </div>
          <div>
            <Label>Versión CDEC</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={version} onChange={(e) => setVersion(e.target.value as CdecVersion)}>
              <option value="full">Full</option>
              <option value="short">Short</option>
            </select>
          </div>
          <div>
            <Label>Sesión pretest</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={preSid} onChange={(e) => setPreSid(e.target.value)}>
              <option value="all">Todas las sesiones pretest</option>
              {preSessions.map((s) => <option key={s.sid} value={s.sid}>{s.label ? `${s.label} — ` : ""}{s.sid}</option>)}
            </select>
          </div>
          <div>
            <Label>Sesión postest</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={postSid} onChange={(e) => setPostSid(e.target.value)}>
              <option value="all">Todas las sesiones postest</option>
              {postSessions.map((s) => <option key={s.sid} value={s.sid}>{s.label ? `${s.label} — ` : ""}{s.sid}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <Button onClick={load} disabled={loading || !instId}>{loading ? "Cargando…" : "Generar reporte integrado"}</Button>
          </div>
        </div>
        {note ? <p className="mt-3 text-sm text-slate-700 no-print">{note}</p> : null}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
          <p><b>Institución:</b> {instId || "—"}</p>
          <p><b>Ciclo:</b> {cycle === "45" ? "4º–5º" : "2º–3º"}</p>
          <p><b>Versión CDEC:</b> {version}</p>
          <p><b>Fecha:</b> {new Date().toLocaleString("es-CO")}</p>
          <p><b>Pretest:</b> {preSid === "all" ? "Todas las sesiones pretest" : preSid}</p>
          <p><b>Postest:</b> {postSid === "all" ? "Todas las sesiones postest" : postSid}</p>
        </div>
      </Card>

      <Card>
        <H2>Resumen ejecutivo</H2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>CDEC pre: {preSummary.n}</Badge>
          <Badge>CDEC post: {postSummary.n}</Badge>
          <Badge>Pareados: {paired.length}</Badge>
          <Badge>Δ promedio: {fmt(pairedDeltaMean)}</Badge>
          <Badge>Cohen dz: {fmt(dz)}</Badge>
          <Badge>α pre: {fmt(alphaPre)}</Badge>
          <Badge>α post: {fmt(alphaPost)}</Badge>
          <Badge>Dilemas codificados: {codes.length}</Badge>
          <Badge>Doble codificación: {dilemmaAgreement.doubleCodedCases}</Badge>
          <Badge>Kappa dilemas: {fmt(avgDilemmaKappa, 3)}</Badge>
          <Badge>Ítems CVI: {cvi.nItems}</Badge>
        </div>
        <div className="mt-4 space-y-3 text-sm leading-6 text-slate-800">
          {narrative.map((p, idx) => <p key={idx}>{p}</p>)}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <H2>CDEC-P: pretest vs postest</H2>
          <div className="mt-3 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: "CDEC", pre: preSummary.mean, post: postSummary.mean }]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[1, 4]} />
                <Tooltip formatter={(v: any) => fmt(Number(v))} />
                <Legend />
                <Bar dataKey="pre" name="Pretest" />
                <Bar dataKey="post" name="Postest" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <H2>Cambios pareados por dominio</H2>
          <div className="mt-3 h-72">
            {domainDeltas.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={domainDeltas}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="domain" />
                  <YAxis />
                  <Tooltip formatter={(v: any) => fmt(Number(v))} />
                  <Bar dataKey="deltaMean" name="Δ post - pre" />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="h-full flex items-center justify-center text-sm text-slate-600">Sin pares suficientes por dominio.</div>}
          </div>
        </Card>
      </div>

      <Card>
        <H2>Dilemas codificados con rúbrica</H2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>Codificaciones pre: {dilemmaPre.n}</Badge>
          <Badge>Codificaciones post: {dilemmaPost.n}</Badge>
          <Badge>Nivel global pre: {fmt(dilemmaPre.avgLevel)}</Badge>
          <Badge>Nivel global post: {fmt(dilemmaPost.avgLevel)}</Badge>
          <Badge>Puntaje rúbrica pre: {fmt(dilemmaPre.avgTotal)}</Badge>
          <Badge>Puntaje rúbrica post: {fmt(dilemmaPost.avgTotal)}</Badge>
        </div>
        <div className="mt-3 h-[360px]">
          {codes.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dilemmaDimRows} layout="vertical" margin={{ left: 110 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 2]} />
                <YAxis type="category" dataKey="dimension" width={110} />
                <Tooltip formatter={(v: any) => fmt(Number(v))} />
                <Legend />
                <Bar dataKey="pre" name="Pretest" />
                <Bar dataKey="post" name="Postest" />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-full flex items-center justify-center text-sm text-slate-600">Sin codificaciones de dilemas todavía.</div>}
        </div>
      </Card>


      <Card>
        <H2>Acuerdo entre codificadores de dilemas</H2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>Codificadores: {dilemmaAgreement.totalCoders}</Badge>
          <Badge>Casos con doble codificación: {dilemmaAgreement.doubleCodedCases}</Badge>
          <Badge>Kappa promedio exploratorio: {fmt(avgDilemmaKappa, 3)}</Badge>
          <Badge>Desacuerdos para revisar: {dilemmaAgreement.disagreements.length}</Badge>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3">Dimensión</th>
                <th className="py-2 pr-3">Casos 2+ cod.</th>
                <th className="py-2 pr-3">Acuerdo exacto</th>
                <th className="py-2 pr-3">Acuerdo ponderado</th>
                <th className="py-2 pr-3">Kappa</th>
                <th className="py-2 pr-3">Lectura</th>
              </tr>
            </thead>
            <tbody>
              {dilemmaAgreement.dimensions.map((r) => (
                <tr key={r.key} className="border-b">
                  <td className="py-2 pr-3">{r.label}</td>
                  <td className="py-2 pr-3">{r.nCasesWithTwoOrMoreCoders}</td>
                  <td className="py-2 pr-3">{pct(r.exactAgreement)}</td>
                  <td className="py-2 pr-3">{pct(r.weightedAgreement)}</td>
                  <td className="py-2 pr-3">{fmt(r.kappa, 3)}</td>
                  <td className="py-2 pr-3">{r.interpretation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-600">
          Para fortalecer el capítulo metodológico, se recomienda doble codificar una muestra de respuestas y revisar los desacuerdos antes de cerrar la matriz final.
        </p>
      </Card>

      <Card>
        <H2>Validez de contenido por expertos</H2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>Revisiones: {cvi.nReviews}</Badge>
          <Badge>Expertos: {cvi.nExperts}</Badge>
          <Badge>Ítems revisados: {cvi.nItems}</Badge>
          <Badge>S-CVI claridad: {fmt(cvi.cviClarity, 3)}</Badge>
          <Badge>S-CVI pertinencia: {fmt(cvi.cviRelevance, 3)}</Badge>
          <Badge>S-CVI representatividad: {fmt(cvi.cviRepresentativeness, 3)}</Badge>
          <Badge>Ítems a revisar: {cvi.itemsToReview}</Badge>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3">Módulo</th>
                <th className="py-2 pr-3">Ítem</th>
                <th className="py-2 pr-3">Expertos</th>
                <th className="py-2 pr-3">Min I-CVI</th>
                <th className="py-2 pr-3">Recomendación</th>
                <th className="py-2 pr-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {cvi.itemRows.filter((r) => r.flag === "revisar").slice(0, 12).map((r) => (
                <tr key={r.key} className="border-b">
                  <td className="py-2 pr-3">{r.module}</td>
                  <td className="py-2 pr-3">{r.itemId}</td>
                  <td className="py-2 pr-3">{r.nExperts}</td>
                  <td className="py-2 pr-3">{fmt(r.minCvi, 3)}</td>
                  <td className="py-2 pr-3">{r.dominant || "—"}</td>
                  <td className="py-2 pr-3">{r.flag}</td>
                </tr>
              ))}
              {!cvi.itemRows.filter((r) => r.flag === "revisar").length ? <tr><td className="py-4 text-slate-600" colSpan={6}>Sin ítems marcados para revisión con los criterios actuales.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <H2>Ítems CDEC para revisión psicométrica</H2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3">Ítem</th>
                <th className="py-2 pr-3">Dominio</th>
                <th className="py-2 pr-3">Media</th>
                <th className="py-2 pr-3">r ítem-total</th>
                <th className="py-2 pr-3">α si elimina</th>
                <th className="py-2 pr-3">Faltantes</th>
              </tr>
            </thead>
            <tbody>
              {itemAlerts.slice(0, 12).map((r) => (
                <tr key={r.itemId} className="border-b">
                  <td className="py-2 pr-3">{r.itemId}</td>
                  <td className="py-2 pr-3">{r.domain}</td>
                  <td className="py-2 pr-3">{fmt(r.mean)}</td>
                  <td className="py-2 pr-3">{fmt(r.itemTotalCorr)}</td>
                  <td className="py-2 pr-3">{fmt(r.alphaIfDeleted)}</td>
                  <td className="py-2 pr-3">{pct(r.missingPct)}</td>
                </tr>
              ))}
              {!itemAlerts.length ? <tr><td className="py-4 text-slate-600" colSpan={6}>No se detectan alertas exploratorias por ítem.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <H2>Notas metodológicas y éticas</H2>
        <ul className="mt-2 list-disc pl-5 text-sm leading-6 text-slate-700">
          <li>El reporte describe tendencias grupales; no demuestra causalidad estricta porque el diseño es de grupo único pretest/postest.</li>
          <li>El pareado usa únicamente registros históricos; un identificador de navegador no acredita identidad. Las sesiones nuevas son independientes.</li>
          <li>La rúbrica de dilemas permite interpretar el razonamiento ético-convivencial, pero debe revisarse con criterios docentes y, si es posible, doble codificación.</li>
          <li>El CVI resume el juicio de expertos sobre claridad, pertinencia y representatividad. Los ítems con CVI bajo no se eliminan automáticamente; se mantienen para revisión y posible ajuste.</li>
        </ul>
      </Card>
    </main>
  );
}
