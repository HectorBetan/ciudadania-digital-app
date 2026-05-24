import type { DilemmaCodeDoc } from "@/lib/types";
import { DILEMMA_RUBRIC_DIMENSIONS } from "@/lib/dilemmaRubric";

export type DilemmaAgreementDimensionKey =
  | (typeof DILEMMA_RUBRIC_DIMENSIONS)[number]["key"]
  | "globalLevel";

export type DilemmaAgreementDimensionRow = {
  key: DilemmaAgreementDimensionKey;
  label: string;
  scale: string;
  nCasesWithTwoOrMoreCoders: number;
  nRatings: number;
  nPairs: number;
  exactAgreement: number | null;
  weightedAgreement: number | null;
  pObserved: number | null;
  pExpected: number | null;
  kappa: number | null;
  interpretation: string;
};

export type DilemmaCoderPairRow = {
  coderA: string;
  coderB: string;
  nCommonCases: number;
  nComparedRatings: number;
  exactAgreement: number | null;
  weightedAgreement: number | null;
};

export type DilemmaDisagreementRow = {
  caseKey: string;
  sid: string;
  mode: string;
  cycle: string;
  dilemmaForm: string;
  dilemmaId: string;
  nCoders: number;
  dimension: string;
  label: string;
  min: number;
  max: number;
  spread: number;
  ratings: string;
};

export type DilemmaAgreementSummary = {
  totalCodes: number;
  totalCoders: number;
  totalCases: number;
  doubleCodedCases: number;
  dimensions: DilemmaAgreementDimensionRow[];
  coderPairs: DilemmaCoderPairRow[];
  disagreements: DilemmaDisagreementRow[];
};

const DIMENSIONS = [
  ...DILEMMA_RUBRIC_DIMENSIONS.map((d) => ({ key: d.key, label: d.label, values: [0, 1, 2], maxDistance: 2 })),
  { key: "globalLevel" as const, label: "Nivel global", values: [1, 2, 3, 4], maxDistance: 3 },
];

function caseKey(code: DilemmaCodeDoc) {
  return `${code.sid || ""}__${code.attemptId || code.anonId || ""}__${code.dilemmaId || ""}`;
}

function scoreFor(code: DilemmaCodeDoc, key: DilemmaAgreementDimensionKey): number | null {
  if (key === "globalLevel") {
    const n = Number(code.globalLevel);
    return Number.isFinite(n) ? n : null;
  }
  const n = Number((code.scores as any)?.[key]);
  return Number.isFinite(n) ? n : null;
}

function pairs<T>(items: T[]): [T, T][] {
  const out: [T, T][] = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) out.push([items[i]!, items[j]!]);
  }
  return out;
}

function kappaInterpretation(kappa: number | null) {
  if (kappa === null) return "Sin datos suficientes";
  if (kappa < 0) return "Menor que azar";
  if (kappa < 0.21) return "Muy bajo";
  if (kappa < 0.41) return "Bajo";
  if (kappa < 0.61) return "Moderado";
  if (kappa < 0.81) return "Sustancial";
  return "Alto";
}

function fleissLikeKappa(groups: number[][], categories: number[]) {
  const usable = groups.filter((vals) => vals.length >= 2);
  if (!usable.length) return { pObserved: null, pExpected: null, kappa: null };

  let sumPi = 0;
  let totalRatings = 0;
  const categoryTotals = new Map<number, number>();
  for (const cat of categories) categoryTotals.set(cat, 0);

  for (const vals of usable) {
    const n = vals.length;
    totalRatings += n;
    const counts = new Map<number, number>();
    for (const v of vals) {
      counts.set(v, (counts.get(v) ?? 0) + 1);
      categoryTotals.set(v, (categoryTotals.get(v) ?? 0) + 1);
    }
    const sum = categories.reduce((acc, cat) => {
      const c = counts.get(cat) ?? 0;
      return acc + c * (c - 1);
    }, 0);
    sumPi += sum / (n * (n - 1));
  }

  const pObserved = sumPi / usable.length;
  const pExpected = categories.reduce((acc, cat) => {
    const p = (categoryTotals.get(cat) ?? 0) / totalRatings;
    return acc + p * p;
  }, 0);
  const kappa = pExpected === 1 ? null : (pObserved - pExpected) / (1 - pExpected);
  return {
    pObserved: Number.isFinite(pObserved) ? pObserved : null,
    pExpected: Number.isFinite(pExpected) ? pExpected : null,
    kappa: Number.isFinite(kappa as number) ? kappa : null,
  };
}

