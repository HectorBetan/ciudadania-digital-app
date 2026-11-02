"use client";
import { Map, BookOpen, Gamepad2, Settings, Maximize, Minimize } from "lucide-react";
import { readSettings } from "@/lib/ova/preferences";
import { MissionLibrary } from "./OvaMissionAccess";
import { OvaSettings } from "./OvaSettings";
import { PlayerName } from "./OvaAdventureArt";
import { useAdventureHistory } from "./useAdventureHistory";
import React from "react";
import { ovaMission, ovaMissions } from "@/lib/ova/catalog";
import { emptyMission, type MissionProgress } from "@/lib/ova/progress";
import { completedMissions, continuingMission, nextMomentError, patchMission, missionStatus, type GameScreen } from "@/lib/ova/gameState";
import { installedMedia } from "@/lib/ova/assets";
import { ovaEffect } from "@/lib/ova/effects";
import { OvaStageHeader } from "./OvaWorld";
import { OvaMoment, OvaStageScene } from "./OvaMoment";
import { OvaChallenges } from "./OvaChallenges";
import { challenges, challengeTotal, emptyChallenges } from "@/lib/ova/challenges";
import { OvaHome } from "./OvaHome";
import { OvaCoach } from "./OvaCoach";
import { OvaImage } from "./OvaImage";
import { OvaProduct } from "./OvaProduct";
import { OvaBit } from "./OvaBit";
import { OvaGameShell, useGameFullscreen, defaultSettings, type GameSettings } from "./OvaGameShell";
import { useOvaGame } from "./useOvaGame";
import { Button } from "@/components/ui";
import "./ova.css";
import "./game.css";
import "./hub.css";
import "./adventure.css";

