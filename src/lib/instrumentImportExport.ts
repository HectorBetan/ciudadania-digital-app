import { toCsv } from "@/lib/csv";
import type { Cycle, CdecVersion, DilemmaForm } from "@/lib/types";
import {
  DEFAULT_VALIDATION_THRESHOLD,
  InstrumentItemDoc,
  InstrumentModule,
  InstrumentValidationSummary,
  clampThreshold,
  instrumentItemDocId,
} from "@/lib/instruments";

export const INSTRUMENT_IMPORT_HEADERS = [
  "module",
  "cycle",
  "itemId",
  "text",
  "active",
  "includeInThesis",
  "reserved",
  "order",
  "domain",
  "subscaleId",
  "subscaleName",
  "cdecVersionEligibility",
  "title",
  "block",
  "situation23",
  "situation45",
  "questions",
  "codes",
  "dilemmaForms",
  "options",
  "inputType",
  "section",
  "sectionTitle",
] as const;

export type InstrumentImportPreview = {
  rowNumber: number;
  id?: string;
  module?: InstrumentModule;
  cycle?: Cycle;
  itemId?: string;
  item?: InstrumentItemDoc;
  duplicate: boolean;
  valid: boolean;
  errors: string[];
  warnings: string[];
};

function asText(value: unknown) {
  return value === null || value === undefined ? "" : String(value).trim();
}

function parseBool(value: unknown, fallback = true) {
  const text = asText(value).toLowerCase();
  if (!text) return fallback;
  if (["true", "1", "si", "sí", "yes", "y", "activo", "active"].includes(text)) return true;
  if (["false", "0", "no", "n", "inactivo", "inactive", "archivado", "archived"].includes(text)) return false;
  return fallback;
}

function parseNumber(value: unknown, fallback = 999) {
  const n = Number(asText(value));
  return Number.isFinite(n) ? n : fallback;
}

function parseList(value: unknown) {
  const text = asText(value);
  if (!text) return [];
  if (text.startsWith("[") && text.endsWith("]")) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) return parsed.map((x) => asText(x)).filter(Boolean);
    } catch {
      // Fall back to separator parsing below.
    }
  }
  return text
    .split(/[|;,]/g)
    .map((x) => x.trim())
    .filter(Boolean);
}

function normalizeModule(value: unknown): InstrumentModule | null {
  const text = asText(value).toLowerCase();
  if (["cdec", "likert", "escala"].includes(text)) return "cdec";
  if (["dilemmas", "dilemas", "dilemma", "dilema"].includes(text)) return "dilemmas";
  if (text === "pcde") return "pcde";
  return null;
}

function normalizeCycle(value: unknown): Cycle | null {
  const text = asText(value).toLowerCase().replaceAll("º", "").replaceAll("°", "");
  if (["45", "4-5", "4–5", "4 a 5", "4to-5to", "4to", "5to"].includes(text)) return "45";
  if (["23", "2-3", "2–3", "2 a 3", "2do-3ro", "2do", "3ro"].includes(text)) return "23";
  return null;
}

function basePendingValidation(threshold: number): InstrumentValidationSummary {
  const t = clampThreshold(threshold);
  return {
    percent: 0,
    reviewCount: 0,
    approvedCriteria: 0,
    totalCriteria: 0,
    threshold: t,
    studentVisible: t <= 0,
  };
}

export function instrumentItemsToExportRows(items: InstrumentItemDoc[]) {
  return items.map((it) => ({
    module: it.module,
    cycle: it.cycle,
    itemId: it.itemId,
    text: it.text ?? "",
    active: it.active !== false,
    includeInThesis: it.includeInThesis !== false,
    reserved: !!it.reserved,
    order: it.order ?? "",
    domain: it.domain ?? "",
    subscaleId: it.subscaleId ?? "",
    subscaleName: it.subscaleName ?? "",
    cdecVersionEligibility: (it.cdecVersionEligibility ?? []).join(" | "),
    title: it.title ?? "",
    block: it.block ?? "",
    situation23: it.situation23 ?? "",
    situation45: it.situation45 ?? "",
    questions: (it.questions ?? []).join(" | "),
    codes: (it.codes ?? []).join(" | "),
    dilemmaForms: (it.dilemmaForms ?? []).join(" | "),
    options: (it.options ?? []).join(" | "),
    inputType: it.inputType ?? "",
    section: it.section ?? "",
    sectionTitle: it.sectionTitle ?? "",
    validationPercent: it.validation?.percent ?? 0,
    reviewCount: it.validation?.reviewCount ?? 0,
    source: it.source ?? "",
  }));
}

export function instrumentItemsToCsv(items: InstrumentItemDoc[]) {
  return toCsv(instrumentItemsToExportRows(items));
}

export function instrumentItemsToJson(items: InstrumentItemDoc[]) {
  return JSON.stringify({
    exportedAt: new Date().toISOString(),
    format: "gv-instrument-bank-v1",
    items: instrumentItemsToExportRows(items),
  }, null, 2);
}

function parseCsvMatrix(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  const src = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const next = src[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      row.push(cell);
      cell = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell);
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

export function parseInstrumentCsv(text: string): Record<string, string>[] {
  const matrix = parseCsvMatrix(text);
  if (matrix.length < 2) return [];
  const headers = matrix[0]!.map((h) => h.trim());
  return matrix.slice(1).map((cells) => {
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = cells[i] ?? "";
    });
    return row;
  });
}

export function parseInstrumentJson(text: string): Record<string, unknown>[] {
  const parsed = JSON.parse(text);
  if (Array.isArray(parsed)) return parsed as Record<string, unknown>[];
  if (parsed && typeof parsed === "object" && Array.isArray((parsed as any).items)) return (parsed as any).items;
  throw new Error("El JSON debe ser un arreglo de ítems o un objeto con la propiedad items.");
}

