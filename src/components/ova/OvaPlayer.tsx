"use client";
import React from "react";
import Link from "next/link";
import { api } from "@/lib/apiClient";
import { ovaMission, ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import { emptyMission, initialOvaProgress, validateOvaProgress, type MissionProgress, type OvaProgress, type OvaVoice } from "@/lib/ova/progress";
import { ovaGames } from "@/lib/ova/games";
import { ovaAsset } from "@/lib/ova/assets";
import { OvaWorld, OvaStageHeader } from "./OvaWorld";
import { OvaNarration } from "./OvaNarration";
import { voiceLabels } from "@/lib/ova/audio";
import { installedMedia } from "@/lib/ova/assets";
import { OvaPerspectives } from "./OvaPerspectives";
import { ovaEffect } from "@/lib/ova/effects";
import { OvaProduct } from "./OvaProduct";
import { OvaImage } from "./OvaImage";
import { outcomeScene, scene } from "@/lib/ova/presentation";
import { OvaLab } from "./OvaLab";
import { Button, Card, H1, H2, Input, Label } from "@/components/ui";
import "./ova.css";

type PublicSession = { code: string; label: string; mode: "named" | "anonymous"; isOpen: boolean };
type Admission = { session: PublicSession; run: { participantId: string; name: string | null; progress: OvaProgress; revision: number }; token: string; recoveryCode?: string };
const post = <T,>(data: unknown) => api<T>("/api/ova/play", data);
const changeMission = (state: OvaProgress, id: string, patch: Partial<MissionProgress>): OvaProgress => ({ ...state, missionId: id, missions: { ...state.missions, [id]: { ...emptyMission(), ...state.missions[id], ...patch } } });
const randomHex = (bytes: number) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), x => x.toString(16).padStart(2, "0")).join("");