export function OvaPlayer({ code }: { code?: string }) {
  const game = useOvaGame(code);
  const [screen, setScreen] = React.useState<GameScreen>("hubMap");
  const [stepError, setStepError] = React.useState("");
  const advancing = React.useRef(false);
  const [settings, setSettings] = React.useState<GameSettings>(defaultSettings);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [reviewId, setReviewId] = React.useState("S01");
  const [extraId, setExtraId] = React.useState<string | undefined>();
  const [celebrated, setCelebrated] = React.useState("S01");
  const root = React.useRef<HTMLDivElement>(null);
  const home = React.useCallback(() => { setScreen("hubMap"); setSettingsOpen(false); setStepError(""); }, []);
  const fullscreen = useGameFullscreen(root, home);
  const progress = game.save.progress;
  const mission = ovaMission(progress.missionId);
  const entry = { ...emptyMission(), ...progress.missions[mission.id], voice: progress.voicePreference ?? "none" };
  React.useEffect(() => { try { const saved = JSON.parse(localStorage.getItem("ova-settings-v7") ?? "null"); if (saved) setSettings(readSettings(saved)); } catch { /* Defaults are usable. */ } }, []);
  React.useEffect(() => { if (screen === "journal" || screen === "celebration") document.querySelector<HTMLElement>(".game-journal > h1, .game-celebration h1")?.focus(); }, [screen]);
  function changeSettings(next: GameSettings) { setSettings(next); try { localStorage.setItem("ova-settings-v7", JSON.stringify(next)); } catch { /* Preferences remain in memory. */ } }
  function openMission(id: string) {
    if (!game.admitted || game.conflict || missionStatus(progress, id) === "locked") return;
    setStepError("");
    if (progress.missions[id]?.completed) { setReviewId(id); setScreen("journal"); return; }
    const voice = progress.voicePreference ?? "none";
    game.update(patchMission({ ...progress, voicePreference: voice }, id, { voice })); game.setMessage(""); setScreen("mission");
  }
  function openChallenges(id?: string) { setExtraId(id); setScreen(id ? "challenge" : "challenges"); }
  function update(patch: Partial<MissionProgress>) {
    if (settings.effects && settings.visualMode !== "calm" && (patch.initialChoice || patch.finalChoice)) ovaEffect("decision");
    setStepError(""); game.update(patchMission(progress, mission.id, patch));
  }
  async function advance() {
    const error = nextMomentError(mission.id, entry); if (error) { setStepError(error); const target = document.querySelector<HTMLElement>(entry.moment === 2 ? '[name="initial-choice"]' : entry.moment === 6 && !entry.finalChoice ? '[name="final-choice"]' : '.game-dialogue textarea, .game-dialogue input'); target?.focus(); target?.scrollIntoView({ block: "center", behavior: "auto" }); return; }
    if (advancing.current) return;
    game.setMessage(""); if (settings.effects && settings.visualMode !== "calm") ovaEffect("click");
    if (entry.moment < 7) { update({ moment: entry.moment + 1 }); return; }
    advancing.current = true;
    const completed = patchMission(progress, mission.id, { completed: true }); completed.missionId = continuingMission(completed);
    try { await game.complete(completed, mission.id); setCelebrated(mission.id); setScreen("celebration"); }
    catch { setCelebrated(mission.id); setScreen("celebration"); /* Local completion remains available. */ } finally { advancing.current = false; }
  }
  useAdventureHistory({ screen, id: screen === "mission" ? mission.id : screen === "challenge" ? extraId : screen === "journal" ? reviewId : screen === "celebration" ? celebrated : undefined }, view => {
    setSettingsOpen(false); setStepError("");
    if (!game.admitted || game.conflict) { setScreen("hubMap"); return { screen: "hubMap" }; }
    if (["mission", "journal", "celebration"].includes(view.screen)) {
      const id = view.id;
      if (!id || !ovaMissions.some(m => m.id === id) || missionStatus(progress, id) === "locked") { setScreen("hubMap"); return { screen: "hubMap" }; }
      if (progress.missions[id]?.completed) { setReviewId(id); setScreen("journal"); return { screen: "journal", id }; }
      if (view.screen !== "mission") { setScreen("hubMap"); return { screen: "hubMap" }; }
      game.update({ ...progress, missionId: id });
    }
    if (view.screen === "challenge") {
      const challenge = challenges.find(c => c.id === view.id);
      if (!challenge || missionStatus(progress, challenge.missionId) === "locked") { setScreen("challenges"); return { screen: "challenges" }; }
      setExtraId(view.id);
    }
    setScreen(view.screen); return { screen: view.screen, ...(["mission", "challenge"].includes(view.screen) ? { id: view.id } : {}) };
  });
  return <PlayerName.Provider value={game.playerName}><OvaGameShell settings={settings} root={root}>
    <header className="game-hud"><span className="game-brand"><span aria-hidden="true">✦</span><span>GUARDIANES <small>DIGITALES</small></span></span><span className="game-location">{screen === "mission" ? `Misión ${Number(mission.id.slice(1))} · ${mission.territory}` : screen === "challenge" ? `Desafío · ${challenges.find(c => c.id === extraId)?.title ?? "Ciudad Conecta"}` : screen === "journal" ? "Mi recorrido" : screen === "celebration" ? "Misión completada" : ""}</span><nav aria-label="Menú de aventura"><button aria-current={screen === "hubMap" && !settingsOpen ? "page" : undefined} onClick={home}><Map size={20} aria-hidden="true" />Mapa</button><button disabled={!game.admitted} aria-current={["missions", "mission", "journal", "celebration"].includes(screen) && !settingsOpen ? "page" : undefined} onClick={() => { setSettingsOpen(false); setScreen("missions"); }}><BookOpen size={20} aria-hidden="true" />Misiones</button><button disabled={!game.admitted} aria-current={["challenges", "challenge"].includes(screen) && !settingsOpen ? "page" : undefined} onClick={() => { setSettingsOpen(false); openChallenges(); }}><Gamepad2 size={20} aria-hidden="true" />Desafíos</button><button aria-expanded={settingsOpen} aria-current={settingsOpen ? "page" : undefined} onClick={() => setSettingsOpen(!settingsOpen)}><Settings size={20} aria-hidden="true" />Ajustes</button><button className="fullscreen-control" aria-label={fullscreen.fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} title={fullscreen.fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} onClick={() => { if (fullscreen.fullscreen) fullscreen.exit(); else fullscreen.enter(); }}>{fullscreen.fullscreen ? <Minimize size={21} aria-hidden="true" /> : <Maximize size={21} aria-hidden="true" />}</button></nav></header>
    {settingsOpen ? <OvaSettings value={settings} onChange={changeSettings} onClose={() => setSettingsOpen(false)} /> : null}
    <div className="game-save-line" role="status"><span>✦ {challengeTotal(game.demo ? (game.save.challenges ?? emptyChallenges()).best : (game.save.challenges ?? emptyChallenges()).confirmed)} Puntos de desafío{game.save.challenges?.pending.length ? " · puntos pendientes" : ""}</span><span>{game.demo ? <>Demo — <span>{game.storageStatus === "guardado en este dispositivo" ? "Guardado local" : game.storageStatus}</span></> : game.session ? <>Aula · {game.session.label} — <span>{game.admitted ? game.syncStatus || game.storageStatus : "abre tu aventura"}</span></> : "Aventura de aula"}</span>{game.save.pending.length ? <button disabled={game.syncStatus === "sincronizando misión"} onClick={() => void game.sync()}>Reintentar sincronización</button> : null}</div>
    {game.storageStatus === "no se pudo guardar en este dispositivo" ? <button className="game-notice" onClick={() => void game.retryStorage()}>Reintentar guardado local</button> : null}
    {fullscreen.notice ? <p className="game-notice" role="status">{fullscreen.notice}</p> : null}{game.message ? <p className="game-notice" role="status">{game.message}</p> : null}
    {screen === "hubMap" ? <OvaHome game={game} onMission={openMission} onChallenge={openChallenges} /> : screen === "missions" ? <MissionLibrary progress={progress} onEnter={openMission} onChallenge={openChallenges} /> : screen === "challenges" || screen === "challenge" ? <OvaChallenges game={game} initialId={extraId} onSelect={openChallenges} onLeave={home} /> : screen === "mission" ? <main className="game-mission" data-moment={entry.moment} key={`${mission.id}-${entry.moment}`}><OvaStageHeader mission={mission} moment={entry.moment} />{entry.moment === 1 ? <OvaCoach id={`mission-${mission.id}`} scope={game.demo ? "demo" : `real-${game.save.participantId}`}><p>Explora siete pasos. Lee o escucha y usa Continuar. Desde Mapa puedes salir y retomar el paso guardado en este equipo.</p></OvaCoach> : null}<div className={`game-scene-grid ${entry.moment >= 4 ? "game-scene-wide" : ""}`}><div className="game-scene-art"><OvaStageScene mission={mission} entry={entry} /><span className="game-scene-coordinate" aria-hidden="true">CIUDAD CONECTA / {mission.route}</span></div><div className="game-dialogue"><OvaMoment mission={mission} entry={entry} update={update} onContinue={() => void advance()} />{stepError ? <p className="activity-error" role="alert">{stepError}</p> : null}</div></div><footer className="game-mission-footer"><OvaBit mission={mission} moment={entry.moment} onHint={() => update({ hints: Array.from(new Set([...(entry.hints ?? []), entry.moment])) })} />{entry.moment !== 4 ? <Button className="game-primary" disabled={entry.completed} onClick={() => void advance()}>{entry.moment === 7 ? "Completar misión" : "Continuar"}<span aria-hidden="true"> →</span></Button> : null}</footer></main> : screen === "celebration" ? <main className="game-celebration"><span className="game-achievement" aria-hidden="true">✦</span><p className="game-kicker">Un nuevo territorio en tu historia</p><h1 tabIndex={-1}>¡{ovaMission(celebrated).territory} completada!</h1><p>Exploraste otras miradas y construiste tu propia propuesta.</p><Button className="game-primary" onClick={home}>Volver al mapa</Button><OvaProduct mission={ovaMission(celebrated)} text={progress.missions[celebrated]?.creation ?? ""} /></main> : <main className="game-journal"><h1 tabIndex={-1}>Mi recorrido por Ciudad Conecta</h1><p>Estas son tus decisiones y propuestas. Puedes repasarlas; quedan conservadas como las escribiste.</p><nav aria-label="Misiones para repasar">{ovaMissions.filter(m => progress.missions[m.id]?.completed).map(m => <button key={m.id} onClick={() => setReviewId(m.id)} aria-pressed={reviewId === m.id}>{m.territory}</button>)}</nav>{progress.missions[reviewId]?.completed ? <Review id={reviewId} entry={progress.missions[reviewId]} /> : <p>Aquí aparecerán tus misiones completadas.</p>}<Button onClick={home}>Volver al mapa</Button></main>}
  </OvaGameShell></PlayerName.Provider>;
}
function Review({ id, entry }: { id: string; entry: MissionProgress }) {
  const m = ovaMission(id);
  return <article className="game-review"><OvaImage src={installedMedia[`${id.toLowerCase()}_cover`].url} alt={m.territory} /><h2>{m.title}</h2><details><summary>Volver a leer la historia</summary><p>{m.dilemma}</p></details><h3>Mi primera decisión</h3><p>{m.choices.find(c => c.id === entry.initialChoice)?.label}</p><p>{entry.initialReason}</p><h3>Lo que exploré</h3><p>{entry.workshop?.reason}</p><ul>{m.steps.map((s, i) => <li key={s.label}><strong>{s.label}:</strong> {entry.routeAnswers[i]}</li>)}</ul><OvaProduct mission={m} text={entry.creation} /><h3>Mi decisión después de aprender</h3><p>{m.choices.find(c => c.id === entry.finalChoice)?.label}</p><p>{entry.finalReason}</p><h3>Me llevo esta idea</h3><p>{entry.exit}</p></article>;
}
