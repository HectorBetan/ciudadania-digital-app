import type { CdecVersion, Cycle, DilemmaForm } from "@/lib/types";
import type { InstrumentItemDoc, InstrumentModule } from "@/lib/instruments";
import { itemIsVisibleForStudents } from "@/lib/instruments";
import { getCdecItems, getDilemmasForSession, getPcdeForm } from "@/lib/banks";

export const RECOMMENDED_MIN_EXPERT_REVIEWS = 3;

export type InstrumentQualityStatus =
  | "ready"
  | "low_expert_coverage"
  | "pending_review"
  | "under_threshold"
  | "archived"
  | "reserved";

export type InstrumentQualityRow = {
  id: string;
  module: InstrumentModule;
  cycle: Cycle;
  itemId: string;
  title: string;
  active: boolean;
  includeInThesis: boolean;
  reserved: boolean;
  validationPercent: number;
  reviewCount: number;
  studentVisible: boolean;
  status: InstrumentQualityStatus;
  issue: string;
};

export type InstrumentQualitySummary = {
  totalItems: number;
  thesisItems: number;
  activeThesisItems: number;
  readyForStudents: number;
  readyWithLowCoverage: number;
  pendingReview: number;
  underThreshold: number;
  archived: number;
  reserved: number;
  averageValidation: number;
  cdecReady45Full: number;
  cdecReady45Short: number;
  dilemmasReady45A: number;
  dilemmasReady45B: number;
  rows: InstrumentQualityRow[];
  moduleCycle: Record<string, {
    total: number;
    active: number;
    ready: number;
    pendingReview: number;
    underThreshold: number;
    archived: number;
  }>;
};

export type ReadinessSeverity = "ok" | "warning" | "critical";

export type SessionReadinessCheck = {
  severity: ReadinessSeverity;
  title: string;
  detail: string;
};

export type SessionReadinessResult = {
  status: ReadinessSeverity;
  ready: boolean;
  cdecCount: number;
  dilemmaCount: number;
  pcdeCount: number;
  threshold: number;
  source: {
    cdec: "dynamic" | "base-fallback" | "disabled";
    dilemmas: "dynamic" | "base-fallback" | "disabled";
    pcde: "reserved-static" | "disabled";
  };
  checks: SessionReadinessCheck[];
};

function itemTitle(item: InstrumentItemDoc) {
  return (item.title || item.text || item.itemId || item.id || "Ítem").slice(0, 120);
}

export function getInstrumentQualityStatus(item: InstrumentItemDoc, threshold: number, recommendedMinReviews = RECOMMENDED_MIN_EXPERT_REVIEWS): InstrumentQualityStatus {
  if (item.reserved || item.module === "pcde") return "reserved";
  if (item.active === false) return "archived";
  const reviewCount = item.validation?.reviewCount ?? 0;
  if (reviewCount === 0) return "pending_review";
  if (!itemIsVisibleForStudents(item, threshold)) return "under_threshold";
  if (reviewCount < recommendedMinReviews) return "low_expert_coverage";
  return "ready";
}

export function statusLabel(status: InstrumentQualityStatus) {
  switch (status) {
    case "ready": return "Listo";
    case "low_expert_coverage": return "Listo, baja cobertura experta";
    case "pending_review": return "Pendiente de expertos";
    case "under_threshold": return "Bajo umbral";
    case "archived": return "Archivado";
    case "reserved": return "Reservado";
    default: return status;
  }
}

function statusIssue(status: InstrumentQualityStatus) {
  switch (status) {
    case "ready": return "Puede entrar al instrumento si la sesión lo incluye.";
    case "low_expert_coverage": return "Supera el umbral, pero conviene tener más expertos antes de aplicación definitiva.";
    case "pending_review": return "No tiene revisiones expertas registradas.";
    case "under_threshold": return "Tiene revisiones, pero no supera el porcentaje de validación requerido.";
    case "archived": return "Está archivado y no se mostrará.";
    case "reserved": return "Módulo reservado fuera del flujo visible de tesis.";
    default: return "";
  }
}

