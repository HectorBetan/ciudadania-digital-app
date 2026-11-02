"use client";
import React from "react";
import { ovaMission, ovaMissions } from "@/lib/ova/catalog";
import { emptyMission, type MissionProgress } from "@/lib/ova/progress";
import { completedMissions, continuingMission, nextMomentError, patchMission, type GameScreen } from "@/lib/ova/gameState";
import { installedMedia } from "@/lib/ova/assets";
import { ovaEffect } from "@/lib/ova/effects";
import { OvaWorld, OvaStageHeader } from "./OvaWorld";
import { OvaMoment, OvaStageScene } from "./OvaMoment";
import { OvaChallenges } from "./OvaChallenges";
import { challenges, challengeTotal, emptyChallenges } from "@/lib/ova/challenges";
import { OvaHome } from "./OvaHome";
import { OvaImage } from "./OvaImage";
import { OvaProduct } from "./OvaProduct";
import { OvaBit } from "./OvaBit";
import { OvaGameShell, useGameFullscreen, defaultSettings, type GameSettings } from "./OvaGameShell";
import { useOvaGame } from "./useOvaGame";
import { Button } from "@/components/ui";
import "./ova.css";
import "./game.css";

export function OvaPlayer({ code }: { code?: string }) {
  const game = useOvaGame(code);
  const [screen, setScreen] = React.useState<GameScreen>("home");
  const [prepared, setPrepared] = React.useState(false);
  const [settings, setSettings] = React.useState<GameSettings>(defaultSettings);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [reviewId, setReviewId] = React.useState("S01");
  const [extraId, setExtraId] = React.useState<string | undefined>();
  const [celebrated, setCelebrated] = React.useState("S01");
  const root = React.useRef<HTMLDivElement>(null);
  const home = React.useCallback(() => { setScreen("home"); setPrepared(true); }, []);
  const fullscreen = useGameFullscreen(root, home);
  const progress = game.save.progress; const finished = completedMissions(progress);
  const mission = ovaMission(progress.missionId);
  const entry = { ...emptyMission(), ...progress.missions[mission.id], voice: progress.voicePreference ?? "none" };
  React.useEffect(() => { try { const saved = JSON.parse(localStorage.getItem("ova-settings-v7") ?? "null"); if (saved) setSettings({ largeText: saved.largeText === true, contrast: saved.contrast === true, lowMotion: saved.lowMotion === true, effects: saved.effects === true }); } catch { /* Defaults are usable. */ } }, []);
  function changeSettings(next: GameSettings) { setSettings(next); try { localStorage.setItem("ova-settings-v7", JSON.stringify(next)); } catch { /* Preferences remain in memory. */ } }
  function openMission(id: string) {
    if (progress.missions[id]?.completed) { setReviewId(id); setScreen("journal"); return; }
    const voice = progress.voicePreference ?? "none";
    game.update(patchMission({ ...progress, voicePreference: voice }, id, { voice })); game.setMessage(""); setScreen("mission");
  }
  function openChallenges(id?: string) { setExtraId(id); setScreen("challenges"); }
  function launch() {
    if (!prepared) { fullscreen.enter(); return; }
    if (finished === 6) { setScreen("journal"); setReviewId("S06"); return; }
    if (Object.keys(progress.missions).length) openMission(continuingMission(progress));
    else { if (!progress.voicePreference) game.update({ ...progress, voicePreference: "none" }); setScreen("map"); }
  }
  function update(patch: Partial<MissionProgress>) {
    if (settings.effects && (patch.initialChoice || patch.finalChoice)) ovaEffect("decision");
    game.update(patchMission(progress, mission.id, patch));
  }
  async function advance() {
    const error = nextMomentError(mission.id, entry); if (error) { game.setMessage(error); return; }
    game.setMessage(""); if (settings.effects) ovaEffect("click");
    if (entry.moment < 7) { update({ moment: entry.moment + 1 }); return; }
    const completed = patchMission(progress, mission.id, { completed: true }); completed.missionId = continuingMission(completed);
    try { await game.complete(completed, mission.id); setCelebrated(mission.id); setScreen("celebration"); }
    catch { setCelebrated(mission.id); setScreen("celebration"); /* The in-memory completion is preserved; the visible local-save error offers retry. */ }
  }
  return <OvaGameShell settings={settings} root={root}>
    <header className="game-hud"><button className="game-brand" onClick={home} aria-label="Inicio de Guardianes Digitales"><span aria-hidden="true">✦</span><span>GUARDIANES <small>DIGITALES</small></span></button><div className="game-hud-progress" aria-label={`${finished} de seis misiones completadas`}>{ovaMissions.map((m, i) => <span key={m.id} className={progress.missions[m.id]?.completed ? "earned" : ""} aria-label={`Misión ${i + 1}${progress.missions[m.id]?.completed ? " completada" : " pendiente"}`}>{progress.missions[m.id]?.completed ? "✦" : i + 1}</span>)}</div><nav aria-label="Menú de aventura"><button onClick={home}>Inicio</button>{game.admitted ? <><button onClick={() => setScreen("map")}>Mapa</button><button onClick={() => openChallenges()}>Desafíos</button></> : null}<button onClick={() => { if (fullscreen.fullscreen) fullscreen.exit(); else fullscreen.enter(); }}>{fullscreen.fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}</button><button aria-expanded={settingsOpen} onClick={() => setSettingsOpen(!settingsOpen)}>Ajustes</button></nav></header>
    {settingsOpen ? <section className="game-settings" aria-label="Ajustes de accesibilidad"><h2>A tu manera</h2>{([['largeText', 'Letra grande'], ['contrast', 'Alto contraste'], ['lowMotion', 'Reducir movimiento'], ['effects', 'Sonidos suaves']] as const).map(([key, label]) => <label key={key}><input type="checkbox" checked={settings[key]} onChange={e => changeSettings({ ...settings, [key]: e.target.checked })} />{label}</label>)}<button onClick={() => setSettingsOpen(false)}>Cerrar ajustes</button></section> : null}
    <div className="game-save-line" role="status"><span>{game.demo ? "Demostración — progreso en este dispositivo" : game.session ? `Aula · ${game.session.label}` : "Aventura de aula"}</span>{game.admitted ? <span>{game.save.pending.length ? game.syncStatus || "sincronización pendiente" : game.syncStatus || game.storageStatus}</span> : null}{game.save.pending.length ? <button disabled={game.syncStatus === "sincronizando misión"} onClick={() => void game.sync()}>Reintentar sincronización</button> : null}</div>
    {game.storageStatus === "no se pudo guardar en este dispositivo" ? <button className="game-notice" onClick={() => void game.retryStorage()}>Reintentar guardado local</button> : null}
    {fullscreen.notice ? <p className="game-notice" role="status">{fullscreen.notice}</p> : null}{game.message ? <p className="game-notice" role="status">{game.message}</p> : null}
    {game.admitted && ["home", "map", "celebration"].includes(screen) ? <div className="game-save-line"><span>✦ {challengeTotal(game.demo ? (game.save.challenges ?? emptyChallenges()).best : (game.save.challenges ?? emptyChallenges()).confirmed)} Puntos Guardián {game.demo ? "de práctica · no oficiales" : "confirmados en este ciclo"}</span>{game.save.challenges?.pending.length ? <span>Puntos pendientes de sincronizar</span> : null}</div> : null}
    {screen === "home" ? <OvaHome game={game} prepared={prepared} fullscreen={fullscreen.enter} launch={launch} reset={() => setPrepared(false)} /> : screen === "challenges" ? <OvaChallenges game={game} initialId={extraId} onLeave={home} /> : screen === "map" ? <main className="game-map"><OvaWorld progress={progress} onEnter={openMission} /></main> : screen === "mission" ? <main className="game-mission" key={`${mission.id}-${entry.moment}`}><OvaStageHeader mission={mission} moment={entry.moment} /><div className={`game-scene-grid ${entry.moment >= 4 ? "game-scene-wide" : ""}`}><div className="game-scene-art"><OvaStageScene mission={mission} entry={entry} /><span className="game-scene-coordinate" aria-hidden="true">CIUDAD CONECTA / {mission.route}</span></div><div className="game-dialogue"><OvaMoment mission={mission} entry={entry} update={update} /></div></div><footer className="game-mission-footer"><OvaBit mission={mission} moment={entry.moment} onHint={() => update({ hints: Array.from(new Set([...(entry.hints ?? []), entry.moment])) })} /><Button className="game-primary" disabled={entry.completed} onClick={() => void advance()}>{entry.moment === 7 ? "Completar misión" : "Continuar"}<span aria-hidden="true"> →</span></Button></footer></main> : screen === "celebration" ? <main className="game-celebration"><span className="game-achievement" aria-hidden="true">✦</span><p className="game-kicker">Un nuevo territorio en tu historia</p><h1>¡{ovaMission(celebrated).territory} completada!</h1><p>Exploraste otras miradas y construiste tu propia propuesta.</p><button className="game-primary" onClick={() => openChallenges(challenges.find(c => c.missionId === celebrated)?.id)}>Explorar reto optativo</button><OvaProduct mission={ovaMission(celebrated)} text={progress.missions[celebrated]?.creation ?? ""} /><Button className="game-primary" onClick={home}>{finished === 6 ? "Ver mi Ciudad Conecta" : "Volver al inicio"}</Button></main> : <main className="game-journal"><h1>Mi recorrido por Ciudad Conecta</h1><p>Estas son tus decisiones y propuestas. Puedes repasarlas; quedan conservadas como las escribiste.</p><nav aria-label="Misiones para repasar">{ovaMissions.filter(m => progress.missions[m.id]?.completed).map(m => <button key={m.id} onClick={() => setReviewId(m.id)} aria-pressed={reviewId === m.id}>{m.territory}</button>)}</nav>{progress.missions[reviewId]?.completed ? <Review id={reviewId} entry={progress.missions[reviewId]} /> : <p>Aquí aparecerán tus misiones completadas.</p>}<Button onClick={home}>Volver al inicio</Button></main>}
  </OvaGameShell>;
}
function Review({ id, entry }: { id: string; entry: MissionProgress }) {
  const m = ovaMission(id);
  return <article className="game-review"><OvaImage src={installedMedia[`${id.toLowerCase()}_cover`].url} alt={m.territory} /><h2>{m.title}</h2><details><summary>Volver a leer la historia</summary><p>{m.dilemma}</p></details><h3>Mi primera decisión</h3><p>{m.choices.find(c => c.id === entry.initialChoice)?.label}</p><p>{entry.initialReason}</p><h3>Lo que exploré</h3><p>{entry.workshop?.reason}</p><ul>{m.steps.map((s, i) => <li key={s.label}><strong>{s.label}:</strong> {entry.routeAnswers[i]}</li>)}</ul><OvaProduct mission={m} text={entry.creation} /><h3>Mi decisión después de aprender</h3><p>{m.choices.find(c => c.id === entry.finalChoice)?.label}</p><p>{entry.finalReason}</p><h3>Me llevo esta idea</h3><p>{entry.exit}</p></article>;
}
