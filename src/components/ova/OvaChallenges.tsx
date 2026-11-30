"use client";
import React from "react";
import { AudioLines, ChevronDown, Compass, FileSearch, Gamepad2, Grid2X2, Heart, Lightbulb, Link2, LockKeyhole, RefreshCw, Route, Search, type LucideIcon } from "lucide-react";
import { challenges, challengeById, challengeUnlocked, circuitTarget, emptyChallenges, memoryCards, replayChallenge, wordGrid, wordPaths, type Challenge, type ChallengeDraft } from "@/lib/ova/challenges";
import { challengeGuideSteps } from "@/lib/ova/challengeGuides";
import { ovaBackdrop } from "@/lib/ova/responsiveMedia";
import { installedMedia } from "@/lib/ova/assets";
import { ovaMissions } from "@/lib/ova/catalog";
import { OvaCoach } from "./OvaCoach";
import { OvaBonusBoard } from "./OvaBonusBoard";
import { OvaGameIcon, OvaLantern, OvaSignalDial } from "./OvaGameArt";
import { OvaModal } from "./OvaModal";
import { OvaChallengeProgress } from "./OvaChallengeProgress";
import { OvaImage } from "./OvaImage";
import type { OvaGameController } from "./useOvaController";
import { OvaImportedActivities } from "./OvaImportedActivities";
import "./challenges.css";
import "./challenge-polish.css";

const emptyDraft: ChallengeDraft = { events: [], status: "playing" };
const challengeKinds: Record<Challenge["kind"], { label: string; icon: LucideIcon }> = {
  explore: { label: "Exploración", icon: Compass }, memory: { label: "Memoria", icon: Heart },
  words: { label: "Pistas", icon: Search }, circuit: { label: "Circuito", icon: RefreshCw },
  mosaic: { label: "Mosaico", icon: Grid2X2 }, echo: { label: "Secuencia", icon: AudioLines },
  inspect: { label: "Investigación", icon: FileSearch }, locks: { label: "Faros", icon: LockKeyhole },
  bridge: { label: "Puente", icon: Link2 }, trail: { label: "Ruta", icon: Route },
};

