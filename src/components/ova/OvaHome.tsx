"use client";
import { AdventureImage, BitGuide } from "./OvaAdventureArt";
import { demoName } from "@/lib/ova/preferences";
import React from "react";
import { OvaPortalLink } from "./OvaNavigation";
import { Headphones, AudioLines, BookOpen, RotateCcw, House, Users, KeyRound, UserRound, Play } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";
import { completedMissions } from "@/lib/ova/gameState";
import { ovaMission } from "@/lib/ova/catalog";
import { OvaWorld } from "./OvaWorld";
import { OvaCoach } from "./OvaCoach";
import { OvaModal } from "./OvaModal";
import type { OvaGameController } from "./useOvaController";
type Game = OvaGameController;
export function OvaHome({ game, onMission, onChallenge, onFinale, reviewer = false, presentation = false }: { game: Game; presentation?: boolean; onMission: (id: string) => void; onChallenge: (id: string) => void; onFinale: () => void; reviewer?: boolean }) {
  const [access, setAccess] = React.useState<"start" | "resume" | null>(null);
  const [demoPlayer, setDemoPlayer] = React.useState("");
  const [nameHelp, setNameHelp] = React.useState(false);
  const nameHelpRef = React.useRef<HTMLParagraphElement>(null);
  React.useEffect(() => { if (nameHelp) nameHelpRef.current?.scrollIntoView({ block: "nearest" }); }, [nameHelp]);
  const demoNameValid = Array.from(demoName(demoPlayer)).length >= 2;
  function requestName(id: string) {
    setNameHelp(true);
    document.getElementById(id)?.focus();
    nameHelpRef.current?.scrollIntoView({ block: "nearest" });
  }
  const entryHelp = <p ref={nameHelpRef} className="game-entry-popover" role="alert">Escribe tu nombre o un apodo de al menos 2 letras para continuar.</p>;
  React.useEffect(() => { setDemoPlayer(game.playerName); }, [game.playerName]);
  const [name, setName] = React.useState(""); const [anonymousId, setAnonymousId] = React.useState("");
  const [confirm, setConfirm] = React.useState<"reset" | "leave" | null>(null);
  const [conflictOpen, setConflictOpen] = React.useState(true);
  React.useEffect(() => { if (game.conflict) setConflictOpen(true); }, [game.conflict]);
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => { heading.current?.focus(); }, []);
  const progress = game.save.progress; const finished = completedMissions(progress);
  function closeAccess() { setAccess(null); setName(""); setAnonymousId(""); setNameHelp(false); }
  return <main className="game-hub">
    <header className="hub-heading"><div><p className="game-kicker">Cada decisión cuenta</p><h1 ref={heading} tabIndex={-1}>Ciudad Conecta</h1><p>{finished === 6 ? "6 de 6 misiones completadas · ¡La ciudad está en buenas manos!" : `${finished} de 6 misiones completadas · Elige tu próximo territorio`}</p></div></header>
    {!game.ready ? <p role="status">Preparando la ciudad…</p> : !game.demo && !game.admitted ? <section className="hub-admission" aria-label="Entrada a la aventura"><div className="hub-admission-copy"><p className="game-kicker">Acceso al aula · {game.session?.mode === "named" ? "Con nombre" : "Anónimo"}</p><h2>Tu aventura te espera</h2><p>{game.session?.mode === "named" ? "Entra con tu nombre de usuario. No necesitas apellidos ni contraseña." : "Entra sin escribir tu nombre. Recibirás un usuario anónimo corto para continuar después."}</p></div><div className="hub-admission-actions"><Button disabled={!game.session?.isOpen} onClick={() => { setNameHelp(false); setAccess("start"); }}><Play size={19} aria-hidden="true" /> Comenzar aventura</Button><Button variant="ghost" disabled={!game.session} onClick={() => { setNameHelp(false); setAccess("resume"); }}><KeyRound size={19} aria-hidden="true" /> Continuar aventura</Button></div></section> : null}
    {game.demo && game.ready && !game.admitted ? <section className="demo-entry"><div className="demo-entry-intro"><BitGuide><h2>Tu aventura comienza aquí</h2><p>Soy Bit. ¿Cómo quieres que te llame en Ciudad Conecta?</p></BitGuide><div className="mauricio-invite"><AdventureImage id="gd_bit_guia_flotante" alt="" sizes="52px" /><div><p><strong>Una invitación especial para el profesor Mauricio Esteban Buitrago Ropero</strong></p><p>Preparamos una visita guiada para mostrarle Guardianes Digitales. Para descubrirla, ingrese como <strong>Mauricio Buitrago</strong> o con su nombre completo.</p></div></div></div><form noValidate onSubmit={e => { e.preventDefault(); if (game.busy) return; if (!demoNameValid) { requestName("demo-player-name"); return; } void game.enterDemo(demoPlayer); }}><p className="game-entry-instruction" id="demo-entry-instruction">Escribe tu nombre o un apodo y pulsa <strong>Entrar a Ciudad Conecta</strong> para comenzar.</p><Label htmlFor="demo-player-name">Nombre de usuario</Label><Input id="demo-player-name" autoComplete="off" maxLength={32} value={demoPlayer} onChange={e => { setDemoPlayer(e.target.value); setNameHelp(false); }} aria-describedby="demo-entry-instruction demo-name-help" aria-invalid={nameHelp || undefined} required minLength={2} /><p id="demo-name-help">Puedes usar un apodo como nombre de usuario. {game.standalone ? "" : game.archivesOnReset ? "Tu nombre se guarda en este equipo. Tu aventura se guarda localmente y puede tener una copia sincronizada cuando el servicio est\u00e9 configurado." : "Tu nombre y tu partida se guardan solo en este navegador."}{!game.standalone ? " Esta demo no participa en el ranking oficial." : ""}</p><div className="game-entry-action"><Button className="game-primary" disabled={game.busy} aria-disabled={!demoNameValid || game.busy}>Entrar a Ciudad Conecta</Button>{nameHelp ? entryHelp : null}</div></form></section> : null}
    {game.admitted ? <div className="hub-toolbar hub-narration"><fieldset className="hub-voices"><legend><Headphones size={20} aria-hidden="true" /> Elige cómo escuchar la aventura</legend>{([['masculina', 'Narración masculina'], ['femenina', 'Narración femenina'], ['none', 'Solo texto / sin audio']] as const).map(([voice,label]) => <label key={voice}><input type="radio" name="game-voice" aria-label={label} checked={(progress.voicePreference ?? "none") === voice} onChange={() => game.update({ ...progress, voicePreference: voice })} />{voice === "none" ? <BookOpen size={24} aria-hidden="true" /> : <AudioLines size={24} aria-hidden="true" />}<span>{label}<small>{voice === "none" ? "Lee y explora a tu ritmo" : "Escucha cuando tú quieras"}</small></span></label>)}</fieldset></div> : null}
    <OvaWorld progress={progress} busy={!game.admitted || !game.ready || Boolean(game.conflict)} reviewer={reviewer} onEnter={onMission} onChallenge={onChallenge} onFinale={onFinale} />
    {game.admitted ? <>
      <OvaCoach id="hub" scope={game.demo ? "demo" : `real-${game.save.participantId}`}><p>{game.playerName ? `${game.playerName}, esta` : "Esta"} es Ciudad Conecta. Toca un territorio para conocer su misión. Puedes pedir ayuda, leer o escuchar; los desafíos extra son opcionales.</p></OvaCoach>
      {game.anonymousId ? <p className="game-kicker">Tu usuario anónimo: <strong className="font-mono">{game.anonymousId}</strong></p> : null}
    </> : null}
    <footer className="hub-console">{game.admitted ? <>{game.standalone ? <button className="hub-console-button" onClick={() => void game.refreshIndependent().catch(() => game.setMessage("Espera a que termine el guardado y vuelve a intentarlo."))}>Cambiar de jugador</button> : null}<label className="hub-play-mode"><Users size={20} aria-hidden="true" /> Forma de juego <select value={progress.playMode ?? "individual"} onChange={e => game.update({ ...progress, playMode: e.target.value as "individual" | "group" })}><option value="individual">Individual</option><option value="group">En grupo con mi docente</option></select>{progress.playMode === "group" ? <span>Escuchen cada perspectiva y roten quién maneja los controles. No escriban nombres del equipo.</span> : null}</label><button disabled={presentation} className="hub-console-button" onClick={() => setConfirm(game.demo ? "reset" : "leave")}><RotateCcw size={20} aria-hidden="true" />{game.demo ? "Reiniciar partida" : "Cambiar de jugador"}</button></> : null}
    <OvaPortalLink className="hub-console-button"><House size={20} aria-hidden="true" />Volver al portal</OvaPortalLink></footer>
    {game.admitted && !game.demo ? <button className="hub-console-button" onClick={() => { setNameHelp(false); setAccess("resume"); }}><KeyRound size={20} aria-hidden="true" />Recuperar otra versión de mi aventura</button> : null}
    {game.conflict ? <Button onClick={() => setConflictOpen(true)}>Comparar las dos versiones</Button> : null}
    {access ? <OvaModal title={access === "resume" ? "Continúa tu aventura" : "Tu lugar en Ciudad Conecta"} onClose={closeAccess}>
      <form className="game-access-form" onSubmit={e => { e.preventDefault(); if (game.busy) return; if (game.session?.mode === "named" && name.trim().length < 2) { requestName("game-name"); return; } void game.enter(access, name, anonymousId).then(ok => { if (ok) closeAccess(); }); }}>
        {access === "resume" ? game.session?.mode === "named" ? <>
          <p className="game-access-intro"><UserRound size={20} aria-hidden="true" /> Escribe el nombre de usuario con el que comenzaste esta aventura.</p>
          <p className="game-entry-instruction" id="game-entry-instruction">Escribe tu nombre de usuario y pulsa <strong>{access === "resume" ? "Recuperar mi aventura" : "Crear mi aventura"}</strong> para entrar a Ciudad Conecta.</p><Label htmlFor="game-name">Nombre de usuario</Label>
          <Input id="game-name" maxLength={80} autoComplete="off" value={name} onChange={e => { setName(e.target.value); setNameHelp(false); }} aria-describedby="game-entry-instruction game-name-help" aria-invalid={nameHelp || undefined} />
          <p id="game-name-help">Usa el mismo nombre de usuario de esta sesión.</p>
        </> : <>
          <p className="game-access-intro"><UserRound size={20} aria-hidden="true" /> Escribe el usuario anónimo que recibiste al comenzar, como anon06.</p>
          <Label htmlFor="game-anonymous-id">Usuario anónimo</Label>
          <Input id="game-anonymous-id" maxLength={10} autoCapitalize="none" autoComplete="off" spellCheck={false} value={anonymousId} onChange={e => setAnonymousId(e.target.value)} />
        </> : game.session?.mode === "named" ? <>
          <p className="game-access-intro"><UserRound size={20} aria-hidden="true" /> Elige cómo te reconocerá tu docente en esta aula.</p>
          <p className="game-entry-instruction" id="game-entry-instruction">Escribe tu nombre de usuario y pulsa <strong>Crear mi aventura</strong> para entrar a Ciudad Conecta.</p><Label htmlFor="game-name">Nombre de usuario</Label>
          <Input id="game-name" maxLength={80} autoComplete="off" value={name} onChange={e => { setName(e.target.value); setNameHelp(false); }} aria-describedby="game-entry-instruction game-name-help" aria-invalid={nameHelp || undefined} />
          <p id="game-name-help">Escribe el nombre de usuario que acordaste con tu docente. Sin apellidos ni contraseña.</p>
        </> : <p className="game-access-intro"><UserRound size={20} aria-hidden="true" /> Esta aula es anónima. Al comenzar recibirás un usuario corto, como anon06, para continuar otro día.</p>}
        {game.message ? <p role="alert">{game.message}</p> : null}
        <div className="game-entry-action"><Button aria-disabled={game.busy || (game.session?.mode === "named" && name.trim().length < 2)} disabled={game.busy || (game.session?.mode !== "named" && access === "resume" && !/^anon\d{2,6}$/i.test(anonymousId.trim()))}>{game.busy ? "Abriendo aventura…" : access === "resume" ? "Recuperar mi aventura" : "Crear mi aventura"}</Button>{nameHelp ? entryHelp : null}</div>
      </form>
    </OvaModal> : null}
    {game.issuedAnonymousId ? <OvaModal title="Tu usuario anónimo" onClose={game.hideAnonymousId}>
      <p>Este es tu usuario para continuar la aventura en esta sesión. Guárdalo junto al código de sesión.</p>
      <p className="ova-code-digits font-mono" data-testid="anonymous-id">{game.issuedAnonymousId}</p>
      <Button onClick={game.hideAnonymousId}>Ya guardé mi usuario</Button>
    </OvaModal> : null}
    {game.conflict && conflictOpen ? <OvaModal title="Dos versiones de tu aventura" onClose={() => setConflictOpen(false)}><p>Este equipo: {completedMissions(progress)} misiones. Nube: {completedMissions(game.conflict.progress)} misiones.</p><p>Al elegir la nube conservaremos una copia protegida del avance local. Puedes revisar y copiar tus respuestas antes de elegir.</p>{([["Este equipo", progress], ["Nube", game.conflict.progress]] as const).map(([label, version]) => <details key={label}><summary>Revisar {label}</summary>{Object.entries(version.missions).map(([id, entry]) => <section key={id}><h3>{ovaMission(id).territory} · momento {entry.moment}</h3><p>{entry.initialChoice} · {entry.initialReason}</p><p>{entry.workshop?.reason}</p><p>{entry.routeAnswers.join(" · ")}</p><p>{entry.creation}</p><p>{entry.finalChoice} · {entry.finalReason}</p><p>{entry.exit}</p></section>)}</details>)}<Button onClick={() => void game.useRemote()}>Usar avance de la nube y conservar copia</Button></OvaModal> : null}
    {confirm ? <OvaModal title={confirm === "reset" ? (game.standalone ? "¿Comenzar una nueva aventura?" : "¿Comenzar una nueva demo?") : "¿Cambiar de jugador?"} onClose={() => setConfirm(null)}><p>{confirm === "reset" ? (game.archivesOnReset ? "Conservaremos esta aventura como respaldo en este equipo y comenzaremos otra." : "Se borrará el progreso de esta demo en este navegador.") : (game.save.pending.length || game.save.challenges?.pending.length) ? "Hay misiones o puntos pendientes de sincronizar. Si limpias este equipo, esa copia local se perderá. Puedes cancelar y reintentar la sincronización." : "Se borrará la copia privada de este equipo. Tus misiones confirmadas en la nube se conservan."}</p><Button onClick={() => { if (confirm === "reset") { void game.resetDemo().then(() => setConfirm(null)); } else void game.leave().then(ok => { if (ok) { closeAccess(); setConfirm(null); } }); }}>{confirm === "reset" ? (game.standalone ? "Confirmar nueva aventura" : "Confirmar nueva demo") : "Limpiar este equipo"}</Button><Button variant="ghost" onClick={() => setConfirm(null)}>Conservar mi aventura</Button></OvaModal> : null}
  </main>;
}
