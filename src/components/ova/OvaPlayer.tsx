"use client";
import { OvaAdventure } from "./OvaAdventure";
import { OvaDemoPlayer } from "./OvaDemoPlayer";
import { useOvaGame } from "./useOvaGame";

/** Existing public entry preserves /ova and /ova/[code]. */
export function OvaPlayer({ code }: { code?: string }) {
  return code ? <ClassroomPlayer code={code} /> : <OvaDemoPlayer />;
}
function ClassroomPlayer({ code }: { code: string }) {
  const game = useOvaGame(code);
  return <OvaAdventure game={game} />;
}
