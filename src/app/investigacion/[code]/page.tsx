"use client";
import React from "react";
import Link from "next/link";
import { api } from "@/lib/apiClient";
import { randomId } from "@/lib/crypto";
import type { PublicResearchForm } from "@/lib/researchInstrument";
import { Badge, Button, Card, H1, H2, Input, Label, ProgressBar, Textarea } from "@/components/ui";

type Access = { session: { code: string; label: string; phase: "pretest" | "postest"; isOpen: boolean; instrumentVersion: string; instrumentHash: string }; form: PublicResearchForm; token: string };
type Submission = { attemptId: string; participantCode: string; likert: Record<string, number | null>; dilemmas: Record<string, Record<string, string>> };
type Draft = { participantCode: string; likert: Submission["likert"]; dilemmas: Submission["dilemmas"]; pending?: Submission };
const codePattern = /^[A-HJ-NP-Z2-9]{8}$/;

export default function ResearchPage({ params }: { params: { code: string } }) {
  const code = params.code.toUpperCase();
  const draftKey = `research-draft:${code}`;
  const [access, setAccess] = React.useState<Access | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [participantCode, setParticipantCode] = React.useState("");
  const [entered, setEntered] = React.useState(false);
  const [savedDraft, setSavedDraft] = React.useState<Draft | null>(null);
  const [draftStorageAvailable, setDraftStorageAvailable] = React.useState(true);
  const [likert, setLikert] = React.useState<Submission["likert"]>({});
  const [dilemmas, setDilemmas] = React.useState<Submission["dilemmas"]>({});
  const [step, setStep] = React.useState(0);
  const [sending, setSending] = React.useState(false);
  const [entering, setEntering] = React.useState(false);
  const enteringRef = React.useRef(false);
  const sendingRef = React.useRef(false);
  const [done, setDone] = React.useState(false);
  const [pending, setPending] = React.useState<Submission | null>(null);

  React.useEffect(() => {
    try { const raw = localStorage.getItem(draftKey); if (raw) setSavedDraft(JSON.parse(raw)); } catch { setDraftStorageAvailable(false); }
    void api<Access>("/api/participation/research", { action: "resolve", code }).then(setAccess).catch(e => setError(e instanceof Error ? e.message : "No se pudo abrir la sesión.")).finally(() => setLoading(false));
  }, [code, draftKey]);

  React.useEffect(() => {
    if (!entered || done) return;
    try { localStorage.setItem(draftKey, JSON.stringify({ participantCode, likert, dilemmas, ...(pending ? { pending } : {}) } satisfies Draft)); setDraftStorageAvailable(true); } catch { setDraftStorageAvailable(false); }
  }, [draftKey, entered, done, participantCode, likert, dilemmas, pending]);

  async function enter() {
    if (!access || enteringRef.current) return;
    setError("");
    const normalized = participantCode.trim().toUpperCase();
    if (!codePattern.test(normalized)) { setError("Escribe el código de investigación de ocho caracteres que te entregó el docente."); return; }
    if (savedDraft && savedDraft.participantCode !== normalized) {
      setError("Este equipo tiene un borrador de otro código. Pide ayuda al docente antes de comenzar uno nuevo."); return;
    }
    enteringRef.current = true; setEntering(true);
    try {
      await api<{valid: boolean}>("/api/participation/research", { action: "check", token: access.token, participantCode: normalized, ...(savedDraft?.pending ? { pendingAttemptId: savedDraft.pending.attemptId } : {}) });
      if (savedDraft) { setLikert(savedDraft.likert ?? {}); setDilemmas(savedDraft.dilemmas ?? {}); setPending(savedDraft.pending ?? null); }
      setParticipantCode(normalized); setEntered(true);
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo verificar el código. Reintenta o consulta al docente."); }
    finally { enteringRef.current = false; setEntering(false); }
  }

  function discardDraft() {
    try { localStorage.removeItem(draftKey); } catch { setError("No se pudo borrar la copia local."); return; }
    setSavedDraft(null); setPending(null); setLikert({}); setDilemmas({}); setError("");
  }

  async function submit() {
    if (!access || sendingRef.current || !entered) return;
    const missingLikert = access.form.likert.filter(item => !Object.prototype.hasOwnProperty.call(likert, item.id));
    const missingDilemmas = access.form.dilemmas.flatMap(item => item.questionIds.filter(id => !dilemmas[item.id]?.[id]?.trim()));
    if (missingLikert.length || missingDilemmas.length) { setError(`Faltan ${missingLikert.length} afirmaciones y ${missingDilemmas.length} respuestas a situaciones. Revísalas antes de enviar.`); return; }
    sendingRef.current = true; setSending(true); setError("");
    const current = pending ?? { attemptId: `att_${randomId(20)}`, participantCode, likert, dilemmas };
    if (!pending) { setPending(current); try { localStorage.setItem(draftKey, JSON.stringify({ participantCode, likert, dilemmas, pending: current } satisfies Draft)); } catch { setDraftStorageAvailable(false); } }
    try {
      const result = await api<{received: boolean; attemptId: string}>("/api/participation/research", { action: "submit", token: access.token, submission: current });
      if (!result.received || result.attemptId !== current.attemptId) throw new Error("No se recibió una confirmación válida. Reintenta el mismo envío.");
      setDone(true); setPending(null); setSavedDraft(null);
      try { localStorage.removeItem(draftKey); } catch { /* No result data is shown after completion. */ }
    } catch (e) { setError(`${e instanceof Error ? e.message : "No se confirmó el envío."} Tus respuestas siguen aquí. Reintenta sin cambiarlas.`); }
    finally { sendingRef.current = false; setSending(false); }
  }

  const storageWarning = !draftStorageAvailable && !done ? <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Este navegador no pudo conservar el borrador en este equipo. Mantén la página abierta y avisa al docente antes de continuar; si la recargas, podrías perder las respuestas aún no confirmadas.</p> : null;

  if (loading) return <Card role="status">Cargando instrumento…</Card>;
  if (!access) return <Card className="space-y-3"><H1>No se pudo abrir la sesión</H1><p role="alert">{error}</p><Button onClick={() => window.location.reload()}>Reintentar</Button><Link href="/participar" className="platform-link">Volver al acceso</Link></Card>;
  if (!access.session.isOpen && !savedDraft?.pending && !pending && !done) return <Card><H1>Sesión cerrada</H1><p className="mt-2">El docente debe abrirla antes de que puedas responder.</p><Link href="/participar" className="platform-link mt-3">Volver</Link></Card>;
  if (done) return <Card className="space-y-3"><H1>Respuesta recibida</H1><p role="status">El servidor confirmó el guardado de tu {access.session.phase}. En la siguiente aplicación recibirás otro código.</p><Link href="/participar" className="platform-link">Terminar</Link></Card>;
  if (!entered) return <Card className="space-y-4"><Badge>{access.session.phase === "pretest" ? "Evaluación inicial" : "Evaluación final"}</Badge><H1>{access.session.label}</H1><p className="leading-7">Esta actividad no es una nota. Responde con sinceridad y no escribas nombres reales en las situaciones. Introduce el código que recibiste para esta aplicación; no necesitas memorizarlo para la siguiente.</p><p className="text-sm text-slate-700">La escala tiene 36 afirmaciones y luego seis situaciones con tres preguntas cada una. Puedes volver atrás antes de enviar.</p>{storageWarning}{savedDraft ? <p className="rounded-xl bg-amber-50 p-3 text-sm">Hay un borrador o envío sin confirmar en este equipo. Escribe tu mismo código para continuarlo. Si este equipo lo usará otra persona, pide al docente que confirme el estado antes de borrar la copia.</p> : null}<Label htmlFor="participant-code">Código de investigación</Label><Input id="participant-code" maxLength={8} autoComplete="off" autoCapitalize="characters" spellCheck={false} value={participantCode} onChange={e => setParticipantCode(e.target.value.toUpperCase())} /><Button disabled={entering} onClick={() => void enter()}>{entering ? "Verificando código…" : "Comenzar o continuar"}</Button>{savedDraft ? <Button variant="ghost" disabled={entering} onClick={discardDraft}>Borrar copia local tras verificar el envío</Button> : null}{error ? <p role="alert" className="text-rose-700">{error}</p> : null}</Card>;
  if (pending) return <Card className="space-y-3"><H1>Envío pendiente de confirmación</H1><p>Tus respuestas quedaron preparadas con un identificador de intento. El servidor pudo haberlas recibido aunque se haya perdido la confirmación. Reintenta exactamente el mismo envío.</p>{storageWarning}<p className="text-sm">Código de investigación: <strong>{participantCode}</strong></p><Button disabled={sending} onClick={submit}>{sending ? "Confirmando…" : "Confirmar el mismo envío"}</Button>{error ? <p role="alert" className="text-rose-700">{error}</p> : null}</Card>;

  const form = access.form;
  const total = form.likert.length + form.dilemmas.length * 3;
  const answered = form.likert.filter(item => Object.prototype.hasOwnProperty.call(likert, item.id)).length + form.dilemmas.reduce((sum, item) => sum + item.questionIds.filter(id => !!dilemmas[item.id]?.[id]?.trim()).length, 0);
  const itemStart = step * 12;
  const dilemmaStart = (step - 3) * 3;
  return <main className="space-y-4">
    <Card className="space-y-3"><Badge>{access.session.phase === "pretest" ? "Evaluación inicial" : "Evaluación final"}</Badge><H1>{form.label}</H1><p className="text-sm">Tus respuestas se guardan al enviar y recibir la confirmación del servidor. El avance se conserva temporalmente en este equipo cuando el navegador lo permite.</p>{storageWarning}<ProgressBar value={Math.round(answered / total * 100)} label={`${answered} de ${total} respuestas completas`} /><nav aria-label="Secciones" className="flex flex-wrap gap-2">{["Escala 1", "Escala 2", "Escala 3", "Situaciones 1", "Situaciones 2", "Revisar"].map((label, index) => <Button key={label} variant={step === index ? "primary" : "ghost"} onClick={() => setStep(index)}>{label}</Button>)}</nav></Card>
    {step < 3 ? <Card className="space-y-5"><H2>Afirmaciones {itemStart + 1} a {Math.min(itemStart + 12, 36)}</H2><p className="text-sm leading-6">{form.likertInstructions}</p>{form.likert.slice(itemStart, itemStart + 12).map((item, index) => <fieldset key={item.id} className="rounded-xl border border-slate-200 p-4"><legend className="px-1 font-semibold">{itemStart + index + 1}. {item.text}</legend><div className="mt-3 grid gap-2 sm:grid-cols-2">{form.responseLabels.map((label, value) => <label key={label} className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 p-2"><input type="radio" name={item.id} checked={likert[item.id] === value} onChange={() => setLikert(previous => ({ ...previous, [item.id]: value }))} /><span>{label}</span></label>)}{item.allowNotApplicable ? <label className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 p-2"><input type="radio" name={item.id} checked={Object.prototype.hasOwnProperty.call(likert, item.id) && likert[item.id] === null} onChange={() => setLikert(previous => ({ ...previous, [item.id]: null }))} /><span>{form.notApplicableLabel}</span></label> : null}</div></fieldset>)}</Card> : null}
    {step >= 3 && step < 5 ? <Card className="space-y-6"><H2>Situaciones para pensar</H2><p className="text-sm leading-6">{form.dilemmaInstructions}</p>{form.dilemmas.slice(dilemmaStart, dilemmaStart + 3).map((item, index) => <section key={item.id} className="space-y-3 rounded-xl border border-sky-200 p-4"><H2>{dilemmaStart + index + 1}. {item.title}</H2><p className="rounded-xl bg-sky-50 p-3 leading-7">{item.situation}</p>{item.questions.map((question, qindex) => <div key={item.questionIds[qindex]}><Label htmlFor={item.questionIds[qindex]}>{qindex + 1}. {question}</Label><Textarea id={item.questionIds[qindex]} rows={5} maxLength={4000} value={dilemmas[item.id]?.[item.questionIds[qindex]] ?? ""} onChange={e => setDilemmas(previous => ({ ...previous, [item.id]: { ...(previous[item.id] ?? {}), [item.questionIds[qindex]]: e.target.value } }))} /></div>)}</section>)}</Card> : null}
    {step === 5 ? <Card className="space-y-3"><H2>Revisar y enviar</H2><p>Has completado {answered} de {total} respuestas. Comprueba que todas estén completas antes de enviarlas.</p><p className="text-sm">Código de investigación: <strong>{participantCode}</strong> · Versión: {access.session.instrumentVersion}</p>{pending ? <p className="rounded-xl bg-amber-50 p-3 text-sm">Hay un envío pendiente de confirmación. Reintenta el mismo envío sin cambiar respuestas.</p> : null}<Button disabled={sending || answered !== total} onClick={submit}>{sending ? "Enviando…" : pending ? "Confirmar envío pendiente" : "Enviar respuestas"}</Button></Card> : null}
    {error ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p> : null}
    <div className="flex flex-wrap gap-2"><Button variant="ghost" disabled={step === 0} onClick={() => { setStep(step - 1); setError(""); }}>Anterior</Button><Button disabled={step === 5} onClick={() => { setStep(step + 1); setError(""); }}>Siguiente</Button></div>
  </main>;
}