export function buildInstrumentTemplateCsv() {
  const rows = [
    Object.fromEntries(INSTRUMENT_IMPORT_HEADERS.map((h) => [h, ""])),
    {
      module: "cdec",
      cycle: "45",
      itemId: "CDEC_NUEVO_01",
      text: "Antes de compartir una imagen de otra persona, debo pedir permiso.",
      active: "true",
      includeInThesis: "true",
      reserved: "false",
      order: "900",
      domain: "Privacidad y cuidado de datos",
      subscaleId: "PRIV",
      subscaleName: "Privacidad",
      cdecVersionEligibility: "full | short",
    },
    {
      module: "dilemmas",
      cycle: "45",
      itemId: "D_NUEVO_01",
      text: "Un compañero comparte una captura de pantalla para burlarse de otra persona.",
      active: "true",
      includeInThesis: "true",
      reserved: "false",
      order: "901",
      title: "La captura compartida",
      block: "Privacidad y convivencia",
      situation45: "Un compañero comparte una captura de pantalla para burlarse de otra persona en un grupo digital.",
      questions: "¿Qué harías tú? | ¿Por qué harías eso? | ¿Cómo ayudarías a reparar la situación?",
      codes: "privacidad | empatía | no difusión",
      dilemmaForms: "A | B",
    },
  ];
  const csv = toCsv(rows);
  const lines = csv.split("\n");
  // La primera fila real era solo para fijar todas las columnas; no se entrega como fila vacía.
  return [lines[0], ...lines.slice(2)].join("\n");
}

export function previewInstrumentImport(
  rows: Record<string, unknown>[],
  instId: string,
  existingItems: InstrumentItemDoc[],
  threshold = DEFAULT_VALIDATION_THRESHOLD,
): InstrumentImportPreview[] {
  const existingIds = new Set(existingItems.map((it) => it.id));
  const seenIds = new Set<string>();
  const t = clampThreshold(threshold);

  return rows.map((row, index) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const module = normalizeModule(row.module);
    const cycle = normalizeCycle(row.cycle);
    const itemId = asText(row.itemId);

    if (!module) errors.push("Módulo inválido. Usa cdec, dilemmas o pcde.");
    if (!cycle) errors.push("Ciclo inválido. Usa 45 o 23.");
    if (!itemId) errors.push("itemId es obligatorio.");

    const id = module && cycle && itemId ? instrumentItemDocId(module, cycle, itemId) : undefined;
    const duplicate = id ? existingIds.has(id) || seenIds.has(id) : false;
    if (id && seenIds.has(id)) errors.push("El archivo contiene este mismo itemId repetido.");
    if (id) seenIds.add(id);
    if (duplicate && !errors.some((e) => e.includes("repetido"))) warnings.push("Ya existe en el banco. Se omitirá salvo que actives sobrescritura.");

    const text = asText(row.text);
    const title = asText(row.title);
    const situation23 = asText(row.situation23);
    const situation45 = asText(row.situation45);

    if (module === "cdec" && !text) errors.push("Los ítems CDEC requieren texto.");
    if (module === "dilemmas" && !text && !title && !situation23 && !situation45) errors.push("Los dilemas requieren título, texto o situación.");
    if (module === "pcde") warnings.push("PCDE se importará como reservado y fuera del alcance visible de tesis.");

    const cdecVersionEligibility = parseList(row.cdecVersionEligibility)
      .filter((x) => x === "full" || x === "short") as CdecVersion[];
    const dilemmaForms = parseList(row.dilemmaForms)
      .map((x) => x.toUpperCase())
      .filter((x) => x === "A" || x === "B") as DilemmaForm[];

    const active = parseBool(row.active, true);
    const includeInThesis = module === "pcde" ? false : parseBool(row.includeInThesis, true);
    const reserved = module === "pcde" ? true : parseBool(row.reserved, false);

    const validation = basePendingValidation(t);
    const item: InstrumentItemDoc | undefined = id && module && cycle && itemId ? {
      id,
      instId,
      module,
      cycle,
      itemId,
      text: text || situation45 || situation23 || title || itemId,
      active,
      includeInThesis,
      reserved,
      source: "imported",
      order: parseNumber(row.order, 999),
      domain: asText(row.domain) || undefined,
      subscaleId: asText(row.subscaleId) || undefined,
      subscaleName: asText(row.subscaleName) || undefined,
      cdecVersionEligibility: module === "cdec" ? (cdecVersionEligibility.length ? cdecVersionEligibility : ["full"]) : undefined,
      title: title || undefined,
      block: asText(row.block) || asText(row.domain) || undefined,
      situation23: situation23 || undefined,
      situation45: situation45 || undefined,
      questions: module === "dilemmas" ? parseList(row.questions) : undefined,
      codes: module === "dilemmas" ? parseList(row.codes) : undefined,
      dilemmaForms: module === "dilemmas" ? (dilemmaForms.length ? dilemmaForms : ["A", "B"]) : undefined,
      options: module === "pcde" ? parseList(row.options) : undefined,
      inputType: module === "pcde" ? asText(row.inputType) || undefined : undefined,
      section: module === "pcde" ? asText(row.section) || undefined : undefined,
      sectionTitle: module === "pcde" ? asText(row.sectionTitle) || undefined : undefined,
      validation,
    } : undefined;

    if (item) {
      Object.keys(item).forEach((key) => (item as any)[key] === undefined ? delete (item as any)[key] : null);
    }

    return {
      rowNumber: index + 2,
      id,
      module: module ?? undefined,
      cycle: cycle ?? undefined,
      itemId: itemId || undefined,
      item,
      duplicate,
      valid: errors.length === 0,
      errors,
      warnings,
    };
  });
}
