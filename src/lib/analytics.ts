import { getCdecItems, PCDE, DILEMMAS } from "@/lib/banks";
import type { Cycle, CdecVersion, DilemmaForm, SubmissionDoc } from "@/lib/types";

export type CdecCodebookItem = {
  id: string;
  text: string;
  domain: string;
  subscaleId: string;
  subscaleName: string;
};

export type CdecScores = {
  totalMean: number | null;
  domainMeans: Record<string, number | null>;
  subscaleMeans: Record<string, number | null>;
  answered: number;
  total: number;
};

export function normalizeLikert(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  // Accept 1-4 (expected). If old data stored 0-3, shift.
  if (n >= 1 && n <= 4) return n;
  if (n >= 0 && n <= 3) return n + 1;
  return null;
}

export function getCdecCodebook(cycle: Cycle, version: CdecVersion): { scale: string; items: CdecCodebookItem[] } {
  const { scale, items } = getCdecItems(cycle, version) as any;
  return { scale, items };
}

function mean(nums: (number | null | undefined)[]): number | null {
  const xs = nums.map(n => (n === undefined ? null : n)).filter((n): n is number => typeof n === "number" && Number.isFinite(n));
  if (!xs.length) return null;
  return xs.reduce((a,b) => a + b, 0) / xs.length;
}

export function computeCdecScores(
  cdecResponses: Record<string, unknown> | undefined,
  cycle: Cycle,
  version: CdecVersion
): CdecScores {
  const codebook = getCdecCodebook(cycle, version).items;
  const valuesByItem: Record<string, number | null> = {};
  for (const it of codebook) {
    valuesByItem[it.id] = normalizeLikert(cdecResponses?.[it.id]);
  }
  const answered = Object.values(valuesByItem).filter(v => v !== null).length;
  const total = codebook.length;

  const totalMean = mean(Object.values(valuesByItem));

  const domainMeans: Record<string, number | null> = {};
  const subscaleMeans: Record<string, number | null> = {};

  const byDomain: Record<string, number[]> = {};
  const bySub: Record<string, number[]> = {};
  for (const it of codebook) {
    const v = valuesByItem[it.id];
    if (v === null) continue;
    (byDomain[it.domain] ??= []).push(v);
    (bySub[it.subscaleId] ??= []).push(v);
  }
  for (const d of Object.keys(byDomain)) domainMeans[d] = mean(byDomain[d]);
  for (const s of Object.keys(bySub)) subscaleMeans[s] = mean(bySub[s]);

  // Ensure keys exist even if empty (stable UI)
  const domains = new Set(codebook.map(i => i.domain));
  for (const d of domains) if (!(d in domainMeans)) domainMeans[d] = null;
  const subs = new Set(codebook.map(i => i.subscaleId));
  for (const s of subs) if (!(s in subscaleMeans)) subscaleMeans[s] = null;

  return { totalMean, domainMeans, subscaleMeans, answered, total };
}

export type AnalyticsRow = {
  instId: string;
  sid: string;
  attemptId: string;
  anonId: string;
  cycle: Cycle;
  mode: "pre" | "post";
  cdecVersion: CdecVersion;
  createdAtISO: string;
  cdec_totalMean: number | null;
  cdec_answered: number;
  cdec_totalItems: number;
  cdec_domain_CD: number | null;
  cdec_domain_REC: number | null;
  // subscales will be dynamic in export
};

export function buildAnalyticsRows(subs: SubmissionDoc[]): { rows: AnalyticsRow[], subscaleIds: string[] } {
  const subscaleSet = new Set<string>();
  const rows: AnalyticsRow[] = [];
  for (const s of subs) {
    const createdAtISO = (s as any).createdAt?.toDate?.()?.toISOString?.() ?? "";
    const scores = computeCdecScores(s.payload?.cdec, s.cycle, s.cdecVersion);
    Object.keys(scores.subscaleMeans).forEach(k => subscaleSet.add(k));
    rows.push({
      instId: s.instId,
      sid: s.sid,
      attemptId: s.attemptId,
      anonId: s.anonId,
      cycle: s.cycle,
      mode: s.mode,
      cdecVersion: s.cdecVersion,
      createdAtISO,
      cdec_totalMean: scores.totalMean,
      cdec_answered: scores.answered,
      cdec_totalItems: scores.total,
      cdec_domain_CD: scores.domainMeans["CD"] ?? null,
      cdec_domain_REC: scores.domainMeans["REC"] ?? scores.domainMeans["REC"] ?? null
    });
  }
  return { rows, subscaleIds: Array.from(subscaleSet).sort() };
}

