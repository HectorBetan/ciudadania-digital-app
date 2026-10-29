"use client";
import React from "react";
import Link from "next/link";
import { api } from "@/lib/apiClient";
import { ovaMission, ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import { emptyMission, initialOvaProgress, validateOvaProgress, type MissionProgress, type OvaProgress } from "@/lib/ova/progress";
import { ovaGames } from "@/lib/ova/games";
import { ovaAsset } from "@/lib/ova/assets";
import { OvaWorld, OvaStageHeader } from "./OvaWorld";
import { OvaLab } from "./OvaLab";
import { Button, Card, H1, H2, Input, Label } from "@/components/ui";
import "./ova.css";

type PublicSession = { code: string; label: string; mode: "named" | "anonymous"; isOpen: boolean };
type Admission = { session: PublicSession; run: { participantId: string; name: string | null; progress: OvaProgress; revision: number }; token: string; recoveryCode?: string };
const post = <T,>(data: unknown) => api<T>("/api/ova/play", data);
const changeMission = (state: OvaProgress, id: string, patch: Partial<MissionProgress>): OvaProgress => ({ missionId: id, missions: { ...state.missions, [id]: { ...emptyMission(), ...state.missions[id], ...patch } } });
const randomHex = (bytes: number) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), x => x.toString(16).padStart(2, "0")).join("");