export function buildDilemmaAgreement(codes: DilemmaCodeDoc[]): DilemmaAgreementSummary {
  const cleanCodes = codes.filter((c) => c && c.dilemmaId && (c.attemptId || c.anonId) && c.coderEmail);
  const coders = new Set(cleanCodes.map((c) => c.coderEmail));
  const byCase = new Map<string, DilemmaCodeDoc[]>();
  for (const code of cleanCodes) {
    const key = caseKey(code);
    if (!byCase.has(key)) byCase.set(key, []);
    byCase.get(key)!.push(code);
  }

  const dimensions: DilemmaAgreementDimensionRow[] = DIMENSIONS.map((dim) => {
    const groups = Array.from(byCase.values())
      .map((caseCodes) => caseCodes.map((c) => scoreFor(c, dim.key)).filter((v): v is number => typeof v === "number" && Number.isFinite(v)))
      .filter((vals) => vals.length >= 2);

    let exact = 0;
    let pairCount = 0;
    let weightedSum = 0;
    for (const vals of groups) {
      for (const [a, b] of pairs(vals)) {
        pairCount += 1;
        if (a === b) exact += 1;
        weightedSum += 1 - Math.min(Math.abs(a - b), dim.maxDistance) / dim.maxDistance;
      }
    }
    const k = fleissLikeKappa(groups, dim.values);
    const exactAgreement = pairCount ? exact / pairCount : null;
    const weightedAgreement = pairCount ? weightedSum / pairCount : null;
    return {
      key: dim.key,
      label: dim.label,
      scale: dim.key === "globalLevel" ? "1-4" : "0-2",
      nCasesWithTwoOrMoreCoders: groups.length,
      nRatings: groups.reduce((acc, vals) => acc + vals.length, 0),
      nPairs: pairCount,
      exactAgreement,
      weightedAgreement,
      pObserved: k.pObserved,
      pExpected: k.pExpected,
      kappa: k.kappa,
      interpretation: kappaInterpretation(k.kappa),
    };
  });

  const pairStats = new Map<string, { coderA: string; coderB: string; nCommonCases: Set<string>; exact: number; total: number; weighted: number }>();
  for (const [key, caseCodes] of byCase.entries()) {
    const byCoder = new Map<string, DilemmaCodeDoc>();
    for (const c of caseCodes) byCoder.set(c.coderEmail, c);
    const coderList = Array.from(byCoder.keys()).sort((a, b) => a.localeCompare(b));
    for (const [coderA, coderB] of pairs(coderList)) {
      const statKey = `${coderA}__${coderB}`;
      if (!pairStats.has(statKey)) pairStats.set(statKey, { coderA, coderB, nCommonCases: new Set(), exact: 0, total: 0, weighted: 0 });
      const stat = pairStats.get(statKey)!;
      const a = byCoder.get(coderA)!;
      const b = byCoder.get(coderB)!;
      let comparedInCase = false;
      for (const dim of DIMENSIONS) {
        const av = scoreFor(a, dim.key);
        const bv = scoreFor(b, dim.key);
        if (av === null || bv === null) continue;
        comparedInCase = true;
        stat.total += 1;
        if (av === bv) stat.exact += 1;
        stat.weighted += 1 - Math.min(Math.abs(av - bv), dim.maxDistance) / dim.maxDistance;
      }
      if (comparedInCase) stat.nCommonCases.add(key);
    }
  }

  const coderPairs = Array.from(pairStats.values()).map((s) => ({
    coderA: s.coderA,
    coderB: s.coderB,
    nCommonCases: s.nCommonCases.size,
    nComparedRatings: s.total,
    exactAgreement: s.total ? s.exact / s.total : null,
    weightedAgreement: s.total ? s.weighted / s.total : null,
  })).sort((a, b) => (b.nComparedRatings - a.nComparedRatings) || a.coderA.localeCompare(b.coderA));

  const disagreements: DilemmaDisagreementRow[] = [];
  for (const [key, caseCodes] of byCase.entries()) {
    if (caseCodes.length < 2) continue;
    for (const dim of DIMENSIONS) {
      const ratings = caseCodes
        .map((c) => ({ coder: c.coderEmail, value: scoreFor(c, dim.key) }))
        .filter((r): r is { coder: string; value: number } => typeof r.value === "number" && Number.isFinite(r.value));
      if (ratings.length < 2) continue;
      const values = ratings.map((r) => r.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      if (max === min) continue;
      const first = caseCodes[0]!;
      disagreements.push({
        caseKey: key,
        sid: first.sid,
        mode: first.mode,
        cycle: first.cycle,
        dilemmaForm: first.dilemmaForm,
        dilemmaId: first.dilemmaId,
        nCoders: ratings.length,
        dimension: dim.key,
        label: dim.label,
        min,
        max,
        spread: max - min,
        ratings: ratings.map((r) => `${r.coder}: ${r.value}`).join(" | "),
      });
    }
  }

  return {
    totalCodes: cleanCodes.length,
    totalCoders: coders.size,
    totalCases: byCase.size,
    doubleCodedCases: Array.from(byCase.values()).filter((caseCodes) => new Set(caseCodes.map((c) => c.coderEmail)).size >= 2).length,
    dimensions,
    coderPairs,
    disagreements: disagreements.sort((a, b) => b.spread - a.spread || a.sid.localeCompare(b.sid) || a.dilemmaId.localeCompare(b.dilemmaId)),
  };
}