export function summarizeInstrumentQuality(items: InstrumentItemDoc[], threshold: number, recommendedMinReviews = RECOMMENDED_MIN_EXPERT_REVIEWS): InstrumentQualitySummary {
  const rows = items.map((item) => {
    const status = getInstrumentQualityStatus(item, threshold, recommendedMinReviews);
    const studentVisible = item.module !== "pcde" && itemIsVisibleForStudents(item, threshold);
    return {
      id: item.id,
      module: item.module,
      cycle: item.cycle,
      itemId: item.itemId,
      title: itemTitle(item),
      active: item.active !== false,
      includeInThesis: item.module !== "pcde" && item.includeInThesis !== false,
      reserved: !!item.reserved || item.module === "pcde",
      validationPercent: item.validation?.percent ?? 0,
      reviewCount: item.validation?.reviewCount ?? 0,
      studentVisible,
      status,
      issue: statusIssue(status),
    } satisfies InstrumentQualityRow;
  });

  const thesisRows = rows.filter((r) => r.module !== "pcde" && r.includeInThesis);
  const activeThesisRows = thesisRows.filter((r) => r.active);
  const validatedValues = activeThesisRows.map((r) => r.validationPercent);
  const averageValidation = validatedValues.length
    ? Math.round(validatedValues.reduce((a, b) => a + b, 0) / validatedValues.length)
    : 0;

  const moduleCycle: InstrumentQualitySummary["moduleCycle"] = {};
  for (const r of rows) {
    const key = `${r.module}_${r.cycle}`;
    moduleCycle[key] ??= { total: 0, active: 0, ready: 0, pendingReview: 0, underThreshold: 0, archived: 0 };
    moduleCycle[key]!.total += 1;
    if (r.active) moduleCycle[key]!.active += 1;
    if (r.status === "ready" || r.status === "low_expert_coverage") moduleCycle[key]!.ready += 1;
    if (r.status === "pending_review") moduleCycle[key]!.pendingReview += 1;
    if (r.status === "under_threshold") moduleCycle[key]!.underThreshold += 1;
    if (r.status === "archived") moduleCycle[key]!.archived += 1;
  }

  const ready = (r: InstrumentQualityRow) => r.status === "ready" || r.status === "low_expert_coverage";
  const byCdecVersion = (version: CdecVersion) => items.filter((it) =>
    it.module === "cdec" && it.cycle === "45" && it.active !== false && (it.includeInThesis !== false) &&
    (it.cdecVersionEligibility ?? ["full"]).includes(version) && itemIsVisibleForStudents(it, threshold)
  ).length;
  const byDilemmaForm = (form: DilemmaForm) => items.filter((it) =>
    it.module === "dilemmas" && it.cycle === "45" && it.active !== false && (it.includeInThesis !== false) &&
    (it.dilemmaForms ?? ["A", "B"]).includes(form) && itemIsVisibleForStudents(it, threshold)
  ).length;

  return {
    totalItems: rows.length,
    thesisItems: thesisRows.length,
    activeThesisItems: activeThesisRows.length,
    readyForStudents: activeThesisRows.filter(ready).length,
    readyWithLowCoverage: activeThesisRows.filter((r) => r.status === "low_expert_coverage").length,
    pendingReview: activeThesisRows.filter((r) => r.status === "pending_review").length,
    underThreshold: activeThesisRows.filter((r) => r.status === "under_threshold").length,
    archived: thesisRows.filter((r) => r.status === "archived").length,
    reserved: rows.filter((r) => r.reserved).length,
    averageValidation,
    cdecReady45Full: byCdecVersion("full"),
    cdecReady45Short: byCdecVersion("short"),
    dilemmasReady45A: byDilemmaForm("A"),
    dilemmasReady45B: byDilemmaForm("B"),
    rows,
    moduleCycle,
  };
}

