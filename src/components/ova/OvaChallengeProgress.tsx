import type { Challenge, ChallengeState } from "@/lib/ova/challenges";
import { circuitTarget } from "@/lib/ova/challenges";
import { lockTarget } from "@/lib/ova/bonusChallenges";
import { OvaGameIcon } from "./OvaGameArt";

/** Board feedback only: rewards are still computed by the shared replay engine. */
export function OvaChallengeProgress({ challenge: c, state: s }: { challenge: Challenge; state: ChallengeState }) {
  const [value, total, label] = c.kind === "explore" ? [s.collected.filter(i => c.map!.join("")[i] === "*").length, c.clues.length, "fragmentos"] :
    c.kind === "memory" ? [s.matched.length / 2, 6, "parejas"] :
    c.kind === "words" ? [s.words.length, 3, "pistas"] :
    c.kind === "circuit" ? [s.rotations.filter((n,i) => n === circuitTarget[i]).length, 6, "enlaces"] :
    c.kind === "mosaic" ? [s.board.filter((n,i) => n === i).length, 6, "piezas en su lugar"] :
    c.kind === "echo" ? [s.round, 3, "señales completas"] :
    c.kind === "inspect" ? [s.matched.length, 3, "cambios"] :
    c.kind === "locks" ? [s.board.filter((n,i) => n === lockTarget[i]).length, 5, "faros alineados"] :
    c.kind === "bridge" ? [s.board.filter(n => n >= 0).length, 6, "piezas colocadas"] : [s.board.length, 6, "estaciones"];
  return <div className="challenge-progress"><OvaGameIcon name="compass" /><span role="status">{value} de {total} {label}</span><progress aria-label={`Objetivo: ${label}`} value={Number(value)} max={Number(total)} /></div>;
}
