import type { CdecVersion, Cycle, DilemmaCodeDoc, DilemmaForm, SessionDoc, SubmissionDoc } from "@/lib/types";
import type { InstrumentItemDoc } from "@/lib/instruments";
import type { InstrumentSnapshotDoc } from "@/lib/instrumentSnapshots";
import { itemIsVisibleForStudents } from "@/lib/instruments";
import { RESEARCH_SCOPE } from "@/lib/researchConfig";

export type MethodologyReviewDoc = {
  module: "cdec" | "dilemmas" | "pcde";
  cycle: Cycle;
  itemId: string;
  itemText?: string;
  clarity?: number;
  relevance?: number;
  representativeness?: number;
  recommendation?: string;
  comment?: string;
  expertEmail?: string;
};

export type MethodologyExcludedItem = {
  module: "cdec" | "dilemmas" | "pcde";
  cycle: Cycle;
  itemId: string;
  text: string;
  reason: string;
  validationPercent: number;
  reviewCount: number;
  threshold: number;
  active: boolean;
  reserved: boolean;
};

export type MethodologyCviSummary = {
  nItems: number;
  nReviews: number;
  nExperts: number;
  sCviAveClarity: number | null;
  sCviAveRelevance: number | null;
  sCviAveRepresentativeness: number | null;
  itemsToReview: number;
  comments: number;
};

export type MethodologyDataSummary = {
  submissions: number;
  uniqueAnonIds: number;
  cdecSubmissions: number;
  dilemmaSubmissions: number;
  qualityFlags: Record<string, number>;
  avgDurationMinutes: number | null;
};

export type MethodologyCodingSummary = {
  codes: number;
  codedCases: number;
  coders: number;
  doubleCodedCases: number;
};

export type MethodologyReportModel = {
  generatedAtISO: string;
  institutionId: string;
  sessionId: string;
  session: Partial<SessionDoc> | null;
  snapshot: InstrumentSnapshotDoc | null;
  included: {
    cdec: string[];
    dilemmas: string[];
    pcde: string[];
  };
  excluded: MethodologyExcludedItem[];
  cvi: MethodologyCviSummary;
  data: MethodologyDataSummary;
  coding: MethodologyCodingSummary;
  narrative: string;
  annexRows: Record<string, any>[];
};

