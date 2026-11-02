import { challengeById, circuitTarget, memoryCards, replayChallenge, wordPaths } from "../../src/lib/ova/challenges";
export function solveChallenge(id: string, collectBonus = true): number[] {
  const c = challengeById(id);
  const bonus: Record<string, number[]> = { mosaico: [0,2,1,2,4,5], resonancia: [0,2,1,3,0,2,0,3,1], archivo:[0,2,4], cerraduras:[0,2,4], pasarelas:[4,6,0,7,5,7,1,8,2,8,3,8], trazado:[3,4,1,2,5] };
  if (bonus[id]) return bonus[id];
  if (c.kind === "memory") return [0, 1, 2, 3, 4, 5].flatMap(value => memoryCards.flatMap((n, i) => n === value ? [i] : []));
  if (c.kind === "words") return wordPaths.flat();
  if (c.kind === "circuit") return [1, 2, 0, 3, 1, 2].flatMap((n, i) => Array((circuitTarget[i] - n + 4) % 4).fill(i));
  const tiles = c.map!.join(""); let events: number[] = [];
  const targets = ["K", ...(collectBonus ? ["+"] : []), "*", "E"].flatMap(tile => [...tiles].flatMap((t, i) => t === tile ? [i] : []));
  for (const target of targets) {
    const state = replayChallenge(id, events); if (state.collected.includes(target) || state.position === target || state.finished) continue;
    const queue = [{ at: state.position, path: [] as number[] }]; const seen = new Set([state.position]); let found = false;
    while (queue.length) {
      const { at, path } = queue.shift()!;
      if (at === target) { events = [...events, ...path]; found = true; break; }
      for (const next of [at - 7, at + 7, at - 1, at + 1]) {
        if (next < 0 || next >= tiles.length || seen.has(next) || (!collectBonus && tiles[next] === "+") || Math.abs(next % 7 - at % 7) + Math.abs(Math.floor(next / 7) - Math.floor(at / 7)) !== 1 || tiles[next] === "#" || (tiles[next] === "D" && !state.collected.some(i => tiles[i] === "K"))) continue;
        seen.add(next); queue.push({ at: next, path: [...path, next] });
      }
    }
    if (!found) throw new Error(`No path for ${id}:${target}`);
  }
  return events;
}