export function cronbachAlpha(matrix: number[][]): number | null {
  // matrix: rows=persons, cols=items, no missing (filter beforehand)
  if (!matrix.length) return null;
  const k = matrix[0].length;
  if (k < 2) return null;

  const colMeans = Array.from({length: k}, (_, j) => mean(matrix.map(r => r[j])) as number);
  const colVars = Array.from({length: k}, (_, j) => {
    const xs = matrix.map(r => r[j]);
    const m = colMeans[j];
    const v = xs.reduce((a,x) => a + (x - m) ** 2, 0) / (xs.length - 1);
    return v;
  });

  const totals = matrix.map(r => r.reduce((a,b) => a + b, 0));
  const totalMean = mean(totals) as number;
  const totalVar = totals.reduce((a,x) => a + (x - totalMean) ** 2, 0) / (totals.length - 1);

  const sumItemVar = colVars.reduce((a,b) => a + b, 0);
  if (totalVar <= 0) return null;
  const alpha = (k / (k - 1)) * (1 - (sumItemVar / totalVar));
  return Number.isFinite(alpha) ? alpha : null;
}

export function buildCdecMatrix(subs: SubmissionDoc[], cycle: Cycle, version: CdecVersion) {
  const codebook = getCdecCodebook(cycle, version).items;
  const rows: number[][] = [];
  for (const s of subs) {
    const vals = codebook.map(it => normalizeLikert(s.payload?.cdec?.[it.id]));
    if (vals.some(v => v === null)) continue; // complete cases only
    rows.push(vals as number[]);
  }
  return { codebook, rows };
}

export function buildCdecCodebookCsv(cycle: Cycle, version: CdecVersion) {
  const cb = getCdecCodebook(cycle, version).items;
  return cb.map(it => ({
    cycle,
    version,
    itemId: it.id,
    domain: it.domain,
    subscaleId: it.subscaleId,
    subscaleName: it.subscaleName,
    text: it.text
  }));
}

export type CdecItemAnalysisRow = {
  itemId: string;
  text: string;
  domain: string;
  subscaleId: string;
  subscaleName: string;
  n: number;
  missing: number;
  missingPct: number;
  mean: number | null;
  sd: number | null;
  itemTotalCorr: number | null;
  alphaIfDeleted: number | null;
};

export type PcdeCdecGroupRow = {
  pcdeItemId: string;
  section: string;
  sectionTitle: string;
  itemText: string;
  answer: string;
  n: number;
  cdecMean: number | null;
  cdecSd: number | null;
};

export type PcdeCdecCorrelationRow = {
  pcdeItemId: string;
  section: string;
  sectionTitle: string;
  itemText: string;
  n: number;
  pcdeMean: number | null;
  cdecMean: number | null;
  r: number | null;
};

export function sd(nums: number[]): number | null {
  const xs = nums.filter(n => Number.isFinite(n));
  if (xs.length < 2) return null;
  const m = xs.reduce((a,b)=>a+b,0) / xs.length;
  const v = xs.reduce((a,x)=>a+(x-m)**2,0) / (xs.length - 1);
  const out = Math.sqrt(v);
  return Number.isFinite(out) ? out : null;
}

export function pearson(x: number[], y: number[]): number | null {
  const pairs: [number, number][] = [];
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    if (Number.isFinite(x[i]) && Number.isFinite(y[i])) pairs.push([x[i], y[i]]);
  }
  if (pairs.length < 3) return null;
  const xs = pairs.map(p => p[0]);
  const ys = pairs.map(p => p[1]);
  const mx = xs.reduce((a,b)=>a+b,0) / xs.length;
  const my = ys.reduce((a,b)=>a+b,0) / ys.length;
  const num = pairs.reduce((a,[xi,yi]) => a + (xi-mx)*(yi-my), 0);
  const denx = Math.sqrt(xs.reduce((a,xi)=>a+(xi-mx)**2,0));
  const deny = Math.sqrt(ys.reduce((a,yi)=>a+(yi-my)**2,0));
  if (denx === 0 || deny === 0) return null;
  const r = num / (denx * deny);
  return Number.isFinite(r) ? r : null;
}

export function getPcdeStudentItems(cycle: Cycle): any[] {
  const key = cycle === "23" ? "student23" : "student45";
  return ((PCDE.forms ?? {}) as Record<string, any[]>)[key] ?? [];
}

