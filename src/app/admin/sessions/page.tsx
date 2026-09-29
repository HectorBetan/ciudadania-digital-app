"use client";

import React from "react";
import Link from "next/link";
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  orderBy,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import {
  Button,
  Card,
  H1,
  H2,
  Input,
  Label,
  Badge,
  Divider,
} from "@/components/ui";
import { randomId, sha256Hex } from "@/lib/crypto";
import type { SessionDoc } from "@/lib/types";
import type { InstrumentItemDoc } from "@/lib/instruments";
import { getInstrumentSettings, listInstrumentItems } from "@/lib/instruments";
import { APPLIED_SNAPSHOT_ID, buildInstrumentSnapshot, buildAndSaveInstrumentSnapshot, saveInstrumentSnapshot } from "@/lib/instrumentSnapshots";
import { evaluateSessionReadiness, type ReadinessSeverity } from "@/lib/instrumentQuality";
import { generateUniqueSessionCode } from "@/lib/sessionAccess";
import { SessionAccessShare } from "@/components/SessionAccessShare";

async function hashWithSalt(password: string) {
  const salt = randomId(10);
  const hash = await sha256Hex(`${salt}:${password}`);
  return { salt, hash };
}

function formatTs(ts: any) {
  const d = ts?.toDate?.() ?? (typeof ts === "string" ? new Date(ts) : null);
  if (!d || Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
}

export default function AdminPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <AdminInner />
    </AuthGate>
  );
}

