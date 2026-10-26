"use client";
import React from "react";
import Link from "next/link";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { api } from "@/lib/apiClient";
import { Badge, Button, Card, H1, H2, Input, Label, StatCard } from "@/components/ui";
import { SessionAccessShare } from "@/components/SessionAccessShare";
import { downloadText } from "@/lib/csv";
import { unitCatalog, plannedUnitSlots, type UnitSession } from "@/lib/units/catalog";
import { unitCsv, type UnitResults } from "@/lib/units/results";
import { getUnitRunResults } from "./renderers";

async function adminApi<T>(action: string, data: unknown) { return api<T>("/api/units", { action, data }, await auth.currentUser?.getIdToken()); }
export function UnitAdministration() { return <AuthGate requireRoles={["teacher", "superadmin"]}><Inner /></AuthGate>; }
function Inner() {
  const { grant } = useAuth();
  const [institutions, setInstitutions] = React.useState<{ id: string; name: string }[]>([]);
  const [instId, setInst] = React.useState(""); const [unitId, setUnit] = React.useState(unitCatalog[0].definition.id);
  const [label, setLabel] = React.useState(""); const [sessions, setSessions] = React.useState<UnitSession[]>([]);
  const [result, setResult] = React.useState<UnitResults>(); const [busy, setBusy] = React.useState(false);
  const [loading, setLoading] = React.useState(false); const [note, setNote] = React.useState("");
  const [loadError, setLoadError] = React.useState("");
  const operation = React.useRef(false); const requests = React.useRef({ generation: 0 }).current; const region = React.useRef<HTMLElement>(null);
  React.useEffect(() => { if (result) region.current?.focus(); }, [result]);
  React.useEffect(() => {
    if (!grant) return; let active = true;
    (async () => { try {
      const docs = grant.roles.includes("superadmin") ? (await getDocs(collection(db, "institutions"))).docs : await Promise.all(grant.institutionIds.map(id => getDoc(doc(db, "institutions", id))));
      if (active) { const options = docs.map(d => ({ id: d.id, name: String(d.data()?.name ?? d.id) })); setInstitutions(options); setInst(options[0]?.id ?? ""); }
    } catch { if (active) setNote("No se pudieron cargar las instituciones autorizadas."); } })();
    return () => { active = false; };
  }, [grant]);
  const load = React.useCallback(async () => {
    if (!instId) return; const request = ++requests.generation; setLoading(true); setLoadError("");
    try { const data = await adminApi<{ sessions: UnitSession[] }>("manage", { action: "list", instId, unitId }); if (request === requests.generation) setSessions(data.sessions); }
    catch (e) { if (request === requests.generation) { setSessions([]); setLoadError(e instanceof Error ? e.message : "No se pudieron cargar las sesiones."); } }
    finally { if (request === requests.generation) setLoading(false); }
  }, [instId, unitId, requests]);
  React.useEffect(() => { setSessions([]); setResult(undefined); setNote(""); void load(); return () => { requests.generation++; }; }, [load, requests]);
  async function run(task: () => Promise<void>) {
    if (operation.current) return; operation.current = true; setBusy(true); setNote("");
    try { await task(); } catch (e) { setNote(e instanceof Error ? e.message : "No se pudo completar la operación."); }
    finally { operation.current = false; setBusy(false); }
  }
  async function results(sid: string) {
    setResult(undefined);
    let cursor: string | undefined; let page: UnitResults; const runs: UnitResults["runs"] = [];
    do { page = await adminApi<UnitResults>("results", { instId, unitId, sid, ...(cursor ? { cursor } : {}) }); runs.push(...page.runs); cursor = page.nextCursor ?? undefined; } while (cursor);
    setResult({ ...page, runs, nextCursor: null });
  }
  const RunResults = result ? getUnitRunResults(result.session.versionId) : undefined;
  const unit = unitCatalog.find(entry => entry.definition.id === unitId)!.definition;
  return <main className="space-y-5">
    <Card className="platform-hero space-y-3"><Link href="/admin" className="platform-link text-blue-800">← Volver al panel</Link><H1>Banco de unidades didácticas</H1><p>Prepara una intervención, comparte el acceso con el grupo y consulta sus recorridos.</p></Card>
    <section aria-label="Unidades disponibles" className="grid gap-4 md:grid-cols-2">{unitCatalog.map(({ definition }) => <Card key={definition.id} className="space-y-3"><H2>{definition.title}</H2><Badge>Grado {definition.grade} · {definition.area}</Badge><p>{definition.description}</p><p>{definition.duration}</p><Link href={`/admin/units/${definition.slug}`} className="platform-link bg-blue-50 text-blue-800">Explorar la unidad y sus recursos</Link></Card>)}{plannedUnitSlots.map(slot => <Card key={slot.position} className="space-y-2 border-dashed"><H2>Unidad {slot.position}</H2><Badge>Próximamente</Badge><p className="text-sm text-slate-600">Contenido pedagógico pendiente de entrega. Todavía no se puede crear una sesión de esta unidad.</p></Card>)}</section>
    <Card className="space-y-4"><H2>Crear sesión de unidad</H2><form className="max-w-xl space-y-3" onSubmit={e => { e.preventDefault(); void run(async () => { await adminApi("create", { instId, unitId, label }); setLabel(""); await load(); setNote("Sesión de unidad creada. Comparte su código, enlace o QR."); }); }}>
      <div className="space-y-1"><Label htmlFor="unit-inst">Institución</Label><select id="unit-inst" disabled={busy} className="w-full rounded-xl border bg-white p-2" value={instId} onChange={e => setInst(e.target.value)}>{!institutions.length ? <option value="">Sin instituciones disponibles</option> : institutions.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}</select></div>
      <div className="space-y-1"><Label htmlFor="unit-id">Unidad didáctica</Label><select id="unit-id" disabled={busy} className="w-full rounded-xl border bg-white p-2" value={unitId} onChange={e => setUnit(e.target.value)}>{unitCatalog.map(({ definition }) => <option key={definition.id} value={definition.id}>{definition.title}</option>)}</select></div>
      <div className="space-y-1"><Label htmlFor="unit-label">Nombre de la sesión (sin nombres de personas)</Label><Input id="unit-label" required maxLength={120} disabled={busy} value={label} onChange={e => setLabel(e.target.value)} placeholder="Por ejemplo: Grado 5 · Intervención" /></div><Button disabled={busy || !instId}>Crear sesión de unidad</Button>
    </form><p className="text-sm leading-6 text-slate-600">Verifica el protocolo de participación de tu institución. Utiliza códigos o seudónimos exclusivos para la intervención. Los recorridos se conservan separados de encuestas y pretest/postest.</p></Card>
    {note ? <p role="status" className="rounded-xl bg-amber-50 p-4">{note}</p> : null}
    <section aria-label="Resumen de sesiones de unidades" className="grid gap-3 sm:grid-cols-3"><StatCard label="Sesiones mostradas" value={loading ? "…" : loadError ? "—" : sessions.length} /><StatCard label="Recorridos iniciados" value={loading ? "…" : loadError ? "—" : sessions.reduce((sum, s) => sum + s.startedCount, 0)} /><StatCard label="Finalizados" value={loading ? "…" : loadError ? "—" : sessions.reduce((sum, s) => sum + s.completedCount, 0)} /></section>
    <div className="flex flex-wrap items-center gap-3"><H2>Sesiones de la unidad</H2><Button variant="ghost" disabled={busy || loading || !instId} onClick={() => void run(load)}>Actualizar</Button></div><p className="text-sm text-slate-600">Últimas 100 sesiones. Actualiza para consultar nuevos avances.</p>
    {loading ? <Card role="status">Cargando sesiones…</Card> : loadError ? <Card role="alert" className="space-y-3"><H2>No se pudieron consultar las sesiones</H2><p>{loadError}</p><Button disabled={busy || !instId} onClick={() => void run(load)}>Reintentar carga</Button></Card> : !sessions.length ? <Card>Aún no hay sesiones de esta unidad.</Card> : sessions.map(s => <Card key={s.sid} className="space-y-4"><div className="flex flex-wrap justify-between gap-3"><H2>{s.label}</H2><Badge>{s.isOpen ? "Abierta" : "Cerrada"}</Badge></div><p>{s.startedCount} recorridos iniciados · {s.completedCount} finalizados</p><SessionAccessShare code={s.code} participantPath={`/unidad/${s.code}`} label={s.label} isOpen={s.isOpen} disabled={busy} /><div className="flex flex-wrap gap-3"><Button disabled={busy} onClick={() => void run(() => results(s.sid))}>Ver progreso y resultados</Button><Button variant="ghost" disabled={busy} onClick={() => void run(async () => { await adminApi("manage", { action: "state", instId, sid: s.sid, unitId, isOpen: !s.isOpen }); setResult(undefined); await load(); })}>{s.isOpen ? "Cerrar unidad" : "Abrir unidad"}</Button></div><details className="text-sm text-slate-600"><summary>Detalles de soporte</summary><p className="break-all">Versión: {s.versionId} · Sesión: {s.sid}</p></details></Card>)}
    {result ? <section aria-label="Resultados de la unidad" ref={region} tabIndex={-1} className="space-y-4"><Card className="space-y-3"><H2>{unit.title}</H2><p>{result.session.label} · {result.runs.length} recorridos consultados · {result.runs.filter(r => r.status === "completed").length} finalizados</p><p className="text-sm leading-6">Son evidencias descriptivas de la intervención; las razones requieren lectura docente. Cierra la sesión y actualiza antes de exportar una colección estable.</p><div className="flex flex-wrap gap-3"><Button disabled={!result.runs.length} onClick={() => downloadText(`unidad_${result.session.sid}.csv`, "\uFEFF" + unitCsv(result.session, result.runs), "text/csv;charset=utf-8")}>Exportar CSV de unidad</Button><Button variant="ghost" onClick={() => downloadText(`unidad_${result.session.sid}.json`, JSON.stringify(result, null, 2), "application/json")}>Exportar JSON de unidad</Button></div></Card>
      {RunResults ? result.runs.map(run => <RunResults key={run.participantId} run={run} />) : <Card>Esta versión de resultados no está disponible.</Card>}
    </section> : null}
  </main>;
}
