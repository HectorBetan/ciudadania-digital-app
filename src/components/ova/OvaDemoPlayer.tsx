"use client";
import { legacyDemoStore } from "@/lib/ova-demo/legacyStore";
import { OvaAdventure } from "./OvaAdventure";
import { OvaNavigation } from "./OvaNavigation";
import { useOvaController } from "./useOvaController";

/** Entry with no classroom API, Firebase client or privileged server dependencies. */
export function OvaDemoPlayer({ standalone = false }: { standalone?: boolean }) {
  const game = useOvaController({ kind: "demo", store: legacyDemoStore });
  return <OvaNavigation standalone={standalone}><OvaAdventure game={game} /></OvaNavigation>;
}
