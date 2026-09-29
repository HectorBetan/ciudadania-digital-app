"use client";

import React from "react";
import Link from "next/link";
import {
  collection,
  collectionGroup,
  getDocs,
  orderBy,
  query,
  where,
  Timestamp
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2, Label, Button, Badge, Divider } from "@/components/ui";
import type { SubmissionDoc, SessionDoc } from "@/lib/types";
import { computeCdecScores, getCdecCodebook, normalizeLikert, buildCdecCodebookCsv, buildCdecMatrix, cronbachAlpha } from "@/lib/analytics";
import { downloadText, toCsv } from "@/lib/csv";
import { RESEARCH_SCOPE } from "@/lib/researchConfig";
import { LegacyAnalysisNotice } from "@/components/LegacyAnalysisNotice";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from "recharts";

type InstOption = { id: string; name?: string };

function fmt(n: number | null | undefined) {
  if (n === null || n === undefined) return "—";
  return (Math.round(n * 100) / 100).toFixed(2);
}

function isLowQuality(s: SubmissionDoc) {
  const flags = (s as any).meta?.qualityFlags;
  if (!flags || typeof flags !== "object") return false;
  return Object.values(flags).some(Boolean);
}

function parseDateInput(s: string) {
  // s = YYYY-MM-DD
  if (!s) return null;
  const [y,m,d] = s.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(Date.UTC(y, m-1, d, 0, 0, 0));
}

function createdAtMs(s: any): number {
  const ts = s?.createdAt;
  if (ts?.toMillis) return ts.toMillis();
  if (ts?.toDate) return ts.toDate().getTime();
  if (typeof s?.clientCreatedAtMs === "number") return s.clientCreatedAtMs;
  if (typeof s?.clientCreatedAtISO === "string") {
    const t = Date.parse(s.clientCreatedAtISO);
    return Number.isFinite(t) ? t : 0;
  }
  return 0;
}

function mean1(xs: number[]): number | null {
  const v = xs.filter(n => Number.isFinite(n));
  if (!v.length) return null;
  return v.reduce((a,b)=>a+b,0) / v.length;
}

function sd1(xs: number[]): number | null {
  const v = xs.filter(n => Number.isFinite(n));
  if (v.length < 2) return null;
  const m = v.reduce((a,b)=>a+b,0) / v.length;
  const s2 = v.reduce((a,x)=>a+(x-m)**2,0) / (v.length - 1);
  const s = Math.sqrt(s2);
  return Number.isFinite(s) ? s : null;
}

function cohensDz(deltas: number[]): number | null {
  const m = mean1(deltas);
  const s = sd1(deltas);
  if (m === null || s === null || s === 0) return null;
  return m / s;
}

export default function DashboardPage() {
  return (
    <AuthGate requireRoles={["teacher","superadmin"]}>
      <DashboardInner />
    </AuthGate>
  );
}