export function evaluateSessionReadiness(params: {
  items: InstrumentItemDoc[];
  threshold: number;
  cycle: Cycle;
  cdecVersion: CdecVersion;
  dilemmaForm: DilemmaForm;
  enableCdec: boolean;
  enableDilemmas: boolean;
  enablePcde: boolean;
  pcdeIncludeGuardian23?: boolean;
  recommendedMinReviews?: number;
}): SessionReadinessResult {
  const {
    items,
    threshold,
    cycle,
    cdecVersion,
    dilemmaForm,
    enableCdec,
    enableDilemmas,
    enablePcde,
    pcdeIncludeGuardian23 = false,
    recommendedMinReviews = RECOMMENDED_MIN_EXPERT_REVIEWS,
  } = params;

  const visible = (it: InstrumentItemDoc) => itemIsVisibleForStudents(it, threshold);
  const dynamicCdecPool = items.filter((it) =>
    it.module === "cdec" && it.cycle === cycle && it.active !== false && (it.includeInThesis !== false)
  );
  const dynamicDilemmaPool = items.filter((it) =>
    it.module === "dilemmas" && it.cycle === cycle && it.active !== false && (it.includeInThesis !== false)
  );
  const dynamicPcdePool = items.filter((it) =>
    it.module === "pcde" && it.cycle === cycle && it.active !== false
  );

  const cdecItems = dynamicCdecPool.length
    ? dynamicCdecPool.filter((it) => (it.cdecVersionEligibility ?? ["full"]).includes(cdecVersion) && visible(it))
    : (getCdecItems(cycle, cdecVersion) as any).items.map((it: any) => ({
        id: it.id,
        itemId: it.id,
        module: "cdec" as const,
        cycle,
        text: it.text,
        active: true,
        includeInThesis: true,
        validation: { percent: 100, reviewCount: 0 },
      }));
  const dilemmaItems = dynamicDilemmaPool.length
    ? dynamicDilemmaPool.filter((it) => (it.dilemmaForms ?? ["A", "B"]).includes(dilemmaForm) && visible(it))
    : (getDilemmasForSession(cycle, dilemmaForm) as any[]).map((d: any) => ({
        id: d.id,
        itemId: d.id,
        module: "dilemmas" as const,
        cycle,
        text: d.title,
        active: true,
        includeInThesis: true,
        validation: { percent: 100, reviewCount: 0 },
      }));
  const pcdeItems = dynamicPcdePool.length
    ? dynamicPcdePool.filter((it) => visible(it))
    : (cycle === "23" ? [...getPcdeForm("student23"), ...(pcdeIncludeGuardian23 ? getPcdeForm("guardian23") : [])] : [...getPcdeForm("student45")]).map((q: any) => ({
        id: q.id,
        itemId: q.id,
        module: "pcde" as const,
        cycle,
        text: q.text,
        active: true,
        reserved: true,
        validation: { percent: 100, reviewCount: 0 },
      }));

  const source: SessionReadinessResult["source"] = {
    cdec: enableCdec ? (dynamicCdecPool.length ? "dynamic" : "base-fallback") : "disabled",
    dilemmas: enableDilemmas ? (dynamicDilemmaPool.length ? "dynamic" : "base-fallback") : "disabled",
    pcde: enablePcde ? "reserved-static" : "disabled",
  };

  const checks: SessionReadinessCheck[] = [];
  const add = (severity: ReadinessSeverity, title: string, detail: string) => checks.push({ severity, title, detail });

  if (enableCdec) {
    if (!dynamicCdecPool.length) add("warning", "CDEC usa banco base local", "Todavía no hay banco dinámico CDEC sembrado para este ciclo. La sesión puede crearse con el banco base, pero para tesis conviene sembrar y validar el banco en Firestore.");
    if (!cdecItems.length) add("critical", "Escala CDEC sin ítems visibles", "No hay ítems CDEC que superen el umbral para este ciclo/versión. La sesión quedaría sin escala.");
    else if (cdecVersion === "full" && cdecItems.length < 24) add("warning", "Escala CDEC muy reducida", `Hay ${cdecItems.length} ítems visibles para versión completa. Conviene revisar umbral o validación antes de aplicación definitiva.`);
    else if (cdecVersion === "short" && cdecItems.length < 12) add("warning", "Escala corta con pocos ítems", `Hay ${cdecItems.length} ítems visibles para versión corta. Conviene revisar si cubre suficientes dimensiones.`);
    else add("ok", "Escala CDEC disponible", `La sesión congelará ${cdecItems.length} ítems CDEC visibles.`);

    if (dynamicCdecPool.length) {
      const lowCoverage = cdecItems.filter((it: any) => (it.validation?.reviewCount ?? 0) < recommendedMinReviews).length;
      if (lowCoverage) add("warning", "CDEC con baja cobertura experta", `${lowCoverage} ítem(s) superan el umbral, pero tienen menos de ${recommendedMinReviews} revisiones expertas.`);
    }
  }

  if (enableDilemmas) {
    if (!dynamicDilemmaPool.length) add("warning", "Dilemas usan banco base local", "Todavía no hay banco dinámico de dilemas sembrado para este ciclo. La sesión puede crearse con el banco base, pero para tesis conviene sembrar y validar los dilemas en Firestore.");
    if (!dilemmaItems.length) add("critical", "Dilemas sin ítems visibles", "No hay dilemas que superen el umbral para esta forma. La sesión quedaría sin dilemas.");
    else if (dilemmaItems.length < 3) add("warning", "Pocos dilemas visibles", `Hay ${dilemmaItems.length} dilema(s) visibles. Para tesis conviene aplicar varios casos para sostener el análisis cualitativo.`);
    else add("ok", "Dilemas disponibles", `La sesión congelará ${dilemmaItems.length} dilema(s) visibles.`);

    if (dynamicDilemmaPool.length) {
      const lowCoverage = dilemmaItems.filter((it: any) => (it.validation?.reviewCount ?? 0) < recommendedMinReviews).length;
      if (lowCoverage) add("warning", "Dilemas con baja cobertura experta", `${lowCoverage} dilema(s) superan el umbral, pero tienen menos de ${recommendedMinReviews} revisiones expertas.`);
    }
  }

  if (!enableCdec && !enableDilemmas && !enablePcde) {
    add("critical", "No hay módulos activos", "Activa al menos la escala CDEC o los dilemas antes de crear una sesión.");
  }

  if (enablePcde) {
    add("warning", "PCDE reservado activado", `PCDE está fuera del flujo visible de tesis actual. Si lo activas, quedará congelado como módulo reservado con ${pcdeItems.length} ítem(s).`);
  } else {
    add("ok", "PCDE oculto", "El módulo PCDE permanece reservado y no entra en la sesión de tesis.");
  }

  const status: ReadinessSeverity = checks.some((c) => c.severity === "critical")
    ? "critical"
    : checks.some((c) => c.severity === "warning")
      ? "warning"
      : "ok";

  return {
    status,
    ready: status !== "critical",
    cdecCount: cdecItems.length,
    dilemmaCount: dilemmaItems.length,
    pcdeCount: pcdeItems.length,
    threshold,
    source,
    checks,
  };
}

export function qualityRowsForCsv(rows: InstrumentQualityRow[]) {
  return rows.map((r) => ({
    modulo: r.module,
    ciclo: r.cycle,
    itemId: r.itemId,
    titulo: r.title,
    activo: r.active,
    tesis: r.includeInThesis,
    reservado: r.reserved,
    validacion: r.validationPercent,
    revisiones_expertas: r.reviewCount,
    visible_estudiantes: r.studentVisible,
    estado: statusLabel(r.status),
    observacion: r.issue,
  }));
}
