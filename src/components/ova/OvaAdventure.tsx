"use client";
import { Map, BookOpen, Gamepad2, Settings, Maximize, Minimize } from "lucide-react";
import { readSettings } from "@/lib/ova/preferences";
import { MissionLibrary } from "./OvaMissionAccess";
import { OvaSettings } from "./OvaSettings";
import { OvaAuthors } from "./OvaAuthors";
import { OvaInstallPromptProvider } from "./OvaOffline";
import { PlayerName } from "./OvaAdventureArt";
import { OvaImage } from "./OvaImage";
import { installedMedia } from "@/lib/ova/assets";
import { useAdventureHistory } from "./useAdventureHistory";
import React from "react";
import { ovaMission, ovaMissions } from "@/lib/ova/catalog";
import { emptyMission, type MissionProgress } from "@/lib/ova/progress";
import { continuingMission, grandFinalUnlocked, nextMomentError, patchMission, missionStatus, type GameScreen } from "@/lib/ova/gameState";
import { ovaEffect } from "@/lib/ova/effects";
import { OvaStageHeader, OvaStageAtmosphere } from "./OvaWorld";
import { OvaMoment, OvaStageScene, InitialConsequence } from "./OvaMoment";
import { OvaChallenges } from "./OvaChallenges";
import { challenges, challengeTotal, emptyChallenges, type ChallengeBook, type ChallengeDraft } from "@/lib/ova/challenges";
import { OvaHome } from "./OvaHome";
import { OvaGrandFinal } from "./OvaGrandFinal";
import { OvaReviewerGuide } from "./OvaReviewerGuide";
import { OvaCoach } from "./OvaCoach";
import { MissionCelebration, MissionReview } from "./OvaMissionIdentity";
import { OvaBit } from "./OvaBit";
import { OvaCompanionPanel } from "./OvaCompanionPanel";
import { OvaGameShell, useGameFullscreen, defaultSettings, type GameSettings } from "./OvaGameShell";
import type { OvaGameController } from "./useOvaController";
import { Button } from "@/components/ui";
import "./ova.css";
import "./game.css";
import "./hub.css";
import "./adventure.css";
import "./uiux.css";
import "./worldfeel.css";
import "./workshop-polish.css";
import "./grand-final.css";
import "./reviewer.css";
import { isMauricioBuitrago } from "@/lib/ova/mauricioGuide";
import { OvaMauricioGuide } from "./OvaMauricioGuide";
import { OvaMissionMaterials } from "./OvaMissionMaterials";
import type { VisitDestination } from "@/lib/ova/mauricioVisit";

