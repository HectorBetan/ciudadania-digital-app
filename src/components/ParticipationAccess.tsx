"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label } from "@/components/ui";
import { api } from "@/lib/apiClient";
import { AppError } from "@/lib/contracts";
import type { SurveyAccess } from "@/lib/surveys/definition";
import { surveyCatalog, type SurveyId } from "@/lib/surveys/catalog";
import { isSurveyAccessCode, normalizeInstitutionCode, normalizeSessionAccessCode, studentAccessProofKey } from "@/lib/accessCodes";

export function ParticipationAccess() {
  const router = useRouter();
  const [code, setCode] = React.useState("");
  const [institution, setInstitution] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [legacy, setLegacy] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const working = React.useRef(false);
  const instInput = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => { if (legacy) instInput.current?.focus(); }, [legacy]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (working.current) return;
    const normalized = normalizeSessionAccessCode(code);
    setError("");
    if (!normalized) { setError("Escribe el código que te entregó tu docente."); return; }
    if (!legacy && !isSurveyAccessCode(normalized)) { setLegacy(true); return; }
    working.current = true; setBusy(true);
    try {
      if (!legacy) {
        const access = await api<SurveyAccess>("/api/participation/survey", { action: "resolve", code: normalized });
        if (access.definition.id !== "student-characterization" && access.definition.id !== "family-characterization") throw new Error("Esta actividad no está disponible.");
        router.push(`${surveyCatalog[access.definition.id as SurveyId].participantPath}/${encodeURIComponent(normalized.toUpperCase())}`);
      } else {
        const admitted = await api<{ instId: string; sid: string; token: string }>("/api/participation/legacy", { action: "admit", instId: normalizeInstitutionCode(institution), code: normalized, password: password.trim() });
        try { sessionStorage.setItem(studentAccessProofKey(admitted.instId, admitted.sid), admitted.token); }
        catch { /* The destination can request the password again when storage is disabled. */ }
        router.push(`/s/${encodeURIComponent(admitted.instId)}/${encodeURIComponent(admitted.sid)}`);
      }
    } catch (e) {
      setError(e instanceof AppError && (e.code === "connectivity" || e.code === "internal") ? "No pudimos abrir la actividad. Revisa tu conexión e inténtalo de nuevo." : e instanceof Error ? e.message : "No pudimos abrir la actividad.");
    } finally { working.current = false; setBusy(false); }
  }

  return <form onSubmit={submit} className="space-y-4" aria-busy={busy}>
    <div className="space-y-2"><Label htmlFor="activity-code">Código de actividad</Label><Input id="activity-code" required maxLength={128} autoComplete="off" autoCapitalize="characters" spellCheck={false} value={code} disabled={busy} aria-describedby="activity-code-help" onChange={e => { setCode(e.target.value); setLegacy(false); setPassword(""); setError(""); }} /><p id="activity-code-help" className="text-sm text-slate-600">Copia el código tal como lo recibiste. No necesitas elegir el tipo de actividad.</p></div>
    {legacy ? <fieldset className="space-y-3 rounded-xl bg-blue-50 p-4"><legend className="px-1 font-semibold">Completa el acceso del grupo</legend><p className="text-sm leading-6">Para este código también necesitamos la institución y la contraseña que te dio tu docente.</p><div className="space-y-1"><Label htmlFor="activity-institution">Código de institución</Label><input ref={instInput} id="activity-institution" required maxLength={128} autoComplete="off" className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2" value={institution} disabled={busy} onChange={e => setInstitution(e.target.value)} /></div><div className="space-y-1"><Label htmlFor="activity-password">Contraseña de sesión</Label><Input id="activity-password" required type="password" maxLength={200} value={password} disabled={busy} onChange={e => setPassword(e.target.value)} /></div></fieldset> : null}
    {error ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p> : null}
    <Button disabled={busy} className="w-full">{busy ? "Abriendo actividad…" : legacy ? "Entrar a mi actividad" : "Continuar"}</Button>
    {!legacy && error && isSurveyAccessCode(normalizeSessionAccessCode(code)) ? <Button variant="ghost" type="button" onClick={() => {setLegacy(true); setError("");}}>Mi docente también me dio institución y contraseña</Button> : null}
  </form>;
}