function mean(xs: number[]) {
  const vals = xs.filter((x) => Number.isFinite(x));
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function fmt(n: number | null | undefined, digits = 2) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

function itemText(item: InstrumentItemDoc) {
  return (item.title || item.text || item.itemId || item.id || "Ítem").replace(/\s+/g, " ").trim();
}

export function buildExcludedItems(args: {
  items: InstrumentItemDoc[];
  snapshot: InstrumentSnapshotDoc | null;
  session: Partial<SessionDoc> | null;
  threshold: number;
}) {
  const { items, snapshot, session, threshold } = args;
  if (!session) return [] as MethodologyExcludedItem[];
  const cycle = (snapshot?.cycle ?? session.cycle ?? "45") as Cycle;
  const form = (snapshot?.dilemmaForm ?? session.dilemmaForm ?? "A") as DilemmaForm;
  const cdecVersion = (snapshot?.cdecVersion ?? session.cdecVersion ?? "full") as CdecVersion;
  const includedCdec = new Set(snapshot?.itemIds?.cdec ?? []);
  const includedDilemmas = new Set(snapshot?.itemIds?.dilemmas ?? []);
  const includedPcde = new Set(snapshot?.itemIds?.pcde ?? []);

  const relevant = items.filter((it) => {
    if (it.cycle !== cycle) return false;
    if (it.module === "pcde" && !RESEARCH_SCOPE.pcdeVisibleInThesis) return false;
    if (it.module === "cdec") return (it.cdecVersionEligibility ?? ["full"]).includes(cdecVersion);
    if (it.module === "dilemmas") return (it.dilemmaForms ?? ["A", "B"]).includes(form);
    return true;
  });

  return relevant
    .filter((it) => {
      if (it.module === "cdec") return !includedCdec.has(it.itemId);
      if (it.module === "dilemmas") return !includedDilemmas.has(it.itemId);
      if (it.module === "pcde") return !includedPcde.has(it.itemId);
      return false;
    })
    .map((it) => {
      const visible = itemIsVisibleForStudents(it, threshold);
      let reason = "No incluido en el snapshot aplicado.";
      if (it.reserved || it.module === "pcde") reason = "Módulo reservado fuera del alcance visible de tesis.";
      else if (it.active === false) reason = "Ítem archivado/inactivo.";
      else if (!visible) reason = `No supera el umbral de validación (${threshold}%).`;
      else reason = "No pertenece a la versión/forma congelada para esta sesión.";
      return {
        module: it.module,
        cycle: it.cycle,
        itemId: it.itemId,
        text: itemText(it),
        reason,
        validationPercent: it.validation?.percent ?? 0,
        reviewCount: it.validation?.reviewCount ?? 0,
        threshold,
        active: it.active !== false,
        reserved: !!it.reserved,
      } as MethodologyExcludedItem;
    })
    .sort((a, b) => a.module.localeCompare(b.module) || a.itemId.localeCompare(b.itemId));
}

export function summarizeCvi(reviews: MethodologyReviewDoc[], snapshot: InstrumentSnapshotDoc | null): MethodologyCviSummary {
  const included = new Set([...(snapshot?.itemIds?.cdec ?? []), ...(snapshot?.itemIds?.dilemmas ?? [])]);
  const scoped = reviews.filter((r) => (r.module === "cdec" || r.module === "dilemmas") && (!included.size || included.has(r.itemId)));
  const byItem = new Map<string, MethodologyReviewDoc[]>();
  for (const r of scoped) {
    const key = `${r.module}__${r.cycle}__${r.itemId}`;
    if (!byItem.has(key)) byItem.set(key, []);
    byItem.get(key)!.push(r);
  }
  const itemCvis = Array.from(byItem.values()).map((rs) => {
    const n = rs.length;
    const cvi = (field: "clarity" | "relevance" | "representativeness") => n ? rs.filter((r) => Number(r[field]) >= 3).length / n : 0;
    const minCvi = Math.min(cvi("clarity"), cvi("relevance"), cvi("representativeness"));
    const recommendations = rs.reduce((acc: Record<string, number>, r) => {
      const rec = r.recommendation || "sin_recomendacion";
      acc[rec] = (acc[rec] ?? 0) + 1;
      return acc;
    }, {});
    const dominant = Object.entries(recommendations).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
    return {
      clarity: cvi("clarity"),
      relevance: cvi("relevance"),
      representativeness: cvi("representativeness"),
      minCvi,
      dominant,
    };
  });
  return {
    nItems: itemCvis.length,
    nReviews: scoped.length,
    nExperts: new Set(scoped.map((r) => (r.expertEmail ?? "").toLowerCase()).filter(Boolean)).size,
    sCviAveClarity: mean(itemCvis.map((r) => r.clarity)),
    sCviAveRelevance: mean(itemCvis.map((r) => r.relevance)),
    sCviAveRepresentativeness: mean(itemCvis.map((r) => r.representativeness)),
    itemsToReview: itemCvis.filter((r) => r.minCvi < 0.78 || r.dominant !== "conservar").length,
    comments: scoped.filter((r) => !!r.comment?.trim()).length,
  };
}

export function summarizeSubmissions(submissions: SubmissionDoc[]): MethodologyDataSummary {
  const qualityFlags: Record<string, number> = {};
  let durationSum = 0;
  let durationN = 0;
  for (const s of submissions) {
    const flags = s.meta?.qualityFlags ?? {};
    Object.entries(flags).forEach(([k, v]) => {
      if (v) qualityFlags[k] = (qualityFlags[k] ?? 0) + 1;
    });
    const durations = Object.values(s.meta?.durationsMs ?? {}).map(Number).filter(Number.isFinite);
    const total = durations.reduce((a, b) => a + b, 0);
    if (total > 0) {
      durationSum += total;
      durationN++;
    }
  }
  return {
    submissions: submissions.length,
    uniqueAnonIds: new Set(submissions.map((s) => s.anonId)).size,
    cdecSubmissions: submissions.filter((s) => !!s.payload?.cdec).length,
    dilemmaSubmissions: submissions.filter((s) => !!s.payload?.dilemmas).length,
    qualityFlags,
    avgDurationMinutes: durationN ? durationSum / durationN / 60000 : null,
  };
}

export function summarizeCoding(codes: DilemmaCodeDoc[]): MethodologyCodingSummary {
  const caseKey = (c: DilemmaCodeDoc) => `${c.sid}__${c.attemptId}__${c.dilemmaId}`;
  const byCase = new Map<string, Set<string>>();
  for (const c of codes) {
    const key = caseKey(c);
    if (!byCase.has(key)) byCase.set(key, new Set());
    byCase.get(key)!.add((c.coderEmail ?? "").toLowerCase());
  }
  return {
    codes: codes.length,
    codedCases: byCase.size,
    coders: new Set(codes.map((c) => (c.coderEmail ?? "").toLowerCase()).filter(Boolean)).size,
    doubleCodedCases: Array.from(byCase.values()).filter((coders) => coders.size >= 2).length,
  };
}

export function buildMethodologyNarrative(args: {
  institutionId: string;
  sessionId: string;
  session: Partial<SessionDoc> | null;
  snapshot: InstrumentSnapshotDoc | null;
  excluded: MethodologyExcludedItem[];
  cvi: MethodologyCviSummary;
  data: MethodologyDataSummary;
  coding: MethodologyCodingSummary;
}) {
  const { institutionId, sessionId, session, snapshot, excluded, cvi, data, coding } = args;
  const mode = session?.mode === "post" ? "postest" : session?.mode === "pre" ? "pretest" : "medición";
  const cycle = snapshot?.cycle ?? session?.cycle ?? "—";
  const threshold = snapshot?.validationThreshold ?? session?.validationThresholdSnapshot ?? "—";
  const hash = snapshot?.hash ? `${snapshot.hash.slice(0, 16)}…` : "no disponible";
  const cdecCount = snapshot?.itemCounts?.cdec ?? session?.instrumentSnapshotItemCounts?.cdec ?? 0;
  const dilemmaCount = snapshot?.itemCounts?.dilemmas ?? session?.instrumentSnapshotItemCounts?.dilemmas ?? 0;

  const ethics = (session as any)?.ethicsControl;
  const ethicsParagraph = ethics
    ? `En el control ético/documental de la sesión se registra autorización institucional en estado ${ethics.institutionalAuthorizationStatus ?? "pendiente"}, consentimientos agregados ${ethics.consentReceived ?? 0}/${ethics.consentExpected ?? "—"}, asentimientos agregados ${ethics.assentReceived ?? 0}/${ethics.assentExpected ?? "—"} y habilitación de aplicación ${ethics.applicationEnabled ? "activa" : "pendiente"}. Este control no almacena nombres ni datos personales de estudiantes o acudientes.`
    : `La sesión no tiene todavía un control ético/documental registrado en la app. Para la aplicación definitiva se recomienda registrar autorización institucional, conteos agregados de consentimientos/asentimientos y confirmación de mínima recolección de datos.`;

  const paragraphs = [
    `La sesión ${sessionId} de la institución ${institutionId} corresponde a una aplicación de tipo ${mode}, ciclo ${cycle}. El instrumento aplicado quedó documentado mediante un snapshot inmutable con hash ${hash}, lo que permite conservar evidencia del conjunto exacto de ítems presentado a los estudiantes, aunque posteriormente se modifique el banco de preguntas o el umbral de validación.`,
    ethicsParagraph,
    `Para esta sesión se aplicó un umbral de validación experta de ${threshold}%. El snapshot incluyó ${cdecCount} ítem(s) de escala CDEC-P y ${dilemmaCount} dilema(s) ético-convivenciales. PCDE se mantiene como módulo reservado y no hace parte del alcance visible de tesis, salvo que se active explícitamente en una sesión futura.`,
    `El juicio de expertos asociado al instrumento incluido registra ${cvi.nReviews} revisión(es), ${cvi.nExperts} experto(s) y ${cvi.nItems} ítem(s) con CVI calculable. Los valores S-CVI/Ave son: claridad ${fmt(cvi.sCviAveClarity, 3)}, pertinencia ${fmt(cvi.sCviAveRelevance, 3)} y representatividad ${fmt(cvi.sCviAveRepresentativeness, 3)}. Se identifican ${cvi.itemsToReview} ítem(s) con recomendación de revisión o CVI mínimo bajo.`,
    `En términos de aplicación, la sesión cuenta con ${data.submissions} envío(s) y ${data.uniqueAnonIds} participante(s) anónimo(s) único(s). La información se usa de manera agregada y no debe emplearse para calificar, sancionar o identificar estudiantes.`,
    `La dimensión cualitativa de dilemas registra ${coding.codes} codificación(es), ${coding.codedCases} caso(s) codificado(s), ${coding.coders} codificador(es) y ${coding.doubleCodedCases} caso(s) con doble codificación. Esta información permite sustentar la lectura del razonamiento ético-convivencial mediante rúbrica docente.`,
    excluded.length
      ? `El reporte identifica ${excluded.length} ítem(s) no incluido(s) en el instrumento aplicado por razones como umbral de validación, estado archivado, forma/versión no correspondiente o condición de módulo reservado.`
      : "No se identificaron ítems excluidos relevantes frente al snapshot aplicado y el alcance configurado.",
  ];
  return paragraphs.join("\n\n");
}

export function buildAnnexRows(args: {
  snapshot: InstrumentSnapshotDoc | null;
  excluded: MethodologyExcludedItem[];
}) {
  const rows: Record<string, any>[] = [];
  const snapshot = args.snapshot;
  if (snapshot?.modules?.cdec?.items?.length) {
    for (const [index, item] of snapshot.modules.cdec.items.entries()) {
      rows.push({
        section: "incluido",
        module: "cdec",
        order: index + 1,
        itemId: item.id,
        text: item.text,
        validationPercent: item.validation?.percent ?? "",
        reviewCount: item.validation?.reviewCount ?? "",
        reason: "Incluido en snapshot aplicado",
      });
    }
  }
  if (snapshot?.modules?.dilemmas?.length) {
    for (const [index, item] of snapshot.modules.dilemmas.entries()) {
      rows.push({
        section: "incluido",
        module: "dilemmas",
        order: index + 1,
        itemId: item.id,
        text: item.title ?? item.id,
        validationPercent: item.validation?.percent ?? "",
        reviewCount: item.validation?.reviewCount ?? "",
        reason: "Incluido en snapshot aplicado",
      });
    }
  }
  for (const item of args.excluded) {
    rows.push({
      section: "excluido",
      module: item.module,
      order: "",
      itemId: item.itemId,
      text: item.text,
      validationPercent: item.validationPercent,
      reviewCount: item.reviewCount,
      reason: item.reason,
    });
  }
  return rows;
}
