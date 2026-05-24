import type { Cycle, CdecVersion } from "@/lib/types";
import { getCdecCodebook, normalizeLikert } from "@/lib/analytics";

export type QualityFlags = {
  cdecStraightlining: boolean;
  cdecAlternating: boolean;
  tooFastCdec: boolean;
  tooFastTotal: boolean;
};

export function detectQualityFlags(args: {
  cdec?: Record<string, unknown>;
  cycle: Cycle;
  version: CdecVersion;
  durationsMs?: Record<string, number>;
}): { flags: QualityFlags; notes: string[] } {
  const notes: string[] = [];
  const durations = args.durationsMs ?? {};
  const totalMs = sum(Object.values(durations));
  const cdecMs = durations["cdec"] ?? 0;

  // CDEC pattern checks
  const codebook = getCdecCodebook(args.cycle, args.version).items;
  const vals = codebook
    .map(it => normalizeLikert(args.cdec?.[it.id]))
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));

  const n = vals.length;
  const straightlining = n >= 10 ? maxFreq(vals) / n >= 0.95 : false;
  if (straightlining) notes.push("Patrón: muchas respuestas iguales (posible straightlining)." );

  const alternating = n >= 12 ? isAlternating(vals) : false;
  if (alternating) notes.push("Patrón: alternancia repetida (posible respuesta mecánica)." );

  // Time-based flags (conservadores: solo marcamos, NO bloqueamos)
  const avgSecPerItem = n > 0 ? (cdecMs / 1000) / n : null;
  // Umbrales sugeridos para primaria (conservadores)
  const tooFastCdec = avgSecPerItem !== null
    ? ((args.version === "full" && n >= 36 && avgSecPerItem < 1.1) || (args.version === "short" && n >= 18 && avgSecPerItem < 1.0))
    : false;
  if (tooFastCdec) notes.push("Tiempo: muy rápido por ítem en CDEC (revisar calidad)." );

  const tooFastTotal = totalMs > 0
    ? ((args.version === "full" && totalMs < 3 * 60 * 1000) || (args.version === "short" && totalMs < 2 * 60 * 1000))
    : false;
  if (tooFastTotal) notes.push("Tiempo: aplicación total muy corta (revisar)." );

  return {
    flags: {
      cdecStraightlining: straightlining,
      cdecAlternating: alternating,
      tooFastCdec,
      tooFastTotal
    },
    notes
  };
}

function sum(xs: number[]) {
  return xs.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
}

function maxFreq(vals: number[]) {
  const m = new Map<number, number>();
  for (const v of vals) m.set(v, (m.get(v) ?? 0) + 1);
  let best = 0;
  for (const c of m.values()) best = Math.max(best, c);
  return best;
}

function isAlternating(vals: number[]) {
  // Perfect alternation between 2 values for a long run
  const uniq = Array.from(new Set(vals));
  if (uniq.length !== 2) return false;
  for (let i = 2; i < vals.length; i++) {
    if (vals[i] !== vals[i - 2]) return false;
  }
  return true;
}