export function OvaPlayer({ code }: { code?: string }) {
  const demo = !code; const [session, setSession] = React.useState<PublicSession | null>(demo ? { code: "DEMO", label: "Exploración pública", mode: "anonymous", isOpen: true } : null);
  const [admission, setAdmission] = React.useState<Admission | null>(null); const [name, setName] = React.useState(""); const [recovery, setRecovery] = React.useState("");
  const [progress, setProgress] = React.useState<OvaProgress>(initialOvaProgress()); const [revision, setRevision] = React.useState(0);
  const [view, setView] = React.useState<"map" | "game">("map"); const [busy, setBusy] = React.useState(false); const [message, setMessage] = React.useState("");
  const [readMode, setReadMode] = React.useState<"audio" | "text">("text"); const [help, setHelp] = React.useState(false); const [largeText, setLargeText] = React.useState(false); const [contrast, setContrast] = React.useState(false);
  const pendingStart = React.useRef<{ participantId: string; recoveryCode: string } | null>(null);
  const pendingSave = React.useRef<{ revision: number; operationId: string; serialized: string } | null>(null);
  React.useEffect(() => {
    if (!demo) { void post<{ session: PublicSession }>({ action: "resolve", code }).then(d => setSession(d.session)).catch(e => setMessage(e instanceof Error ? e.message : "No se pudo abrir la aplicación.")); return; }
    try { const saved = sessionStorage.getItem("ova-demo-v1"); if (saved) setProgress(validateOvaProgress(JSON.parse(saved))); } catch { try { sessionStorage.removeItem("ova-demo-v1"); } catch { /* Storage unavailable. */ } }
  }, [code, demo]);
  React.useEffect(() => { const selected = ovaMission(progress.missionId); setReadMode(selected.audioUrl ? "audio" : "text"); }, [progress.missionId]);
  async function enter(action: "start" | "resume") {
    setBusy(true); setMessage("");
    try {
      if (action === "start" && !pendingStart.current) {
        try { const stored = sessionStorage.getItem(`ova-pending-start:${code}`); if (stored) pendingStart.current = JSON.parse(stored); } catch { /* Generate fresh credentials. */ }
        if (!pendingStart.current || !/^[a-f0-9]{32}$/.test(pendingStart.current.participantId) || !/^[A-F0-9]{24}$/.test(pendingStart.current.recoveryCode)) pendingStart.current = null;
        if (!pendingStart.current) pendingStart.current = { participantId: randomHex(16), recoveryCode: randomHex(12).toUpperCase() };
        try { sessionStorage.setItem(`ova-pending-start:${code}`, JSON.stringify(pendingStart.current)); } catch { /* In-memory retry remains available. */ }
      }
      const result = await post<Admission>({ action, code, ...(action === "start" ? { ...pendingStart.current, ...(session?.mode === "named" ? { name } : {}) } : { recoveryCode: recovery.trim().toUpperCase() }) });
      if (action === "start") { try { sessionStorage.removeItem(`ova-pending-start:${code}`); } catch { /* No local storage. */ } pendingStart.current = null; }
      setAdmission(result); setProgress(result.run.progress); setRevision(result.run.revision); setView("map");
    } catch (e) { setMessage(e instanceof Error ? e.message : "No se pudo entrar."); } finally { setBusy(false); }
  }
  async function save(next: OvaProgress, then?: () => void) {
    setBusy(true); setMessage("");
    try {
      if (demo) { sessionStorage.setItem("ova-demo-v1", JSON.stringify(next)); setProgress(next); }
      else if (admission) { const serialized = JSON.stringify(next);
        if (!pendingSave.current || pendingSave.current.revision !== revision || pendingSave.current.serialized !== serialized) pendingSave.current = { revision, operationId: randomHex(16), serialized };
        const result = await post<{ revision: number; progress: OvaProgress }>({ action: "save", token: admission.token,
          data: { revision, operationId: pendingSave.current.operationId, progress: next } });
        pendingSave.current = null; setProgress(result.progress); setRevision(result.revision); }
      then?.();
    } catch (e) { setMessage(e instanceof Error ? e.message : "No se pudo guardar. Conserva la pantalla e inténtalo otra vez."); }
    finally { setBusy(false); }
  }
  if (!session) return <Card role={message ? "alert" : "status"}>{message || "Cargando aplicación OVA…"}</Card>;
  if (!demo && !admission) return <main className="ova-shell space-y-5"><Card className="ova-welcome-hero"><div><p className="ova-eyebrow">Bienvenido a Ciudad Conecta</p><H1>Guardianes Digitales</H1><p className="ova-welcome-group">Aula · {session.label}</p><p>Chispa te acompañará por seis misiones. Tus decisiones y tus ideas ayudarán a cuidar la ciudad digital.</p></div><img src={ovaAsset("global_mascota").currentUrl!} alt="Chispa, guía ficticia del juego" /></Card>
    <div className="grid gap-4 md:grid-cols-2"><Card className="space-y-3"><H2>Comenzar recorrido</H2><p>{session.mode === "named" ? "Tu docente eligió el modo con nombre. Escríbelo como te indicó." : "Tu docente eligió entrar sin nombre. Guarda el código privado que recibirás."}</p>{session.mode === "named" ? <div><Label htmlFor="ova-name">Tu nombre</Label><Input id="ova-name" maxLength={80} value={name} onChange={e => setName(e.target.value)} autoComplete="off" /></div> : null}<Button disabled={busy || !session.isOpen} onClick={() => void enter("start")}>Comenzar</Button>{!session.isOpen ? <p>El docente cerró nuevos ingresos.</p> : null}</Card>
      <Card className="space-y-3"><H2>Continuar otro día</H2><p>Escribe el código privado que recibiste al comenzar. Tu nombre solo no permite abrir una partida.</p><Label htmlFor="ova-recovery">Código de recuperación</Label><Input id="ova-recovery" maxLength={24} value={recovery} onChange={e => setRecovery(e.target.value)} autoComplete="off" /><Button variant="ghost" disabled={busy || recovery.trim().length !== 24} onClick={() => void enter("resume")}>Recuperar progreso</Button></Card></div>{message ? <p role="alert">{message}</p> : null}</main>;
  const mission = ovaMission(progress.missionId); const entry = { ...emptyMission(), ...progress.missions[mission.id] };
  function update(patch: Partial<MissionProgress>) { setProgress(previous => changeMission(previous, mission.id, patch)); }
  async function advance() {
    const current = { ...emptyMission(), ...progress.missions[mission.id] };
    if (current.moment === 2 && !current.initialChoice) { setMessage("Elige una decisión para ver su consecuencia."); return; }
    if (current.moment === 3 && !current.initialReason.trim()) { setMessage("Explica brevemente tu primera decisión."); return; }
    if (current.moment === 4 && (current.routeAnswers.length !== mission.steps.length || current.routeAnswers.some(a => !a.trim()) || current.miniGame.length !== ovaGames[mission.id].cards.length || current.miniGame.some(a => !a))) { setMessage("Completa las tarjetas y cada paso del laboratorio."); return; }
    if (current.moment === 5 && !current.creation.trim()) { setMessage("Crea una propuesta antes de continuar."); return; }
    if (current.moment === 6 && (!current.finalChoice || !current.finalReason.trim())) { setMessage("Elige y justifica tu segunda decisión."); return; }
    if (current.moment === 7 && !current.exit.trim()) { setMessage("Completa tu tiquete de salida."); return; }
    const complete = current.moment === 7;
    const nextId = complete && mission.id !== "S06" ? ovaMissions[ovaMissions.findIndex(m => m.id === mission.id) + 1].id : mission.id;
    await save(changeMission({ ...progress, missionId: nextId }, mission.id, { moment: complete ? 7 : current.moment + 1, completed: complete }), () => { setMessage(complete ? demo ? "¡Misión completada! Tu demo sigue disponible en esta pestaña." : "¡Misión completada y guardada! Puedes continuar desde otro equipo con tu código." : "Avance guardado."); if (complete) setView("map"); setHelp(false); });
  }
  return <main className={`ova-shell space-y-4 ${largeText ? "ova-large" : ""} ${contrast ? "ova-contrast" : ""}`}>
    <div className="ova-toolbar platform-chrome flex flex-wrap items-center justify-between gap-3"><Link href={demo ? "/ova" : "/participar"} className="platform-link bg-white">← Salir</Link><div className="flex flex-wrap gap-2"><Button variant="ghost" onClick={() => setView("map")}>Mapa</Button>{!demo ? <Button variant="ghost" onClick={() => { setAdmission(null); setProgress(initialOvaProgress()); setRevision(0); setName(""); setRecovery(""); setView("map"); pendingStart.current = null; pendingSave.current = null; }}>Preparar este equipo para otra persona</Button> : null}<details><summary>Accesibilidad</summary><div className="ova-settings"><label><input type="checkbox" checked={largeText} onChange={e => setLargeText(e.target.checked)} /> Letra grande</label><label><input type="checkbox" checked={contrast} onChange={e => setContrast(e.target.checked)} /> Alto contraste</label></div></details></div></div>
    {admission?.recoveryCode ? <Card className="ova-code space-y-2" role="status"><strong>Guarda tu código privado de recuperación</strong><p className="ova-code-digits font-mono text-xl" aria-label={`Código: ${admission.recoveryCode.match(/.{1,4}/g)?.join(" ")}`}>{admission.recoveryCode.match(/.{1,4}/g)?.map((group, index) => <span key={index}>{group}</span>)}</p><p>Son seis grupos de cuatro caracteres. Anótalos en un lugar privado junto al código de aula para continuar otro día o en otro PC.</p><Button variant="ghost" onClick={() => { setAdmission({ ...admission, recoveryCode: undefined }); }}>Ya lo guardé</Button></Card> : null}
    {demo ? <p className="rounded-xl bg-blue-50 p-3 text-sm">Modo demo público · el avance solo permanece en esta pestaña; no se envía a la investigación.</p> : null}
    {view === "map" && message ? <p className="ova-map-message" role="status">{message}</p> : null}
    {view === "map" ? <OvaWorld progress={progress} onEnter={id => { setProgress(p => ({ ...p, missionId: id })); setView("game"); setMessage(""); }} onResetDemo={demo ? () => { sessionStorage.removeItem("ova-demo-v1"); setProgress(initialOvaProgress()); } : undefined} /> : <>
      <Card className="ova-stage space-y-4"><OvaStageHeader mission={mission} moment={entry.moment} /><img className="ova-scene" src={mission.imageUrl} alt={`Ilustración del territorio ${mission.territory}`} /><fieldset disabled={busy}><Moment mission={mission} entry={entry} update={update} readMode={readMode} setReadMode={setReadMode} /></fieldset>
        <div className="ova-support"><Button variant="ghost" onClick={() => setHelp(!help)} aria-expanded={help}>{help ? "Ocultar pista" : "¿Necesitas una pista?"}</Button>{help ? <p className="rounded-xl bg-blue-50 p-3">{mission.steps[Math.min(entry.moment - 1, mission.steps.length - 1)].question || mission.purpose}</p> : null}</div>
        {message ? <p role="status" className="rounded-xl bg-amber-50 p-3">{message}</p> : null}<div className="flex flex-wrap gap-2"><Button disabled={busy || entry.completed} onClick={() => void advance()}>{entry.moment === 7 ? "Terminar y guardar misión" : "Guardar y continuar"}</Button><Button variant="ghost" disabled={busy} onClick={() => void save(progress, () => setMessage("Avance guardado."))}>Guardar ahora</Button><Link className="platform-link bg-white text-blue-800" href={`/ova/imprimir/${mission.id}?tipo=cuaderno_estudiante&momento=${entry.moment}`}>Imprimir momento actual</Link></div>
      </Card><p className="text-sm">Evidencia formativa: {mission.moments[entry.moment - 1].evidence}. No se asignan puntos morales.</p></>}
  </main>;
}

