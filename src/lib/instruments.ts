import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Cycle, CdecVersion, DilemmaForm } from "@/lib/types";
import { getCdecItems, getDilemmasForSession, getPcdeForm } from "@/lib/banks";

export type InstrumentModule = "cdec" | "dilemmas" | "pcde";

export type InstrumentSettingsDoc = {
  validationThreshold?: number;
  updatedAt?: any;
  updatedBy?: string;
  updatedByRole?: string;
};

export type InstrumentValidationSummary = {
  percent: number;
  reviewCount: number;
  approvedCriteria: number;
  totalCriteria: number;
  threshold: number;
  studentVisible: boolean;
  updatedAt?: any;
};

export type InstrumentItemDoc = {
  id: string;
  instId: string;
  module: InstrumentModule;
  cycle: Cycle;
  itemId: string;
  text: string;
  active: boolean;
  includeInThesis?: boolean;
  reserved?: boolean;
  source?: "base" | "custom" | "imported";
  order?: number;
  domain?: string;
  subscaleId?: string;
  subscaleName?: string;
  cdecVersionEligibility?: CdecVersion[];
  title?: string;
  block?: string;
  situation23?: string;
  situation45?: string;
  questions?: string[];
  codes?: string[];
  dilemmaForms?: DilemmaForm[];
  options?: string[];
  inputType?: string;
  section?: string;
  sectionTitle?: string;
  validation?: InstrumentValidationSummary;
  createdAt?: any;
  updatedAt?: any;
  createdBy?: string;
  updatedBy?: string;
  createdByRole?: string;
  updatedByRole?: string;
};

export type ReviewScoreDoc = {
  module: InstrumentModule;
  cycle: Cycle;
  itemId: string;
  clarity?: number;
  relevance?: number;
  representativeness?: number;
  expertEmail?: string;
};

export const DEFAULT_VALIDATION_THRESHOLD = 50;

export function clampThreshold(value: unknown) {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_VALIDATION_THRESHOLD;
  return Math.min(100, Math.max(0, Math.round(n)));
}