export function normalizePcdeLikert(value: unknown, item: any): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return null;
  const opts = Array.isArray(item?.options) ? item.options as string[] : [];
  const idx = opts.findIndex(o => o === value);
  if (idx < 0) return null;
  if (item?.type === "likert4") return idx + 1;
  if (item?.type === "emoji3") {
    // PCDE 2º-3º usa opciones [Sí, A veces, No]. No todas las preguntas tienen la misma dirección interpretativa.
    // Se devuelve 3,2,1 solo para análisis exploratorio; la interpretación debe hacerse por ítem.
    return opts.length === 3 ? (3 - idx) : idx + 1;
  }
  return null;
}

export function buildCdecItemAnalysis(subs: SubmissionDoc[], cycle: Cycle, version: CdecVersion): CdecItemAnalysisRow[] {
  const codebook = getCdecCodebook(cycle, version).items;
  const target = subs.filter(s => !!s.payload?.cdec && s.cycle === cycle && s.cdecVersion === version);
  const completeRows: number[][] = [];
  for (const s of target) {
    const vals = codebook.map(it => normalizeLikert(s.payload?.cdec?.[it.id]));
    if (vals.every(v => typeof v === "number")) completeRows.push(vals as number[]);
  }

  return codebook.map((it, j) => {
    const vals: number[] = [];
    const totalsWithout: number[] = [];
    let missing = 0;

    for (const s of target) {
      const v = normalizeLikert(s.payload?.cdec?.[it.id]);
      const otherVals = codebook
        .filter((_, idx) => idx !== j)
        .map(other => normalizeLikert(s.payload?.cdec?.[other.id]))
        .filter((x): x is number => typeof x === "number" && Number.isFinite(x));

      if (v === null) {
        missing += 1;
        continue;
      }
      vals.push(v);
      if (otherVals.length >= Math.max(2, Math.floor((codebook.length - 1) * 0.8))) {
        totalsWithout.push(otherVals.reduce((a,b)=>a+b,0) / otherVals.length);
      } else {
        totalsWithout.push(Number.NaN);
      }
    }

    const alphaMatrix = completeRows.map(r => r.filter((_, idx) => idx !== j)).filter(r => r.length >= 2);
    const alphaIfDeleted = alphaMatrix.length >= 3 ? cronbachAlpha(alphaMatrix) : null;

    return {
      itemId: it.id,
      text: it.text,
      domain: it.domain,
      subscaleId: it.subscaleId,
      subscaleName: it.subscaleName,
      n: vals.length,
      missing,
      missingPct: target.length ? missing / target.length : 0,
      mean: mean(vals),
      sd: sd(vals),
      itemTotalCorr: pearson(vals, totalsWithout),
      alphaIfDeleted
    };
  });
}

export function buildPcdeCdecGroups(subs: SubmissionDoc[], cycle: Cycle, version: CdecVersion): PcdeCdecGroupRow[] {
  const items = getPcdeStudentItems(cycle).filter((it: any) => ["likert4", "emoji3", "single_choice"].includes(it.type));
  const target = subs.filter(s => !!s.payload?.cdec && !!s.payload?.pcde && s.cycle === cycle && s.cdecVersion === version);
  const rows: PcdeCdecGroupRow[] = [];

  for (const it of items) {
    const by: Record<string, number[]> = {};
    for (const s of target) {
      const sc = computeCdecScores(s.payload.cdec, s.cycle, s.cdecVersion);
      if (typeof sc.totalMean !== "number") continue;
      const raw = (s.payload.pcde as any)?.[it.id];
      if (typeof raw !== "string" || !raw.trim()) continue;
      (by[raw] ??= []).push(sc.totalMean);
    }
    for (const [answer, vals] of Object.entries(by)) {
      rows.push({
        pcdeItemId: it.id,
        section: it.section ?? "",
        sectionTitle: it.sectionTitle ?? "",
        itemText: it.text ?? "",
        answer,
        n: vals.length,
        cdecMean: mean(vals),
        cdecSd: sd(vals)
      });
    }
  }
  return rows.sort((a,b) => a.pcdeItemId.localeCompare(b.pcdeItemId) || a.answer.localeCompare(b.answer));
}