function Moment({ mission, entry, update, readMode, setReadMode }: { mission: OvaMission; entry: MissionProgress; update: (patch: Partial<MissionProgress>) => void; readMode: "audio" | "text"; setReadMode: (mode: "audio" | "text") => void }) {
  const choice = mission.choices.find(c => c.id === entry.initialChoice);
  if (entry.moment === 1) return <div className="ova-briefing"><img src={ovaAsset("global_mascota").currentUrl!} alt="" aria-hidden="true" /><div><p className="ova-eyebrow">Mensaje de Chispa</p><p>{mission.purpose}</p><p>En la próxima pantalla conocerás un dilema. Piensa qué personas y derechos pueden verse afectados.</p></div></div>;
  if (entry.moment === 2) return <div className="space-y-3"><Narrative text={mission.dilemma} audioSrc={mission.audioUrl} readMode={readMode} setReadMode={setReadMode} /><fieldset className="space-y-2"><legend className="font-semibold">¿Qué harías al principio?</legend>{mission.choices.map(c => <label key={c.id} className="ova-choice"><input type="radio" name="initial-choice" checked={entry.initialChoice === c.id} onChange={() => update({ initialChoice: c.id })} />{c.label}</label>)}</fieldset>{choice ? <div className="ova-consequence" role="status"><strong>Lo que podría pasar</strong><p>{choice.consequence}</p><p>{choice.question}</p><p>Esta es una posibilidad para pensar, no una calificación.</p></div> : null}</div>;
  if (entry.moment === 3) return <div className="space-y-3"><p>Tu decisión inicial: <strong>{choice?.label ?? "aún sin elegir"}</strong>.</p><Label htmlFor="ova-initial-reason">¿Por qué la tomaste? ¿A quién puede afectar?</Label><textarea id="ova-initial-reason" className="ova-textarea" maxLength={1000} value={entry.initialReason} onChange={e => update({ initialReason: e.target.value })} /><p className="text-sm">Usa personajes ficticios. No cuentes situaciones ni datos privados reales.</p></div>;
  if (entry.moment === 4) return <OvaLab mission={mission} entry={entry} update={update} />;
  if (entry.moment === 5) return <div className="space-y-3"><p>{mission.creation}</p><p>Elige texto, guion de historieta o explicación para compartir oralmente con tu docente. Escribe aquí una idea breve que permita retomar el avance.</p><Label htmlFor="ova-creation">Mi propuesta</Label><textarea id="ova-creation" className="ova-textarea" maxLength={1200} value={entry.creation} onChange={e => update({ creation: e.target.value })} /></div>;
  if (entry.moment === 6) return <div className="space-y-3"><p>Después del laboratorio, puedes mantener o revisar tu decisión inicial.</p><fieldset className="space-y-2"><legend className="font-semibold">¿Qué decidirías ahora?</legend>{mission.choices.map(c => <label key={c.id} className="ova-choice"><input type="radio" name="final-choice" checked={entry.finalChoice === c.id} onChange={() => update({ finalChoice: c.id })} />{c.label}</label>)}</fieldset>{entry.finalChoice ? <div className="ova-consequence" role="status"><strong>Lo que podría pasar</strong><p>{mission.choices.find(c => c.id === entry.finalChoice)?.consequence}</p><p>Considera esta posibilidad al explicar tu decisión. Puedes cambiarla.</p></div> : null}<Label htmlFor="ova-final-reason">¿Qué aprendiste y por qué mantienes o cambias tu decisión?</Label><textarea id="ova-final-reason" className="ova-textarea" maxLength={1000} value={entry.finalReason} onChange={e => update({ finalReason: e.target.value })} /></div>;
  return <div className="space-y-3"><p>Has llegado al cierre de esta misión. La ciudad gana una nueva forma de pensar antes de actuar.</p><Label htmlFor="ova-exit">¿Qué idea te llevarás a otra situación digital?</Label><textarea id="ova-exit" className="ova-textarea" maxLength={600} value={entry.exit} onChange={e => update({ exit: e.target.value })} /><details><summary>Ver criterios formativos</summary><ul className="list-disc pl-6">{mission.criteria.map(c => <li key={c}>{c}</li>)}</ul></details></div>;
}

function Narrative({ text, audioSrc, readMode, setReadMode }: { text: string; audioSrc: string | null; readMode: "audio" | "text"; setReadMode: (mode: "audio" | "text") => void }) {
  React.useEffect(() => { if (!audioSrc && readMode === "audio") setReadMode("text"); }, [audioSrc, readMode, setReadMode]);
  if (!audioSrc || readMode === "text") return <div className="space-y-2"><p>{text}</p>{audioSrc ? <Button variant="ghost" onClick={() => setReadMode("audio")}>Volver a escuchar</Button> : null}</div>;
  return <div className="space-y-2"><audio controls preload="none" src={audioSrc} onError={() => setReadMode("text")} aria-label="Narración del dilema" /><Button variant="ghost" onClick={() => setReadMode("text")}>Leer texto</Button></div>;
}