function AdminInner() {
  const { grant, user } = useAuth();
  const [instId, setInstId] = React.useState<string>("");
  const [sid, setSid] = React.useState<string>("");
  const [label, setLabel] = React.useState<string>("");

  const [cycle, setCycle] = React.useState<"23" | "45">("45");
  const [mode, setMode] = React.useState<"pre" | "post">("pre");
  const [form, setForm] = React.useState<"A" | "B">("A");
  const [cdecVersion, setCdecVersion] = React.useState<"full" | "short">(
    "full",
  );
  const [enableCdec, setEnableCdec] = React.useState(true);
  const [enableDilemmas, setEnableDilemmas] = React.useState(true);
  const enablePcde = false;
  const pcdeGuardian23 = false;
  const [allowMultiAttempts, setAllowMultiAttempts] = React.useState(false);
  const [expectedParticipants, setExpectedParticipants] = React.useState("");
  const [kioskMode, setKioskMode] = React.useState(true);
  const [allowLateOfflineSubmissions, setAllowLateOfflineSubmissions] =
    React.useState(false);
  const [lateSubmissionUntilLocal, setLateSubmissionUntilLocal] =
    React.useState("");
  const [isOpen, setIsOpen] = React.useState(true);
  const [password, setPassword] = React.useState("");
  const [resetToken, setResetToken] = React.useState("");

  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [instrumentItems, setInstrumentItems] = React.useState<InstrumentItemDoc[]>([]);
  const [validationThreshold, setValidationThreshold] = React.useState<number>(50);
  const [readinessLoading, setReadinessLoading] = React.useState(false);
  const [note, setNote] = React.useState<string | null>(null);
  const [lastCreatedAccess, setLastCreatedAccess] = React.useState<{
    instId: string;
    sid: string;
    label: string;
    isOpen: boolean;
    sessionCode: string;
    password: string;
    link: string;
  } | null>(null);

  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const grantedInstOptions = grant?.institutionIds ?? [];
  const [instOptions, setInstOptions] =
    React.useState<string[]>(grantedInstOptions);

  React.useEffect(() => {
    (async () => {
      if (isSuper) {
        const snap = await getDocs(collection(db, "institutions"));
        const ids = snap.docs
          .map((d) => d.id)
          .sort((a, b) => a.localeCompare(b));
        setInstOptions(ids);
        if (!instId && ids.length) setInstId(ids[0]!);
      } else {
        setInstOptions(grantedInstOptions);
        if (grantedInstOptions.length === 1 && !instId)
          setInstId(grantedInstOptions[0]!);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuper, grantedInstOptions.join("|")]);

  const loadSessions = async () => {
    if (!instId) return;
    const ref = collection(db, "institutions", instId, "sessions");
    const q = query(ref, orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    setSessions(snap.docs.map((d) => d.data() as SessionDoc));
  };

  const loadInstrumentReadinessData = async () => {
    if (!instId) return;
    setReadinessLoading(true);
    try {
      const [settings, items] = await Promise.all([
        getInstrumentSettings(instId),
        listInstrumentItems(instId),
      ]);
      setValidationThreshold(settings.validationThreshold);
      setInstrumentItems(items);
    } catch (err) {
      console.error(err);
      setNote("No se pudo cargar el estado del banco dinámico para el alistamiento.");
    } finally {
      setReadinessLoading(false);
    }
  };

  React.useEffect(() => {
    loadSessions();
    loadInstrumentReadinessData();
  }, [instId]);

  const readiness = React.useMemo(() => evaluateSessionReadiness({
    items: instrumentItems,
    threshold: validationThreshold,
    cycle,
    cdecVersion,
    dilemmaForm: form,
    enableCdec,
    enableDilemmas,
    enablePcde,
    pcdeIncludeGuardian23: pcdeGuardian23,
  }), [instrumentItems, validationThreshold, cycle, cdecVersion, form, enableCdec, enableDilemmas, enablePcde, pcdeGuardian23]);

  const severityClasses: Record<ReadinessSeverity, string> = {
    ok: "border-emerald-200 bg-emerald-50 text-emerald-900",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
    critical: "border-rose-200 bg-rose-50 text-rose-900",
  };

  const readinessLabel = readiness.status === "ok"
    ? "Lista para crear"
    : readiness.status === "warning"
      ? "Lista con alertas"
      : "No recomendada";
  const visibleReadinessChecks = readiness.checks.filter((check) => !/pcde|reservad/i.test(`${check.title} ${check.detail}`.toLowerCase()));

  const creatingSession = React.useRef(false);
  const [creating, setCreating] = React.useState(false);
  const createSession = async () => {
    if (creatingSession.current) return;
    creatingSession.current = true; setCreating(true);
    try {
    if (!instId) {
      setNote("Selecciona una institución.");
      return;
    }
    const actualSid = sid.trim() || `S_${randomId(6)}`;
    if (!password.trim()) {
      setNote("Define una contraseña.");
      return;
    }

    const sessionCode = await generateUniqueSessionCode(instId);
    const { salt, hash } = await hashWithSalt(password.trim());
    const instrumentSettings = await getInstrumentSettings(instId);
    const token =
      resetToken.trim() || String(Math.floor(100000 + Math.random() * 900000));
    const lateUntilDate =
      allowLateOfflineSubmissions && lateSubmissionUntilLocal
        ? new Date(lateSubmissionUntilLocal)
        : null;
    if (
      allowLateOfflineSubmissions &&
      (!lateUntilDate || Number.isNaN(lateUntilDate.getTime()))
    ) {
      setNote("Define una fecha/hora válida para la recepción tardía offline.");
      return;
    }
    const expectedParticipantsValue = expectedParticipants.trim()
      ? Number(expectedParticipants)
      : undefined;
    if (
      expectedParticipantsValue !== undefined &&
      (!Number.isFinite(expectedParticipantsValue) || expectedParticipantsValue < 0)
    ) {
      setNote("Define un número válido de participantes esperados o deja el campo vacío.");
      return;
    }

    const latestInstrumentItems = await listInstrumentItems(instId);
    const latestReadiness = evaluateSessionReadiness({
      items: latestInstrumentItems,
      threshold: instrumentSettings.validationThreshold,
      cycle,
      cdecVersion,
      dilemmaForm: form,
      enableCdec,
      enableDilemmas,
      enablePcde,
      pcdeIncludeGuardian23: pcdeGuardian23,
    });
    if (!latestReadiness.ready) {
      setInstrumentItems(latestInstrumentItems);
      setValidationThreshold(instrumentSettings.validationThreshold);
      setNote("No se creó la sesión: el alistamiento tiene alertas críticas. Revisa el panel de alistamiento antes de aplicar el instrumento.");
      return;
    }

    const snapshot = await buildInstrumentSnapshot({
      instId,
      sid: actualSid,
      cycle,
      mode,
      dilemmaForm: form,
      cdecVersion,
      enableCdec,
      enableDilemmas,
      enablePcde,
      pcdeIncludeGuardian23: pcdeGuardian23,
    });

    const docData: SessionDoc = {
      analysisMode: "independent",
      instId,
      sid: actualSid,
      sessionCode,
      label: label.trim() || undefined,
      cycle,
      mode,
      dilemmaForm: form,
      cdecVersion,
      enableCdec,
      enableDilemmas,
      enablePcde,
      pcdeIncludeGuardian23: pcdeGuardian23,
      isOpen,
      allowMultiAttempts,
      expectedParticipants: expectedParticipantsValue,
      kioskMode,
      allowLateOfflineSubmissions,
      lateSubmissionUntil: lateUntilDate
        ? Timestamp.fromDate(lateUntilDate)
        : undefined,
      validationThresholdSnapshot: instrumentSettings.validationThreshold,
      instrumentSnapshotId: APPLIED_SNAPSHOT_ID,
      instrumentSnapshotHash: snapshot.hash,
      instrumentSnapshotItemCounts: snapshot.itemCounts,
      readinessSnapshot: {
        status: latestReadiness.status,
        cdecCount: latestReadiness.cdecCount,
        dilemmaCount: latestReadiness.dilemmaCount,
        pcdeCount: latestReadiness.pcdeCount,
        threshold: latestReadiness.threshold,
        source: latestReadiness.source,
        criticalCount: latestReadiness.checks.filter((c) => c.severity === "critical").length,
        warningCount: latestReadiness.checks.filter((c) => c.severity === "warning").length,
        okCount: latestReadiness.checks.filter((c) => c.severity === "ok").length,
        checkedAtISO: new Date().toISOString(),
      },
      passwordSalt: salt,
      passwordHash: hash,
      resetToken: token,
      createdAt: serverTimestamp(),
    };

    Object.keys(docData).forEach((key) => {
      if ((docData as any)[key] === undefined) delete (docData as any)[key];
    });

    await saveInstrumentSnapshot(snapshot, user?.email, docData);
    const link = `${window.location.origin}/s/${encodeURIComponent(instId)}/${encodeURIComponent(actualSid)}`;
    setLastCreatedAccess({ instId, sid: actualSid, label: label.trim() || "Sesión sin nombre", isOpen, sessionCode, password: password.trim(), link });
    setNote(`Sesión creada: ${actualSid}. Código para estudiantes: ${sessionCode}. Snapshot congelado (${snapshot.itemCounts.cdec} CDEC, ${snapshot.itemCounts.dilemmas} dilemas). Token reinicio: ${token}`);
    setSid("");
    setPassword("");
    setExpectedParticipants("");
    await loadSessions();
    } catch (err) { setNote(err instanceof Error ? err.message : "No se pudo crear la sesión. Revisa permisos y conexión."); }
    finally { creatingSession.current = false; setCreating(false); }
  };

  const toggleOpen = async (s: SessionDoc) => {
    const nextOpen = !s.isOpen;
    await updateDoc(doc(db, "institutions", s.instId, "sessions", s.sid), {
      isOpen: nextOpen,
      ...(nextOpen
        ? { reopenedAt: serverTimestamp() }
        : { closedAt: serverTimestamp() }),
    });
    await loadSessions();
  };

  const enableLateWindow = async (s: SessionDoc, hours: number) => {
    const until = new Date(Date.now() + hours * 60 * 60 * 1000);
    await updateDoc(doc(db, "institutions", s.instId, "sessions", s.sid), {
      allowLateOfflineSubmissions: true,
      lateSubmissionUntil: Timestamp.fromDate(until),
    });
    setNote(`Recepción tardía offline activa por ${hours} horas.`);
    await loadSessions();
  };

  const disableLateWindow = async (s: SessionDoc) => {
    await updateDoc(doc(db, "institutions", s.instId, "sessions", s.sid), {
      allowLateOfflineSubmissions: false,
      lateSubmissionUntil: null,
    });
    setNote("Recepción tardía offline desactivada.");
    await loadSessions();
  };

  const freezeSessionSnapshot = async (s: SessionDoc) => {
    const snapshot = await buildAndSaveInstrumentSnapshot({
      instId: s.instId,
      sid: s.sid,
      cycle: s.cycle,
      mode: s.mode,
      dilemmaForm: s.dilemmaForm,
      cdecVersion: s.cdecVersion,
      enableCdec: s.enableCdec,
      enableDilemmas: s.enableDilemmas,
      enablePcde: s.enablePcde,
      pcdeIncludeGuardian23: s.pcdeIncludeGuardian23,
    }, user?.email);
    setNote(`Snapshot congelado para ${s.sid}: ${snapshot.itemCounts.cdec} CDEC y ${snapshot.itemCounts.dilemmas} dilemas.`);
    await loadSessions();
  };

  const copyLastCreatedAccess = async () => {
    if (!lastCreatedAccess) return;
    await navigator.clipboard.writeText([
      `Institución: ${lastCreatedAccess.instId}`,
      `Código de sesión: ${lastCreatedAccess.sessionCode}`,
      `Contraseña: ${lastCreatedAccess.password}`,
      `Enlace: ${lastCreatedAccess.link}`,
      "Abre el enlace o escanea el QR y escribe la contraseña para iniciar la actividad.",
    ].join("\n"));
    setNote("Datos de acceso copiados para estudiantes.");
    setTimeout(() => setNote(null), 2500);
  };

  return (
    <main className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <H1>Sesiones pre/post</H1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-700">
              Prepara el instrumento, comparte el acceso y consulta los envíos del grupo.
              La encuesta de caracterización tiene su propio espacio en el panel.
            </p>
            <p className="mt-2 text-sm text-slate-600">Las sesiones nuevas comparan resultados del grupo sin emparejar respuestas de una persona entre pretest y postest.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Institución: {instId || "por seleccionar"}</Badge>
            <Link href="/expert"><Button variant="ghost">Portal expertos</Button></Link>
          </div>
        </div>
        {note ? <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 ring-1 ring-emerald-200">{note}</p> : null}
      </Card>

      <Card id="crear-sesion">
        <H2>Crear sesión</H2>

        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="legacy-institution">Institución</Label>
            <select
              id="legacy-institution"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={instId}
              onChange={(e) => setInstId(e.target.value)}
            >
              <option value="">— Selecciona —</option>
              {instOptions.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </div>

          <details>
            <summary className="text-sm font-semibold">Identificador personalizado (opcional)</summary>
            <Label htmlFor="legacy-session-id">Identificador interno</Label>
            <Input
              id="legacy-session-id"
              value={sid}
              onChange={(e) => setSid(e.target.value)}
              placeholder="Se genera automáticamente si lo dejas vacío"
            />
          </details>

          <div>
            <Label htmlFor="legacy-label">Nombre de la sesión (opcional)</Label>
            <Input
              id="legacy-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Ej: 5-2 pretest"
            />
          </div>

          <div>
            <Label htmlFor="legacy-expected">Participantes esperados (opcional)</Label>
            <Input
              id="legacy-expected"
              type="number"
              min={0}
              value={expectedParticipants}
              onChange={(e) => setExpectedParticipants(e.target.value)}
              placeholder="Ej: 25"
            />
          </div>

          <div>
            <Label htmlFor="legacy-password">Contraseña de sesión</Label>
            <Input
              id="legacy-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <details>
            <summary className="text-sm font-semibold">Clave de reinicio (opcional)</summary>
            <Label htmlFor="legacy-reset">Clave para reiniciar un equipo</Label>
            <Input
              id="legacy-reset"
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              placeholder="Si lo dejas vacío se genera automático"
            />
          </details>

          <div className="flex flex-wrap gap-2 items-center">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isOpen}
                onChange={(e) => setIsOpen(e.target.checked)}
              />{" "}
              Sesión abierta
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={allowMultiAttempts}
                onChange={(e) => setAllowMultiAttempts(e.target.checked)}
              />{" "}
              Permitir múltiples intentos (mismo dispositivo)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={kioskMode}
                onChange={(e) => setKioskMode(e.target.checked)}
              />{" "}
              Modo kiosko / sala
            </label>
          </div>

          <div className="md:col-span-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
            <label className="flex items-center gap-2 text-sm font-medium text-amber-900">
              <input
                type="checkbox"
                checked={allowLateOfflineSubmissions}
                onChange={(e) =>
                  setAllowLateOfflineSubmissions(e.target.checked)
                }
              />
              Activar recepción tardía controlada para cola offline
            </label>
            <p className="mt-1 text-xs text-amber-800">
              Úsalo cuando puede fallar internet: permite que envíos ya
              guardados en cola offline se reciban hasta una fecha/hora
              definida, incluso si cierras la sesión.
            </p>
            <div className="mt-2 max-w-sm">
              <Label htmlFor="legacy-late-until">Recibir cola offline hasta</Label>
              <Input
                id="legacy-late-until"
                type="datetime-local"
                value={lateSubmissionUntilLocal}
                onChange={(e) => setLateSubmissionUntilLocal(e.target.value)}
                disabled={!allowLateOfflineSubmissions}
              />
            </div>
          </div>
        </div>

        <Divider />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label htmlFor="legacy-cycle">Ciclo</Label>
            <select
              id="legacy-cycle"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={cycle}
              onChange={(e) => setCycle(e.target.value as any)}
            >
              <option value="23">2º–3º</option>
              <option value="45">4º–5º</option>
            </select>
          </div>
          <div>
            <Label htmlFor="legacy-mode">Momento de aplicación</Label>
            <select
              id="legacy-mode"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={mode}
              onChange={(e) => setMode(e.target.value as any)}
            >
              <option value="pre">Pre</option>
              <option value="post">Post</option>
            </select>
          </div>
          <div>
            <Label htmlFor="legacy-form">Forma de dilemas</Label>
            <select
              id="legacy-form"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={form}
              onChange={(e) => setForm(e.target.value as any)}
            >
              <option value="A">A</option>
              <option value="B">B</option>
            </select>
          </div>

          <div>
            <Label htmlFor="legacy-version">Escala CDEC-P</Label>
            <select
              id="legacy-version"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={cdecVersion}
              onChange={(e) => setCdecVersion(e.target.value as any)}
            >
              <option value="full">Completa (48)</option>
              <option value="short">Corta (24)</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Módulos</Label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={enableCdec}
                onChange={(e) => setEnableCdec(e.target.checked)}
              />{" "}
              Escala
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={enableDilemmas}
                onChange={(e) => setEnableDilemmas(e.target.checked)}
              />{" "}
              Dilemas
            </label>
          </div>
        </div>

        <div className={`mt-4 rounded-2xl border p-4 ${severityClasses[readiness.status]}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-sm font-bold">Alistamiento antes de crear sesión: {readinessLabel}</div>
              <p className="mt-1 text-xs opacity-90">
                La app revisa el banco dinámico, el umbral de validación experta y los módulos elegidos antes de congelar el instrumento.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white/70 px-2 py-1 ring-1 ring-black/10">Umbral: {readiness.threshold}%</span>
              <span className="rounded-full bg-white/70 px-2 py-1 ring-1 ring-black/10">CDEC: {readiness.cdecCount}</span>
              <span className="rounded-full bg-white/70 px-2 py-1 ring-1 ring-black/10">Dilemas: {readiness.dilemmaCount}</span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-white/70 p-2 ring-1 ring-black/10">Fuente CDEC: <strong>{readiness.source.cdec}</strong></div>
            <div className="rounded-xl bg-white/70 p-2 ring-1 ring-black/10">Fuente dilemas: <strong>{readiness.source.dilemmas}</strong></div>
          </div>

          <div className="mt-3 space-y-2">
            {readinessLoading ? <p className="text-xs">Cargando alistamiento…</p> : null}
            {visibleReadinessChecks.map((check, index) => (
              <div key={`${check.title}-${index}`} className="rounded-xl bg-white/70 p-3 text-xs ring-1 ring-black/10">
                <div className="font-semibold">
                  {check.severity === "critical" ? "🔴" : check.severity === "warning" ? "🟠" : "🟢"} {check.title}
                </div>
                <div className="mt-1 opacity-90">{check.detail}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="ghost" onClick={loadInstrumentReadinessData} disabled={!instId || readinessLoading}>
              Recalcular alistamiento
            </Button>
            <Link className="inline-flex" href="/admin/instruments/quality">
              <Button variant="ghost">Ver calidad completa</Button>
            </Link>
          </div>
        </div>

        <div className="mt-4">
          <Button onClick={createSession} disabled={creating || readiness.status === "critical" || readinessLoading}>
            Crear sesión
          </Button>
          {readiness.status === "critical" ? (
            <p className="mt-2 text-xs text-rose-700">Corrige las alertas críticas o revisa el banco antes de crear la sesión.</p>
          ) : null}
        </div>

        {lastCreatedAccess ? (
          <div className="mt-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <H2>Datos para entregar al grupo</H2>
                <p className="mt-2 text-sm text-emerald-900">
                  Comparte estos datos con estudiantes. No deben escribir nombres ni datos personales.
                </p>
              </div>
              <Badge className="bg-white text-emerald-800 ring-emerald-200">Sesión lista</Badge>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
              <div className="rounded-xl bg-white p-3 ring-1 ring-emerald-100"><b>Institución:</b> {lastCreatedAccess.instId}</div>
              <div className="rounded-xl bg-white p-3 ring-1 ring-emerald-100"><b>Contraseña:</b> {lastCreatedAccess.password}</div>
            </div>
            <div className="mt-3"><SessionAccessShare code={lastCreatedAccess.sessionCode} participantPath={`/s/${encodeURIComponent(lastCreatedAccess.instId)}/${encodeURIComponent(lastCreatedAccess.sid)}`} label={lastCreatedAccess.label} requiresPassword isOpen={sessions.find(s => s.instId === lastCreatedAccess.instId && s.sid === lastCreatedAccess.sid)?.isOpen ?? lastCreatedAccess.isOpen} /></div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={copyLastCreatedAccess}>Copiar datos de acceso</Button>
              <Link href={`/s/${encodeURIComponent(lastCreatedAccess.instId)}/${encodeURIComponent(lastCreatedAccess.sid)}`} target="_blank">
                <Button variant="ghost">Abrir vista estudiante</Button>
              </Link>
            </div>
          </div>
        ) : null}
      </Card>

      <Card>
        <H2>Sesiones</H2>
        <div className="mt-3">
          <Button variant="ghost" onClick={loadSessions}>
            Recargar
          </Button>
        </div>

        <div className="mt-3 space-y-3">
          {sessions.map((s) => (
            <div
              key={s.sid}
              className="rounded-2xl border border-slate-200 p-4 bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="text-sm font-bold">
                    {s.label || "Sesión sin nombre"}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Badge>ciclo {s.cycle}</Badge>
                    <Badge>{s.mode}</Badge>
                    <Badge>forma {s.dilemmaForm}</Badge>
                    <Badge>{s.cdecVersion}</Badge>
                    <Badge>Código: {s.sessionCode ?? s.sid}</Badge>
                    <Badge>{s.isOpen ? "abierta" : "cerrada"}</Badge>
                    <Badge>{s.analysisMode === "independent" ? "Resultados independientes" : "Identificadores históricos"}</Badge>
                    {s.expectedParticipants ? <Badge>esperados: {s.expectedParticipants}</Badge> : null}
                    {s.validationThresholdSnapshot !== undefined ? <Badge>umbral: {s.validationThresholdSnapshot}%</Badge> : null}
                    <Badge>{s.instrumentSnapshotHash ? "Versión guardada" : "Versión pendiente"}</Badge>
                    {s.instrumentSnapshotItemCounts ? <Badge>ítems: {s.instrumentSnapshotItemCounts.cdec} escala / {s.instrumentSnapshotItemCounts.dilemmas} dilemas</Badge> : null}
                    {(s as any).readinessSnapshot ? <Badge>alistamiento: {(s as any).readinessSnapshot.status}</Badge> : null}
                    {(s as any).ethicsControl?.requireBeforeStart ? <Badge>ética requerida</Badge> : null}
                    {(s as any).ethicsControl?.applicationEnabled ? <Badge>ética habilitada</Badge> : null}
                    {(s as any).readinessSnapshot?.warningCount ? <Badge>alertas: {(s as any).readinessSnapshot.warningCount}</Badge> : null}
                    {s.kioskMode ? <Badge>kiosko</Badge> : null}
                    {s.allowLateOfflineSubmissions ? (
                      <Badge>
                        offline tardío hasta {formatTs(s.lateSubmissionUntil)}
                      </Badge>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    className="inline-flex"
                    href={`/s/${encodeURIComponent(s.instId)}/${encodeURIComponent(s.sid)}`}
                    target="_blank"
                  >
                    <Button variant="ghost">Abrir vista estudiante</Button>
                  </Link>
                  {!s.instrumentSnapshotHash ? (
                    <Button variant="ghost" onClick={() => freezeSessionSnapshot(s)}>
                      Congelar instrumento
                    </Button>
                  ) : null}
                  <Button variant="ghost" onClick={() => toggleOpen(s)}>
                    {s.isOpen ? "Cerrar" : "Abrir"}
                  </Button>
                  {s.allowLateOfflineSubmissions ? (
                    <Button
                      variant="ghost"
                      onClick={() => disableLateWindow(s)}
                    >
                      Desactivar offline tardío
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      onClick={() => enableLateWindow(s, 24)}
                    >
                      Offline tardío 24h
                    </Button>
                  )}
                  <Link
                    className="inline-flex"
                    href={`/admin/sessions/${encodeURIComponent(s.sid)}?inst=${encodeURIComponent(s.instId)}`}
                  >
                    <Button>Ver envíos</Button>
                  </Link>
                </div>
              </div>
              <div className="mt-3"><SessionAccessShare code={s.sessionCode ?? s.sid} participantPath={`/s/${encodeURIComponent(s.instId)}/${encodeURIComponent(s.sid)}`} label={s.label || "Sesión sin nombre"} requiresPassword isOpen={s.isOpen} /></div>
              <details className="mt-2 break-all text-xs text-slate-600">
                <summary>Detalles de soporte y reinicio</summary>
                <p>Identificador: {s.sid}</p>
                <p>Huella de versión: {s.instrumentSnapshotHash || "No disponible"}</p>
                Clave de reinicio:{" "}
                <code className="rounded bg-slate-100 px-2 py-1">
                  {s.resetToken ?? "—"}
                </code>
              </details>
            </div>
          ))}
          {!sessions.length ? (
            <p className="text-sm text-slate-600">No hay sesiones.</p>
          ) : null}
        </div>
      </Card>
    </main>
  );
}
