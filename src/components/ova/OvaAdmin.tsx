"use client";
import React from "react";
import Link from "next/link";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { api } from "@/lib/apiClient";
import { Button, Card, H1, H2, Input, Label } from "@/components/ui";
import { SessionAccessShare } from "@/components/SessionAccessShare";
import { downloadText, toCsv } from "@/lib/csv";
import { OvaLeaderboard } from "./OvaLeaderboard";
import { OvaRetention } from "./OvaRetention";
import { ovaMissions } from "@/lib/ova/catalog";
import type { OvaProgress } from "@/lib/ova/progress";

type Session = { instId: string; sid: string; code: string; label: string; mode: "named" | "anonymous"; isOpen: boolean; startedCount: number; completedCount: number; retentionDays: number; expiresAt: string | null };
type Run = { participantId: string; name: string | null; progress: OvaProgress; revision: number; completedCount: number; updatedAt: string | null };
async function adminApi<T>(action: string, data: unknown) { return api<T>("/api/ova/admin", { action, data }, await auth.currentUser?.getIdToken()); }
export function OvaAdmin() { return <AuthGate requireRoles={["teacher", "superadmin"]}><Inner /></AuthGate>; }
function Inner() {
  const { grant } = useAuth(); const [institutions, setInstitutions] = React.useState<{ id: string; name: string }[]>([]);
  const [instId, setInstId] = React.useState(""); const [label, setLabel] = React.useState("");
  const [retentionDays, setRetentionDays] = React.useState(180);
  const [missionFilter, setMissionFilter] = React.useState("");
  const [mode, setMode] = React.useState<"named" | "anonymous">("anonymous"); const [nominalAuthorization, setNominalAuthorization] = React.useState(false);
  const [sessions, setSessions] = React.useState<Session[]>([]); const [runs, setRuns] = React.useState<Run[] | null>(null);
  const [selected, setSelected] = React.useState<Session | null>(null); const [busy, setBusy] = React.useState(false); const [note, setNote] = React.useState("");
  const [issuedCode, setIssuedCode] = React.useState<{ participantId: string; code: string } | null>(null);
  React.useEffect(() => {
    if (!grant) return; let active = true;
    (async () => { try {
      const docs = grant.roles.includes("superadmin") ? (await getDocs(collection(db, "institutions"))).docs : await Promise.all(grant.institutionIds.map(id => getDoc(doc(db, "institutions", id))));
      if (active) { const options = docs.map(d => ({ id: d.id, name: String(d.data()?.name ?? d.id) })); setInstitutions(options); setInstId(options[0]?.id ?? ""); }
    } catch { if (active) setNote("No se pudieron cargar las instituciones."); } })(); return () => { active = false; };
  }, [grant]);
  const load = React.useCallback(async () => { if (!instId) return; const data = await adminApi<{ sessions: Session[] }>("manage", { action: "list", instId }); setSessions(data.sessions); }, [instId]);
  React.useEffect(() => { void load().catch(e => setNote(e instanceof Error ? e.message : "Error de carga.")); }, [load]);
  async function action(work: () => Promise<void>) { setBusy(true); setNote(""); try { await work(); } catch (e) { setNote(e instanceof Error ? e.message : "No se pudo completar."); } finally { setBusy(false); } }
  async function results(s: Session) {
    const all: Run[] = []; let cursor: string | null = null;
    do { const page: { runs: Run[]; nextCursor: string | null } = await adminApi("manage", { action: "results", instId, sid: s.sid, ...(cursor ? { cursor } : {}) }); all.push(...page.runs); cursor = page.nextCursor; } while (cursor);
    setSelected(s); setRuns(all); setIssuedCode(null);
  }
  const visibleRuns = (runs ?? []).filter(r => !missionFilter || r.progress.missions[missionFilter]?.completed);
  return <main className="space-y-5">
    <Card className="platform-hero space-y-2"><Link href="/admin" className="platform-link text-blue-800">← Panel docente</Link><H1>Guardianes Digitales · OVA</H1><p>Seis misiones para una aplicación de aula que puede continuar otro día o en otro equipo.</p></Card>
    <Card className="space-y-4"><H2>Iniciar aplicación de aula</H2><form className="max-w-xl space-y-3" onSubmit={e => { e.preventDefault(); void action(async () => { await adminApi("create", { instId, label, mode, nominalAuthorization, retentionDays }); setLabel(""); await load(); setNote("Aplicación creada. Comparte el enlace de aula."); }); }}>
      <div><Label htmlFor="ova-inst">Institución</Label><select id="ova-inst" className="w-full rounded-xl border bg-white p-3" value={instId} onChange={e => setInstId(e.target.value)}>{institutions.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}</select></div>
      <div><Label htmlFor="ova-label">Nombre del grupo</Label><Input id="ova-label" required maxLength={120} value={label} onChange={e => setLabel(e.target.value)} /></div>
      <fieldset className="space-y-2"><legend className="font-semibold">Identificación para esta aplicación</legend><label className="flex gap-2"><input type="radio" name="mode" checked={mode === "anonymous"} onChange={() => setMode("anonymous")} /> Anónima: solo código aleatorio</label><label className="flex gap-2"><input type="radio" name="mode" checked={mode === "named"} onChange={() => setMode("named")} /> Con nombre: seguimiento individual docente</label></fieldset>
      {mode === "named" ? <label className="flex gap-2 rounded-xl bg-amber-50 p-3"><input type="checkbox" checked={nominalAuthorization} onChange={e => setNominalAuthorization(e.target.checked)} /> Confirmo que la institución cuenta con autorización y política de tratamiento de datos para guardar nombres de menores en este OVA.</label> : null}
      <div><Label htmlFor="ova-retention">Conservación (días)</Label><Input id="ova-retention" type="number" min={30} max={730} required value={retentionDays} onChange={e => setRetentionDays(Number(e.target.value))} /><p>Al vencer se bloquea el acceso. La eliminación definitiva requiere una acción docente; el vencimiento no borra automáticamente.</p></div><p className="text-sm">La modalidad queda fija. El OVA no vincula estudiantes con pretest, postest ni encuestas.</p>
      <Button disabled={busy || !instId || (mode === "named" && !nominalAuthorization)}>Crear aplicación</Button>
    </form></Card>
    <Card className="space-y-2"><H2>Recursos imprimibles</H2><Link href="/ova/imprimir" className="platform-link bg-slate-100">Abrir las seis secuencias y sus materiales</Link></Card>
    {note ? <p role="status" className="rounded-xl bg-amber-50 p-3">{note}</p> : null}
    <section className="space-y-3" aria-label="Aplicaciones OVA"><H2>Aplicaciones de aula</H2>{sessions.map(s => <Card key={s.sid} className="space-y-3"><div className="flex justify-between gap-3"><h3 className="font-bold">{s.label}</h3><span>{s.isOpen ? "Abierta" : "Cerrada"} · {s.mode === "named" ? "Con nombre" : "Anónima"}</span></div><p>{s.startedCount} recorridos · {s.completedCount} misiones completadas</p><SessionAccessShare code={s.code} participantPath={`/ova/${s.code}`} label={s.label} isOpen={s.isOpen} disabled={busy} /><div className="flex flex-wrap gap-2"><Button disabled={busy} onClick={() => void action(() => results(s))}>Ver seguimiento</Button><Button variant="ghost" disabled={busy} onClick={() => void action(async () => { await adminApi("manage", { action: "state", instId, sid: s.sid, isOpen: !s.isOpen }); await load(); setRuns(null); })}>{s.isOpen ? "Cerrar aplicación" : "Reabrir aplicación"}</Button></div><OvaRetention session={s} busy={busy} run={action} manage={data => adminApi("manage", { ...data, instId, sid: s.sid })} refresh={async () => { await load(); setRuns(null); }} /></Card>)}{!sessions.length ? <Card>No hay aplicaciones OVA para esta institución.</Card> : null}</section>
    {selected && runs ? <section className="space-y-3" aria-label="Seguimiento individual"><Card className="space-y-3"><H2>Seguimiento · {selected.label}</H2><p>Seguimiento formativo: las ayudas y revisiones orientan el acompañamiento; no son una calificación ni un diagnóstico.</p><p>{runs.length} recorridos. Solo cuentas docentes autorizadas pueden consultar estos datos.</p><label>Filtrar por misión completada <select value={missionFilter} onChange={e => setMissionFilter(e.target.value)}><option value="">Todas</option>{ovaMissions.map(m => <option key={m.id} value={m.id}>{m.id} · {m.territory}</option>)}</select></label><p>{visibleRuns.length} recorridos visibles.</p><Button onClick={() => downloadText(`ova_${selected.sid}.json`, JSON.stringify({ session: selected, runs: visibleRuns }, null, 2), "application/json")}>Exportar JSON pedagógico</Button><Button variant="ghost" onClick={() => downloadText(`ova_${selected.sid}.csv`, toCsv(visibleRuns.flatMap(r => Object.entries(r.progress.missions).filter(([id]) => !missionFilter || id === missionFilter).map(([id, m]) => ({ participante: r.participantId, ...(selected.mode === "named" ? { nombre: r.name } : {}), mision: id, completada: m.completed, decision_inicial: m.initialChoice, razon_inicial: m.initialReason, propuesta: m.creation, decision_final: m.finalChoice, razon_final: m.finalReason, salida: m.exit })))), "text/csv;charset=utf-8")}>Exportar CSV filtrado</Button></Card><OvaLeaderboard key={selected.sid} instId={selected.instId} sid={selected.sid} />{visibleRuns.map(r => <Card key={r.participantId} className="space-y-2"><h3 className="font-bold">{r.name ?? `Código ${r.participantId.slice(0, 8)}`}</h3><p>{r.completedCount} de 6 misiones · actualizado {r.updatedAt ?? "sin fecha"}</p>{selected.mode === "named" ? <><Button variant="ghost" disabled={busy} onClick={() => void action(async () => { const issued = await adminApi<{ recoveryCode: string }>("manage", { action: "recover_named", instId, sid: selected.sid, participantId: r.participantId }); setIssuedCode({ participantId: r.participantId, code: issued.recoveryCode }); })}>Emitir nuevo código de recuperación</Button>{issuedCode?.participantId === r.participantId ? <p role="status" className="rounded-xl bg-amber-50 p-3">Entrega este código en privado a {r.name}: <strong className="font-mono">{issuedCode.code}</strong>. El código anterior dejó de funcionar.</p> : null}</> : null}<OvaRetention participantId={r.participantId} session={selected} busy={busy} run={action} manage={data => adminApi("manage", { ...data, instId, sid: selected.sid })} refresh={async () => { await load(); await results(selected); }} /><details><summary>Decisiones y justificaciones</summary>{Object.entries(r.progress.missions).map(([id, p]) => <div key={id} className="border-t py-2"><strong>{id}</strong><p>Inicio: {p.initialChoice} · {p.initialReason}</p><p>Final: {p.finalChoice} · {p.finalReason}</p><p>Laboratorio: {p.routeAnswers.join(" · ")}</p><p>Minijuego: {p.miniGame.join(" · ")}</p><p>Taller: {p.workshop?.reason || "Sin registro"}</p><p>Orden de piezas: {p.workshop?.order.map(x => Number(x) + 1).join(" → ") || "Sin registro"} · Perspectivas consultadas: {p.workshop?.inspected.length ?? 0}</p><p>Apoyos consultados: {p.hints?.length ?? 0} · Momento {p.moment} de 7 · {p.completed ? "Completada" : "En curso"}</p><p>Producto: {p.creation}</p><p>Salida: {p.exit}</p></div>)}</details></Card>)}</section> : null}
  </main>;
}
