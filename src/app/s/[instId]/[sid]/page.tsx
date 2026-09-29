"use client";

import React from "react";
import { api } from "@/lib/apiClient";
import { AppError, withoutUndefined } from "@/lib/contracts";
import type { LegacyPublicSession, LegacyInstrument } from "@/lib/legacyContract";
import { randomId } from "@/lib/crypto";
import type { SessionDoc, SubmissionDoc } from "@/lib/types";
import { lsGet, lsSet, lsRemove } from "@/lib/storage";
import { downloadText } from "@/lib/csv";
import { getPcdeForm } from "@/lib/banks";
import { BANK_HASHES, BANK_VERSION, INSTRUMENT_VERSION } from "@/lib/bankMeta";
import { APP_VERSION } from "@/lib/appMeta";
import { detectQualityFlags } from "@/lib/quality";
import { Card, H1, H2, Button, Input, Badge, Divider, Label, Textarea, ProgressBar } from "@/components/ui";
import { RESEARCH_SCOPE } from "@/lib/researchConfig";
import { legacyStudentPasswordKey, studentAccessProofKey } from "@/lib/sessionAccess";
import Link from "next/link";
import { LocalDraftRecovery } from "@/components/LocalDraftRecovery";

type Props = { params: { instId: string; sid: string } };

function useDeviceId(session: LegacyPublicSession | null) {
  const key = "cdec_deviceId";
  const [id, setId] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!session || session.analysisMode === "independent") { setId(null); return; }
    const existing = typeof window !== "undefined" ? localStorage.getItem(key) : null;
    if (existing) { setId(existing); return; }
    const newId = `dev_${randomId(12)}`;
    localStorage.setItem(key, newId);
    setId(newId);
  }, [session]);
  return id;
}

function lockKey(instId: string, sid: string) {
  return `cdec_lock:${instId}:${sid}`;
}
function progressKey(instId: string, sid: string) {
  return `cdec_progress:${instId}:${sid}`;
}
function pendingKey() { return "cdec_pendingSubmissions"; }