export function OvaPlayer({ code }: { code?: string }) {
  const demo = !code; const [session, setSession] = React.useState<PublicSession | null>(demo ? { code: "DEMO", label: "Exploración pública", mode: "anonymous", isOpen: true } : null);
  const [admission, setAdmission] = React.useState<Admission | null>(null); const [name, setName] = React.useState(""); const [recovery, setRecovery] = React.useState("");
  const [progress, setProgress] = React.useState<OvaProgress>(initialOvaProgress()); const [revision, setRevision] = React.useState(0);
  const [view, setView] = React.useState<"map" | "game">("map"); const [busy, setBusy] = React.useState(false); const [message, setMessage] = React.useState("");
  const [help, setHelp] = React.useState(false); const [largeText, setLargeText] = React.useState(false); const [contrast, setContrast] = React.useState(false); const [effects, setEffects] = React.useState(false); const [lowMotion, setLowMotion] = React.useState(false);
  const pendingStart = React.useRef<{ participantId: string; recoveryCode: string } | null>(null);
  const saving = React.useRef(false);
  const [dirty, setDirty] = React.useState(false);
  React.useEffect(() => { const warn = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } }; window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn); }, [dirty]);
  const pendingSave = React.useRef<{ revision: number; operationId: string; serialized: string } | null>(null);
  React.useEffect(() => {
    if (!demo) { void post<{ session: PublicSession }>({ action: "resolve", code }).then(d => setSession(d.session)).catch(e => setMessage(e instanceof Error ? e.message : "No se pudo abrir la aplicación.")); return; }
    try { const saved = localStorage.getItem("ova-demo-v2") ?? sessionStorage.getItem("ova-demo-v1"); if (saved) setProgress(validateOvaProgress(JSON.parse(saved))); } catch { try { localStorage.removeItem("ova-demo-v2"); sessionStorage.removeItem("ova-demo-v1"); } catch { /* Storage unavailable. */ } }
  }, [code, demo]);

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
      setAdmission(result); setProgress(result.run.progress); setRevision(result.run.revision); setView("map"); setDirty(false);
      try { const cached = sessionStorage.getItem(`ova-draft:${code}:${result.run.participantId}`); if (cached) { const draft = JSON.parse(cached); if (draft.revision === result.run.revision) { setProgress(validateOvaProgress(draft.progress)); setDirty(true); setMessage("Recuperamos tu borrador de esta pestaña. Guarda para sincronizarlo."); } } } catch { /* Remote progress remains the authority. */ }
    } catch (e) { setMessage(e instanceof Error ? e.message : "No se pudo entrar."); } finally { setBusy(false); }
  }
  async function save(next: OvaProgress, then?: () => void) {
    if (saving.current) return;
    saving.current = true; setBusy(true); setMessage("");
    try {
      if (demo) { localStorage.setItem("ova-demo-v2", JSON.stringify(next)); setProgress(next); }
      else if (admission) { const serialized = JSON.stringify(next);
        if (!pendingSave.current || pendingSave.current.revision !== revision || pendingSave.current.serialized !== serialized) pendingSave.current = { revision, operationId: randomHex(16), serialized };
        const result = await post<{ revision: number; progress: OvaProgress }>({ action: "save", token: admission.token,
          data: { revision, operationId: pendingSave.current.operationId, progress: next } });
        pendingSave.current = null; setProgress(result.progress); setRevision(result.revision); }
      setDirty(false);
      if (admission) { try { sessionStorage.removeItem(`ova-draft:${code}:${admission.run.participantId}`); } catch { /* Nothing to remove. */ } }
      then?.();
    } catch (e) { setMessage(e instanceof Error ? e.message : "No se pudo guardar. Conserva la pantalla e inténtalo otra vez."); }
    finally { saving.current = false; setBusy(false); }
  }
  if (!session) return <Card role={message ? "alert" : "status"}>{message || "Cargando aplicación OVA…"}</Card>;
  if (!demo && !admission) return <main className="ova-shell space-y-5"><Card className="ova-welcome-hero"><div><p className="ova-eyebrow">Bienvenido a Ciudad Conecta</p><H1>Guardianes Digitales</H1><p className="ova-welcome-group">Aula · {session.label}</p><p>Bit te acompañará por seis misiones. Tus decisiones y tus ideas ayudarán a cuidar la ciudad digital.</p></div><OvaImage src={ovaAsset("global_logo").currentUrl!} alt="Guardianes Digitales: cada decisión cuenta" className="ova-logo" eager /></Card>
    <div className="grid gap-4 md:grid-cols-2"><Card className="space-y-3"><H2>Comenzar recorrido</H2><p>{session.mode === "named" ? "Tu docente eligió el modo con nombre. Escríbelo como te indicó." : "Tu docente eligió entrar sin nombre. Guarda el código privado que recibirás."}</p>{session.mode === "named" ? <div><Label htmlFor="ova-name">Tu nombre</Label><Input id="ova-name" maxLength={80} value={name} onChange={e => setName(e.target.value)} autoComplete="off" /></div> : null}<Button disabled={busy || !session.isOpen} onClick={() => void enter("start")}>Comenzar</Button>{!session.isOpen ? <p>El docente cerró nuevos ingresos.</p> : null}</Card>
      <Card className="space-y-3"><H2>Continuar otro día</H2><p>Escribe el código privado que recibiste al comenzar. Tu nombre solo no permite abrir una partida.</p><Label htmlFor="ova-recovery">Código de recuperación</Label><Input id="ova-recovery" maxLength={24} value={recovery} onChange={e => setRecovery(e.target.value)} autoComplete="off" /><Button variant="ghost" disabled={busy || recovery.trim().length !== 24} onClick={() => void enter("resume")}>Recuperar progreso</Button></Card></div>{message ? <p role="alert">{message}</p> : null}</main>;
  const mission = ovaMission(progress.missionId); const entry = { ...emptyMission(), ...progress.missions[mission.id] };
  function update(patch: Partial<MissionProgress>) {
    if (effects && (patch.initialChoice || patch.finalChoice)) ovaEffect("decision");
    const next = changeMission(progress, mission.id, patch); setProgress(next); setDirty(true);
    try { if (demo) localStorage.setItem("ova-demo-v2", JSON.stringify(next)); else if (admission) sessionStorage.setItem(`ova-draft:${code}:${admission.run.participantId}`, JSON.stringify({ revision, progress: next })); } catch { setMessage("No pudimos conservar el borrador en este navegador. Usa Guardar ahora antes de salir."); }
  }
  const voiceLocked = Object.values(progress.missions).some(m => !m.completed && m.voice !== undefined);
  async function startMission(id: string) {
    const existing = progress.missions[id];
    const voice = existing?.voice ?? progress.voicePreference;
    if (!voice) { setMessage("Elige una voz o Lectura sin audio antes de entrar."); document.getElementById("ova-voice")?.focus(); return; }
    await save(changeMission(progress, id, { voice }), () => { setView("game"); setMessage(""); });
  }
  async function advance() {
    if (effects) ovaEffect("click");
    const current = { ...emptyMission(), ...progress.missions[mission.id] };
    if (current.moment === 2 && !current.initialChoice) { setMessage("Elige una decisión para ver su consecuencia."); return; }
    if (current.moment === 3 && !current.initialReason.trim()) { setMessage("Explica brevemente tu primera decisión."); return; }
    if (current.moment === 4 && (!current.workshop?.confirmed || current.routeAnswers.length !== mission.steps.length || current.routeAnswers.some(a => !a.trim()) || current.miniGame.length !== ovaGames[mission.id].cards.length || current.miniGame.some(a => !a))) { setMessage("Completa las tarjetas y cada paso del laboratorio."); return; }
    if (current.moment === 5 && !current.creation.trim()) { setMessage("Crea una propuesta antes de continuar."); return; }
    if (current.moment === 6 && (!current.finalChoice || !current.finalReason.trim())) { setMessage("Elige y justifica tu segunda decisión."); return; }
    if (current.moment === 7 && !current.exit.trim()) { setMessage("Completa tu tiquete de salida."); return; }
    const complete = current.moment === 7;
    const nextId = complete && mission.id !== "S06" ? ovaMissions[ovaMissions.findIndex(m => m.id === mission.id) + 1].id : mission.id;
    await save(changeMission({ ...progress, missionId: nextId }, mission.id, { moment: complete ? 7 : current.moment + 1, completed: complete }), () => { setMessage(complete ? demo ? "¡Misión completada! Tu demo sigue disponible en este navegador." : "¡Misión completada y guardada! Puedes continuar desde otro equipo con tu código." : "Avance guardado."); if (complete) setView("map"); setHelp(false); });
  }
  return <main className={`ova-shell space-y-4 ${largeText ? "ova-large" : ""} ${contrast ? "ova-contrast" : ""} ${lowMotion ? "ova-low-motion" : ""}`}>
    <div className="ova-toolbar platform-chrome flex flex-wrap items-center justify-between gap-3"><Button variant="ghost" disabled={busy} onClick={() => void save(progress, () => window.location.assign("/participar"))}>← Guardar y salir</Button><div className="flex flex-wrap gap-2"><Button variant="ghost" disabled={busy} onClick={() => void save(progress, () => setView("map"))}>Mapa</Button>{!demo ? <Button variant="ghost" disabled={busy} onClick={() => { if (dirty && !window.confirm("Hay cambios sin sincronizar. ¿Limpiar este equipo y descartar solo el borrador local?")) return; if (admission) { try { sessionStorage.removeItem(`ova-draft:${code}:${admission.run.participantId}`); } catch { /* Unavailable. */ } } setDirty(false); setAdmission(null); setProgress(initialOvaProgress()); setRevision(0); setName(""); setRecovery(""); setView("map"); pendingStart.current = null; pendingSave.current = null; }}>Preparar este equipo para otra persona</Button> : null}<details><summary>Accesibilidad</summary><div className="ova-settings"><label><input type="checkbox" checked={largeText} onChange={e => setLargeText(e.target.checked)} /> Letra grande</label><label><input type="checkbox" checked={contrast} onChange={e => setContrast(e.target.checked)} /> Alto contraste</label><label><input type="checkbox" checked={lowMotion} onChange={e => setLowMotion(e.target.checked)} /> Reducir movimiento</label><label><input type="checkbox" checked={effects} onChange={e => setEffects(e.target.checked)} /> Sonidos suaves de botones</label></div></details></div></div>
    {admission?.recoveryCode ? <Card className="ova-code space-y-2" role="status"><strong>Guarda tu código privado de recuperación</strong><p className="ova-code-digits font-mono text-xl" aria-label={`Código: ${admission.recoveryCode.match(/.{1,4}/g)?.join(" ")}`}>{admission.recoveryCode.match(/.{1,4}/g)?.map((group, index) => <span key={index}>{group}</span>)}</p><p>Son seis grupos de cuatro caracteres. Anótalos en un lugar privado junto al código de aula para continuar otro día o en otro PC.</p><Button variant="ghost" onClick={() => { setAdmission({ ...admission, recoveryCode: undefined }); }}>Ya lo guardé</Button></Card> : null}
    {demo ? <p className="rounded-xl bg-blue-50 p-3 text-sm">Modo demo público · el avance permanece en este navegador; no se envía a la investigación.</p> : null}
    {view === "map" && message ? <p className="ova-map-message" role="status">{message}</p> : null}
    {view === "map" ? <><Card className="ova-onboarding space-y-3"><div className="ova-intro-brand"><OvaImage src={ovaAsset("global_logo").currentUrl!} alt="Guardianes Digitales: cada decisión cuenta" className="ova-logo" eager /><div><h1>Bienvenido a Ciudad Conecta</h1><p>Una aventura donde tus decisiones cuentan.</p></div></div><p className="ova-eyebrow">Prepara tu aventura</p><p>Bit te acompaña por seis territorios. Puedes detenerte, guardar y continuar a tu ritmo.</p><fieldset id="ova-voice" tabIndex={-1} disabled={busy || voiceLocked}><legend>Elige cómo seguir la historia</legend>{(Object.keys(voiceLabels) as OvaVoice[]).map(voice => <label className="ova-choice" key={voice}><input type="radio" name="ova-voice" checked={progress.voicePreference === voice} onChange={() => void save({ ...progress, voicePreference: voice })} />{voiceLabels[voice]}</label>)}</fieldset><p>{voiceLocked ? "Tu voz queda guardada durante esta misión, incluso al volver al mapa. Podrás cambiarla al completarla." : "Elige libremente. Podrás cambiar la voz al terminar una misión y regresar al mapa."}</p><details><summary>Jugar individualmente o en grupo</summary><label>Forma de participación<select aria-label="Forma de participación" disabled={busy || voiceLocked} value={progress.playMode ?? "individual"} onChange={e => void save({ ...progress, playMode: e.target.value as "individual" | "group" })}><option value="individual">Individual</option><option value="group">En grupo con mi docente</option></select></label><p>En grupo: escuchen cada perspectiva, roten quién maneja los controles y redacten una propuesta conjunta. No escriban los nombres del equipo.</p></details></Card><OvaWorld progress={progress} onEnter={id => { if (!busy) void startMission(id); }} onResetDemo={demo ? () => { localStorage.removeItem("ova-demo-v2"); sessionStorage.removeItem("ova-demo-v1"); setProgress(initialOvaProgress()); setDirty(false); } : undefined} />{Object.entries(progress.missions).some(([, p]) => p.completed) ? <details className="ova-cast"><summary>Mi cuaderno de logros y propuestas</summary>{ovaMissions.filter(m => progress.missions[m.id]?.completed).map(m => <div key={m.id} className="ova-completed-product"><p className="ova-earned">✓ Misión {Number(m.id.slice(1))} · Ruta {m.route} completada</p><OvaProduct mission={m} text={progress.missions[m.id].creation} /></div>)}</details> : null}</> : <>
      <Card className="ova-stage space-y-4"><OvaStageHeader mission={mission} moment={entry.moment} /><StageScene mission={mission} entry={entry} /><fieldset disabled={busy}><Moment mission={mission} entry={entry} update={update}  /></fieldset>
        <div className="ova-support"><Button variant="ghost" onClick={() => { setHelp(!help); if (!help) update({ hints: Array.from(new Set([...(entry.hints ?? []), entry.moment])) }); }} aria-expanded={help}>{help ? "Ocultar pista" : "¿Necesitas una pista?"}</Button>{help ? <p className="rounded-xl bg-blue-50 p-3">{mission.steps[Math.min(entry.moment - 1, mission.steps.length - 1)].question || mission.purpose}</p> : null}</div>
        {message ? <p role="status" className="rounded-xl bg-amber-50 p-3">{message}</p> : null}<div className="flex flex-wrap gap-2"><Button disabled={busy || entry.completed} onClick={() => void advance()}>{entry.moment === 7 ? "Terminar y guardar misión" : "Guardar y continuar"}</Button><Button variant="ghost" disabled={busy} onClick={() => void save(progress, () => setMessage("Avance guardado."))}>Guardar ahora</Button><Link className="platform-link bg-white text-blue-800" href={`/ova/imprimir/${mission.id}?tipo=cuaderno_estudiante&momento=${entry.moment}`}>Imprimir momento actual</Link></div>
      </Card><p className="text-sm">Evidencia formativa: {mission.moments[entry.moment - 1].evidence}. No se asignan puntos morales.</p></>}
  </main>;
}

