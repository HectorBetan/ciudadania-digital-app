"use client";

import React from "react";
import Link from "next/link";
import { collection, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, H1, H2, Input, Label, Textarea, Divider } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import type { EthicsControl, SessionDoc } from "@/lib/types";
import {
  buildEthicsNarrative,
  buildParentConsentTemplate,
  buildStudentAssentTemplate,
  evaluateEthicsReadiness,
  normalizeEthicsControl,
} from "@/lib/ethics";

type LoadState = "idle" | "loading" | "saving" | "error";

function n(v: string) {
  const x = Number(v);
  return Number.isFinite(x) && x >= 0 ? x : undefined;
}

function asInput(v: number | undefined) {
  return v === undefined || v === null ? "" : String(v);
}

function tsLabel(ts: any) {
  const d = ts?.toDate?.() ?? null;
  if (!d) return "—";
  return d.toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
}

export default function EthicsPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <Inner />
    </AuthGate>
  );
}

function Inner() {
  const { grant } = useAuth();
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const grantedInstOptions = grant?.institutionIds ?? [];
  const [instOptions, setInstOptions] = React.useState<string[]>(grantedInstOptions);
  const [instId, setInstId] = React.useState(grantedInstOptions[0] ?? "");
  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [sid, setSid] = React.useState("");
  const [status, setStatus] = React.useState<LoadState>("idle");
  const [note, setNote] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<EthicsControl>({});

  React.useEffect(() => {
    (async () => {
      if (isSuper) {
        const snap = await getDocs(collection(db, "institutions"));
        const ids = snap.docs.map((d) => d.id).sort((a, b) => a.localeCompare(b));
        setInstOptions(ids);
        if (!instId && ids.length) setInstId(ids[0]!);
      } else {
        setInstOptions(grantedInstOptions);
        if (!instId && grantedInstOptions.length) setInstId(grantedInstOptions[0]!);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuper, grantedInstOptions.join("|")]);

  const loadSessions = async () => {
    if (!instId) return;
    setStatus("loading");
    setNote("Cargando sesiones…");
    try {
      const snap = await getDocs(query(collection(db, "institutions", instId, "sessions"), orderBy("createdAt", "desc")));
      const rows = snap.docs.map((d) => d.data() as SessionDoc);
      setSessions(rows);
      const nextSid = sid || rows[0]?.sid || "";
      setSid(nextSid);
      const selected = rows.find((s) => s.sid === nextSid) ?? rows[0] ?? null;
      if (selected) setForm(normalizeEthicsControl(selected.ethicsControl, selected));
      setStatus("idle");
      setNote(null);
    } catch (e: any) {
      setStatus("error");
      setNote(e?.message ?? "No se pudieron cargar las sesiones.");
    }
  };

  React.useEffect(() => { loadSessions(); }, [instId]);

  const selectedSession = React.useMemo(() => sessions.find((s) => s.sid === sid) ?? null, [sessions, sid]);

  React.useEffect(() => {
    if (selectedSession) setForm(normalizeEthicsControl(selectedSession.ethicsControl, selectedSession));
  }, [selectedSession?.sid]);

  const readiness = React.useMemo(() => evaluateEthicsReadiness(form, selectedSession), [form, selectedSession]);
  const narrative = React.useMemo(() => buildEthicsNarrative({ instId, session: selectedSession, control: form }), [instId, selectedSession, form]);

  const severityClass = readiness.status === "ready"
    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
    : readiness.status === "warning"
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-rose-200 bg-rose-50 text-rose-900";

  const patch = (p: Partial<EthicsControl>) => setForm((prev) => ({ ...prev, ...p }));

  const save = async () => {
    if (!instId || !selectedSession) return;
    setStatus("saving");
    setNote("Guardando control ético/documental…");
    const payload: EthicsControl = {
      ...form,
      consentExpected: n(asInput(form.consentExpected)),
      consentReceived: n(asInput(form.consentReceived)),
      assentExpected: n(asInput(form.assentExpected)),
      assentReceived: n(asInput(form.assentReceived)),
      institutionalAuthorizationReference: (form.institutionalAuthorizationReference ?? "").trim(),
      notes: (form.notes ?? "").trim(),
      updatedAtISO: new Date().toISOString(),
      updatedByRole: isSuper ? "superadmin" : "teacher",
    };
    Object.keys(payload).forEach((key) => {
      if ((payload as any)[key] === undefined) delete (payload as any)[key];
    });
    try {
      await updateDoc(doc(db, "institutions", instId, "sessions", selectedSession.sid), {
        ethicsControl: payload,
        updatedAt: serverTimestamp(),
      });
      setNote("✅ Control ético/documental guardado. No se registraron nombres ni datos personales de estudiantes.");
      await loadSessions();
      setStatus("idle");
    } catch (e: any) {
      setStatus("error");
      setNote(e?.message ?? "No se pudo guardar el control ético/documental.");
    }
  };

  const exportStatus = () => {
    if (!selectedSession) return;
    const rows = [{
      instId,
      sid: selectedSession.sid,
      label: selectedSession.label ?? "",
      mode: selectedSession.mode,
      cycle: selectedSession.cycle,
      estadoEtico: readiness.label,
      requireBeforeStart: !!form.requireBeforeStart,
      applicationEnabled: !!form.applicationEnabled,
      institutionalAuthorizationStatus: form.institutionalAuthorizationStatus ?? "pending",
      institutionalAuthorizationReference: form.institutionalAuthorizationReference ?? "",
      consentExpected: form.consentExpected ?? "",
      consentReceived: form.consentReceived ?? "",
      assentExpected: form.assentExpected ?? "",
      assentReceived: form.assentReceived ?? "",
      consentCoverage: readiness.consentCoverage ?? "",
      assentCoverage: readiness.assentCoverage ?? "",
      noPIIConfirmed: !!form.noPIIConfirmed,
      dataUseScopeConfirmed: !!form.dataUseScopeConfirmed,
      aiUseDeclared: !!form.aiUseDeclared,
      riskProtocolReady: !!form.riskProtocolReady,
      hypotheticalCasesConfirmed: !!form.hypotheticalCasesConfirmed,
      aggregatedResultsConfirmed: !!form.aggregatedResultsConfirmed,
      updatedAtISO: form.updatedAtISO ?? "",
    }];
    downloadText(`control_etico_${instId}_${selectedSession.sid}.csv`, toCsv(rows), "text/csv");
  };

  const exportNarrative = () => downloadText(`narrativa_etica_${instId}_${sid}.txt`, narrative, "text/plain");
  const exportConsent = () => downloadText(`modelo_consentimiento_acudiente_${instId}_${sid}.txt`, buildParentConsentTemplate({ institutionName: "Institución Educativa Guillermo Valencia", sessionLabel: selectedSession?.label || selectedSession?.sid || "instrumento" }), "text/plain");
  const exportAssent = () => downloadText(`modelo_asentimiento_estudiante_${instId}_${sid}.txt`, buildStudentAssentTemplate({ sessionLabel: selectedSession?.label || "actividad sobre ciudadanía digital y convivencia" }), "text/plain");

  return (
    <main className="space-y-4">
      <Card>
        <H1>Control ético/documental</H1>
        <p className="mt-2 text-sm text-slate-700">
          Registra solo estados y conteos agregados por sesión. No escribas nombres de estudiantes, acudientes, teléfonos, correos, documentos, fotos ni usuarios de redes sociales.
        </p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>Institución</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instId} onChange={(e) => { setInstId(e.target.value); setSid(""); }}>
              <option value="">— Selecciona —</option>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <Label>Sesión</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={sid} onChange={(e) => setSid(e.target.value)}>
              <option value="">— Selecciona —</option>
              {sessions.map((s) => <option key={s.sid} value={s.sid}>{s.sid} · {s.label || "Sin etiqueta"} · {s.mode} · ciclo {s.cycle}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="ghost" onClick={loadSessions} disabled={!instId || status === "loading"}>Recargar</Button>
          <Button onClick={save} disabled={!selectedSession || status === "saving"}>Guardar control</Button>
          <Button variant="ghost" onClick={exportStatus} disabled={!selectedSession}>Export estado CSV</Button>
          <Button variant="ghost" onClick={exportNarrative} disabled={!selectedSession}>Export narrativa ética</Button>
          <Button variant="ghost" onClick={exportConsent} disabled={!selectedSession}>Modelo consentimiento</Button>
          <Button variant="ghost" onClick={exportAssent} disabled={!selectedSession}>Modelo asentimiento</Button>
          <Link className="inline-flex" href="/admin"><Button variant="ghost">Volver</Button></Link>
        </div>
        {note ? <p className={`mt-3 text-sm ${status === "error" ? "text-rose-700" : "text-slate-700"}`}>{note}</p> : null}
      </Card>

      <Card>
        <H2>Estado de habilitación ética</H2>
        <div className={`mt-3 rounded-2xl border p-4 ${severityClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold">{readiness.label}</div>
              <p className="mt-1 text-xs opacity-90">La habilitación puede usarse como control preventivo antes de permitir el acceso de estudiantes.</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white/70 px-2 py-1 ring-1 ring-black/10">Consentimiento: {readiness.consentCoverage ?? "—"}%</span>
              <span className="rounded-full bg-white/70 px-2 py-1 ring-1 ring-black/10">Asentimiento: {readiness.assentCoverage ?? "—"}%</span>
              <span className="rounded-full bg-white/70 px-2 py-1 ring-1 ring-black/10">Aplicación: {form.applicationEnabled ? "habilitada" : "pendiente"}</span>
            </div>
          </div>
          <div className="mt-3 space-y-2">
            {readiness.checks.map((check, index) => (
              <div key={`${check.title}-${index}`} className="rounded-xl bg-white/70 p-3 text-xs ring-1 ring-black/10">
                <div className="font-semibold">{check.severity === "critical" ? "🔴" : check.severity === "warning" ? "🟠" : "🟢"} {check.title}</div>
                <div className="mt-1 opacity-90">{check.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <H2>Configuración agregada de la sesión</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="flex items-center gap-2 text-sm rounded-xl border border-slate-200 p-3">
            <input type="checkbox" checked={!!form.requireBeforeStart} onChange={(e) => patch({ requireBeforeStart: e.target.checked })} />
            Exigir habilitación ética antes de que el estudiante pueda iniciar
          </label>
          <label className="flex items-center gap-2 text-sm rounded-xl border border-slate-200 p-3">
            <input type="checkbox" checked={!!form.applicationEnabled} onChange={(e) => patch({ applicationEnabled: e.target.checked })} />
            Marcar sesión como habilitada para aplicar
          </label>
          <div>
            <Label>Estado autorización institucional</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={form.institutionalAuthorizationStatus ?? "pending"} onChange={(e) => patch({ institutionalAuthorizationStatus: e.target.value as any })}>
              <option value="pending">Pendiente</option>
              <option value="approved">Aprobada</option>
              <option value="not_required">No requerida / ya cubierta</option>
              <option value="not_approved">No aprobada</option>
            </select>
          </div>
          <div>
            <Label>Referencia interna de autorización (opcional, sin nombres)</Label>
            <Input value={form.institutionalAuthorizationReference ?? ""} onChange={(e) => patch({ institutionalAuthorizationReference: e.target.value })} placeholder="Ej: Acta comité / autorización rectoría" />
          </div>
          <div>
            <Label>Consentimientos esperados</Label>
            <Input type="number" min={0} value={asInput(form.consentExpected)} onChange={(e) => patch({ consentExpected: n(e.target.value) })} />
          </div>
          <div>
            <Label>Consentimientos recibidos</Label>
            <Input type="number" min={0} value={asInput(form.consentReceived)} onChange={(e) => patch({ consentReceived: n(e.target.value) })} />
          </div>
          <div>
            <Label>Asentimientos esperados</Label>
            <Input type="number" min={0} value={asInput(form.assentExpected)} onChange={(e) => patch({ assentExpected: n(e.target.value) })} />
          </div>
          <div>
            <Label>Asentimientos recibidos</Label>
            <Input type="number" min={0} value={asInput(form.assentReceived)} onChange={(e) => patch({ assentReceived: n(e.target.value) })} />
          </div>
        </div>

        <Divider />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {([
            ["noPIIConfirmed", "Confirmo mínima recolección: sin nombres, correos, teléfonos, fotos ni documentos de estudiantes"],
            ["dataUseScopeConfirmed", "Confirmo uso académico/investigativo, agregado y no sancionatorio"],
            ["aiUseDeclared", "Confirmo uso de IA solo con información no identificable"],
            ["riskProtocolReady", "Confirmo ruta institucional de cuidado si aparece una situación sensible real"],
            ["hypotheticalCasesConfirmed", "Confirmo uso de casos hipotéticos, sin exponer casos reales de estudiantes"],
            ["aggregatedResultsConfirmed", "Confirmo reporte de resultados agrupados"],
          ] as Array<[keyof EthicsControl, string]>).map(([key, label]) => (
            <label key={key} className="flex items-start gap-2 text-sm rounded-xl border border-slate-200 p-3">
              <input type="checkbox" className="mt-1" checked={!!form[key]} onChange={(e) => patch({ [key]: e.target.checked } as any)} />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="mt-3">
          <Label>Notas internas agregadas (sin nombres ni datos identificables)</Label>
          <Textarea rows={4} value={form.notes ?? ""} onChange={(e) => patch({ notes: e.target.value })} placeholder="Ej: autorización institucional revisada, consentimiento enviado a acudientes, asentimiento explicado al grupo..." />
        </div>
        <p className="mt-2 text-xs text-slate-600">Última actualización: {form.updatedAtISO ? new Date(form.updatedAtISO).toLocaleString("es-CO") : "—"} · Sesión creada: {tsLabel(selectedSession?.createdAt)}</p>
      </Card>

      <Card>
        <H2>Narrativa ética exportable</H2>
        <div className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-800 ring-1 ring-slate-200">
          {narrative}
        </div>
      </Card>
    </main>
  );
}
