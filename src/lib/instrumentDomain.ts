import type { InstrumentItemDoc, ReviewScoreDoc, InstrumentValidationSummary } from "./instruments";
import type { CdecVersion, Cycle, DilemmaForm } from "./types";
const DEFAULT_VALIDATION_THRESHOLD = 50;
export function clampThreshold(value: unknown) {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_VALIDATION_THRESHOLD;
  return Math.min(100, Math.max(0, Math.round(n)));
}

export function calculateValidationSummary(reviews: ReviewScoreDoc[], threshold: number): InstrumentValidationSummary {
  let approvedCriteria = 0;
  let totalCriteria = 0;
  const experts = new Set<string>();
  for (const r of reviews) {
    if (r.expertEmail) experts.add(r.expertEmail.toLowerCase());
    for (const key of ["clarity", "relevance", "representativeness"] as const) {
      const val = Number(r[key]);
      if ([1, 2, 3, 4].includes(val)) {
        totalCriteria++;
        if (val >= 3) approvedCriteria++;
      }
    }
  }
  const percent = totalCriteria ? Math.round((approvedCriteria / totalCriteria) * 100) : 0;
  return {
    percent,
    reviewCount: experts.size || reviews.length,
    approvedCriteria,
    totalCriteria,
    threshold: clampThreshold(threshold),
    studentVisible: clampThreshold(threshold) <= 0 ? true : percent >= clampThreshold(threshold),
  };
}

export function cdecDocToBank(items: InstrumentItemDoc[], version: CdecVersion) {
  const filtered = items
    .filter((it) => it.active !== false && it.module === "cdec" && (it.cdecVersionEligibility ?? ["full"]).includes(version))
    .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.itemId.localeCompare(b.itemId));
  return {
    scale: "likert4",
    items: filtered.map((it) => ({
      id: it.itemId,
      text: it.text,
      subscaleId: it.subscaleId ?? "SIN_SUBESCALA",
      domain: it.domain ?? "Sin dominio",
      subscaleName: it.subscaleName ?? "Sin subescala",
      validation: it.validation,
    })),
  };
}

export function dilemmaDocToBank(items: InstrumentItemDoc[], cycle: Cycle, form: DilemmaForm) {
  return items
    .filter((it) => it.active !== false && it.module === "dilemmas" && it.cycle === cycle && (it.dilemmaForms ?? ["A", "B"]).includes(form))
    .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.itemId.localeCompare(b.itemId))
    .map((it) => ({
      id: it.itemId,
      title: it.title ?? it.itemId,
      block: it.block ?? "",
      situation23: it.situation23 ?? it.text,
      situation45: it.situation45 ?? it.text,
      questions: it.questions?.length ? it.questions : [
        "¿Qué harías tú en ese momento?",
        "¿Por qué harías eso?",
        "¿Cómo ayudarías a resolver la situación?",
      ],
      codes: it.codes ?? [],
      validation: it.validation,
    }));
}

export function itemIsVisibleForStudents(item: InstrumentItemDoc, threshold: number) {
  if (item.active === false) return false;
  const t = clampThreshold(threshold);
  if (t <= 0) return true;
  return (item.validation?.percent ?? 0) >= t;
}