function Moment({ mission, entry, update }: { mission: OvaMission; entry: MissionProgress; update: (patch: Partial<MissionProgress>) => void }) {
  const choice = mission.choices.find(c => c.id === entry.initialChoice);
  if (entry.moment === 1) return <div className="space-y-3"><div className="ova-briefing"><OvaImage src={installedMedia.s01_portrait_bit.url} alt="Bit, tu acompañante" /><div><p className="ova-eyebrow">Mensaje de Bit</p><p>{mission.purpose}</p></div></div><OvaNarration key={`${mission.id}-intro`} missionId={mission.id} moment={1} voice={entry.voice ?? "none"} /></div>;
  if (entry.moment === 2) return <div className="space-y-3"><OvaNarration key={`${mission.id}-case`} missionId={mission.id} moment={2} voice={entry.voice ?? "none"} /><fieldset className="space-y-2"><legend className="font-semibold">¿Qué harías al principio?</legend>{mission.choices.map(c => <label key={c.id} className="ova-choice"><input type="radio" name="initial-choice" checked={entry.initialChoice === c.id} onChange={() => update({ initialChoice: c.id, viewedConsequences: Array.from(new Set([...(entry.viewedConsequences ?? []), c.id])) })} />{c.label}</label>)}</fieldset>{choice ? <div className="ova-consequence" role="status"><strong>Lo que podría pasar</strong><p>{choice.consequence}</p><Outcome missionId={mission.id} choiceId={choice.id} /><p>{choice.question}</p><p>Esta es una posibilidad para pensar, no una calificación.</p></div> : null}</div>;
  if (entry.moment === 3) return <div className="space-y-3"><OvaPerspectives missionId={mission.id} /><p>Tu decisión inicial: <strong>{choice?.label ?? "aún sin elegir"}</strong>.</p><Label htmlFor="ova-initial-reason">¿Por qué la tomaste? ¿A quién puede afectar?</Label><textarea id="ova-initial-reason" className="ova-textarea" maxLength={1000} value={entry.initialReason} onChange={e => update({ initialReason: e.target.value })} /><p className="text-sm">Usa personajes ficticios. No cuentes situaciones ni datos privados reales.</p></div>;
  if (entry.moment === 4) return <OvaLab mission={mission} entry={entry} update={update} />;
  if (entry.moment === 5) return <OvaProduct mission={mission} text={entry.creation} onChange={creation => update({ creation })} />;
  if (entry.moment === 6) return <div className="space-y-3"><p>Después del laboratorio, puedes mantener o revisar tu decisión inicial.</p><fieldset className="space-y-2"><legend className="font-semibold">¿Qué decidirías ahora?</legend>{mission.choices.map(c => <label key={c.id} className="ova-choice"><input type="radio" name="final-choice" checked={entry.finalChoice === c.id} onChange={() => update({ finalChoice: c.id, viewedConsequences: Array.from(new Set([...(entry.viewedConsequences ?? []), c.id])) })} />{c.label}</label>)}</fieldset>{entry.finalChoice ? <div className="ova-consequence" role="status"><strong>Lo que podría pasar</strong><p>{mission.choices.find(c => c.id === entry.finalChoice)?.consequence}</p><Outcome missionId={mission.id} choiceId={entry.finalChoice} /><p>Considera esta posibilidad al explicar tu decisión. Puedes cambiarla.</p></div> : null}<Label htmlFor="ova-final-reason">¿Qué aprendiste y por qué mantienes o cambias tu decisión?</Label><textarea id="ova-final-reason" className="ova-textarea" maxLength={1000} value={entry.finalReason} onChange={e => update({ finalReason: e.target.value })} /></div>;
  return <div className="space-y-3"><p>Has llegado al cierre de esta misión. La ciudad gana una nueva forma de pensar antes de actuar.</p><Label htmlFor="ova-exit">¿Qué idea te llevarás a otra situación digital?</Label><textarea id="ova-exit" className="ova-textarea" maxLength={600} value={entry.exit} onChange={e => update({ exit: e.target.value })} /><details><summary>Ver criterios formativos</summary><ul className="list-disc pl-6">{mission.criteria.map(c => <li key={c}>{c}</li>)}</ul></details></div>;
}

function StageScene({ mission, entry }: { mission: OvaMission; entry: MissionProgress }) {
  if ([4, 5, 6, 7].includes(entry.moment)) return null;
  const id = `${mission.id.toLowerCase()}_${entry.moment === 1 ? "cover" : entry.moment === 3 ? "scene_people" : "scene_start"}`;
  const image = scene(id);
  return image ? <OvaImage src={image.src} alt={image.alt} className="ova-scene" eager /> : null;
}
function Outcome({ missionId, choiceId }: { missionId: string; choiceId: string }) {
  const image = outcomeScene(missionId, choiceId);
  return image ? <OvaImage key={image.id} src={image.src} alt={image.alt} className="ova-outcome-image" /> : null;
}