export function buildPcdeCdecCorrelations(subs: SubmissionDoc[], cycle: Cycle, version: CdecVersion): PcdeCdecCorrelationRow[] {
  const items = getPcdeStudentItems(cycle).filter((it: any) => ["likert4", "emoji3"].includes(it.type));
  const target = subs.filter(s => !!s.payload?.cdec && !!s.payload?.pcde && s.cycle === cycle && s.cdecVersion === version);

  return items.map((it: any) => {
    const x: number[] = [];
    const y: number[] = [];
    for (const s of target) {
      const px = normalizePcdeLikert((s.payload.pcde as any)?.[it.id], it);
      const sc = computeCdecScores(s.payload.cdec, s.cycle, s.cdecVersion);
      if (typeof px === "number" && typeof sc.totalMean === "number") {
        x.push(px);
        y.push(sc.totalMean);
      }
    }
    return {
      pcdeItemId: it.id,
      section: it.section ?? "",
      sectionTitle: it.sectionTitle ?? "",
      itemText: it.text ?? "",
      n: x.length,
      pcdeMean: mean(x),
      cdecMean: mean(y),
      r: pearson(x, y)
    };
  }).sort((a,b) => a.pcdeItemId.localeCompare(b.pcdeItemId));
}


export type DilemmaSignalKey = "empathy" | "help" | "repair" | "privacy" | "selfControl" | "nonSpread" | "dialogue";

export const DILEMMA_SIGNAL_LABELS: Record<DilemmaSignalKey, string> = {
  empathy: "Empatía / ponerse en el lugar del otro",
  help: "Búsqueda de ayuda adulta o institucional",
  repair: "Reparación del daño / disculpa / corrección",
  privacy: "Cuidado de la privacidad / permiso",
  selfControl: "Autocontrol / pausa antes de responder",
  nonSpread: "No difusión / detener burla o rumor",
  dialogue: "Diálogo / solución pacífica"
};

export const DILEMMA_CODE_LABELS: Record<string, string> = {
  E: "Empatía",
  H: "Búsqueda de ayuda",
  R: "Reparación",
  A: "Autocontrol o acción responsable",
  C: "Cuidado / no difusión",
  P: "Privacidad y consentimiento"
};

const DILEMMA_SIGNAL_KEYWORDS: Record<DilemmaSignalKey, string[]> = {
  empathy: ["empat", "sentir", "triste", "mal", "respeto", "respetar", "acompañar", "apoyar", "ayudarlo", "ayudarla"],
  help: ["profesor", "profesora", "docente", "maestro", "maestra", "coordinador", "coordinadora", "adulto", "acudiente", "rector", "pedir ayuda", "avisar"],
  repair: ["disculpa", "perdón", "perdon", "repar", "arreglar", "corregir", "borrar", "eliminar", "hablar con", "compensar"],
  privacy: ["permiso", "privad", "foto", "captura", "compartir", "publicar", "consentimiento", "autorización", "autorizacion"],
  selfControl: ["calmar", "respirar", "pensar", "pausa", "no gritar", "no insultar", "tranquilo", "tranquila", "controlar", "rabia"],
  nonSpread: ["no compartir", "no repetir", "no mostrar", "no reenviar", "no burl", "parar", "detener", "borrar", "rumor", "meme"],
  dialogue: ["dialog", "hablar", "conversar", "acuerdo", "solución", "solucion", "sin pelear", "pacífica", "pacifica"]
};