/** The simplified route uses the same legal steps as keyboard movement. */
export function accessiblePath(tiles: string, start: number, target: number, hasKey: boolean): number[] | null {
  const queue: { at: number; steps: number[] }[] = [{ at: start, steps: [] }]; const visited = new Set([start]);
  while (queue.length) {
    const { at, steps } = queue.shift()!; if (at === target) return steps;
    for (const next of [at - 7, at + 7, at - 1, at + 1]) {
      if (next < 0 || next >= tiles.length || visited.has(next) || Math.abs(next % 7 - at % 7) + Math.abs(Math.floor(next / 7) - Math.floor(at / 7)) !== 1 || tiles[next] === "#" || (tiles[next] === "D" && !hasKey)) continue;
      visited.add(next); queue.push({ at: next, steps: [...steps, next] });
    }
  }
  return null;
}
export function OvaChallenges({ game, onLeave, initialId, onSelect, reviewer = false }: { game: OvaGameController; onLeave: () => void; initialId?: string; onSelect: (id?: string) => void; reviewer?: boolean }) {
  const selected = initialId ?? null;
  const setSelected = (id: string | null) => onSelect(id ?? undefined);
  const [simple, setSimple] = React.useState(false); const [note, setNote] = React.useState("");
  const [guideOpen, setGuideOpen] = React.useState(false);
  const [restartConfirm, setRestartConfirm] = React.useState(false);
  const rewardHeading = React.useRef<HTMLHeadingElement>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const book = game.save.challenges ?? emptyChallenges();
  React.useEffect(() => { heading.current?.focus(); }, [selected]);
  const c = selected ? challengeById(selected) : null;
  const draft: ChallengeDraft = (selected && book.drafts[selected]) || emptyDraft;
  const state = React.useMemo(() => selected ? replayChallenge(selected, draft.events) : null, [selected, draft.events]);
  React.useEffect(() => { if (state?.finished) rewardHeading.current?.focus(); }, [state?.finished]);
  React.useEffect(() => { setNote(""); setGuideOpen(false); setRestartConfirm(false); }, [selected]);
  const closeGuide = () => { setGuideOpen(false); setRestartConfirm(false); };
  React.useEffect(() => {
    if (selected) return;
    const closeOutside = (event: PointerEvent) => {
      document.querySelectorAll<HTMLDetailsElement>(".challenge-locked-group[open]").forEach(group => {
        if (!group.contains(event.target as Node)) group.open = false;
      });
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [selected]);
  function act(events: number[]) {
    if (!c || state?.finished) return;
    try { const next = [...draft.events, ...events]; const value = replayChallenge(c.id, next); game.updateChallenge(c.id, { events: next, status: value.finished ? "success" : "playing" }); setNote(value.message || (c.kind === "words" && value.open.length === 0 && value.words.length === state?.words.length ? "Esos extremos no forman una pista todavía. Puedes probar otra pareja." : c.kind === "memory" && value.open.length === 2 ? "Observa las dos señales. Elige otra carta para seguir explorando." : "")); }
    catch (e) { setNote(e instanceof Error ? e.message : "Prueba otro camino."); }
  }
  function leave() { if (c && !state?.finished && draft.events.length) game.updateChallenge(c.id, { ...draft, status: "abandoned" }); onLeave(); }
  return <main className={`challenge-room ${c ? "challenge-playing" : "challenge-catalog"}`}><header><p className="game-kicker">Explorar por gusto</p><h1 ref={heading} tabIndex={-1}>{c?.title ?? "Sala de Desafíos"}</h1><p>Retos opcionales · Tu historia continúa a tu propio ritmo.</p>{!state?.finished ? <button className="challenge-leave" onClick={leave}>Volver al mapa</button> : null}</header>
    {book.pending.length ? <div className="game-notice" role="status">{game.pointsStatus || "Puntos pendientes de sincronizar"} <button onClick={() => void game.sync()}>Reintentar puntos</button></div> : null}
    {!c ? <><p>Tu historia y tus insignias de misión no dependen de estos retos. Explora a tu ritmo, sin cronómetro y sin perder puntos por pedir ayuda.</p>{ovaMissions.map(m => {
      const unlocked = reviewer || challengeUnlocked(m.id, game.save.progress.missions);
      const cards = <div className="challenge-library">{challenges.filter(item => item.missionId === m.id).map((item, index) => {
        const result = game.demo ? book.best[item.id] : book.confirmed[item.id];
        const { label, icon: Icon } = challengeKinds[item.kind];
        return <article key={item.id} data-kind={item.kind} data-variant={index}><div className="challenge-card-art"><OvaImage src={installedMedia[`${item.missionId.toLowerCase()}_cover`].url} alt="" /><span className="challenge-kind-badge"><Icon size={18} aria-hidden="true" />{label}</span></div><div className="challenge-card-content"><p className="challenge-card-meta">{item.missionId} · Extra voluntario</p><h3>{item.title}</h3><p>{item.objective}</p><p>{result ? `${result.score}/100 · ${result.badge}` : unlocked ? "Hasta 100 puntos · ayudas sin penalización" : "Se abre junto con su misión"}</p><button disabled={!unlocked} onClick={() => { setSelected(item.id); setNote(""); }}>{book.drafts[item.id]?.events.length ? "Volver al reto" : "Explorar reto"}</button></div></article>;
      })}</div>;
      return <section className="challenge-mission-group" key={m.id}><h2>Misión {Number(m.id.slice(1))} · {m.territory}</h2>{unlocked ? cards : <details className="challenge-locked-group" onKeyDown={event => { if (event.key === "Escape" && event.currentTarget.open) { event.preventDefault(); event.currentTarget.open = false; event.currentTarget.querySelector("summary")?.focus(); } }}><summary><LockKeyhole size={20} aria-hidden="true" /><span>Completa la misión {Number(m.id.slice(1)) - 1} para abrir estos dos desafíos.</span><span className="challenge-locked-action">Ver detalles <ChevronDown size={18} aria-hidden="true" /></span></summary>{cards}</details>}</section>;
    })}<p>{game.standalone ? "Tus mejores resultados se conservan con tu aventura." : game.demo ? "Las marcas de práctica se conservan en este equipo y no participan en el ranking oficial." : "Tus mejores resultados se guardan en este equipo y se confirman con tu sesión de aula cuando hay conexión."} Aquí no se muestra tu posición.</p></> : state ? <>
      <p className="challenge-objective">{c.objective}</p>
      {state.finished ? <section className="challenge-reward" role="status"><OvaLantern alt="Farol de Ciudad Conecta" className="challenge-trophy" size={130} /><h2 ref={rewardHeading} tabIndex={-1}>¡Un descubrimiento para la ciudad!</h2><p>{c.badge}</p><p>{state.score} puntos en este intento: {c.kind === "explore" ? `${80} por completar + ${state.score - 80} por destellos opcionales` : "100 por completar el objetivo"}.</p><p>{game.standalone ? "Resultado de tu aventura." : game.demo ? "Marca local de práctica." : book.confirmed[c.id] ? `${book.confirmed[c.id].score} puntos confirmados para este reto.` : "Puntos pendientes de validar en la nube."} Rejugar conserva tu mejor resultado; no suma otra vez el reto.</p><button className="reward-map" onClick={onLeave}>Volver al mapa</button><button onClick={() => game.updateChallenge(c.id, { events: [], status: "playing" })}>Volver a explorar</button></section> : <>
        <div className="challenge-console"><OvaChallengeProgress challenge={c} state={state} /><div className="challenge-controls"><label><input type="checkbox" checked={simple} onChange={e => setSimple(e.target.checked)} /><Lightbulb size={18} aria-hidden="true" /><span>Pistas y controles de Bit</span></label><button onClick={() => setGuideOpen(true)}><Gamepad2 size={20} aria-hidden="true" />Cómo jugar</button></div></div>
        {guideOpen ? <OvaModal title={`Cómo jugar · ${c.title}`} onClose={closeGuide}><p className="challenge-guide-objective"><strong>Objetivo:</strong> {c.objective}</p><ol className="challenge-guide-steps">{challengeGuideSteps[c.kind].map(step => <li key={step}>{step}</li>)}</ol><p className="challenge-help">Puedes tocar los controles o usar Tab y Enter. No hay límite de tiempo ni pierdes puntos por activar pistas. Puedes volver al mapa y retomar este intento en este equipo.</p>{restartConfirm ? <div className="activity-error"><p>Se reiniciará este intento. Tu mejor marca se conserva.</p><button onClick={() => { game.updateChallenge(c.id, { events: [], status: "playing" }); setNote("Nuevo intento. Tu mejor marca se conserva."); closeGuide(); }}>Confirmar reinicio</button><button onClick={() => setRestartConfirm(false)}>Conservar intento</button></div> : <div className="challenge-guide-actions"><button onClick={() => setRestartConfirm(true)}>Reiniciar intento</button><button className="challenge-guide-return" onClick={closeGuide}>Volver al desafío</button></div>}</OvaModal> : null}
        <div className={`challenge-playfield playfield-${c.kind}`} style={{ "--territory-art": `url(${ovaBackdrop(installedMedia[`${c.missionId.toLowerCase()}_cover`].url)})` } as React.CSSProperties}>
        {note ? <p className="challenge-feedback" role="status">{note}</p> : null}
        {c.kind === "explore" ? (() => { const tiles = c.map!.join(""); const key = state.collected.some(i => tiles[i] === "K"); return <>
          <div className="challenge-explore-layout"><div className="challenge-landscape" style={{ backgroundImage: `linear-gradient(#102a4360,#102a4380),url(${ovaBackdrop(installedMedia[`${c.missionId.toLowerCase()}_cover`].url)})` }}>
            <div className="challenge-grid" role="group" aria-label="Tablero de exploración" tabIndex={0} onKeyDown={e => { const delta: Record<string, number> = { ArrowUp: -7, w: -7, ArrowDown: 7, s: 7, ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }; if (delta[e.key.length === 1 ? e.key.toLowerCase() : e.key] !== undefined) { e.preventDefault(); act([state.position + delta[e.key.length === 1 ? e.key.toLowerCase() : e.key]]); } }}>
              {[...tiles].map((tile, i) => <button key={i} className={`tile tile-${tile === "#" ? "wall" : tile === "E" ? "exit" : tile === "D" ? "gate" : "floor"}`} aria-label={`Fila ${Math.floor(i / 7) + 1}, columna ${i % 7 + 1}: ${i === state.position ? "Bit" : tile === "#" ? "muro" : state.collected.includes(i) ? "camino explorado" : tile === "*" ? "fragmento" : tile === "+" ? "destello extra" : tile === "K" ? "llave simbólica" : tile === "D" ? "puerta" : tile === "E" ? "portal de salida" : "camino"}`} disabled={tile === "#"} onClick={() => act([i])}>{i === state.position ? <OvaImage src={installedMedia.s01_portrait_bit.url} alt="Bit" /> : state.collected.includes(i) ? <span aria-hidden="true">·</span> : tile === "*" ? <OvaLantern className="collectible-sprite" size={48} /> : <span aria-hidden="true">{tile === "+" ? <OvaGameIcon name="spark" /> : tile === "K" ? <OvaGameIcon name="key" /> : tile === "E" ? <OvaGameIcon name="portal" /> : tile === "D" ? <OvaGameIcon name={key ? "check" : "lock"} /> : null}</span>}</button>)}
            </div>
          </div>
          <div className="challenge-pad" role="group" aria-label="Controles de movimiento">{([[-7, "↑", "Subir"], [-1, "←", "Izquierda"], [7, "↓", "Bajar"], [1, "→", "Derecha"]] as const).map(([delta, symbol, label]) => <button key={delta} aria-label={label} onClick={() => act([state.position + delta])}>{symbol}</button>)}</div></div>
          <p role="status">{state.collected.filter(i => tiles[i] === "*").length} de {c.clues.length} fragmentos · {key ? "Llave encontrada" : "Busca la llave simbólica"}</p>
          {simple ? <nav className="challenge-destinations" aria-label="Destinos accesibles">{[...tiles].map((tile, i) => "*+KE".includes(tile) && !state.collected.includes(i) ? <button key={i} onClick={() => { const path = accessiblePath(tiles, state.position, i, key); if (path) act(path); else setNote("Ese destino necesita otra ruta o una llave."); }}>Ir a {state.collected.includes(i) ? "camino explorado" : tile === "*" ? "fragmento" : tile === "+" ? "destello" : tile === "K" ? "llave" : "salida"} {i + 1}</button> : null)}</nav> : null}
          <ul className="challenge-discoveries">{state.collected.filter(i => tiles[i] === "*").map(i => <li key={i}>{c.clues[[...tiles].slice(0, i + 1).filter(t => t === "*").length - 1]}</li>)}</ul>
        </>; })() : c.kind === "memory" ? <div className="challenge-memory">{memoryCards.map((value, i) => { const shown = simple || state.open.includes(i) || state.matched.includes(i); return <button key={i} className={state.matched.includes(i) ? "matched" : shown ? "revealed" : "covered"} disabled={state.matched.includes(i) || state.open.includes(i)} aria-label={`Carta ${i + 1}${shown ? `: ${c.clues[value]}` : ": descubrir"}`} onClick={() => act([i])}><span aria-hidden="true">{shown ? ["◉", "◇", "✦", "▣", "♡", "☷"][value] : "?"}</span><span>{shown ? c.clues[value] : "Descubrir"}</span></button>; })}</div> : c.kind === "words" ? <><div className="challenge-wordgrid" role="group" aria-label="Sopa de pistas">{wordGrid.join("").split("").map((letter, i) => <button key={i} className={state.words.some(w => { const [a,b]=wordPaths[w]; return a%6===b%6 ? i>=a && i<=b && i%6===a%6 : i>=a && i<=b; }) ? "word-found" : ""} aria-pressed={state.open.includes(i)} aria-label={`${letter}, fila ${Math.floor(i / 6) + 1}, columna ${i % 6 + 1}`} onClick={() => act([i])}>{letter}</button>)}</div><p>Selecciona dos extremos. Puedes probar de nuevo sin perder puntos.</p>{simple ? <div className="challenge-destinations">{wordPaths.map(([a, b], i) => <button key={i} disabled={state.words.includes(i)} onClick={() => act([...(state.open.length ? [state.open[0]] : []), a, b])}>Señalar {['FUENTE', 'FECHA', 'AUTOR'][i]}</button>)}</div> : null}<ul>{state.words.map(i => <li key={i}>{c.clues[i]}</li>)}</ul></> : c.kind === "circuit" ? <div className="challenge-circuit">{state.rotations.map((rotation, i) => <article key={i} className={rotation === circuitTarget[i] ? "connected" : ""}><h3>{c.clues[i]}</h3><p>Marca: {['↑', '→', '↓', '←'][circuitTarget[i]]}</p><button aria-label={`Girar señal ${i + 1}`} onClick={() => act([i])}><OvaSignalDial rotation={rotation} target={circuitTarget[i]} /></button><p>{rotation === circuitTarget[i] ? "Enlace conectado" : simple ? `Gira ${(circuitTarget[i] - rotation + 4) % 4} veces hacia la derecha` : "Gira hasta conectar"}</p></article>)}</div> : <OvaBonusBoard challenge={c} state={state} simple={simple} act={act} />}
        </div>
        <OvaCoach id={`extra-${c.kind}`} scope={game.demo ? "demo" : `real-${game.save.participantId}`}><p>Explora sin prisa. «Cómo jugar» explica este reto; «Pistas y controles de Bit» ofrece apoyo sin restar puntos.</p></OvaCoach>
      </>}
    </> : null}
    {!selected ? <OvaImportedActivities /> : null}
  </main>;
}