function formatTs(ts: any) {
  const d = ts?.toDate?.() ?? (typeof ts === "string" ? new Date(ts) : null);
  if (!d || Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
}

type PendingSubmission = Omit<SubmissionDoc, "createdAt" | "anonId"> & {
  anonId?: string;
  clientCreatedAtISO: string;
  clientCreatedAtMs: number;
};

type Progress = {
  step: "cdec" | "dilemmas" | "pcde" | "review";
  meta?: {
    startedAtMs?: number;
    stepEnteredAtMs?: number;
    durationsMs?: Record<string, number>;
    kioskExitWarnings?: number;
  };
  cdec: Record<string, number | null>;
  dilemmas: Record<string, { q1: string; q2: string; q3: string }>;
  pcde: Record<string, any>;
};

function defaultProgress(): Progress {
  return { step: "cdec", meta: { durationsMs: {} }, cdec: {}, dilemmas: {}, pcde: {} };
}

async function trySubmit(p: PendingSubmission) {
  const token = sessionStorage.getItem(studentAccessProofKey(p.instId, p.sid));
  if (!token) throw new AppError("authorization", "Vuelve a entrar con la contraseña para confirmar el envío.", 401);
  const result = await api<{received: boolean; attemptId: string}>("/api/participation/legacy", { action: "submit", token, submission: withoutUndefined(p) });
  if (result.received !== true || result.attemptId !== p.attemptId) throw new AppError("internal", "Falta una confirmación válida para este intento. Reintenta el mismo envío.", 502);
}

function enqueuePending(p: PendingSubmission) {
  const list = lsGet<PendingSubmission[]>(pendingKey(), []);
  if (!list.some(x => x.attemptId === p.attemptId)) list.push(withoutUndefined(p));
  lsSet(pendingKey(), list);
}

function pendingCountForSession(instId: string, sid: string) {
  return lsGet<PendingSubmission[]>(pendingKey(), []).filter((p) => p.instId === instId && p.sid === sid).length;
}

async function flushPending(instId: string, sid: string) {
  const list = lsGet<PendingSubmission[]>(pendingKey(), []);
  if (!list.length) return { ok: true, flushed: 0 };
  const remaining: PendingSubmission[] = [];
  let flushed = 0;
  for (const sub of list) {
    if (sub.instId !== instId || sub.sid !== sid) { remaining.push(sub); continue; }
    try {
      await trySubmit(sub);
      flushed++;
      // Lock once flushed
      localStorage.setItem(lockKey(sub.instId, sub.sid), "1");
    } catch {
      remaining.push(sub);
    }
  }
  lsSet(pendingKey(), remaining);
  return { ok: remaining.length === 0, flushed, remaining: remaining.length };
}

function nowMs() { return Date.now(); }

function ensureMeta(p: Progress) {
  return {
    startedAtMs: p.meta?.startedAtMs,
    stepEnteredAtMs: p.meta?.stepEnteredAtMs,
    durationsMs: p.meta?.durationsMs ?? {},
    kioskExitWarnings: p.meta?.kioskExitWarnings ?? 0
  };
}

function transition(p: Progress, next: Progress["step"]) {
  const m = ensureMeta(p);
  const t = nowMs();
  const entered = m.stepEnteredAtMs ?? t;
  const current = p.step;
  const updatedDur = { ...(m.durationsMs ?? {}) };
  updatedDur[current] = (updatedDur[current] ?? 0) + Math.max(0, t - entered);
  return {
    ...p,
    step: next,
    meta: {
      startedAtMs: m.startedAtMs,
      stepEnteredAtMs: t,
      durationsMs: updatedDur,
      kioskExitWarnings: m.kioskExitWarnings ?? 0
    }
  };
}

function finalizeDurations(p: Progress) {
  const m = ensureMeta(p);
  const t = nowMs();
  const entered = m.stepEnteredAtMs ?? t;
  const updatedDur = { ...(m.durationsMs ?? {}) };
  updatedDur[p.step] = (updatedDur[p.step] ?? 0) + Math.max(0, t - entered);
  const total = Object.values(updatedDur).reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
  return { durationsMs: updatedDur, totalMs: total, finishedAtMs: t, startedAtMs: m.startedAtMs ?? t };
}

export default function StudentSession({ params }: Props) {
  const { instId, sid } = params;
  const [session, setSession] = React.useState<LegacyPublicSession | null>(null);
  const deviceId = useDeviceId(session);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const sending = React.useRef(false);
  const [isSending, setIsSending] = React.useState(false);
  const [password, setPassword] = React.useState("");
  const [unlocked, setUnlocked] = React.useState(false);
  const [anonId, setAnonId] = React.useState<string | null>(null);

  const [progress, setProgress] = React.useState<Progress>(() => defaultProgress());
  const [recovered, setRecovered] = React.useState<Progress | null>(null);
  const [savingNote, setSavingNote] = React.useState<string | null>(null);
  const [pendingCount, setPendingCount] = React.useState(0);
  const [readMode, setReadMode] = React.useState(false);
  const [admitting, setAdmitting] = React.useState(false);
  const admissionWorking = React.useRef(false);
  const [lock, setLock] = React.useState(false);
  const [resetToken, setResetToken] = React.useState("");
  const [instrumentLoading, setInstrumentLoading] = React.useState(false);
  const [studentCdec, setStudentCdec] = React.useState<any | null>(null);
  const [studentDilemmas, setStudentDilemmas] = React.useState<any[]>([]);
  const [studentPcdeQs, setStudentPcdeQs] = React.useState<any[]>([]);
  const [dynamicInfo, setDynamicInfo] = React.useState<{
    validationThreshold?: number;
    usingDynamicBank: { cdec?: boolean; dilemmas?: boolean; pcde?: boolean };
    usingFrozenSnapshot?: boolean;
    instrumentSnapshotId?: string;
    instrumentSnapshotHash?: string;
    instrumentSnapshotItemCounts?: { cdec: number; dilemmas: number; pcde: number };
  }>({ usingDynamicBank: {} });

  // Load session + progress
  React.useEffect(() => {
    (async () => {
      try {
        const result = await api<{session: LegacyPublicSession; instrument: LegacyInstrument; info: typeof dynamicInfo}>("/api/participation/legacy", {action: "describe", instId, sid});
        const s = result.session;
        setSession(s);
        setStudentCdec(result.instrument.cdec); setStudentDilemmas(result.instrument.dilemmas); setStudentPcdeQs([]); setDynamicInfo(result.info);
        setPendingCount(pendingCountForSession(instId, sid));
        const locked = localStorage.getItem(lockKey(instId, sid)) === "1";
        setLock(locked && !s.allowMultiAttempts && pendingCountForSession(instId, sid) === 0);
        const saved = lsGet<Progress>(progressKey(instId, sid), defaultProgress());
        const hasAnswers = Object.values(saved.cdec ?? {}).some(value => value !== null)
          || Object.values(saved.dilemmas ?? {}).some(value => Object.values(value).some(text => !!text))
          || Object.keys(saved.pcde ?? {}).length > 0;
        if ((!locked && hasAnswers) || pendingCountForSession(instId, sid) > 0) setRecovered(saved);
        const anonSessionKey = `cdec_anon:${instId}:${sid}`;
        const anonInstKey = `cdec_anon:${instId}`;
        const storedAnonSession = localStorage.getItem(anonSessionKey);
        const storedAnonInst = s.analysisMode === "independent" ? null : localStorage.getItem(anonInstKey);
        const storedAnon = storedAnonSession || storedAnonInst;
        if (storedAnon) {
          setAnonId(storedAnon);
          // Historical sessions retain their previous identifier; new sessions use only their own key.
          if (!storedAnonSession) localStorage.setItem(anonSessionKey, storedAnon);
        }
        setLoading(false);
      } catch (e: any) {
        setError("No se pudo cargar la sesión. Verifica conexión e inténtalo de nuevo.");
        setLoading(false);
      }
    })();
  }, [instId, sid]);

  // Flush pending when online
  React.useEffect(() => {
    if (!unlocked || recovered) return;
    const run = async () => {
      const r = await flushPending(instId, sid);
      setPendingCount(pendingCountForSession(instId, sid));
      if (r.flushed > 0) { setSavingNote(`Se confirmaron ${r.flushed} envío(s) pendiente(s).`); setLock(true); setUnlocked(false); lsRemove(progressKey(instId, sid)); }
      setTimeout(() => setSavingNote(null), 3500);
    };
    run();
    const onOnline = () => run();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [instId, sid, unlocked, recovered]);

  // Autosave
  React.useEffect(() => {
    if (!session || !unlocked || recovered || lock) return;
    lsSet(progressKey(instId, sid), progress);
  }, [progress, session, instId, sid, unlocked, recovered, lock]);

  // Start timer once unlocked
  React.useEffect(() => {
    if (!unlocked) return;
    setProgress(p => {
      const m = ensureMeta(p);
      const t = nowMs();
      // Only set once (keep if already present)
      return {
        ...p,
        meta: {
          startedAtMs: m.startedAtMs ?? t,
          stepEnteredAtMs: m.stepEnteredAtMs ?? t,
          durationsMs: m.durationsMs ?? {},
          kioskExitWarnings: m.kioskExitWarnings ?? 0
        }
      };
    });
  }, [unlocked]);

  React.useEffect(() => {
    if (!unlocked || !session?.kioskMode) return;

    const registerKioskWarning = (message: string) => {
      setProgress((p) => {
        const m = ensureMeta(p);
        return {
          ...p,
          meta: {
            ...p.meta,
            durationsMs: m.durationsMs,
            kioskExitWarnings: (m.kioskExitWarnings ?? 0) + 1
          }
        };
      });
      setSavingNote(message);
      setTimeout(() => setSavingNote(null), 3500);
    };

    const beforeUnload = (e: BeforeUnloadEvent) => {
      registerKioskWarning("Aviso: evita salir de la sesión antes de enviar.");
      e.preventDefault();
      e.returnValue = "";
    };

    const visibility = () => {
      if (document.visibilityState === "hidden") {
        registerKioskWarning("Se detectó salida o cambio de pestaña. Continúa la aplicación en esta ventana.");
      }
    };

    const preventContext = (e: MouseEvent) => e.preventDefault();

    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("contextmenu", preventContext);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("contextmenu", preventContext);
    };
  }, [unlocked, session?.kioskMode]);

  const enterFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      setSavingNote("Modo pantalla completa activo para la aplicación.");
    } catch {
      setSavingNote("No se pudo activar pantalla completa en este navegador.");
    }
    setTimeout(() => setSavingNote(null), 3000);
  };

  const ensureAnonId = () => {
    if (anonId) return;
    const anonInstKey = `cdec_anon:${instId}`;
    const anonSessionKey = `cdec_anon:${instId}:${sid}`;
    const existing = localStorage.getItem(anonSessionKey) ?? (session?.analysisMode === "independent" ? null : localStorage.getItem(anonInstKey));
    const id = existing ?? `anon_${randomId(8)}_${Date.now().toString(36)}`;
    setAnonId(id);
    if (session?.analysisMode !== "independent") localStorage.setItem(anonInstKey, id);
    localStorage.setItem(anonSessionKey, id);
  };

  const canEnter = async () => {
    if (admissionWorking.current) return;
    admissionWorking.current = true; setAdmitting(true); setError(null);
    try {
      const result = await api<{token: string}>("/api/participation/legacy", {action: "admit", instId, sid, password: password.trim()});
      sessionStorage.setItem(studentAccessProofKey(instId, sid), result.token);
      sessionStorage.removeItem(legacyStudentPasswordKey(instId, sid));
      setError(null); setUnlocked(true); ensureAnonId();
    } catch (err) { setError(err instanceof Error ? err.message : "No se pudo entrar."); }
    finally { admissionWorking.current = false; setAdmitting(false); }
  };

  React.useEffect(() => {
    if (!session || unlocked || lock || recovered) return;
    const token = sessionStorage.getItem(studentAccessProofKey(instId, sid));
    // The server validates this signed admission on every submission.
    if (token?.includes(".")) { setUnlocked(true); ensureAnonId(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, unlocked, lock, recovered, instId, sid]);

  const resetProgress = () => {
    lsRemove(progressKey(instId, sid));
    const anonSessionKey = `cdec_anon:${instId}:${sid}`;
    localStorage.removeItem(anonSessionKey);
    localStorage.removeItem(lockKey(instId, sid));
    setProgress(defaultProgress());
    const anonInstKey = `cdec_anon:${instId}`;
    const keep = session?.analysisMode === "independent" ? null : localStorage.getItem(anonInstKey);
    setAnonId(keep);
    setLock(false);
    setUnlocked(false);
    setPassword("");
    sessionStorage.removeItem(studentAccessProofKey(instId, sid));
  };

  const fullResetDevice = () => {
    resetProgress();
    // Also reset the institution-level anonId (useful when a different student will use this device).
    const anonInstKey = `cdec_anon:${instId}`;
    if (session?.analysisMode !== "independent") localStorage.removeItem(anonInstKey);
    setAnonId(null);
  };

  const tryUnlockDevice = async () => {
    try { await api("/api/participation/legacy", {action: "reset", instId, sid, resetToken}); fullResetDevice(); }
    catch (err) { setError(err instanceof Error ? err.message : "No se pudo reiniciar."); }
  };

  if (loading) return <Card role="status">Cargando sesión…</Card>;
  if (!session) return <Card className="space-y-3"><H1>No se pudo abrir la sesión</H1><p role="alert">{error || "Comprueba el enlace que te entregó tu docente."}</p><Button onClick={() => window.location.reload()}>Reintentar acceso</Button><Link href="/participar" className="platform-link">Volver al acceso</Link></Card>;
  if (recovered) return <LocalDraftRecovery title="Hay un envío o borrador en este equipo" continueLabel="Continuar mi borrador" pending={pendingCount > 0} onContinue={() => { setProgress(recovered); setRecovered(null); }} onDiscard={() => {
    try {
      lsSet(pendingKey(), lsGet<PendingSubmission[]>(pendingKey(), []).filter(p => p.instId !== instId || p.sid !== sid));
      fullResetDevice(); setPendingCount(0); setRecovered(null); return true;
    } catch { return false; }
  }} />;

  if (!session.isOpen && !session.allowLateOfflineSubmissions) {
    return (
      <Card>
        <H1>Sesión cerrada</H1>
        <p className="mt-2 text-sm text-slate-700">Esta sesión no está abierta para nuevas respuestas.</p>
        {session.allowLateOfflineSubmissions ? (
          <p className="mt-2 text-sm text-amber-800">
            Recepción tardía de cola offline activa hasta: <b>{formatTs(session.lateSubmissionUntil)}</b>.
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2 items-center">
          <Badge>Pendientes en este dispositivo: {pendingCount}</Badge>
          <Button
            variant="ghost"
            onClick={async () => {
              const r = await flushPending(instId, sid);
              setPendingCount(pendingCountForSession(instId, sid));
              setSavingNote(r.flushed ? `Se enviaron ${r.flushed} pendiente(s).` : "No hay pendientes o aún no se pudieron enviar.");
              setTimeout(() => setSavingNote(null), 3500);
            }}
          >
            Reintentar pendientes
          </Button>
        </div>
        {savingNote ? <p className="mt-3 text-sm text-slate-700">{savingNote}</p> : null}
      </Card>
    );
  }

  if (!session.participationEnabled) {
    return (
      <Card>
        <H1>Sesión pendiente de habilitación</H1>
        <p className="mt-2 text-sm text-slate-700">
          Esta sesión todavía no está habilitada desde el control ético/documental. El docente debe verificar autorización institucional, consentimientos/asentimientos agregados y ruta de cuidado antes de iniciar.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>Instrumento anónimo</Badge>
          <Badge>Sin datos personales</Badge>
          <Badge>Resultados agrupados</Badge>
        </div>
      </Card>
    );
  }

  if (lock && !unlocked) {
    return (
      <Card>
        <H1>Este dispositivo ya envió esta sesión</H1>
        <p className="mt-2 text-sm text-slate-700">
          Para evitar reenvíos, esta sesión quedó bloqueada en este dispositivo.
        </p>
        {error ? <p role="alert">{error}</p> : null}
        {session.hasResetToken ? (
          <div className="mt-4 space-y-2">
            <Label htmlFor="legacy-reset">Clave de reinicio (solo docente)</Label>
            <Input id="legacy-reset" value={resetToken} onChange={(e) => setResetToken(e.target.value)} placeholder="Ej: 482159" />
            <Button variant="ghost" onClick={tryUnlockDevice}>Reiniciar</Button>
          </div>
        ) : null}
        <Link href="/participar" className="platform-link mt-4">Volver al acceso</Link>
      </Card>
    );
  }

  if (!unlocked) {
    return (
      <Card>
        <H1>Ingresar a la sesión</H1>
        <p className="mt-2 text-sm text-slate-700">
          Escribe la contraseña que te entregó tu docente. No se piden nombres ni datos personales.
        </p>
        <form className="mt-4 space-y-3" aria-busy={admitting} onSubmit={e => { e.preventDefault(); void canEnter(); }}>
          <Label htmlFor="legacy-password">Contraseña</Label>
          <Input id="legacy-password" type="password" required maxLength={256} disabled={admitting} value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }} />
          <div className="flex flex-wrap gap-3"><Button disabled={admitting}>{admitting ? "Entrando…" : "Entrar"}</Button><Link href="/participar" className="platform-link bg-slate-100">Volver al acceso</Link></div>
          {error ? <p role="alert" className="text-sm text-rose-700">{error}</p> : null}
          {savingNote ? <p role="status" className="text-sm text-emerald-700">{savingNote}</p> : null}
        </form>
      </Card>
    );
  }

  if (unlocked && instrumentLoading) {
    return <Card>Cargando instrumento validado para estudiantes…</Card>;
  }

  if (unlocked && pendingCount > 0) {
    return <Card className="space-y-4"><H1>Envío pendiente de confirmación</H1><p>Se conserva el mismo intento. No edites ni crees otra respuesta mientras confirmamos si llegó.</p>{savingNote ? <p role="status">{savingNote}</p> : null}<Button disabled={isSending} onClick={async () => {
      if (sending.current) return; sending.current = true; setIsSending(true);
      try { const r = await flushPending(instId, sid); const count = pendingCountForSession(instId, sid); setPendingCount(count);
        if (r.flushed) { setLock(true); setUnlocked(false); lsRemove(progressKey(instId, sid)); setSavingNote("Recepción confirmada."); }
        else { setSavingNote("No se confirmó la recepción. Comprueba la conexión y vuelve a entrar con la contraseña. Se conserva el intento."); setUnlocked(false); }
      } finally { sending.current = false; setIsSending(false); }
    }}>Reintentar envío pendiente</Button><Button variant="ghost" onClick={() => downloadText(`pendiente_${instId}_${sid}.json`, JSON.stringify(lsGet<PendingSubmission[]>(pendingKey(), []).filter(p => p.instId === instId && p.sid === sid), null, 2), "application/json")}>Descargar copia pendiente</Button></Card>;
  }

  // Determine enabled modules & banks
  const cdec = session.enableCdec ? studentCdec : null;
  const dilemmas = session.enableDilemmas ? studentDilemmas : [];
  const pcdeActive = session.enablePcde && RESEARCH_SCOPE.pcdeVisibleInThesis;
  const pcdeStudent = pcdeActive && !studentPcdeQs.length ? (session.cycle === "23" ? getPcdeForm("student23") : getPcdeForm("student45")) : [];
  const pcdeGuardian = pcdeActive && !studentPcdeQs.length && session.cycle === "23" && session.pcdeIncludeGuardian23 ? getPcdeForm("guardian23") : [];

  const stepOrder: Progress["step"][] = [
    ...(session.enableCdec ? ["cdec"] as const : []),
    ...(session.enableDilemmas ? ["dilemmas"] as const : []),
    ...(pcdeActive ? ["pcde"] as const : []),
    "review"
  ];

  const stepIndex = stepOrder.indexOf(progress.step);

  const nextStep = () => {
    const idx = stepOrder.indexOf(progress.step);
    const nxt = stepOrder[Math.min(idx + 1, stepOrder.length - 1)];
    setProgress(p => transition(p, nxt));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const prevStep = () => {
    const idx = stepOrder.indexOf(progress.step);
    const prv = stepOrder[Math.max(idx - 1, 0)];
    setProgress(p => transition(p, prv));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const setCdecAnswer = (id: string, v: number) => setProgress(p => ({ ...p, cdec: { ...p.cdec, [id]: v } }));
  const setDilemma = (did: string, patch: Partial<{ q1: string; q2: string; q3: string }>) =>
    setProgress((p) => {
      const current = p.dilemmas[did] ?? { q1: "", q2: "", q3: "" };
      return { ...p, dilemmas: { ...p.dilemmas, [did]: { ...current, ...patch } } };
    });

  const setPcdeAnswer = (qid: string, value: any) =>
    setProgress(p => ({ ...p, pcde: { ...p.pcde, [qid]: value } }));

  const answerCountCdec = cdec ? cdec.items.filter((it: any) => progress.cdec[it.id] !== undefined && progress.cdec[it.id] !== null).length : 0;
  const totalCdec = cdec ? cdec.items.length : 0;

  const totalDilemmas = dilemmas.length * 3;
  const answeredDilemmas = dilemmas.reduce((acc: number, d: any) => {
    const r = progress.dilemmas[d.id];
    return acc + (r?.q1?.trim() ? 1 : 0) + (r?.q2?.trim() ? 1 : 0) + (r?.q3?.trim() ? 1 : 0);
  }, 0);

  const pcdeQs = studentPcdeQs.length ? studentPcdeQs : [...pcdeStudent, ...pcdeGuardian];
  const visibleCdecIds = new Set((cdec?.items ?? []).map((it: any) => it.id));
  const visibleDilemmaIds = new Set(dilemmas.map((d: any) => d.id));
  const cdecPayload = Object.fromEntries(Object.entries(progress.cdec).filter(([id]) => visibleCdecIds.has(id))) as Record<string, number | null>;
  const dilemmasPayload = Object.fromEntries(Object.entries(progress.dilemmas).filter(([id]) => visibleDilemmaIds.has(id))) as Record<string, { q1: string; q2: string; q3: string }>;
  const answeredPcde = pcdeQs.reduce((acc: number, q: any) => {
    const v = progress.pcde[q.id];
    if (q.type === "multi_choice") return acc + (Array.isArray(v) && v.length ? 1 : 0);
    return acc + (v !== undefined && v !== null && String(v).trim() !== "" ? 1 : 0);
  }, 0);

  const pendingCdec = session.enableCdec && cdec ? (totalCdec - answerCountCdec) : 0;
  const pendingDilemmas = session.enableDilemmas ? (totalDilemmas - answeredDilemmas) : 0;
  const pendingPcde = pcdeActive ? (pcdeQs.length - answeredPcde) : 0;
  const totalPending = pendingCdec + pendingDilemmas + pendingPcde;
  const totalQuestions = totalCdec + totalDilemmas + (pcdeActive ? pcdeQs.length : 0);
  const answeredQuestions = answerCountCdec + answeredDilemmas + (pcdeActive ? answeredPcde : 0);
  const overallPercent = totalQuestions ? Math.round((answeredQuestions / totalQuestions) * 100) : 0;
  const instrumentHasRequiredContent = (!session.enableCdec || totalCdec > 0) && (!session.enableDilemmas || dilemmas.length > 0);

  const goToFirstPending = () => {
    if (pendingCdec > 0) setProgress(p => transition(p, "cdec"));
    else if (pendingDilemmas > 0) setProgress(p => transition(p, "dilemmas"));
    else if (pendingPcde > 0) setProgress(p => transition(p, "pcde"));
    else setProgress(p => transition(p, "review"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const downloadCopy = () => {
    const fin = finalizeDurations(progress);
    const copy = {
      instId,
      sid,
      anonId: session.analysisMode === "independent" ? undefined : anonId,
      cycle: session.cycle,
      mode: session.mode,
      dilemmaForm: session.dilemmaForm,
      cdecVersion: session.cdecVersion,
      createdAtISO: new Date().toISOString(),
      meta: {
        appVersion: APP_VERSION,
        bankVersion: BANK_VERSION,
        bankHashOverall: BANK_HASHES.overall,
        instrumentVersion: INSTRUMENT_VERSION,
        kioskMode: !!session.kioskMode,
        kioskExitWarnings: progress.meta?.kioskExitWarnings ?? 0,
        durationsMs: { ...fin.durationsMs, total: fin.totalMs },
        validationThreshold: dynamicInfo.validationThreshold,
        usingDynamicBank: dynamicInfo.usingDynamicBank,
        usingFrozenSnapshot: !!dynamicInfo.usingFrozenSnapshot,
        instrumentSnapshotId: dynamicInfo.instrumentSnapshotId,
        instrumentSnapshotHash: dynamicInfo.instrumentSnapshotHash,
        instrumentSnapshotItemCounts: dynamicInfo.instrumentSnapshotItemCounts,
        administeredItemIds: {
          cdec: cdec?.items?.map((it: any) => it.id) ?? [],
          dilemmas: dilemmas.map((d: any) => d.id),
          pcde: pcdeQs.map((q: any) => q.id)
        }
      },
      payload: {
        cdec: session.enableCdec ? cdecPayload : undefined,
        dilemmas: session.enableDilemmas ? dilemmasPayload : undefined,
        pcde: pcdeActive ? progress.pcde : undefined
      }
    };
    downloadText(`copia_${instId}_${sid}_${anonId ?? "anon"}.json`, JSON.stringify(copy, null, 2), "application/json");
  };

  const submit = async () => {
    if ((!deviceId && session.analysisMode !== "independent") || !anonId || sending.current) return;
    if (!instrumentHasRequiredContent) { setSavingNote("⚠️ Esta sesión no tiene ítems suficientes visibles para estudiantes. El docente debe revisar el umbral o el snapshot."); setTimeout(() => setSavingNote(null), 5500); return; }
    if (totalPending > 0) { setSavingNote(`⚠️ Aún tienes ${totalPending} pendiente(s). Completa antes de enviar.`); setTimeout(() => setSavingNote(null), 4500); return; }
    setSavingNote("Enviando…");
    const clientCreatedAtMs = nowMs();
    const clientCreatedAtISO = new Date(clientCreatedAtMs).toISOString();
    const attemptId = `att_${randomId(12)}`;
    const fin = finalizeDurations(progress);
    const { flags, notes } = detectQualityFlags({
      cdec: cdecPayload as any,
      cycle: session.cycle,
      version: session.cdecVersion,
      durationsMs: fin.durationsMs
    });
    const kioskExitWarnings = progress.meta?.kioskExitWarnings ?? 0;
    const qualityFlags = { ...flags, kioskExitWarnings: kioskExitWarnings > 0 };
    const qualityNotes = kioskExitWarnings > 0
      ? [...notes, `Modo kiosko: ${kioskExitWarnings} aviso(s) por salida/cambio de ventana.`]
      : notes;

    const pending: PendingSubmission = withoutUndefined({
      attemptId,
      instId,
      sid,
      anonId: session.analysisMode === "independent" ? undefined : anonId,
      cycle: session.cycle,
      mode: session.mode,
      dilemmaForm: session.dilemmaForm,
      cdecVersion: session.cdecVersion,
      clientCreatedAtISO,
      clientCreatedAtMs,
      deviceId: session.analysisMode === "independent" ? undefined : deviceId!,
      meta: {
        appVersion: APP_VERSION,
        bankVersion: BANK_VERSION,
        bankHashOverall: BANK_HASHES.overall,
        bankHashCdec: BANK_HASHES.cdec,
        bankHashDilemmas: BANK_HASHES.dilemmas,
        bankHashPcde: BANK_HASHES.pcde,
        instrumentVersion: INSTRUMENT_VERSION,
        kioskMode: !!session.kioskMode,
        kioskExitWarnings,
        startedAtISO: new Date(fin.startedAtMs).toISOString(),
        finishedAtISO: new Date(fin.finishedAtMs).toISOString(),
        durationsMs: { ...fin.durationsMs, total: fin.totalMs },
        qualityFlags: qualityFlags as any,
        qualityNotes,
        validationThreshold: dynamicInfo.validationThreshold,
        usingDynamicBank: dynamicInfo.usingDynamicBank,
        usingFrozenSnapshot: !!dynamicInfo.usingFrozenSnapshot,
        instrumentSnapshotId: dynamicInfo.instrumentSnapshotId,
        instrumentSnapshotHash: dynamicInfo.instrumentSnapshotHash,
        instrumentSnapshotItemCounts: dynamicInfo.instrumentSnapshotItemCounts,
        administeredItemIds: {
          cdec: cdec?.items?.map((it: any) => it.id) ?? [],
          dilemmas: dilemmas.map((d: any) => d.id),
          pcde: pcdeQs.map((q: any) => q.id)
        }
      },
      payload: {
        cdec: session.enableCdec ? cdecPayload : undefined,
        dilemmas: session.enableDilemmas ? dilemmasPayload : undefined,
        pcde: pcdeActive ? progress.pcde : undefined
      }
    });

    const savedAttempt = lsGet<PendingSubmission[]>(pendingKey(), []).find(p => p.instId === instId && p.sid === sid) ?? pending;
    enqueuePending(savedAttempt);
    try {
      await trySubmit(savedAttempt);
      lsSet(pendingKey(), lsGet<PendingSubmission[]>(pendingKey(), []).filter(p => p.attemptId !== savedAttempt.attemptId));
      localStorage.setItem(lockKey(instId, sid), "1");
      setPendingCount(pendingCountForSession(instId, sid));
      setSavingNote("✅ Enviado. Gracias.");
      lsRemove(progressKey(instId, sid)); setLock(true); setUnlocked(false);
    } catch (e) {
      setPendingCount(pendingCountForSession(instId, sid));
      setSavingNote(`${e instanceof Error ? e.message : "Error interno."} Envío pendiente de confirmación; reintenta el mismo envío.`);
      if (e instanceof AppError && e.code === "authorization") { sessionStorage.removeItem(studentAccessProofKey(instId, sid)); setUnlocked(false); }
    } finally { sending.current = false; setIsSending(false); }
  };

  const scaleOptions = cdec?.scale === "emoji4"
    ? ["🙁 Nunca","😐 A veces","🙂 Casi siempre","😀 Siempre"]
    : ["Nunca","A veces","Casi siempre","Siempre"];

  return (
    <main className={`space-y-4 ${readMode ? "text-lg" : ""}`}>
      <Card className="border-2 border-sky-100 bg-sky-50/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <H1>Mi actividad</H1>
            <p className="mt-1 text-sm text-slate-700">
              Responde con sinceridad. Esta actividad no es una nota. Evita escribir nombres o datos personales.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-white">Sin nombres</Badge>
            <Badge className="bg-white">No es nota</Badge>
            {pendingCount ? <Badge className="bg-amber-50 text-amber-800 ring-amber-200">Pendientes offline: {pendingCount}</Badge> : null}
          </div>
        </div>

        <div className="mt-4">
          <ProgressBar value={overallPercent} label={`Progreso: ${answeredQuestions}/${totalQuestions} respuestas`} />
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <Button variant="ghost" onClick={() => setReadMode(v => !v)}>{readMode ? "Modo normal" : "Modo lectura"}</Button>
          {session.kioskMode ? <Button variant="ghost" onClick={enterFullscreen}>Pantalla completa</Button> : null}
          {session.enableCdec ? <Badge>Escala: {answerCountCdec}/{totalCdec}</Badge> : null}
          {session.enableDilemmas ? <Badge>Situaciones: {answeredDilemmas}/{totalDilemmas}</Badge> : null}
          {pcdeActive ? <Badge>Complemento: {answeredPcde}/{pcdeQs.length}</Badge> : null}
          {savingNote ? <Badge>{savingNote}</Badge> : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {stepOrder.map(s => (
            <Button
              key={s}
              variant={progress.step === s ? "primary" : "ghost"}
              onClick={() => setProgress(p => transition(p, s))}
            >
              {s === "cdec" ? "Escala" : s === "dilemmas" ? "Dilemas" : s === "pcde" ? "Complemento" : "Revisar y enviar"}
            </Button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="ghost" onClick={prevStep} disabled={stepIndex <= 0}>Atrás</Button>
          <Button onClick={nextStep} disabled={stepIndex >= stepOrder.length - 1}>Siguiente</Button>
          <Button variant="danger" onClick={() => { setRecovered(progress); setUnlocked(false); }}>Borrar progreso (este dispositivo)</Button>
        </div>
      </Card>

      {progress.step === "cdec" && cdec ? (
        <Card className="p-5">
          <H2>Escala CDEC-P ({session.cdecVersion === "full" ? "Completa" : "Corta"})</H2>
          <p className="mt-2 text-sm text-slate-700">
            Elige una opción por cada afirmación.
          </p>

          <Divider />
          {cdec.items.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              No hay ítems CDEC visibles para estudiantes con el umbral de validación actual. El docente puede bajar temporalmente el umbral o solicitar más revisiones de expertos.
            </div>
          ) : null}

          <div className="space-y-4">
            {cdec.items.map((it: any, idx: number) => {
              const val = progress.cdec[it.id];
              return (
                <React.Fragment key={it.id}>
                <div id={it.id} className="rounded-2xl border-2 border-slate-200 bg-white p-4 sm:p-5">
                  <div className="text-base font-semibold leading-7 text-slate-900">
                    {idx + 1}. {it.text}
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {scaleOptions.map((lab, i) => (
                      <Button
                        key={lab}
                        className="justify-start text-left"
                        variant={val === (i + 1) ? "primary" : "ghost"}
                        aria-pressed={val === (i + 1)}
                        onClick={() => setCdecAnswer(it.id, i + 1)}
                      >
                        {lab}
                      </Button>
                    ))}
                    <Button className="justify-start text-left" aria-pressed={val == null} variant="ghost" onClick={() => setProgress(p => ({ ...p, cdec: { ...p.cdec, [it.id]: null } }))}>
                      Dejar en blanco
                    </Button>
                  </div>
                </div>
                {((idx + 1) % 12 === 0 && (idx + 1) < cdec.items.length) ? (
                  <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm text-slate-700">
                    <b>Pausa breve:</b> respira, descansa tus ojos y luego continúa.
                  </div>
                ) : null}
                </React.Fragment>
              );
            })}
          </div>
        </Card>
      ) : null}

      {progress.step === "dilemmas" && session.enableDilemmas ? (
        <Card className="p-5">
          <H2>Situaciones para pensar ({dilemmas.length})</H2>
          <p className="mt-2 text-sm text-slate-700">
            Lee cada situación y responde qué harías y por qué. No escribas nombres reales.
          </p>
          <Divider />
          {dilemmas.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              No hay dilemas visibles para estudiantes con el umbral de validación actual. Los dilemas siguen disponibles para revisión experta.
            </div>
          ) : null}
          <div className="space-y-6">
            {dilemmas.map((d: any, idx: number) => {
              const situation = session.cycle === "23" ? d.situation23 : d.situation45;
              const r = progress.dilemmas[d.id] ?? { q1: "", q2: "", q3: "" };
              return (
                <div key={d.id} className="rounded-2xl border-2 border-sky-100 bg-white p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-base font-bold">{idx + 1}. {d.title}</div>
                    <Badge>Situación</Badge>
                  </div>
                  <div className="mt-3 rounded-2xl bg-sky-50 p-4 text-base leading-7 text-slate-800 ring-1 ring-sky-100">{situation}</div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <Label>1) {d.questions[0]}</Label>
                      <Textarea rows={4} value={r.q1} onChange={(e) => setDilemma(d.id, { q1: e.target.value })} placeholder="Escribe tu respuesta sin nombres reales." />
                    </div>
                    <div>
                      <Label>2) {d.questions[1]}</Label>
                      <Textarea rows={4} value={r.q2} onChange={(e) => setDilemma(d.id, { q2: e.target.value })} />
                    </div>
                    <div>
                      <Label>3) {d.questions[2]}</Label>
                      <Textarea rows={4} value={r.q3} onChange={(e) => setDilemma(d.id, { q3: e.target.value })} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}

      {progress.step === "pcde" && pcdeActive ? (
        <Card>
          <H2>Módulo complementario</H2>
          <p className="mt-2 text-sm text-slate-700">Responde de forma general. No se piden datos sensibles.</p>
          <Divider />
          <div className="space-y-4">
            {pcdeQs.map((q: any, idx: number) => {
              const v = progress.pcde[q.id];
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="text-sm font-semibold">{idx + 1}. {q.text}</div>
                  <div className="mt-2 text-xs text-slate-600"><Badge>{q.section}</Badge> <Badge>{q.sectionTitle}</Badge></div>

                  {q.type === "emoji3" || q.type === "likert4" || q.type === "single_choice" ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {q.options.map((opt: string) => (
                        <Button key={opt} variant={v === opt ? "primary" : "ghost"} onClick={() => setPcdeAnswer(q.id, opt)}>
                          {opt}
                        </Button>
                      ))}
                      <Button variant="ghost" onClick={() => setPcdeAnswer(q.id, null)}>Dejar en blanco</Button>
                    </div>
                  ) : null}

                  {q.type === "text" ? (
                    <div className="mt-2">
                      <Textarea rows={2} value={v ?? ""} onChange={(e) => setPcdeAnswer(q.id, e.target.value)} placeholder={q.placeholder ?? ""} />
                    </div>
                  ) : null}

                  {q.type === "multi_choice" ? (
                    <div className="mt-2 space-y-2">
                      {(q.options as string[]).map((opt) => {
                        const arr: string[] = Array.isArray(v) ? v : [];
                        const checked = arr.includes(opt);
                        const toggle = () => {
                          let next = checked ? arr.filter(x => x !== opt) : [...arr, opt];
                          if (q.maxSelect && next.length > q.maxSelect) next = next.slice(0, q.maxSelect);
                          setPcdeAnswer(q.id, next);
                        };
                        return (
                          <label key={opt} className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={checked} onChange={toggle} />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                      {q.allowOther ? (
                        <div className="mt-2">
                          <Label>Otro (opcional)</Label>
                          <Input value={progress.pcde[`${q.id}__other`] ?? ""} onChange={(e) => setPcdeAnswer(`${q.id}__other`, e.target.value)} />
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}

      {progress.step === "review" ? (
        <Card>
          <H2>Revisar y enviar</H2>
          <p className="mt-2 text-sm text-slate-700">
            Tus respuestas quedan recibidas cuando aparece la confirmación. Si no hay conexión, este equipo conserva el mismo envío para que puedas reintentarlo.
          </p>
          <Divider />
          <div className="space-y-2 text-sm text-slate-700">
            <p>{session.analysisMode === "independent" ? "Esta sesión guarda tus respuestas sin enlazarlas con las de otras sesiones." : "Esta sesión conserva el sistema de identificadores usado en aplicaciones anteriores."}</p>
          </div>
          <div className="mt-4 space-y-3">
            <div className="text-sm text-slate-700">
              <div><b>Pendientes:</b> {totalPending}</div>
              <div className="mt-1 flex flex-wrap gap-2 text-xs">
                {session.enableCdec ? <Badge>Escala: {pendingCdec}</Badge> : null}
                {session.enableDilemmas ? <Badge>Dilemas: {pendingDilemmas}</Badge> : null}
                {pcdeActive ? <Badge>Complemento: {pendingPcde}</Badge> : null}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={submit} disabled={isSending || totalPending > 0 || !instrumentHasRequiredContent}>{isSending ? "Enviando…" : pendingCount ? "Reintentar el envío pendiente" : "Enviar respuestas"}</Button>
            <Button variant="ghost" onClick={downloadCopy}>Descargar copia (JSON)</Button>
              {totalPending > 0 ? <Button variant="ghost" onClick={goToFirstPending}>Ir a pendientes</Button> : null}
              <Button variant="ghost" onClick={async () => {
              const r = await flushPending(instId, sid);
              setPendingCount(pendingCountForSession(instId, sid));
              setSavingNote(r.flushed ? `Se enviaron ${r.flushed} pendiente(s).` : "No hay pendientes.");
              setTimeout(() => setSavingNote(null), 3000);
            }}>Reintentar pendientes</Button>
          </div>
          {savingNote ? <p className="mt-3 text-sm text-slate-700">{savingNote}</p> : null}
          </div>
        </Card>
      ) : null}
    </main>
  );
}
