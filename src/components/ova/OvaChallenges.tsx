"use client";
import React from "react";
import { challenges, challengeById, challengeTotal, challengeUnlocked, circuitTarget, emptyChallenges, memoryCards, replayChallenge, wordGrid, wordPaths, type ChallengeDraft } from "@/lib/ova/challenges";
import { installedMedia } from "@/lib/ova/assets";
import { OvaImage } from "./OvaImage";
import type { useOvaGame } from "./useOvaGame";
import "./challenges.css";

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
export function OvaChallenges({ game, onLeave, initialId }: { game: ReturnType<typeof useOvaGame>; onLeave: () => void; initialId?: string }) {
  const [selected, setSelected] = React.useState<string | null>(initialId ?? null);
  const [simple, setSimple] = React.useState(false); const [note, setNote] = React.useState("");
  const heading = React.useRef<HTMLHeadingElement>(null);
  const book = game.save.challenges ?? emptyChallenges();
  React.useEffect(() => { heading.current?.focus(); }, [selected]);
  const c = selected ? challengeById(selected) : null;
  const draft: ChallengeDraft = (selected && book.drafts[selected]) || { events: [], status: "playing" };
  const state = c ? replayChallenge(c.id, draft.events) : null;
  function act(events: number[]) {
    if (!c || state?.finished) return;
    try { const next = [...draft.events, ...events]; const value = replayChallenge(c.id, next); game.updateChallenge(c.id, { events: next, status: value.finished ? "success" : "playing" }); setNote(c.kind === "words" && value.open.length === 0 && value.words.length === state?.words.length ? "Esos extremos no forman una pista todavía. Puedes probar otra pareja." : c.kind === "memory" && value.open.length === 2 ? "Observa las dos señales. Elige otra carta para seguir explorando." : ""); }
    catch (e) { setNote(e instanceof Error ? e.message : "Prueba otro camino."); }
  }
  function leave() { if (c && !state?.finished) game.updateChallenge(c.id, { ...draft, status: "abandoned" }); onLeave(); }
  const points = game.demo ? challengeTotal(book.best) : challengeTotal(book.confirmed);
  return <main className="challenge-room"><header><p className="game-kicker">Explorar por gusto</p><h1 ref={heading} tabIndex={-1}>{c?.title ?? "Sala de Desafíos"}</h1><p>Retos optativos · {points} Puntos Guardián {game.demo ? "de práctica · no oficiales" : "confirmados en este ciclo"}</p><button className="challenge-leave" onClick={leave}>Seguir aventura</button></header>
    {book.pending.length ? <div className="game-notice" role="status">{game.pointsStatus || "Puntos pendientes de sincronizar"} <button onClick={() => void game.sync()}>Reintentar puntos</button></div> : null}
    {!c ? <><p>Tu historia y tus insignias de misión no dependen de estos retos. Explora a tu ritmo, sin cronómetro y sin perder puntos por pedir ayuda.</p><div className="challenge-library">{challenges.map(item => {
      const unlocked = challengeUnlocked(item.missionId, game.save.progress.missions);
      const result = game.demo ? book.best[item.id] : book.confirmed[item.id];
      return <article key={item.id}><OvaImage src={installedMedia[`${item.missionId.toLowerCase()}_cover`].url} alt="" /><div><p>{item.missionId} · Extra voluntario</p><h2>{item.title}</h2><p>{item.objective}</p><p>{result ? `${result.score}/100 · ${result.badge}` : unlocked ? "Hasta 100 puntos · ayudas sin penalización" : "Se abre junto con su misión"}</p><button disabled={!unlocked} onClick={() => { setSelected(item.id); setNote(""); }}>{book.drafts[item.id] ? "Volver al reto" : "Explorar reto"}</button></div></article>;
    })}</div><p>Las marcas de práctica se conservan en este equipo. El docente decide si muestra una clasificación con alias; aquí no se muestra tu posición.</p></> : state ? <>
      <p className="challenge-objective">{c.objective}</p>
      {state.finished ? <section className="challenge-reward" role="status"><span aria-hidden="true">✦</span><h2>¡Un descubrimiento para la ciudad!</h2><p>{c.badge}</p><p>{state.score} puntos en este intento: {c.kind === "explore" ? `${80} por completar + ${state.score - 80} por destellos opcionales` : "80 por resolver + 20 por reunir todas las piezas"}.</p><p>{game.demo ? "Marca local de práctica." : book.confirmed[c.id] ? `${book.confirmed[c.id].score} puntos confirmados para este reto.` : "Puntos pendientes de validar en la nube."} Rejugar conserva tu mejor resultado; no suma otra vez el reto.</p><button onClick={() => game.updateChallenge(c.id, { events: [], status: "playing" })}>Volver a explorar</button><button onClick={() => setSelected(null)}>Ver otros retos</button><button onClick={onLeave}>Seguir aventura</button></section> : <>
        <div className="challenge-controls"><label><input type="checkbox" checked={simple} onChange={e => setSimple(e.target.checked)} /> Ayuda de Bit / controles simplificados</label><button onClick={() => { game.updateChallenge(c.id, { events: [], status: "playing" }); setNote("Un nuevo intento. Tu mejor marca se conserva."); }}>Reiniciar intento</button></div>
        <p className="challenge-help">{c.kind === "explore" ? "Flechas o WASD para caminar. También puedes pulsar una casilla vecina o usar los botones de dirección. Con ayuda, elige un destino accesible." : "Pulsa las piezas, o usa Tab y Enter. No hay límite de tiempo; la ayuda ofrece los mismos puntos."}</p>
        {c.kind === "explore" ? (() => { const tiles = c.map!.join(""); const key = state.collected.some(i => tiles[i] === "K"); return <>
          <div className="challenge-landscape" style={{ backgroundImage: `linear-gradient(#102a4360,#102a4380),url(${installedMedia[`${c.missionId.toLowerCase()}_cover`].url})` }}>
            <div className="challenge-grid" role="group" aria-label="Tablero de exploración" tabIndex={0} onKeyDown={e => { const delta: Record<string, number> = { ArrowUp: -7, w: -7, ArrowDown: 7, s: 7, ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }; if (delta[e.key] !== undefined) { e.preventDefault(); act([state.position + delta[e.key]]); } }}>
              {[...tiles].map((tile, i) => <button key={i} className={`tile tile-${tile === "#" ? "wall" : tile === "E" ? "exit" : tile === "D" ? "gate" : "floor"}`} aria-label={`Fila ${Math.floor(i / 7) + 1}, columna ${i % 7 + 1}: ${i === state.position ? "Bit" : tile === "#" ? "muro" : tile === "*" ? "fragmento" : tile === "+" ? "destello extra" : tile === "K" ? "llave simbólica" : tile === "D" ? "puerta" : tile === "E" ? "portal de salida" : "camino"}`} disabled={tile === "#"} onClick={() => act([i])}>{i === state.position ? <OvaImage src={installedMedia.s01_portrait_bit.url} alt="Bit" /> : state.collected.includes(i) ? <span aria-hidden="true">·</span> : <span aria-hidden="true">{({ "#": "", "*": "✦", "+": "✧", K: "⚿", D: key ? "▯" : "▣", E: "◎" } as Record<string, string>)[tile] ?? ""}</span>}</button>)}
            </div>
          </div>
          <div className="challenge-pad" aria-label="Controles de movimiento">{([[-7, "↑", "Subir"], [-1, "←", "Izquierda"], [7, "↓", "Bajar"], [1, "→", "Derecha"]] as const).map(([delta, symbol, label]) => <button key={delta} aria-label={label} onClick={() => act([state.position + delta])}>{symbol}</button>)}</div>
          <p role="status">{state.collected.filter(i => tiles[i] === "*").length} de {c.clues.length} fragmentos · {key ? "Llave encontrada" : "Busca la llave simbólica"}</p>
          {simple ? <nav className="challenge-destinations" aria-label="Destinos accesibles">{[...tiles].map((tile, i) => "*+KE".includes(tile) && !state.collected.includes(i) ? <button key={i} onClick={() => { const path = accessiblePath(tiles, state.position, i, key); if (path) act(path); else setNote("Ese destino necesita otra ruta o una llave."); }}>Ir a {tile === "*" ? "fragmento" : tile === "+" ? "destello" : tile === "K" ? "llave" : "salida"} {i + 1}</button> : null)}</nav> : null}
          <ul className="challenge-discoveries">{state.collected.filter(i => tiles[i] === "*").map(i => <li key={i}>{c.clues[[...tiles].slice(0, i + 1).filter(t => t === "*").length - 1]}</li>)}</ul>
        </>; })() : c.kind === "memory" ? <div className="challenge-memory">{memoryCards.map((value, i) => { const shown = simple || state.open.includes(i) || state.matched.includes(i); return <button key={i} className={state.matched.includes(i) ? "matched" : ""} disabled={state.matched.includes(i) || state.open.includes(i)} aria-label={`Carta ${i + 1}${shown ? `: ${c.clues[value]}` : ": descubrir"}`} onClick={() => act([i])}><span aria-hidden="true">{shown ? ["◉", "◇", "✦", "▣", "♡", "☷"][value] : "?"}</span><span>{shown ? c.clues[value] : "Descubrir"}</span></button>; })}</div> : c.kind === "words" ? <><div className="challenge-wordgrid" role="group" aria-label="Sopa de pistas">{wordGrid.join("").split("").map((letter, i) => <button key={i} aria-pressed={state.open.includes(i)} aria-label={`${letter}, fila ${Math.floor(i / 6) + 1}, columna ${i % 6 + 1}`} onClick={() => act([i])}>{letter}</button>)}</div><p>Selecciona dos extremos. Puedes probar de nuevo sin perder puntos.</p>{simple ? <div className="challenge-destinations">{wordPaths.map(([a, b], i) => <button key={i} disabled={state.words.includes(i)} onClick={() => act([...(state.open.length ? [state.open[0]] : []), a, b])}>Señalar {['FUENTE', 'FECHA', 'AUTOR'][i]}</button>)}</div> : null}<ul>{state.words.map(i => <li key={i}>{c.clues[i]}</li>)}</ul></> : <div className="challenge-circuit">{state.rotations.map((rotation, i) => <article key={i}><h3>{c.clues[i]}</h3><p>Marca: {['↑', '→', '↓', '←'][circuitTarget[i]]}</p><button aria-label={`Girar señal ${i + 1}`} onClick={() => act([i])}><span aria-hidden="true">{['↑', '→', '↓', '←'][rotation]}</span></button><p>{rotation === circuitTarget[i] ? "Enlace conectado" : simple ? `Gira ${(circuitTarget[i] - rotation + 4) % 4} veces hacia la derecha` : "Gira hasta conectar"}</p></article>)}</div>}
        {note ? <p className="game-notice" role="status">{note}</p> : null}
      </>}
    </> : null}
  </main>;
}