function normalizeTextForSignals(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function detectDilemmaSignals(text: string): DilemmaSignalKey[] {
  const clean = normalizeTextForSignals(text || "");
  if (!clean.trim()) return [];
  const found: DilemmaSignalKey[] = [];
  for (const [key, words] of Object.entries(DILEMMA_SIGNAL_KEYWORDS) as [DilemmaSignalKey, string[]][]) {
    if (words.some((w) => clean.includes(normalizeTextForSignals(w)))) found.push(key);
  }
  return found;
}

export function countWords(text: string): number {
  const clean = (text || "").trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

export type DilemmaResponseRow = {
  instId: string;
  sid: string;
  anonId: string;
  mode: "pre" | "post";
  cycle: Cycle;
  dilemmaForm: DilemmaForm;
  dilemmaId: string;
  dilemmaTitle: string;
  block: string;
  suggestedCodes: string;
  suggestedCodeLabels: string;
  questionKey: "q1" | "q2" | "q3";
  questionText: string;
  response: string;
  charCount: number;
  wordCount: number;
  detectedSignals: string;
  detectedSignalLabels: string;
};

export type DilemmaSignalSummaryRow = {
  signal: DilemmaSignalKey;
  label: string;
  nResponses: number;
  pctResponses: number;
};

export type DilemmaItemSummaryRow = {
  dilemmaId: string;
  dilemmaTitle: string;
  block: string;
  nRows: number;
  nAnswered: number;
  uniqueAnon: number;
  avgWords: number | null;
  suggestedCodes: string;
  detectedSignals: string;
};

function getDilemmaMeta(id: string) {
  return ((DILEMMAS.dilemmas ?? []) as any[]).find((d) => d.id === id) ?? null;
}

export function buildDilemmaResponseRows(
  subs: SubmissionDoc[],
  cycle?: Cycle | "all",
  form?: DilemmaForm | "all"
): DilemmaResponseRow[] {
  const rows: DilemmaResponseRow[] = [];
  const target = subs.filter((s) => {
    if (!s.payload?.dilemmas) return false;
    if (cycle && cycle !== "all" && s.cycle !== cycle) return false;
    if (form && form !== "all" && s.dilemmaForm !== form) return false;
    return true;
  });

  for (const s of target) {
    for (const [dilemmaId, answers] of Object.entries(s.payload.dilemmas ?? {})) {
      const meta = getDilemmaMeta(dilemmaId);
      const questions = Array.isArray(meta?.questions) ? meta.questions : [];
      const codes = Array.isArray(meta?.codes) ? meta.codes as string[] : [];
      const qKeys: ("q1" | "q2" | "q3")[] = ["q1", "q2", "q3"];
      for (const qKey of qKeys) {
        const idx = qKey === "q1" ? 0 : qKey === "q2" ? 1 : 2;
        const response = String((answers as any)?.[qKey] ?? "").trim();
        const signals = detectDilemmaSignals(response);
        rows.push({
          instId: s.instId,
          sid: s.sid,
          anonId: s.anonId,
          mode: s.mode,
          cycle: s.cycle,
          dilemmaForm: s.dilemmaForm,
          dilemmaId,
          dilemmaTitle: meta?.title ?? dilemmaId,
          block: meta?.block ?? "",
          suggestedCodes: codes.join("; "),
          suggestedCodeLabels: codes.map((c) => DILEMMA_CODE_LABELS[c] ?? c).join("; "),
          questionKey: qKey,
          questionText: questions[idx] ?? qKey,
          response,
          charCount: response.length,
          wordCount: countWords(response),
          detectedSignals: signals.join("; "),
          detectedSignalLabels: signals.map((k) => DILEMMA_SIGNAL_LABELS[k]).join("; ")
        });
      }
    }
  }
  return rows;
}

export function buildDilemmaSignalSummary(rows: DilemmaResponseRow[]): DilemmaSignalSummaryRow[] {
  const totalAnswered = rows.filter((r) => r.wordCount > 0).length || 1;
  const counts: Record<DilemmaSignalKey, number> = {
    empathy: 0,
    help: 0,
    repair: 0,
    privacy: 0,
    selfControl: 0,
    nonSpread: 0,
    dialogue: 0
  };
  for (const r of rows) {
    const keys = r.detectedSignals.split("; ").filter(Boolean) as DilemmaSignalKey[];
    for (const k of new Set(keys)) counts[k] = (counts[k] ?? 0) + 1;
  }
  return (Object.keys(counts) as DilemmaSignalKey[]).map((signal) => ({
    signal,
    label: DILEMMA_SIGNAL_LABELS[signal],
    nResponses: counts[signal],
    pctResponses: counts[signal] / totalAnswered
  })).sort((a, b) => b.nResponses - a.nResponses);
}

export function buildDilemmaItemSummary(rows: DilemmaResponseRow[]): DilemmaItemSummaryRow[] {
  const by = new Map<string, DilemmaResponseRow[]>();
  for (const r of rows) {
    if (!by.has(r.dilemmaId)) by.set(r.dilemmaId, []);
    by.get(r.dilemmaId)!.push(r);
  }
  return Array.from(by.entries()).map(([dilemmaId, rs]) => {
    const answered = rs.filter((r) => r.wordCount > 0);
    const signalCounts: Record<string, number> = {};
    for (const r of answered) {
      for (const sig of r.detectedSignals.split("; ").filter(Boolean)) signalCounts[sig] = (signalCounts[sig] ?? 0) + 1;
    }
    const topSignals = Object.entries(signalCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([k, n]) => `${DILEMMA_SIGNAL_LABELS[k as DilemmaSignalKey] ?? k} (${n})`)
      .join("; ");
    return {
      dilemmaId,
      dilemmaTitle: rs[0]?.dilemmaTitle ?? dilemmaId,
      block: rs[0]?.block ?? "",
      nRows: rs.length,
      nAnswered: answered.length,
      uniqueAnon: new Set(rs.map((r) => r.anonId)).size,
      avgWords: mean(answered.map((r) => r.wordCount)),
      suggestedCodes: rs[0]?.suggestedCodes ?? "",
      detectedSignals: topSignals
    };
  }).sort((a, b) => a.dilemmaId.localeCompare(b.dilemmaId));
}


export type DilemmaCaseRow = {
  instId: string;
  sid: string;
  attemptId: string;
  anonId: string;
  mode: "pre" | "post";
  cycle: Cycle;
  dilemmaForm: DilemmaForm;
  dilemmaId: string;
  dilemmaTitle: string;
  block: string;
  situation: string;
  q1: string;
  q2: string;
  q3: string;
  combinedText: string;
  wordCount: number;
  detectedSignals: string;
  detectedSignalLabels: string;
};

export function buildDilemmaCases(
  subs: SubmissionDoc[],
  cycle?: Cycle | "all",
  form?: DilemmaForm | "all"
): DilemmaCaseRow[] {
  const rows: DilemmaCaseRow[] = [];
  const target = subs.filter((s) => {
    if (!s.payload?.dilemmas) return false;
    if (cycle && cycle !== "all" && s.cycle !== cycle) return false;
    if (form && form !== "all" && s.dilemmaForm !== form) return false;
    return true;
  });

  for (const s of target) {
    for (const [dilemmaId, ans] of Object.entries(s.payload.dilemmas ?? {})) {
      const meta = getDilemmaMeta(dilemmaId);
      const q1 = String((ans as any)?.q1 ?? "");
      const q2 = String((ans as any)?.q2 ?? "");
      const q3 = String((ans as any)?.q3 ?? "");
      const combinedText = [q1, q2, q3].filter(Boolean).join("\n\n");
      const signals = detectDilemmaSignals(combinedText);
      rows.push({
        instId: s.instId,
        sid: s.sid,
        attemptId: s.attemptId,
        anonId: s.anonId,
        mode: s.mode,
        cycle: s.cycle,
        dilemmaForm: s.dilemmaForm,
        dilemmaId,
        dilemmaTitle: meta?.title ?? dilemmaId,
        block: meta?.block ?? "",
        situation: s.cycle === "23" ? (meta?.situation23 ?? "") : (meta?.situation45 ?? ""),
        q1,
        q2,
        q3,
        combinedText,
        wordCount: countWords(combinedText),
        detectedSignals: signals.join("; "),
        detectedSignalLabels: signals.map((k) => DILEMMA_SIGNAL_LABELS[k]).join("; ")
      });
    }
  }
  return rows.sort((a, b) => a.sid.localeCompare(b.sid) || a.anonId.localeCompare(b.anonId) || a.dilemmaId.localeCompare(b.dilemmaId));
}

export type BinaryKappaResult = {
  criterion: string;
  nItems: number;
  nRatings: number;
  pBar: number | null;
  pExpected: number | null;
  kappa: number | null;
};

export function fleissKappaBinaryByItem(rows: { itemId: string; rating: number | null | undefined }[], criterion = "criterion"): BinaryKappaResult {
  const by = new Map<string, number[]>();
  for (const r of rows) {
    if (typeof r.rating !== "number" || !Number.isFinite(r.rating)) continue;
    const bin = r.rating >= 3 ? 1 : 0;
    if (!by.has(r.itemId)) by.set(r.itemId, []);
    by.get(r.itemId)!.push(bin);
  }
  const usable = Array.from(by.entries()).filter(([, vals]) => vals.length >= 2);
  if (!usable.length) return { criterion, nItems: 0, nRatings: 0, pBar: null, pExpected: null, kappa: null };

  let sumP = 0;
  let total0 = 0;
  let total1 = 0;
  let totalN = 0;
  for (const [, vals] of usable) {
    const n = vals.length;
    const c1 = vals.filter((v) => v === 1).length;
    const c0 = n - c1;
    total0 += c0;
    total1 += c1;
    totalN += n;
    sumP += ((c0 * c0 + c1 * c1) - n) / (n * (n - 1));
  }
  const pBar = sumP / usable.length;
  const p0 = total0 / totalN;
  const p1 = total1 / totalN;
  const pExpected = p0 * p0 + p1 * p1;
  const kappa = pExpected === 1 ? null : (pBar - pExpected) / (1 - pExpected);
  return { criterion, nItems: usable.length, nRatings: totalN, pBar, pExpected, kappa: Number.isFinite(kappa as number) ? kappa : null };
}