export function OvaAdventure({ game, tools }: { game: OvaGameController; tools?: React.ReactNode }) {
  const [screen, setScreen] = React.useState<GameScreen>("hubMap");
  const [stepError, setStepError] = React.useState("");
  const advancing = React.useRef(false);
  const [settings, setSettings] = React.useState<GameSettings>(defaultSettings);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [authorsOpen, setAuthorsOpen] = React.useState(false);
  const [reviewId, setReviewId] = React.useState("S01");
  const [extraId, setExtraId] = React.useState<string | undefined>();
  const [celebrated, setCelebrated] = React.useState("S01");
  const [reviewer, setReviewer] = React.useState(false);
  const [reviewMissionId, setReviewMissionId] = React.useState<string | null>(null);
  const [reviewEntries, setReviewEntries] = React.useState<Record<string, MissionProgress>>({});
  const [reviewVisited, setReviewVisited] = React.useState<Record<string, number[]>>({});
  const [reviewChallenges, setReviewChallenges] = React.useState<ChallengeBook>(emptyChallenges);
  const [guideStep, setGuideStep] = React.useState<number | null>(null);
  const guideIntroduced = React.useRef(false);
  const [teacherPreview, setTeacherPreview] = React.useState(false);
  const [previewVoice, setPreviewVoice] = React.useState(game.save.progress.voicePreference ?? "none");
  const [previewPlayMode, setPreviewPlayMode] = React.useState(game.save.progress.playMode ?? "individual");
  const viewSnapshot = { screen, reviewer, reviewMissionId, reviewEntries, reviewVisited, reviewChallenges, reviewId, extraId, celebrated, scrollY: typeof window === "undefined" ? 0 : window.scrollY };
  const latest = React.useRef({ game, viewSnapshot }); latest.current = { game, viewSnapshot };
  const guideSnapshot = React.useRef<typeof viewSnapshot | null>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const home = React.useCallback(() => { setScreen("hubMap"); setSettingsOpen(false); setStepError(""); setGuideStep(step => step === 5 ? 6 : step); }, []);
  const guideNavigate = React.useCallback((destination: VisitDestination) => {
    const { game: activeGame, viewSnapshot: view } = latest.current;
    if (!activeGame.demo || !activeGame.admitted || !isMauricioBuitrago(activeGame.playerName)) return;
    if (!guideSnapshot.current) {
      guideSnapshot.current = view;
      setPreviewVoice(activeGame.save.progress.voicePreference ?? "none");
      setPreviewPlayMode(activeGame.save.progress.playMode ?? "individual");
    }
    setTeacherPreview(true); setReviewer(true);
    setSettingsOpen(false); setGuideStep(null);
    if (destination.screen === "mission") {
      const id = destination.missionId ?? "S01", moment = destination.moment ?? 2;
      setReviewMissionId(id);
      setReviewEntries(entries => ({ ...entries, [id]: { ...emptyMission(), ...entries[id], moment } }));
      setReviewVisited(visited => ({ ...visited, [id]: Array.from(new Set([...(visited[id] ?? []), moment])) }));
    }
    setScreen(destination.screen); setStepError("");
  }, []);
  const restoreGuideView = React.useCallback(() => {
    const saved = guideSnapshot.current; if (!saved) return;
    guideSnapshot.current = null; setTeacherPreview(false); setReviewer(saved.reviewer);
    setReviewMissionId(saved.reviewMissionId); setReviewEntries(saved.reviewEntries);
    setReviewVisited(saved.reviewVisited); setReviewChallenges(saved.reviewChallenges);
    setReviewId(saved.reviewId); setExtraId(saved.extraId); setCelebrated(saved.celebrated);
    setScreen(saved.screen); setSettingsOpen(false); setStepError("");
    requestAnimationFrame(() => window.scrollTo({ top: saved.scrollY, behavior: "instant" }));
  }, []);
  const fullscreen = useGameFullscreen(root);
  const progress = game.save.progress;
  const reviewerActive = game.demo && game.admitted && reviewer;
  const mission = ovaMission(reviewerActive && reviewMissionId ? reviewMissionId : progress.missionId);
  const entry = { ...emptyMission(), ...(reviewerActive ? reviewEntries[mission.id] : progress.missions[mission.id]), voice: teacherPreview ? previewVoice : progress.voicePreference ?? "none" };
  const previewGame = teacherPreview ? { ...game, save: { ...game.save, progress: { ...progress, voicePreference: previewVoice, playMode: previewPlayMode } }, update: (next: typeof progress) => { setPreviewVoice(next.voicePreference ?? "none"); setPreviewPlayMode(next.playMode ?? "individual"); } } : game;
  const reviewGame = reviewerActive ? { ...previewGame, save: { ...previewGame.save, challenges: reviewChallenges }, updateChallenge: (id: string, draft: ChallengeDraft) => setReviewChallenges(book => ({ ...book, drafts: { ...book.drafts, [id]: draft } })) } : game;
  React.useEffect(() => { if (game.demo && game.admitted) return; if (!game.admitted) setScreen("hubMap"); setReviewer(false); setReviewMissionId(null); setReviewEntries({}); setReviewVisited({}); setReviewChallenges(emptyChallenges()); setGuideStep(null); guideSnapshot.current = null; setTeacherPreview(false); }, [game.demo, game.admitted]);
  React.useEffect(() => { try { const saved = JSON.parse(localStorage.getItem("ova-settings-v7") ?? "null"); if (saved) setSettings(readSettings(saved)); } catch { /* Defaults are usable. */ } }, []);
  React.useEffect(() => { if (screen === "journal" || screen === "celebration") document.querySelector<HTMLElement>(".game-journal > h1, .game-celebration h1")?.focus(); }, [screen]);
  function changeSettings(next: GameSettings) { setSettings(next); try { localStorage.setItem("ova-settings-v7", JSON.stringify(next)); } catch { /* Preferences remain in memory. */ } }
  function toggleReviewer() {
    if (!game.demo || !game.admitted) return;
    if (teacherPreview) { restoreGuideView(); return; }
    if (reviewerActive) { setReviewer(false); setReviewMissionId(null); setReviewEntries({}); setReviewVisited({}); setReviewChallenges(emptyChallenges()); setGuideStep(null); home(); return; }
    setReviewer(true); setScreen("hubMap");
    if (!guideIntroduced.current) { guideIntroduced.current = true; setGuideStep(0); }
  }
  function selectReviewMoment(moment: number) {
    if (!reviewerActive || moment < 1 || moment > 7) return;
    setReviewEntries(entries => ({ ...entries, [mission.id]: { ...emptyMission(), ...entries[mission.id], moment } }));
    setReviewVisited(visited => ({ ...visited, [mission.id]: Array.from(new Set([...(visited[mission.id] ?? []), moment])) }));
    setStepError("");
  }
  function openMission(id: string) {
    if (reviewerActive) {
      if (!ovaMissions.some(m => m.id === id)) return;
      setReviewMissionId(id); setReviewEntries(entries => entries[id] ? entries : ({ ...entries, [id]: emptyMission() }));
      setReviewVisited(visited => ({ ...visited, [id]: Array.from(new Set([...(visited[id] ?? []), reviewEntries[id]?.moment ?? 1])) }));
      setStepError(""); setScreen("mission"); setGuideStep(step => step === 2 ? 3 : step); return;
    }
    if (!game.admitted || game.conflict || missionStatus(progress, id) === "locked") return;
    setStepError("");
    if (progress.missions[id]?.completed) { setReviewId(id); setScreen("journal"); return; }
    const voice = progress.voicePreference ?? "none";
    game.update(patchMission({ ...progress, voicePreference: voice }, id, { voice })); game.setMessage(""); setScreen("mission");
  }
  function openChallenges(id?: string) { setExtraId(id); setScreen(id ? "challenge" : "challenges"); }
  function openFinale() { if (!game.admitted || (!reviewerActive && !grandFinalUnlocked(progress))) return; if (!reviewerActive) game.markFinaleSeen(); setScreen("finale"); }
  function update(patch: Partial<MissionProgress>) {
    if (settings.effects && settings.visualMode !== "calm" && (patch.initialChoice || patch.finalChoice)) ovaEffect("decision");
    setStepError(""); if (reviewerActive) { setReviewEntries(entries => ({ ...entries, [mission.id]: { ...emptyMission(), ...entries[mission.id], ...patch } })); return; } game.update(patchMission(progress, mission.id, patch));
  }
  async function advance() {
    if (reviewerActive) { if (entry.moment < 7) selectReviewMoment(entry.moment + 1); else { setCelebrated(mission.id); setScreen("celebration"); } return; }
    const error = nextMomentError(mission.id, entry); if (error) { setStepError(error); const target = document.querySelector<HTMLElement>(entry.moment === 2 ? '[name="initial-choice"]' : entry.moment === 6 && !entry.finalChoice ? '[name="final-choice"]' : '.game-dialogue textarea, .game-dialogue input'); target?.focus(); target?.scrollIntoView({ block: "center", behavior: "auto" }); return; }
    if (advancing.current) return;
    game.setMessage(""); if (settings.effects && settings.visualMode !== "calm") ovaEffect("click");
    if (entry.moment < 7) { update({ moment: entry.moment + 1 }); return; }
    advancing.current = true;
    const completed = patchMission(progress, mission.id, { completed: true }); completed.missionId = continuingMission(completed);
    const finalCompletion = !grandFinalUnlocked(progress) && grandFinalUnlocked(completed);
    try { await game.complete(completed, mission.id); setCelebrated(mission.id); setScreen(finalCompletion ? "finale" : "celebration"); }
    catch { setCelebrated(mission.id); setScreen(finalCompletion ? "finale" : "celebration"); /* The storage warning remains visible. */ } finally { advancing.current = false; }
  }
  useAdventureHistory({ screen, id: screen === "mission" ? mission.id : screen === "challenge" ? extraId : screen === "journal" ? reviewId : screen === "celebration" ? celebrated : undefined }, view => {
    setSettingsOpen(false); setStepError("");
    if (!game.admitted || game.conflict) { setScreen("hubMap"); return { screen: "hubMap" }; }
    if (reviewerActive) {
      if (view.screen === "finale") { setScreen("finale"); return { screen: "finale" }; }
      if (view.screen === "mission" || view.screen === "celebration") {
        if (!view.id || !ovaMissions.some(m => m.id === view.id)) { home(); return { screen: "hubMap" }; }
        setReviewMissionId(view.id); if (view.screen === "celebration") setCelebrated(view.id);
        setScreen(view.screen); return { screen: view.screen, id: view.id };
      }
      if (view.screen === "challenge") { if (!challenges.some(c => c.id === view.id)) { setScreen("challenges"); return { screen: "challenges" }; } setExtraId(view.id); }
      setScreen(view.screen); return { screen: view.screen, ...(view.id ? { id: view.id } : {}) };
    }
    if (view.screen === "finale") { if (!grandFinalUnlocked(progress)) { setScreen("hubMap"); return { screen: "hubMap" }; } setScreen("finale"); return { screen: "finale" }; }
    if (screen === "finale" && view.screen === "mission") { setScreen("hubMap"); return { screen: "hubMap" }; }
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
  }, teacherPreview);
  return <OvaInstallPromptProvider enabled={Boolean(tools)}><PlayerName.Provider value={game.playerName}><OvaGameShell settings={settings} root={root} onAuthors={() => setAuthorsOpen(true)}>
    <header className="game-hud"><span className="game-brand"><OvaImage src={installedMedia.global_logo.url} alt="Guardianes Digitales: cada decisión cuenta" className="game-brand-logo" sizes="152px" eager /></span><span className="game-location">{screen === "mission" ? `Misión ${Number(mission.id.slice(1))} · ${mission.territory}` : screen === "challenge" ? `Desafío · ${challenges.find(c => c.id === extraId)?.title ?? "Ciudad Conecta"}` : screen === "journal" ? "Mi recorrido" : screen === "finale" ? "Gran final" : screen === "celebration" ? "Misión completada" : ""}</span><nav aria-label="Menú de aventura"><button aria-current={screen === "hubMap" && !settingsOpen ? "page" : undefined} onClick={home} data-review-target="map-button"><Map size={20} aria-hidden="true" />Mapa</button><button disabled={!game.admitted} aria-current={["missions", "mission", "journal", "celebration", "finale"].includes(screen) && !settingsOpen ? "page" : undefined} onClick={() => { setSettingsOpen(false); setScreen("missions"); }}><BookOpen size={20} aria-hidden="true" />Misiones</button><button disabled={!game.admitted} aria-current={["challenges", "challenge"].includes(screen) && !settingsOpen ? "page" : undefined} onClick={() => { setSettingsOpen(false); openChallenges(); }}><Gamepad2 size={20} aria-hidden="true" />Desafíos</button><button data-visit-target="settings" aria-expanded={settingsOpen} aria-current={settingsOpen ? "page" : undefined} onClick={() => setSettingsOpen(!settingsOpen)}><Settings size={20} aria-hidden="true" />Ajustes</button><button className="fullscreen-control" aria-label={fullscreen.fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} title={fullscreen.fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} onClick={() => { if (fullscreen.fullscreen) fullscreen.exit(); else fullscreen.enter(); }}>{fullscreen.fullscreen ? <Minimize size={21} aria-hidden="true" /> : <Maximize size={21} aria-hidden="true" />}</button></nav></header>
    {settingsOpen ? <OvaSettings value={settings} onChange={changeSettings} onClose={() => setSettingsOpen(false)} onAuthors={() => setAuthorsOpen(true)} standalone={Boolean(tools)} flush={game.flushLocal} tools={tools} /> : null}
    {authorsOpen ? <OvaAuthors onClose={() => setAuthorsOpen(false)} /> : null}
    <div className="game-save-line" role="status"><span>✦ {challengeTotal(game.demo ? (game.save.challenges ?? emptyChallenges()).best : (game.save.challenges ?? emptyChallenges()).confirmed)} Puntos de desafío{game.save.challenges?.pending.length ? " · puntos pendientes" : ""}</span><span>{game.standalone ? <span>{game.admitted ? game.syncStatus || "Guardando aventura…" : null}</span> : game.demo ? <>Demo — <span>{game.storageStatus === "guardado en este dispositivo" ? "Guardado local" : game.storageStatus}</span></> : game.session ? <>Aula · {game.session.label} — <span>{game.admitted ? game.syncStatus || game.storageStatus : "abre tu aventura"}</span></> : "Aventura de aula"}</span>{game.save.pending.length ? <button disabled={game.syncStatus === "sincronizando misión"} onClick={() => void game.sync()}>Reintentar sincronización</button> : null}</div>
    <div id="ova-visit-controls" />
    {game.demo && game.admitted ? <div className="reviewer-toolbar" aria-label={game.standalone ? "Herramientas de exploración" : "Herramientas de demostración"}><button type="button" data-review-target="review-toggle" className={reviewerActive ? "reviewer-toggle active" : "reviewer-toggle"} aria-pressed={reviewerActive} onClick={toggleReviewer}><span>Exploración libre</span><small>{reviewerActive ? "Modo revisor activo · Desactivar" : "Recorre todas las misiones sin restricciones"}</small></button>{reviewerActive && !teacherPreview ? <><span className="reviewer-badge">MODO REVISOR ACTIVO</span><button type="button" onClick={() => setGuideStep(0)}>Guía de Bit</button><button type="button" onClick={openFinale}>Ver final del videojuego</button></> : null}</div> : null}
    {game.storageStatus === "no se pudo guardar en este dispositivo" ? <button className="game-notice" onClick={() => void game.retryStorage()}>Reintentar guardado local</button> : null}
    {fullscreen.notice ? <p className="game-notice" role="status">{fullscreen.notice}</p> : null}{game.message ? <p className="game-notice" role="status">{game.message}</p> : null}
    {screen === "finale" ? <OvaGrandFinal name={game.session?.mode === "anonymous" ? "" : game.playerName} onMap={home} onAuthors={() => setAuthorsOpen(true)} preview={reviewerActive} /> : screen === "hubMap" ? <OvaHome game={previewGame} presentation={teacherPreview} onMission={openMission} onChallenge={openChallenges} onFinale={openFinale} reviewer={reviewerActive} /> : screen === "missions" ? <MissionLibrary progress={progress} reviewer={reviewerActive} onEnter={openMission} onChallenge={openChallenges} /> : screen === "challenges" || screen === "challenge" ? <OvaChallenges game={reviewGame} reviewer={reviewerActive} initialId={extraId} onSelect={openChallenges} onLeave={home} /> : screen === "mission" ? <main className="game-mission" data-territory={mission.id} data-moment={entry.moment} key={`${mission.id}-${entry.moment}`}><OvaStageHeader mission={mission} moment={entry.moment} reviewer={reviewerActive} onSelectMoment={selectReviewMoment} visited={reviewVisited[mission.id] ?? []} />{entry.moment >= 4 ? <OvaStageAtmosphere mission={mission} moment={entry.moment} /> : null}{entry.moment === 1 ? <OvaCoach id={`mission-${mission.id}`} scope={game.demo ? "demo" : `real-${game.save.participantId}`}><p>Explora siete pasos. Lee o escucha y usa Continuar. Desde Mapa puedes salir y retomar el paso guardado en este equipo.</p></OvaCoach> : null}<div className={`game-scene-grid ${entry.moment >= 4 ? "game-scene-wide" : ""}`}><div className="game-scene-art"><OvaStageScene mission={mission} entry={entry} /><span className="game-scene-coordinate" aria-hidden="true">CIUDAD CONECTA / {mission.route}</span></div><div className="game-dialogue"><OvaMoment mission={mission} entry={entry} update={update} onContinue={() => void advance()} error={stepError} />{stepError ? <p id="mission-step-error" className="activity-error" role="alert">{stepError}</p> : null}</div>{entry.moment >= 4 ? <OvaCompanionPanel mission={mission} entry={entry} onHint={() => update({ hints: Array.from(new Set([...(entry.hints ?? []), entry.moment])) })} /> : null}{entry.moment === 2 ? <InitialConsequence mission={mission} entry={entry} /> : null}</div><footer className="game-mission-footer">{entry.moment < 4 ? <OvaBit mission={mission} moment={entry.moment} entry={entry} onHint={() => update({ hints: Array.from(new Set([...(entry.hints ?? []), entry.moment])) })} /> : null}{entry.moment !== 4 ? <Button className="game-primary" disabled={entry.completed && !reviewerActive} onClick={() => void advance()}>{entry.moment === 7 ? reviewerActive ? "Ver cierre de misión" : "Completar misión" : "Continuar"}<span aria-hidden="true"> →</span></Button> : null}</footer><OvaMissionMaterials mission={mission} moment={entry.moment} /></main> : screen === "celebration" ? <MissionCelebration id={celebrated} entry={reviewerActive ? (reviewEntries[celebrated] ?? emptyMission()) : progress.missions[celebrated]} preview={reviewerActive} onMap={home} onReview={() => { setReviewId(celebrated); setScreen("journal"); }} /> : <main className="game-journal"><h1 tabIndex={-1}>Mi recorrido por Ciudad Conecta</h1><p>Estas son tus decisiones y propuestas. Puedes repasarlas; quedan conservadas como las escribiste.</p><nav aria-label="Misiones para repasar">{ovaMissions.filter(m => progress.missions[m.id]?.completed).map(m => <button key={m.id} onClick={() => setReviewId(m.id)} aria-pressed={reviewId === m.id}>{m.territory}</button>)}</nav>{progress.missions[reviewId]?.completed ? <MissionReview key={reviewId} id={reviewId} entry={progress.missions[reviewId]} /> : <p>Aquí aparecerán tus misiones completadas.</p>}<Button onClick={home}>Volver al mapa</Button></main>}
    {reviewerActive ? <OvaReviewerGuide step={guideStep} screen={screen} onStart={() => setGuideStep(1)} onDismiss={() => setGuideStep(null)} onNext={() => setGuideStep(step => step === null ? 0 : Math.min(step + 1, 7))} onPrevious={() => setGuideStep(step => step === null ? 0 : Math.max(step - 1, 0))} /> : null}
    {game.demo && game.admitted && isMauricioBuitrago(game.playerName) ? <OvaMauricioGuide key={game.playerName} screen={screen} moment={entry.moment} missionId={mission.id} preview={teacherPreview} hasDecision={Boolean(entry.initialChoice)} navigate={guideNavigate} restore={restoreGuideView} onSettings={() => setSettingsOpen(true)} onAuthors={() => setAuthorsOpen(true)} /> : null}
  </OvaGameShell></PlayerName.Provider></OvaInstallPromptProvider>;
}