function DashboardInner() {
  const { grant } = useAuth();

  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const teacherInstIds = grant?.institutionIds ?? [];

  const [instOptions, setInstOptions] = React.useState<InstOption[]>([]);
  const [instMode, setInstMode] = React.useState<"single"|"mine_all"|"all">(teacherInstIds.length > 1 ? "mine_all" : "single");
  const [instId, setInstId] = React.useState<string>(teacherInstIds[0] ?? "");
  const [dateFrom, setDateFrom] = React.useState<string>("");
  const [dateTo, setDateTo] = React.useState<string>("");

  const [cycleFilter, setCycleFilter] = React.useState<""|"23"|"45">("");
  const [modeFilter, setModeFilter] = React.useState<""|"pre"|"post">("");
  const [cdecVerFilter, setCdecVerFilter] = React.useState<""|"full"|"short">("");
  const [excludeLowQuality, setExcludeLowQuality] = React.useState(false);

  // Paired pre/post analysis (by anonId)
  const [pairStrategy, setPairStrategy] = React.useState<"byMode" | "bySessions">("bySessions");
  const [pairPreSid, setPairPreSid] = React.useState<string>("");
  const [pairPostSid, setPairPostSid] = React.useState<string>("");
  const [pairCompleteOnly, setPairCompleteOnly] = React.useState<boolean>(true);

  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [sidFilter, setSidFilter] = React.useState<string>("");

  const [subs, setSubs] = React.useState<SubmissionDoc[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [note, setNote] = React.useState<string | null>(null);

  // Load institutions list (superadmin)
  React.useEffect(() => {
    (async () => {
      if (!isSuper) {
        setInstOptions(teacherInstIds.map(id => ({ id })));
        return;
      }
      const snap = await getDocs(collection(db, "institutions"));
      const opts = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as InstOption[];
      opts.sort((a,b) => a.id.localeCompare(b.id));
      setInstOptions(opts);
      if (!instId && opts.length) setInstId(opts[0]!.id);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuper]);

  const effectiveInstIds = React.useMemo(() => {
    if (isSuper && instMode === "all") return ["__ALL__"];
    if (instMode === "mine_all") return teacherInstIds;
    return instId ? [instId] : [];
  }, [isSuper, instMode, teacherInstIds, instId]);

  // Load sessions for selected institution(s) (for filters and labels)
  React.useEffect(() => {
    (async () => {
      try {
        const ids = effectiveInstIds.filter(x => x !== "__ALL__");
        const all: SessionDoc[] = [];
        for (const id of ids) {
          const ref = collection(db, "institutions", id, "sessions");
          const q = query(ref, orderBy("createdAt", "desc"));
          const snap = await getDocs(q);
          all.push(...snap.docs.map(d => d.data() as SessionDoc));
        }
        setSessions(all);
      } catch {
        setSessions([]);
      }
    })();
  }, [effectiveInstIds.join("|")]);

  const loadSubmissions = async () => {
    setLoading(true);
    setNote(null);
    try {
      const from = parseDateInput(dateFrom);
      const to = parseDateInput(dateTo);
      // make "to" inclusive by adding 1 day
      const toPlus = to ? new Date(to.getTime() + 24 * 3600 * 1000) : null;

      const list: SubmissionDoc[] = [];
      if (effectiveInstIds.includes("__ALL__")) {
        // Superadmin global
        let qBase: any = collectionGroup(db, "submissions");
        const clauses: any[] = [];
        if (from) clauses.push(where("createdAt", ">=", Timestamp.fromDate(from)));
        if (toPlus) clauses.push(where("createdAt", "<", Timestamp.fromDate(toPlus)));
        qBase = query(qBase, ...clauses, orderBy("createdAt", "desc"));
        const snap = await getDocs(qBase);
        snap.docs.forEach(d => list.push(d.data() as SubmissionDoc));
      } else {
        for (const inst of effectiveInstIds) {
          const ref = collection(db, "institutions", inst, "submissions");
          const clauses: any[] = [];
          if (from) clauses.push(where("createdAt", ">=", Timestamp.fromDate(from)));
          if (toPlus) clauses.push(where("createdAt", "<", Timestamp.fromDate(toPlus)));
          const qRef = clauses.length ? query(ref, ...clauses, orderBy("createdAt", "desc")) : query(ref, orderBy("createdAt", "desc"));
          const snap = await getDocs(qRef);
          snap.docs.forEach(d => list.push(d.data() as SubmissionDoc));
        }
      }
      setSubs(list);
      setNote(`✅ Cargados: ${list.length} envío(s).`);
      setTimeout(() => setNote(null), 2500);
    } catch (e: any) {
      setNote("⚠️ No se pudieron cargar los envíos. Revisa permisos e índices de Firestore.");
    } finally {
      setLoading(false);
    }
  };

  // Derived analytics
  const effectiveSubs = React.useMemo(() => {
    let list = subs;
    const selectedSid = sidFilter.trim();
    if (selectedSid) list = list.filter(s => s.sid === selectedSid);
    if (cycleFilter) list = list.filter(s => s.cycle === cycleFilter);
    if (modeFilter) list = list.filter(s => s.mode === modeFilter);
    if (cdecVerFilter) list = list.filter(s => (s as any).cdecVersion === cdecVerFilter);
    if (excludeLowQuality) list = list.filter(s => !isLowQuality(s));
    return list;
  }, [subs, sidFilter, cycleFilter, modeFilter, cdecVerFilter, excludeLowQuality]);

  const cdecOnly = React.useMemo(() => effectiveSubs.filter(s => !!s.payload?.cdec), [effectiveSubs]);

  const lowQualityCount = React.useMemo(() => effectiveSubs.filter(isLowQuality).length, [effectiveSubs]);
  const avgTotalMinutes = React.useMemo(() => {
    const mins = effectiveSubs
      .map(s => (s as any).meta?.durationsMs?.total)
      .filter((x: any) => typeof x === "number" && Number.isFinite(x))
      .map((ms: number) => ms / 60000);
    if (!mins.length) return null;
    return mins.reduce((a,b)=>a+b,0) / mins.length;
  }, [effectiveSubs]);

  const durationByStep = React.useMemo(() => {
    const steps = RESEARCH_SCOPE.pcdeVisibleInThesis ? ["cdec","dilemmas","pcde","review","total"] : ["cdec","dilemmas","review","total"];
    const rows = steps.map(step => {
      const ms = effectiveSubs
        .map(s => (s as any).meta?.durationsMs?.[step])
        .filter((x: any) => typeof x === "number" && Number.isFinite(x)) as number[];
      const mean = ms.length ? (ms.reduce((a,b)=>a+b,0) / ms.length) / 60000 : null;
      return { step, meanMinutes: mean, n: ms.length };
    });
    return rows;
  }, [effectiveSubs]);

  const qualityPie = React.useMemo(() => {
    const ok = effectiveSubs.filter(s => !isLowQuality(s)).length;
    const bad = effectiveSubs.filter(isLowQuality).length;
    return [
      { name: "OK", value: ok },
      { name: "Marcados", value: bad }
    ];
  }, [effectiveSubs]);

  const distinctCycles = React.useMemo(() => Array.from(new Set(cdecOnly.map(s => s.cycle))).sort(), [cdecOnly]);
  const distinctVersions = React.useMemo(() => Array.from(new Set(cdecOnly.map(s => s.cdecVersion))).sort(), [cdecOnly]);
  const exportableSingleBank = distinctCycles.length === 1 && distinctVersions.length === 1;
  const cycle = (exportableSingleBank ? distinctCycles[0] : (cycleFilter || "45")) as any;
  const cdecVersion = (exportableSingleBank ? distinctVersions[0] : (cdecVerFilter || "full")) as any;

  const codebookMap = React.useMemo(() => {
    const map = new Map<string, { subscaleName: string; domain: string }>();
    const combos = new Set<string>();
    for (const s of cdecOnly) combos.add(`${s.cycle}|${s.cdecVersion}`);
    // If empty, fallback to selected filters
    if (!combos.size) combos.add(`${cycle}|${cdecVersion}`);
    for (const key of combos) {
      const [cy, ver] = key.split("|") as any;
      const cb = getCdecCodebook(cy, ver).items;
      for (const it of cb) {
        if (!map.has(it.subscaleId)) map.set(it.subscaleId, { subscaleName: it.subscaleName, domain: it.domain });
      }
    }
    return map;
  }, [cdecOnly, cycle, cdecVersion]);

  const codebook = React.useMemo(() => {
    // Only safe when analyzing a single bank; otherwise used for some charts/exports.
    return getCdecCodebook(cycle as any, cdecVersion as any).items;
  }, [cycle, cdecVersion]);

  const scoresBySub = React.useMemo(() => {
    // Mean per subscale
    const by: Record<string, number[]> = {};
    for (const s of cdecOnly) {
      const sc = computeCdecScores(s.payload.cdec, s.cycle, s.cdecVersion);
      for (const [subId, m] of Object.entries(sc.subscaleMeans)) {
        if (m === null) continue;
        (by[subId] ??= []).push(m);
      }
    }
    return Object.entries(by).map(([subId, vals]) => ({
      subId,
      subName: codebookMap.get(subId)?.subscaleName ?? subId,
      mean: vals.reduce((a,b) => a+b,0)/vals.length,
      n: vals.length
    })).sort((a,b) => a.subId.localeCompare(b.subId));
  }, [cdecOnly, codebookMap]);

  const scoresByDomain = React.useMemo(() => {
    const by: Record<string, number[]> = {};
    for (const s of cdecOnly) {
      const sc = computeCdecScores(s.payload.cdec, s.cycle, s.cdecVersion);
      for (const [dom, m] of Object.entries(sc.domainMeans)) {
        if (m === null) continue;
        (by[dom] ??= []).push(m);
      }
    }
    return Object.entries(by).map(([dom, vals]) => ({
      domain: dom,
      mean: vals.reduce((a,b)=>a+b,0)/vals.length,
      n: vals.length
    })).sort((a,b) => a.domain.localeCompare(b.domain));
  }, [cdecOnly]);

  const totalsByMode = React.useMemo(() => {
    const by: Record<string, number[]> = {};
    for (const s of cdecOnly) {
      const sc = computeCdecScores(s.payload.cdec, s.cycle, s.cdecVersion);
      if (sc.totalMean === null) continue;
      (by[s.mode] ??= []).push(sc.totalMean);
    }
    return Object.entries(by).map(([mode, vals]) => ({
      mode,
      mean: vals.reduce((a,b)=>a+b,0)/vals.length,
      n: vals.length
    })).sort((a,b) => a.mode.localeCompare(b.mode));
  }, [cdecOnly]);

  const submissionsOverTime = React.useMemo(() => {
    const byDay: Record<string, number> = {};
    for (const s of effectiveSubs) {
      const iso = (s as any).createdAt?.toDate?.()?.toISOString?.() ?? "";
      if (!iso) continue;
      const day = iso.slice(0,10);
      byDay[day] = (byDay[day] ?? 0) + 1;
    }
    return Object.entries(byDay).map(([day, count]) => ({ day, count })).sort((a,b) => a.day.localeCompare(b.day));
  }, [effectiveSubs]);

  const likertDist = React.useMemo(() => {
    if (!exportableSingleBank) return [];
    // overall distribution for CDEC values 1..4
    const counts = { v1:0, v2:0, v3:0, v4:0 };
    for (const s of cdecOnly) {
      for (const it of codebook) {
        const v = normalizeLikert(s.payload.cdec?.[it.id]);
        if (v === 1) counts.v1++;
        else if (v === 2) counts.v2++;
        else if (v === 3) counts.v3++;
        else if (v === 4) counts.v4++;
      }
    }
    const total = counts.v1 + counts.v2 + counts.v3 + counts.v4;
    return [
      { label: "1", name: "Nunca", value: counts.v1, pct: total ? counts.v1/total : 0 },
      { label: "2", name: "A veces", value: counts.v2, pct: total ? counts.v2/total : 0 },
      { label: "3", name: "Casi siempre", value: counts.v3, pct: total ? counts.v3/total : 0 },
      { label: "4", name: "Siempre", value: counts.v4, pct: total ? counts.v4/total : 0 },
    ];
  }, [cdecOnly, codebook, exportableSingleBank]);

  const alpha = React.useMemo(() => {
    if (!cdecOnly.length) return null;
    if (!exportableSingleBank) return null;
    const { rows } = buildCdecMatrix(cdecOnly, cycle as any, cdecVersion as any);
    return cronbachAlpha(rows);
  }, [cdecOnly, cycle, cdecVersion, exportableSingleBank]);


  // --- Paired pre/post analysis (same anonId) ---
  const pairBank = React.useMemo(() => {
    const cycles = Array.from(new Set(subs.filter(s => !!s.payload?.cdec).map(s => s.cycle)));
    const vers = Array.from(new Set(subs.filter(s => !!s.payload?.cdec).map(s => s.cdecVersion)));
    const cycle = cycleFilter ? cycleFilter : (cycles.length === 1 ? cycles[0] : "");
    const ver = cdecVerFilter ? cdecVerFilter : (vers.length === 1 ? vers[0] : "");
    return { cycle, ver, ready: !!cycle && !!ver };
  }, [subs, cycleFilter, cdecVerFilter]);

  const paired = React.useMemo(() => {
    if (!pairBank.ready) return { pairs: [] as any[], note: "Selecciona un ciclo y una versión CDEC (full/short) para emparejar." };

    let pool = subs.filter(s => !!s.payload?.cdec && s.analysisMode !== "independent");
    // Apply bank constraints
    pool = pool.filter(s => s.cycle === pairBank.cycle && s.cdecVersion === pairBank.ver);

    if (excludeLowQuality) pool = pool.filter(s => !isLowQuality(s));

    const preSelSid = pairPreSid.trim();
    const postSelSid = pairPostSid.trim();

    const isPre = (s: SubmissionDoc) => {
      if (pairStrategy === "bySessions") return !!preSelSid && s.sid === preSelSid;
      return s.mode === "pre";
    };
    const isPost = (s: SubmissionDoc) => {
      if (pairStrategy === "bySessions") return !!postSelSid && s.sid === postSelSid;
      return s.mode === "post";
    };

    const groups = new Map<string, { pre: SubmissionDoc[]; post: SubmissionDoc[] }>();
    for (const s of pool) {
      if (!s.anonId) continue;
      const key = `${s.instId}::${s.anonId}`;
      if (!groups.has(key)) groups.set(key, { pre: [], post: [] });
      const g = groups.get(key)!;
      if (isPre(s)) g.pre.push(s);
      else if (isPost(s)) g.post.push(s);
    }

    const pairs: any[] = [];
    groups.forEach((g) => {
      if (!g.pre.length || !g.post.length) return;
      const pre = [...g.pre].sort((a,b) => createdAtMs(a) - createdAtMs(b))[0]!;
      const post = [...g.post].sort((a,b) => createdAtMs(b) - createdAtMs(a))[0]!;

      const preScores = computeCdecScores(pre.payload.cdec, pre.cycle, pre.cdecVersion);
      const postScores = computeCdecScores(post.payload.cdec, post.cycle, post.cdecVersion);

      if (pairCompleteOnly) {
        if (preScores.answered !== preScores.total) return;
        if (postScores.answered !== postScores.total) return;
      }

      pairs.push({
        instId: pre.instId,
        anonId: pre.anonId,
        pre,
        post,
        preScores,
        postScores,
        preAtMs: createdAtMs(pre),
        postAtMs: createdAtMs(post)
      });
    });

    const noteParts: string[] = [];
    if (pairStrategy === "bySessions" && (!preSelSid || !postSelSid)) {
      noteParts.push("Elige SID pre y SID post para emparejar por sesiones.");
    }
    if (pairStrategy === "byMode") {
      noteParts.push("Emparejando por modo (pre vs post) dentro del banco seleccionado.");
    }
    if (pairCompleteOnly) noteParts.push("Solo casos completos (sin ítems faltantes).");

    return { pairs, note: noteParts.join(" ") };
  }, [subs, pairBank.ready, pairBank.cycle, pairBank.ver, excludeLowQuality, pairStrategy, pairPreSid, pairPostSid, pairCompleteOnly]);

  const pairedTotalSummary = React.useMemo(() => {
    const ps = paired.pairs;
    const pre = ps.map(p => p.preScores.totalMean).filter((x: any) => typeof x === "number") as number[];
    const post = ps.map(p => p.postScores.totalMean).filter((x: any) => typeof x === "number") as number[];
    const deltas = ps.map(p => {
      const a = p.preScores.totalMean;
      const b = p.postScores.totalMean;
      return (typeof a === "number" && typeof b === "number") ? (b - a) : null;
    }).filter((x: any) => typeof x === "number") as number[];

    const meanPre = mean1(pre);
    const meanPost = mean1(post);
    const meanDelta = mean1(deltas);
    const dz = cohensDz(deltas);

    return { n: ps.length, meanPre, meanPost, meanDelta, dz };
  }, [paired.pairs]);

  const pairedSubscaleDeltas = React.useMemo(() => {
    if (!pairBank.ready) return [];
    const cb = getCdecCodebook(pairBank.cycle as any, pairBank.ver as any).items;
    const subIds = Array.from(new Set(cb.map(i => i.subscaleId))).sort();
    const subNameMap = new Map<string, string>();
    for (const it of cb) if (!subNameMap.has(it.subscaleId)) subNameMap.set(it.subscaleId, it.subscaleName);

    const rows = subIds.map(subId => {
      const preVals: number[] = [];
      const postVals: number[] = [];
      const deltas: number[] = [];
      for (const p of paired.pairs) {
        const a = p.preScores.subscaleMeans[subId];
        const b = p.postScores.subscaleMeans[subId];
        if (typeof a === "number") preVals.push(a);
        if (typeof b === "number") postVals.push(b);
        if (typeof a === "number" && typeof b === "number") deltas.push(b - a);
      }
      return {
        subId,
        subName: subNameMap.get(subId) ?? subId,
        meanPre: mean1(preVals),
        meanPost: mean1(postVals),
        meanDelta: mean1(deltas),
        dz: cohensDz(deltas),
        n: deltas.length
      };
    });

    return rows.sort((a,b) => (a.meanDelta ?? 0) - (b.meanDelta ?? 0));
  }, [paired.pairs, pairBank.ready, pairBank.cycle, pairBank.ver]);

  const pairedDomainDeltas = React.useMemo(() => {
    if (!pairBank.ready) return [];
    const cb = getCdecCodebook(pairBank.cycle as any, pairBank.ver as any).items;
    const domains = Array.from(new Set(cb.map(i => i.domain))).sort();

    const rows = domains.map(dom => {
      const preVals: number[] = [];
      const postVals: number[] = [];
      const deltas: number[] = [];
      for (const p of paired.pairs) {
        const a = p.preScores.domainMeans[dom];
        const b = p.postScores.domainMeans[dom];
        if (typeof a === "number") preVals.push(a);
        if (typeof b === "number") postVals.push(b);
        if (typeof a === "number" && typeof b === "number") deltas.push(b - a);
      }
      return {
        domain: dom,
        meanPre: mean1(preVals),
        meanPost: mean1(postVals),
        meanDelta: mean1(deltas),
        dz: cohensDz(deltas),
        n: deltas.length
      };
    });

    return rows.sort((a,b) => (a.meanDelta ?? 0) - (b.meanDelta ?? 0));
  }, [paired.pairs, pairBank.ready, pairBank.cycle, pairBank.ver]);

  const pairedSubscaleDeltaChart = React.useMemo(() => {
    return pairedSubscaleDeltas
      .filter(r => typeof r.meanDelta === "number")
      .map(r => ({ ...r, meanDeltaNum: r.meanDelta as number }));
  }, [pairedSubscaleDeltas]);

  const pairedDomainDeltaChart = React.useMemo(() => {
    return pairedDomainDeltas
      .filter(r => typeof r.meanDelta === "number")
      .map(r => ({ ...r, meanDeltaNum: r.meanDelta as number }));
  }, [pairedDomainDeltas]);

  const exportPairedCsv = () => {
    if (!paired.pairs.length || !pairBank.ready) return;
    const rows: any[] = [];
    for (const p of paired.pairs) {
      const preAt = new Date(p.preAtMs).toISOString();
      const postAt = new Date(p.postAtMs).toISOString();
      const a = p.preScores.totalMean;
      const b = p.postScores.totalMean;
      rows.push({
        instId: p.instId,
        anonId: p.anonId,
        cycle: pairBank.cycle,
        cdecVersion: pairBank.ver,
        preSid: p.pre.sid,
        postSid: p.post.sid,
        preCreatedAt: preAt,
        postCreatedAt: postAt,
        preTotal: a,
        postTotal: b,
        deltaTotal: (typeof a === "number" && typeof b === "number") ? (b - a) : null,
        lowQualityAny: isLowQuality(p.pre) || isLowQuality(p.post)
      });
    }
    downloadText(`paired_prepost_${pairBank.cycle}_${pairBank.ver}_${Date.now()}.csv`, toCsv(rows), "text/csv");
  };

  const exportCdecWide = () => {
    if (!cdecOnly.length) return;
    if (!exportableSingleBank) {
      setNote("⚠️ Para exportar CDEC, filtra a un solo ciclo y una sola versión (full/short)." );
      setTimeout(() => setNote(null), 3500);
      return;
    }
    const items = codebook;
    const rows = cdecOnly.map(s => {
      const base: any = {
        instId: s.instId,
        sid: s.sid,
        attemptId: s.attemptId,
        anonId: s.anonId,
        cycle: s.cycle,
        mode: s.mode,
        cdecVersion: s.cdecVersion,
        createdAt: (s as any).createdAt?.toDate?.()?.toISOString?.() ?? (s as any).clientCreatedAtISO ?? "",
        totalMinutes: ((s as any).meta?.durationsMs?.total ?? null) ? ((s as any).meta.durationsMs.total / 60000) : null,
        lowQuality: isLowQuality(s)
      };
      for (const it of items) {
        base[it.id] = normalizeLikert(s.payload.cdec?.[it.id]);
      }
      const sc = computeCdecScores(s.payload.cdec, s.cycle, s.cdecVersion);
      base["CDEC_totalMean"] = sc.totalMean;
      for (const [dom, m] of Object.entries(sc.domainMeans)) base[`CDEC_domain_${dom}_mean`] = m;
      for (const [sub, m] of Object.entries(sc.subscaleMeans)) base[`CDEC_${sub}_mean`] = m;
      return base;
    });
    downloadText(`cdec_wide_${Date.now()}.csv`, toCsv(rows), "text/csv");
  };

  const exportCdecLong = () => {
    if (!cdecOnly.length) return;
    if (!exportableSingleBank) {
      setNote("⚠️ Para exportar CDEC, filtra a un solo ciclo y una sola versión (full/short)." );
      setTimeout(() => setNote(null), 3500);
      return;
    }
    const items = codebook;
    const rows: any[] = [];
    for (const s of cdecOnly) {
      const createdAt = (s as any).createdAt?.toDate?.()?.toISOString?.() ?? (s as any).clientCreatedAtISO ?? "";
      for (const it of items) {
        rows.push({
          instId: s.instId,
          sid: s.sid,
          attemptId: s.attemptId,
          anonId: s.anonId,
          cycle: s.cycle,
          mode: s.mode,
          cdecVersion: s.cdecVersion,
          createdAt,
          lowQuality: isLowQuality(s),
          itemId: it.id,
          value: normalizeLikert(s.payload.cdec?.[it.id])
        });
      }
    }
    downloadText(`cdec_long_${Date.now()}.csv`, toCsv(rows), "text/csv");
  };

  const exportCodebook = () => {
    if (!exportableSingleBank) {
      setNote("⚠️ Para exportar el diccionario, filtra a un solo ciclo y una sola versión (full/short)." );
      setTimeout(() => setNote(null), 3500);
      return;
    }
    const rows = buildCdecCodebookCsv(cycle as any, cdecVersion as any);
    downloadText(`cdec_codebook_${cycle}_${cdecVersion}.csv`, toCsv(rows), "text/csv");
  };

  return (
    <main className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <H1>Dashboard de resultados</H1>
            <p className="mt-2 text-sm text-slate-700">
              Análisis agregado (sin identificar estudiantes). Filtra por institución, sesión y fechas.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Link className="underline text-sm font-medium" href="/admin">Volver al panel</Link>
              <Link className="underline text-sm font-medium" href="/admin/cvi">Reporte CVI</Link>
              <Link className="underline text-sm font-medium" href="/admin/operations">Seguimiento operativo</Link>
              <Link className="underline text-sm font-medium" href="/admin/analysis">Análisis investigación</Link>
              <Link className="underline text-sm font-medium" href="/admin/analysis/dilemmas">Análisis de dilemas</Link>
              <Link className="underline text-sm font-medium" href="/admin/analysis/dilemmas/agreement">Acuerdo codificadores</Link>
              <Link className="underline text-sm font-medium" href="/admin/thesis-report">Reporte tesis</Link>
              <Link className="underline text-sm font-medium" href="/admin/methodology-report">Informe metodológico</Link>
              <Link className="underline text-sm font-medium" href="/admin/ethics">Control ético/documental</Link>
              <Link className="underline text-sm font-medium" href="/admin/reports">Reporte PDF</Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Envíos (post-filtros): {effectiveSubs.length} / {subs.length}</Badge>
            <Badge>Calidad (marcados): {lowQualityCount}</Badge>
            {avgTotalMinutes !== null ? <Badge>Duración prom.: {fmt(avgTotalMinutes)} min</Badge> : <Badge>Duración prom.: —</Badge>}
            <Badge>CDEC con datos: {cdecOnly.length}</Badge>
            {alpha !== null ? <Badge>α (CDEC): {fmt(alpha)}</Badge> : <Badge>α (CDEC): —</Badge>}
          </div>
        </div>
      </Card>

      <LegacyAnalysisNotice />
      <Card>
        <H2>Filtros</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>Ámbito</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={instMode}
              onChange={(e) => setInstMode(e.target.value as any)}
            >
              <option value="single">Una institución</option>
              {teacherInstIds.length > 1 ? <option value="mine_all">Todas mis instituciones</option> : null}
              {isSuper ? <option value="all">Todas las instituciones (superadmin)</option> : null}
            </select>
          </div>

          <div>
            <Label htmlFor="dashboard-institution">Institución</Label>
            <select id="dashboard-institution" className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={instId}
              onChange={(e) => setInstId(e.target.value)}
              disabled={instMode !== "single"}
            >
              <option value="">— Selecciona —</option>
              {(isSuper ? instOptions : teacherInstIds.map(id => ({ id }))).map(o => (
                <option key={o.id} value={o.id}>{o.id}</option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="dashboard-session-filter">Sesión (SID) opcional</Label>
            <select id="dashboard-session-filter" className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={sidFilter}
              onChange={(e) => setSidFilter(e.target.value)}
            >
              <option value="">— Todas —</option>
              {[...new Set(sessions.map(s => s.sid))].map(sid => (
                <option key={sid} value={sid}>{sid}</option>
              ))}
            </select>
          </div>

          <div>
            <Label>Ciclo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={cycleFilter}
              onChange={(e) => setCycleFilter(e.target.value as any)}
            >
              <option value="">— Todos —</option>
              <option value="23">2–3</option>
              <option value="45">4–5</option>
            </select>
          </div>

          <div>
            <Label>Modo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as any)}
            >
              <option value="">— Todos —</option>
              <option value="pre">pre</option>
              <option value="post">post</option>
            </select>
          </div>

          <div>
            <Label>CDEC versión</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={cdecVerFilter}
              onChange={(e) => setCdecVerFilter(e.target.value as any)}
            >
              <option value="">— Todas —</option>
              <option value="full">full</option>
              <option value="short">short</option>
            </select>
          </div>

          <div>
            <Label>Desde (opcional)</Label>
            <input className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div>
            <Label>Hasta (opcional)</Label>
            <input className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>

          <div className="flex items-end gap-2">
            <Button onClick={loadSubmissions} disabled={loading || (!effectiveInstIds.length) }>
              {loading ? "Cargando…" : "Cargar envíos"}
            </Button>
            {note ? <span className="text-sm text-slate-700">{note}</span> : null}
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={excludeLowQuality} onChange={(e) => setExcludeLowQuality(e.target.checked)} />
              Excluir marcados por calidad
            </label>
          </div>
        </div>

        <Divider />

        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={exportCdecWide} disabled={!cdecOnly.length}>Export CDEC (CSV wide)</Button>
          <Button variant="ghost" onClick={exportCdecLong} disabled={!cdecOnly.length}>Export CDEC (CSV long)</Button>
          <Button variant="ghost" onClick={exportCodebook}>Export diccionario variables</Button>
        </div>

        {!exportableSingleBank && cdecOnly.length ? (
          <p className="mt-2 text-xs text-amber-700">
            Para estadísticas de confiabilidad, distribución Likert y exportaciones del banco, filtra a un solo ciclo y una sola versión (full/short).
          </p>
        ) : null}
      </Card>

      <Card>
        <H2>Actividad</H2>
        <div className="mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={submissionsOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" name="Envíos" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-slate-600">Envíos por día (todos los módulos).</p>
      </Card>

      <Card>
        <H2>Calidad y tiempos</H2>
        <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={durationByStep}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="step" />
                <YAxis />
                <Tooltip formatter={(v:any) => (v === null || v === undefined ? "—" : `${fmt(Number(v))} min`)} />
                <Bar dataKey="meanMinutes" name="Promedio (min)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={qualityPie} dataKey="value" nameKey="name" outerRadius={90} label />
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-600">Las banderas de calidad no bloquean; solo ayudan a revisar datos potencialmente atípicos (p. ej., straightlining o tiempos muy bajos).</p>
      </Card>

      <Card>
        <H2>CDEC: promedio total por modo</H2>
        <div className="mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={totalsByMode}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mode" />
              <YAxis domain={[1,4]} />
              <Tooltip formatter={(v:any) => fmt(Number(v))} />
              <Bar dataKey="mean" name="Promedio (1–4)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-slate-600">Escala 1–4 (Nunca→Siempre). No es un puntaje individual.</p>
      
      <Card>
        <H2>Análisis pareado pre/post (mismo anonId)</H2>
        <p className="mt-2 text-sm text-slate-700">
          Disponible para registros históricos que conservan un identificador compartido. Un identificador de navegador no demuestra que haya respondido la misma persona. Las sesiones nuevas mantienen resultados independientes y se excluyen del pareado.
        </p>

        {!pairBank.ready ? (
          <p className="mt-3 text-sm text-amber-700">
            {paired.note || "Selecciona un ciclo y una versión CDEC (full/short) en los filtros para activar el pareado."}
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div>
            <Label>Emparejar por</Label>
            <select className="mt-1 w-full border rounded px-2 py-1 text-sm" value={pairStrategy} onChange={(e) => setPairStrategy(e.target.value as any)}>
              <option value="bySessions">Sesiones (SID pre + SID post)</option>
              <option value="byMode">Modo (pre vs post)</option>
            </select>
            <p className="mt-1 text-xs text-slate-600">
              Recomendado: <b>Sesiones</b> si tienes un SID de pre y otro de post.
            </p>
          </div>

          {pairStrategy === "bySessions" ? (
            <>
              <div>
                <Label>SID pre</Label>
                <select className="mt-1 w-full border rounded px-2 py-1 text-sm" value={pairPreSid} onChange={(e) => setPairPreSid(e.target.value)}>
                  <option value="">— Selecciona —</option>
                  {sessions
                    .filter(s => !pairBank.ready || (s.cycle === pairBank.cycle && s.cdecVersion === pairBank.ver))
                    .filter(s => s.mode === "pre")
                    .map(s => (
                      <option key={s.sid} value={s.sid}>
                        {s.label ? `${s.label} — ` : ""}{s.sid} (pre · ciclo {s.cycle} · {s.cdecVersion})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <Label>SID post</Label>
                <select className="mt-1 w-full border rounded px-2 py-1 text-sm" value={pairPostSid} onChange={(e) => setPairPostSid(e.target.value)}>
                  <option value="">— Selecciona —</option>
                  {sessions
                    .filter(s => !pairBank.ready || (s.cycle === pairBank.cycle && s.cdecVersion === pairBank.ver))
                    .filter(s => s.mode === "post")
                    .map(s => (
                      <option key={s.sid} value={s.sid}>
                        {s.label ? `${s.label} — ` : ""}{s.sid} (post · ciclo {s.cycle} · {s.cdecVersion})
                      </option>
                    ))}
                </select>
              </div>
            </>
          ) : (
            <div className="lg:col-span-2">
              <Label>Nota</Label>
              <p className="mt-1 text-sm text-slate-700">
                Se empareja por modo (<b>pre</b> vs <b>post</b>) dentro del banco seleccionado. Si hay varios pre o post por anonId, se toma el primer pre y el último post (por fecha).
              </p>
            </div>
          )}

          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={pairCompleteOnly} onChange={(e) => setPairCompleteOnly(e.target.checked)} />
              Solo casos completos
            </label>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={exportPairedCsv} disabled={!paired.pairs.length}>Export pareado (CSV)</Button>
          {paired.note ? <span className="text-xs text-slate-600">{paired.note}</span> : null}
        </div>

        <Divider />

        <div className="flex flex-wrap gap-2">
          <Badge>Pares: {pairedTotalSummary.n}</Badge>
          <Badge>Pre: {pairedTotalSummary.meanPre === null ? "—" : fmt(pairedTotalSummary.meanPre)}</Badge>
          <Badge>Post: {pairedTotalSummary.meanPost === null ? "—" : fmt(pairedTotalSummary.meanPost)}</Badge>
          <Badge>Δ: {pairedTotalSummary.meanDelta === null ? "—" : fmt(pairedTotalSummary.meanDelta)}</Badge>
          <Badge>dz: {pairedTotalSummary.dz === null ? "—" : fmt(pairedTotalSummary.dz)}</Badge>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-72">
            {pairedTotalSummary.meanPre !== null && pairedTotalSummary.meanPost !== null ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: "Pre", mean: pairedTotalSummary.meanPre },
                  { name: "Post", mean: pairedTotalSummary.meanPost },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[1,4]} />
                  <Tooltip formatter={(v:any) => fmt(Number(v))} />
                  <Bar dataKey="mean" name="Promedio total (1–4)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-600">
                No hay pares suficientes para graficar.
              </div>
            )}
          </div>

          <div className="h-[420px]">
            {pairedSubscaleDeltaChart.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pairedSubscaleDeltaChart} layout="vertical" margin={{ left: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="subId" width={60} />
                  <Tooltip
                    formatter={(v:any) => [fmt(Number(v)), "Δ (post-pre)"]}
                    labelFormatter={(lab:any) => {
                      const row = pairedSubscaleDeltaChart.find(r => r.subId === lab);
                      return row ? `${row.subId} — ${row.subName}` : lab;
                    }}
                  />
                  <Bar dataKey="meanDeltaNum" name="Δ (post-pre)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-600">
                Sin datos de subescalas para pareado.
              </div>
            )}
            <p className="mt-2 text-xs text-slate-600">
              Δ promedio por subescala (post − pre). Valores positivos indican mejora (mayor frecuencia de ciudadanía digital).
            </p>
          </div>
        </div>

        <div className="mt-4 h-72">
          {pairedDomainDeltaChart.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pairedDomainDeltaChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="domain" />
                <YAxis />
                <Tooltip formatter={(v:any) => fmt(Number(v))} />
                <Bar dataKey="meanDeltaNum" name="Δ por dominio (post-pre)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-slate-600">
              Sin datos de dominios para pareado.
            </div>
          )}
        </div>

        <p className="mt-2 text-xs text-slate-600">
          <b>dz</b> es el tamaño de efecto pareado (Cohen) basado en la desviación estándar de los cambios. Interprétalo junto a n y el contexto.
        </p>
      </Card>

</Card>

      <Card>
        <H2>CDEC: promedios por dominio</H2>
        <div className="mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scoresByDomain}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="domain" />
              <YAxis domain={[1,4]} />
              <Tooltip formatter={(v:any) => fmt(Number(v))} />
              <Bar dataKey="mean" name="Promedio (1–4)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <H2>CDEC: promedios por subescala</H2>
        <div className="mt-3 h-[420px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scoresBySub} layout="vertical" margin={{ left: 80 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[1,4]} />
              <YAxis type="category" dataKey="subId" width={60} />
              <Tooltip formatter={(v:any) => fmt(Number(v))} />
              <Bar dataKey="mean" name="Promedio (1–4)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          La etiqueta completa de cada subescala aparece en el tooltip.
        </p>
      </Card>

      <Card>
        <H2>CDEC: distribución global de respuestas</H2>
        <div className="mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip formatter={(v:any, n:any) => [`${v}`, n]} />
              <Legend />
              <Pie data={likertDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(d:any) => `${d.name} ${(d.pct*100).toFixed(0)}%`}>
                {likertDist.map((_, idx) => <Cell key={idx} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          Distribución agregada considerando todos los ítems de CDEC en los envíos filtrados.
        </p>
      </Card>
    </main>
  );
}