export function instrumentItemDocId(module: InstrumentModule, cycle: Cycle, itemId: string) {
  return `${module}_${cycle}_${itemId}`.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export async function getInstrumentSettings(instId: string): Promise<InstrumentSettingsDoc & { validationThreshold: number }> {
  const snap = await getDoc(doc(db, "institutions", instId, "settings", "instrument"));
  const data = snap.exists() ? (snap.data() as InstrumentSettingsDoc) : {};
  return { ...data, validationThreshold: clampThreshold(data.validationThreshold ?? DEFAULT_VALIDATION_THRESHOLD) };
}

export async function saveInstrumentThreshold(instId: string, threshold: number, userEmail?: string | null) {
  await setDoc(doc(db, "institutions", instId, "settings", "instrument"), {
    validationThreshold: clampThreshold(threshold),
    updatedByRole: userEmail ? "authenticated" : null,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function listInstrumentItems(instId: string): Promise<InstrumentItemDoc[]> {
  const snap = await getDocs(collection(db, "institutions", instId, "instrument_items"));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }) as InstrumentItemDoc)
    .sort((a, b) => (a.module.localeCompare(b.module) || a.cycle.localeCompare(b.cycle) || (a.order ?? 9999) - (b.order ?? 9999) || a.itemId.localeCompare(b.itemId)));
}

export async function listInstrumentItemsByModule(instId: string, module: InstrumentModule, cycle: Cycle): Promise<InstrumentItemDoc[]> {
  const all = await listInstrumentItems(instId);
  return all.filter((it) => it.module === module && it.cycle === cycle)
    .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.itemId.localeCompare(b.itemId));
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

export async function getReviewsForItem(instId: string, module: InstrumentModule, cycle: Cycle, itemId: string) {
  const ref = collection(db, "institutions", instId, "expert_reviews");
  const q = query(ref, where("module", "==", module), where("cycle", "==", cycle), where("itemId", "==", itemId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as ReviewScoreDoc);
}

export async function recalculateItemValidation(instId: string, module: InstrumentModule, cycle: Cycle, itemId: string) {
  const [{ validationThreshold }, reviews] = await Promise.all([
    getInstrumentSettings(instId),
    getReviewsForItem(instId, module, cycle, itemId),
  ]);
  const summary = calculateValidationSummary(reviews, validationThreshold);
  const itemDocId = instrumentItemDocId(module, cycle, itemId);
  const itemRef = doc(db, "institutions", instId, "instrument_items", itemDocId);
  const snap = await getDoc(itemRef);
  if (snap.exists()) {
    await updateDoc(itemRef, { validation: { ...summary, updatedAt: serverTimestamp() }, updatedAt: serverTimestamp() });
  }
  return summary;
}

export async function recalculateAllItemValidation(instId: string) {
  const items = await listInstrumentItems(instId);
  const results: Record<string, InstrumentValidationSummary> = {};
  for (const item of items) {
    results[item.id] = await recalculateItemValidation(instId, item.module, item.cycle, item.itemId);
  }
  return results;
}

export function getBaseInstrumentItems(instId: string): InstrumentItemDoc[] {
  const rows: InstrumentItemDoc[] = [];
  for (const cycle of ["23", "45"] as Cycle[]) {
    const full = getCdecItems(cycle, "full");
    const shortIds = new Set(getCdecItems(cycle, "short").items.map((it: any) => it.id));
    full.items.forEach((it: any, index: number) => {
      rows.push({
        id: instrumentItemDocId("cdec", cycle, it.id),
        instId,
        module: "cdec",
        cycle,
        itemId: it.id,
        text: it.text,
        active: true,
        includeInThesis: true,
        source: "base",
        order: index + 1,
        domain: it.domain,
        subscaleId: it.subscaleId,
        subscaleName: it.subscaleName,
        cdecVersionEligibility: shortIds.has(it.id) ? ["full", "short"] : ["full"],
      });
    });

    const a = getDilemmasForSession(cycle, "A");
    const b = getDilemmasForSession(cycle, "B");
    const byId = new Map<string, any>();
    const formsById = new Map<string, Set<DilemmaForm>>();
    a.forEach((d: any) => { byId.set(d.id, d); if (!formsById.has(d.id)) formsById.set(d.id, new Set()); formsById.get(d.id)!.add("A"); });
    b.forEach((d: any) => { byId.set(d.id, d); if (!formsById.has(d.id)) formsById.set(d.id, new Set()); formsById.get(d.id)!.add("B"); });
    Array.from(byId.values()).forEach((d: any, index: number) => {
      const situation = cycle === "23" ? d.situation23 : d.situation45;
      rows.push({
        id: instrumentItemDocId("dilemmas", cycle, d.id),
        instId,
        module: "dilemmas",
        cycle,
        itemId: d.id,
        text: `${d.title}\n\n${situation}`,
        active: true,
        includeInThesis: true,
        source: "base",
        order: index + 1,
        title: d.title,
        block: d.block,
        situation23: d.situation23,
        situation45: d.situation45,
        questions: d.questions,
        codes: d.codes,
        dilemmaForms: Array.from(formsById.get(d.id) ?? new Set(["A", "B"])),
      });
    });
  }

  for (const cycle of ["23", "45"] as Cycle[]) {
    const forms = cycle === "23" ? [...getPcdeForm("student23"), ...getPcdeForm("guardian23")] : [...getPcdeForm("student45")];
    forms.forEach((q: any, index: number) => {
      rows.push({
        id: instrumentItemDocId("pcde", cycle, q.id),
        instId,
        module: "pcde",
        cycle,
        itemId: q.id,
        text: q.text,
        active: true,
        includeInThesis: false,
        reserved: true,
        source: "base",
        order: index + 1,
        inputType: q.type,
        options: q.options,
        section: q.section,
        sectionTitle: q.sectionTitle,
      });
    });
  }
  return rows;
}

export async function seedBaseInstrumentItems(instId: string, userEmail?: string | null) {
  const items = getBaseInstrumentItems(instId);
  const { validationThreshold } = await getInstrumentSettings(instId);
  for (const item of items) {
    const reviews = await getReviewsForItem(instId, item.module, item.cycle, item.itemId);
    const validation = calculateValidationSummary(reviews, validationThreshold);
    await setDoc(doc(db, "institutions", instId, "instrument_items", item.id), {
      ...item,
      validation: { ...validation, updatedAt: serverTimestamp() },
      updatedByRole: userEmail ? "authenticated" : null,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    }, { merge: true });
  }
  return items.length;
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

export async function loadCdecItemsForStudent(instId: string, cycle: Cycle, version: CdecVersion) {
  const [{ validationThreshold }, dynamicItems] = await Promise.all([
    getInstrumentSettings(instId),
    listInstrumentItemsByModule(instId, "cdec", cycle),
  ]);
  if (!dynamicItems.length) {
    return { ...getCdecItems(cycle, version), validationThreshold, usingDynamicBank: false };
  }
  const visible = dynamicItems.filter((it) => itemIsVisibleForStudents(it, validationThreshold));
  return { ...cdecDocToBank(visible, version), validationThreshold, usingDynamicBank: true };
}

export async function loadDilemmasForStudent(instId: string, cycle: Cycle, form: DilemmaForm) {
  const [{ validationThreshold }, dynamicItems] = await Promise.all([
    getInstrumentSettings(instId),
    listInstrumentItemsByModule(instId, "dilemmas", cycle),
  ]);
  if (!dynamicItems.length) {
    return { items: getDilemmasForSession(cycle, form), validationThreshold, usingDynamicBank: false };
  }
  const visible = dynamicItems.filter((it) => itemIsVisibleForStudents(it, validationThreshold));
  return { items: dilemmaDocToBank(visible, cycle, form), validationThreshold, usingDynamicBank: true };
}

export async function loadReviewItemsForExpert(instId: string, module: InstrumentModule, cycle: Cycle) {
  const dynamicItems = await listInstrumentItemsByModule(instId, module, cycle);
  if (dynamicItems.length) {
    return dynamicItems
      .filter((it) => it.active !== false)
      .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.itemId.localeCompare(b.itemId))
      .map((it) => {
        let text = it.text;
        if (module === "dilemmas") {
          const situation = cycle === "23" ? (it.situation23 ?? it.text) : (it.situation45 ?? it.text);
          text = `${it.title ?? it.itemId}\n\nSituación: ${situation}\n\nPreguntas: ${(it.questions ?? []).join(" | ")}`;
        }
        return { itemId: it.itemId, text, validation: it.validation };
      });
  }

  if (module === "cdec") {
    return getCdecItems(cycle, "full").items.map((it: any) => ({ itemId: it.id, text: it.text }));
  }
  if (module === "dilemmas") {
    const d = getDilemmasForSession(cycle, "A").concat(getDilemmasForSession(cycle, "B"));
    const uniq = new Map<string, any>();
    for (const x of d) uniq.set(x.id, x);
    return Array.from(uniq.values()).map((x: any) => {
      const sit = cycle === "23" ? x.situation23 : x.situation45;
      return { itemId: x.id, text: `${x.title}\n\nSituación: ${sit}\n\nPreguntas: ${x.questions.join(" | ")}` };
    });
  }
  const form = cycle === "23" ? [...getPcdeForm("student23"), ...getPcdeForm("guardian23")] : [...getPcdeForm("student45")];
  return form.map((q: any) => ({ itemId: q.id, text: q.text }));
}
