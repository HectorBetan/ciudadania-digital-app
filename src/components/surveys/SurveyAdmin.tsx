"use client";
import React from "react";
import Link from "next/link";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { api } from "@/lib/apiClient";
import { Badge, Button, Card, H1, H2, Input, Label, StatCard } from "@/components/ui";
import { downloadText } from "@/lib/csv";
import { summarizeSurvey, surveyCsv } from "@/lib/surveys/results";
import type { SurveySession, SurveyResponse, SurveyDefinition } from "@/lib/surveys/definition";
import { surveyCatalog, type SurveyId } from "@/lib/surveys/catalog";
type Result = { session: SurveySession; definition: SurveyDefinition; responses: SurveyResponse[]; nextCursor: string | null };
async function adminApi<T>(action: string, data: unknown) { return api<T>("/api/surveys", { action, data }, await auth.currentUser?.getIdToken()); }
export function SurveyAdministration({ surveyId }: { surveyId: SurveyId }) { return <AuthGate requireRoles={["teacher", "superadmin"]}><SurveyAdmin key={surveyId} surveyId={surveyId} /></AuthGate>; }
function SurveyAdmin({ surveyId }: { surveyId: SurveyId }) {
  const config = surveyCatalog[surveyId];
  const { grant } = useAuth(); const [institutions, setInstitutions] = React.useState<{id: string; name: string}[]>([]);
  const [instId, setInst] = React.useState(""); const [label, setLabel] = React.useState("");
  const [sessions, setSessions] = React.useState<SurveySession[]>([]); const [result, setResult] = React.useState<Result>();
  const [busy, setBusy] = React.useState(false); const [note, setNote] = React.useState("");
  const [origin, setOrigin] = React.useState(""); const operation = React.useRef(false);
  const [loadingSessions, setLoadingSessions] = React.useState(false);
  const requests = React.useRef({ generation: 0 }).current;
  const resultsRegion = React.useRef<HTMLElement>(null);
  React.useEffect(() => { if (result) resultsRegion.current?.focus(); }, [result]);
  React.useEffect(() => { setOrigin(window.location.origin); }, []);
  React.useEffect(() => { if (!grant) return; let live = true; (async () => {
    try { const docs = grant.roles.includes("superadmin") ? (await getDocs(collection(db, "institutions"))).docs : await Promise.all(grant.institutionIds.map(id => getDoc(doc(db, "institutions", id))));
      const options = docs.map(d => ({ id: d.id, name: typeof d.data()?.name === "string" ? d.data()!.name as string : d.id }));
      if (live) { setInstitutions(options); setInst(options[0]?.id ?? ""); }
    } catch { if (live) setNote("No se pudieron cargar las instituciones autorizadas."); }
  })(); return () => { live = false; }; }, [grant]);
  const load = React.useCallback(async () => {
    if (!instId) return;
    const generation = ++requests.generation;
    setLoadingSessions(true);
    try { const data = await adminApi<{sessions: SurveySession[]}>("manage", { action: "list", instId, surveyId }); if (generation === requests.generation) setSessions(data.sessions); }
    catch (e) { if (generation === requests.generation) setNote(e instanceof Error ? e.message : "No se pudieron cargar las sesiones."); }
    finally { if (generation === requests.generation) setLoadingSessions(false); }
  }, [instId, requests, surveyId]);
  React.useEffect(() => { setSessions([]); setResult(undefined); setNote(""); void load(); return () => { requests.generation++; }; }, [load, requests]);
  async function run(task: () => Promise<void>) { if (operation.current) return; operation.current = true; setBusy(true); setNote(""); try { await task(); } catch (e) { setNote(e instanceof Error ? e.message : "No se pudo completar la operación."); } finally { setBusy(false); operation.current = false; } }
  async function results(sid: string) {
    let cursor: string | undefined; const rows: SurveyResponse[] = []; let page: Result;
    do { page = await adminApi<Result>("results", { instId, sid, surveyId, ...(cursor ? { cursor } : {}) }); rows.push(...page.responses); cursor = page.nextCursor ?? undefined; } while (cursor);
    setResult({ ...page, responses: rows, nextCursor: null });
  }
  const summary = result ? summarizeSurvey(result.definition, result.responses) : [];
  return <main className="space-y-5">
    <Card className="platform-hero space-y-3"><Link href="/admin" className="platform-link -ml-4 text-blue-800">← Volver al panel</Link><H1>{config.title}</H1><p className="max-w-3xl leading-7">Prepara una sesión, comparte su acceso y consulta las respuestas recibidas. Los resultados de esta encuesta se mantienen separados de las demás encuestas y de los instrumentos pre/post.</p></Card>
    <Card className="space-y-4">
      <div className="max-w-xl space-y-2"><Label htmlFor="survey-inst">Institución</Label><select id="survey-inst" className="min-h-11 w-full rounded-xl border border-slate-300 bg-white p-2" value={instId} disabled={busy} onChange={e => setInst(e.target.value)}>{!institutions.length ? <option value="">Sin instituciones disponibles</option> : institutions.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}</select></div>
      <H2>Crear sesión</H2>
      <form className="max-w-xl space-y-3" onSubmit={e => {e.preventDefault(); run(async () => { await adminApi("create", { instId, label, surveyId }); setLabel(""); await load(); setNote("Sesión creada. Comparte su código o enlace con el grupo."); });}}>
        <Label htmlFor="survey-label">{surveyId === "family-characterization" ? "Nombre de la sesión (sin nombres de personas)" : "Nombre de la sesión (sin nombres de estudiantes)"}</Label><Input id="survey-label" value={label} required maxLength={120} disabled={busy} placeholder="Por ejemplo: Grado 5 · Jornada de la mañana" onChange={e => setLabel(e.target.value)} /><Button disabled={busy || !instId}>Crear sesión de encuesta</Button>
      </form>
      <p className="max-w-3xl text-sm leading-6 text-slate-600">{config.preparation}</p>
    </Card>
    {note ? <p role="status" className="rounded-xl bg-amber-50 p-4 text-amber-950">{note}</p> : null}
    <section aria-label="Resumen de las sesiones mostradas" className="grid gap-3 sm:grid-cols-3"><StatCard label="Sesiones mostradas" value={loadingSessions ? "…" : sessions.length} /><StatCard label="Abiertas" value={loadingSessions ? "…" : sessions.filter(s => s.isOpen).length} /><StatCard label="Respuestas recibidas" value={loadingSessions ? "…" : sessions.reduce((sum, s) => sum + s.responseCount, 0)} note="Total de las sesiones mostradas" /></section>
    <div className="flex flex-wrap items-center gap-3"><H2>Sesiones</H2><Button disabled={busy || loadingSessions || !instId} variant="ghost" onClick={() => run(load)}>Actualizar</Button></div><p className="text-sm text-slate-600">Se muestran las últimas 100 sesiones. Actualiza para consultar nuevos envíos.</p>
    {loadingSessions ? <Card role="status">Cargando sesiones…</Card> : !sessions.length ? <Card><H2>Aún no hay sesiones para mostrar</H2><p className="mt-2 text-slate-600">Selecciona una institución y crea una sesión para compartir la encuesta con el grupo.</p></Card> : sessions.map(s => <Card key={s.sid} className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><H2>{s.label}</H2><p className="mt-1 text-sm text-slate-600">{s.responseCount} respuestas · {new Date(s.createdAt).toLocaleString("es-CO")}</p></div><Badge className={s.isOpen ? "bg-teal-50 text-teal-900" : "bg-slate-100"}>{s.isOpen ? "Abierta" : "Cerrada"}</Badge></div>
      <div className="rounded-xl bg-blue-50 p-4"><p className="text-sm text-blue-900">Código para el grupo</p><strong className="block break-all py-1 text-xl tracking-wider text-[var(--platform-navy)]">{s.code}</strong><a className="inline-flex min-h-11 items-center break-all text-sm text-blue-800 underline" href={`${config.participantPath}/${s.code}`} target="_blank" rel="noreferrer">Abrir encuesta en otra pestaña</a></div>
      <div className="flex flex-wrap gap-3"><Button variant="ghost" disabled={busy} onClick={() => run(async () => { await navigator.clipboard.writeText(`${origin}${config.participantPath}/${s.code}`); setNote("Enlace copiado."); })}>Copiar enlace</Button><Button disabled={busy} onClick={() => run(() => results(s.sid))}>Ver resultados</Button><Button variant="ghost" disabled={busy} onClick={() => run(async () => { await adminApi("manage", { action: "state", instId, surveyId, sid: s.sid, isOpen: !s.isOpen }); setResult(undefined); await load(); })}>{s.isOpen ? "Cerrar encuesta" : "Abrir encuesta"}</Button></div>
      <details className="text-sm text-slate-600"><summary>Detalles de soporte</summary><p className="break-all">Versión: {s.versionId} · Sesión: {s.sid}</p></details>
    </Card>)}
    {result ? <section ref={resultsRegion} tabIndex={-1} className="space-y-4 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-800" aria-label="Resultados de la encuesta"><Card className="space-y-3"><H2>{result.definition.title}</H2><p>{result.session.label} · {result.session.isOpen ? "Abierta" : "Cerrada"} · {new Date(result.session.createdAt).toLocaleDateString("es-CO")}</p><p>{result.responses.length} respuestas consultadas. Contador de sesión: {result.session.responseCount}.</p><p className="text-sm leading-6">Las distribuciones son recuentos, sin puntuación ni interpretación automática. Una omisión es distinta de «Prefiero no responder». La multiselección puede sumar más que el número de respuestas. Para una exportación estable, cierra la sesión y actualiza los resultados.</p><div className="flex flex-wrap gap-3"><Button disabled={!result.responses.length} onClick={() => downloadText(`encuesta_${result.session.sid}.csv`, "\uFEFF" + surveyCsv(result.definition, result.responses), "text/csv;charset=utf-8")}>Exportar CSV</Button><Button variant="ghost" onClick={() => downloadText(`encuesta_${result.session.sid}.json`, JSON.stringify({ definition: result.definition, session: { instId: result.session.instId, sid: result.session.sid, label: result.session.label, versionId: result.session.versionId }, responses: result.responses }, null, 2), "application/json")}>Exportar JSON y definición</Button></div><p className="text-sm leading-6 text-slate-600">Revisa que los textos libres no incluyan datos personales antes de compartirlos. El CSV protege las celdas frente a fórmulas; JSON conserva el valor original.</p></Card>{summary.map(item => <Card key={item.question.id} className="space-y-3"><H2>{item.question.text}</H2><p>Sin responder: {item.omitted} · Prefiere no responder: {item.declined}</p>{item.options.length ? <ul className="space-y-2">{item.options.map(o => <li key={o.id} className="flex justify-between gap-4"><span>{o.label}</span><strong>{o.count}</strong></li>)}</ul> : null}{item.texts.map(t => <blockquote key={t.responseId} className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-3">{t.text}</blockquote>)}</Card>)}</section> : null}
  </main>;
}
