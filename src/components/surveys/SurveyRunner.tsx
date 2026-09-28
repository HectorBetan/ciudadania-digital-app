"use client";
import React from "react";
import Link from "next/link";
import { api } from "@/lib/apiClient";
import { AppError } from "@/lib/contracts";
import type { SurveyAccess, SurveyAnswers } from "@/lib/surveys/definition";
import { validateSurveySubmission } from "@/lib/surveys/validation";
import { Button, Card, H1, H2, Input } from "@/components/ui";
import { SurveyQuestion } from "./SurveyQuestion";
import { surveyCatalog, type SurveyId } from "@/lib/surveys/catalog";

type Draft = { schema: 1; sid: string; versionId: string; responseId: string; date: string; answers: SurveyAnswers; step: number; expires: number; pending?: ReturnType<typeof validateSurveySubmission> & { participation: "yes" } };
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join("");
export function SurveyRunner({ code, surveyId = "student-characterization" }: { code: string; surveyId?: SurveyId }) {
  const key = `survey:1:${surveyId}:${code.toUpperCase()}`;
  const [access, setAccess] = React.useState<SurveyAccess>();
  const [draft, setDraft] = React.useState<Draft>();
  const [recovered, setRecovered] = React.useState<Draft>();
  const [receipt, setReceipt] = React.useState<string>();
  const [ended, setEnded] = React.useState(false);
  const [discarded, setDiscarded] = React.useState(false);
  const [error, setError] = React.useState("");
  const [storageNote, setStorageNote] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const busy = React.useRef(false);
  const heading = React.useRef<HTMLDivElement>(null);
  const persist = React.useCallback((value: object | null) => {
    try { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key); setStorageNote(value ? "Borrador guardado solo en este dispositivo. Todavía no ha sido recibido." : ""); return true; }
    catch { setStorageNote("No se puede guardar en este navegador. Mantén esta página abierta hasta confirmar el envío."); return false; }
  }, [key]);
  React.useEffect(() => {
    let alive = true;
    (async () => {
      let saved: { receipt?: string; draft?: Draft } | undefined;
      try { saved = JSON.parse(localStorage.getItem(key) ?? "null"); } catch { /* unavailable storage: form still works */ }
      if (saved?.receipt) { if (alive) setReceipt(saved.receipt); return; }
      try {
        const result = await api<SurveyAccess>("/api/participation/survey", { action: "resolve", code });
        if (result.definition.id !== surveyId) throw new Error("Este código corresponde a otra encuesta. Vuelve al acceso e introduce allí el código.");
        if (!alive) return; setAccess(result);
        if (saved?.draft?.schema === 1 && saved.draft.sid === result.session.sid && saved.draft.versionId === result.definition.versionId && (saved.draft.expires > Date.now() || saved.draft.pending)) setRecovered(saved.draft);
        else persist(null);
      } catch (e) { if (alive) setError(e instanceof Error ? e.message : "No se pudo cargar la encuesta."); }
    })();
    return () => { alive = false; };
  }, [code, key, persist, surveyId]);
  React.useEffect(() => { if (draft && !receipt && !ended) persist({ draft }); }, [draft, persist, receipt, ended]);
  React.useEffect(() => { heading.current?.focus(); }, [draft?.step]);
  function start() {
    if (!access) return;
    setRecovered(undefined); setReceipt(undefined); setEnded(false); setError("");
    setDraft({ schema: 1, sid: access.session.sid, versionId: access.definition.versionId, responseId: newId(), date: "", answers: {}, step: 0, expires: Date.now() + 24 * 3600000 });
  }
  function withdraw() { persist(null); setDraft(undefined); setRecovered(undefined); setEnded(true); }
  function discardPending() {
    if (!window.confirm("Esto borra solo la copia de este navegador. El servidor pudo haber recibido la respuesta. No la retira ni permite confirmar si llegó. ¿Borrar la copia local y salir?")) return;
    persist(null); setDraft(undefined); setRecovered(undefined); setDiscarded(true);
  }
  async function send() {
    if (!draft || !access || busy.current) return;
    busy.current = true; setSending(true); setError("");
    try {
      const submission = draft.pending ?? { ...validateSurveySubmission({ responseId: draft.responseId, versionId: draft.versionId, participation: "yes", responseDate: draft.date, answers: draft.answers }, access.definition), participation: "yes" as const };
      const pending = { ...draft, pending: submission };
      // Persist the exact attempt before networking. No new ID on a timeout or refresh.
      setDraft(pending); persist({ draft: pending });
      let token = access.token;
      try { token = (await api<SurveyAccess>("/api/participation/survey", { action: "resolve", code })).token; }
      catch (e) { if (!(e instanceof AppError) || e.code !== "connectivity") throw e; }
      const result = await api<{ received: boolean; responseId: string }>("/api/participation/survey", { action: "submit", token, submission });
      if (result.received !== true || result.responseId !== submission.responseId) throw new Error("Falta una confirmación válida para este envío.");
      persist({ receipt: result.responseId }); setReceipt(result.responseId); setDraft(undefined); setRecovered(undefined);
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo confirmar la recepción."); }
    finally { busy.current = false; setSending(false); }
  }
  if (receipt) return <Card><H1>Respuesta recibida</H1><p className="my-4">El servidor confirmó tu envío. Gracias por participar.</p><p className="break-all text-sm">Comprobante: {receipt}</p><p className="my-4">{storageNote.startsWith("No se puede") ? "No se pudo actualizar el almacenamiento local. Borra los datos de este sitio antes de compartir el equipo." : "Se borraron las respuestas de este navegador."}</p><Button variant="ghost" onClick={() => { persist(null); window.location.reload(); }}>Preparar este equipo para otra persona</Button><p className="mt-4"><Link href="/participar">Salir</Link></p></Card>;
  if (discarded) return <Card><H1>{storageNote.startsWith("No se puede") ? "No se pudo borrar la copia local" : "Copia local descartada"}</H1><p className="my-4">No se ha retirado ninguna respuesta del servidor. Si el envío ya llegó, permanece registrado sin una identidad personal.</p>{storageNote.startsWith("No se puede") ? <p>Borra los datos de este sitio en el navegador antes de compartir el equipo.</p> : null}<Link href="/participar">Volver al acceso</Link></Card>;
  if (ended) return <Card><H1>Has salido de la encuesta</H1><p className="my-4">No se enviaron respuestas. {storageNote.startsWith("No se puede") ? "No se pudo borrar el almacenamiento local. Borra los datos de este sitio antes de compartir el equipo." : "El borrador de este dispositivo se borró."}</p><Link href="/participar">Volver al acceso</Link></Card>;
  if (!access) return <Card><H1>{surveyCatalog[surveyId].shortTitle}</H1><p role="status" className="my-4">{error || "Cargando encuesta…"}</p>{error ? <div className="flex flex-wrap gap-3"><Button onClick={() => window.location.reload()}>Reintentar</Button><Link className="platform-link" href="/participar">Volver al acceso</Link></div> : null}</Card>;
  const def = access.definition;
  if (recovered) return <Card><H1>Hay un envío o borrador en este equipo</H1><p className="my-4">En un equipo compartido, continúa solo si es tuyo.</p>{recovered.pending ? <p className="mb-4">Hay un envío pendiente de confirmación. Primero confirma ese envío para evitar duplicarlo.</p> : null}<div className="flex flex-wrap gap-3"><Button onClick={() => { setDraft(recovered); setRecovered(undefined); }}>Continuar mi borrador</Button>{!recovered.pending ? <Button variant="ghost" onClick={() => { persist(null); setRecovered(undefined); }}>Borrar y comenzar de nuevo</Button> : null}</div></Card>;
  if (!draft) return <Card className="space-y-5"><H1>{def.title}</H1><p>{def.audience}</p><p className="text-sm">Sesión: {access.session.label}</p>{def.introduction.map(p => <p key={p}>{p}</p>)}{def.participation ? <H2>{def.participation.text}</H2> : <p className="text-sm text-slate-600">Puedes comenzar o salir sin enviar respuestas.</p>}{!access.session.isOpen ? <p role="alert">Esta encuesta está cerrada. Consulta al docente.</p> : <div className="flex flex-wrap gap-3"><Button onClick={start}>{def.participation?.yes ?? "Comenzar encuesta"}</Button><Button variant="ghost" onClick={withdraw}>{def.participation?.no ?? "Salir sin responder"}</Button></div>}{def.closing ? <p className="text-sm text-slate-600">{def.closing}</p> : null}<p className="text-xs text-slate-500">{def.source.footer}</p></Card>;
  const review = draft.step >= def.sections.length;
  const section = def.sections[draft.step];
  return <main className="mx-auto max-w-3xl space-y-5 pb-8">
    <Card><H1>{def.title}</H1><p className="mt-2">{review ? "Revisa antes de enviar" : `Sección ${draft.step + 1} de ${def.sections.length}`}</p><p className="mt-2 text-sm">Puedes dejar preguntas sin responder. No escribas nombres ni datos personales.</p><p className="mt-3 text-sm" role="status">{sending ? "Enviando. Espera la confirmación." : draft.pending ? "Envío pendiente de confirmación. Reintenta el mismo envío." : storageNote}</p></Card>
    <div ref={heading} tabIndex={-1}><H2>{review ? "Tu revisión" : section.title}</H2>{!review && section.instruction ? <p className="mt-2">{section.instruction}</p> : null}</div>
    {!review && draft.step === 0 ? <Card className="space-y-3"><p>{def.codeLabel}</p><p className="break-all text-sm">{draft.responseId}</p><p className="text-sm">Código aleatorio de este envío. No identifica a una persona ni se usa en otras actividades.</p><label className="block" htmlFor="survey-date">{def.dateLabel}</label><Input id="survey-date" type="date" disabled={!!draft.pending} value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })} /><p className="text-sm">Puedes dejar la fecha vacía.</p></Card> : null}
    {review ? <Card className="space-y-4">{def.questions.map(q => { const a = draft.answers[q.id]; return <div key={q.id}><p className="font-semibold">{q.text}</p><p className="whitespace-pre-wrap break-words">{!a || a.status === "omitted" ? "Sin responder" : a.text ?? q.options.filter(o => a.optionIds?.includes(o.id)).map(o => o.label).join(" · ")}{a && a.status !== "omitted" && a.otherText ? ` ${a.otherText}` : ""}</p></div>; })}<p>{def.closing}</p></Card> : def.questions.filter(q => q.sectionId === section.id).map(q => <SurveyQuestion key={q.id} question={q} answer={draft.answers[q.id] ?? {status: "omitted"}} disabled={!!draft.pending} onChange={answer => setDraft({ ...draft, answers: { ...draft.answers, [q.id]: answer } })} />)}
    {error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-800">{error}</p> : null}
    <div className="flex flex-wrap gap-3">{draft.step > 0 && !draft.pending ? <Button variant="ghost" onClick={() => setDraft({ ...draft, step: draft.step - 1 })}>Anterior</Button> : null}{review || draft.pending ? <Button disabled={sending} onClick={send}>{sending ? "Enviando…" : draft.pending ? "Confirmar envío pendiente" : "Enviar encuesta"}</Button> : <Button onClick={() => setDraft({ ...draft, step: draft.step + 1 })}>{draft.step === def.sections.length - 1 ? "Revisar mis respuestas" : "Continuar"}</Button>}{!draft.pending ? <Button variant="ghost" onClick={withdraw}>Retirarme sin enviar</Button> : null}</div>
    {draft.pending ? <p className="text-sm">El envío pudo haber llegado. Para evitar una confirmación falsa, conserva este comprobante y reintenta. El docente puede ayudarte si la sesión se cerró. No se puede retirar desde aquí una respuesta ya recibida de forma anónima.</p> : null}
    {draft.pending ? <Button variant="ghost" disabled={sending} onClick={discardPending}>Borrar copia local y salir</Button> : null}
    <p className="text-xs text-slate-500">{def.source.footer}</p>
  </main>;
}
