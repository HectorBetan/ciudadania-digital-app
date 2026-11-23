"use client";
import React from "react";
import { DurableDemoStore } from "@/lib/ova-demo/database";
import { syncDemo } from "@/lib/ova-demo/sync";
import { OvaAdventure } from "./OvaAdventure";
import { OvaNavigation } from "./OvaNavigation";
import { useOvaController } from "./useOvaController";
import { OvaDemoTools } from "./OvaDemoTools";
import { OvaNativeLifecycle } from "./OvaNativeLifecycle";

export function OvaStandalonePlayer() {
  const [store] = React.useState(() => new DurableDemoStore());
  const game = useOvaController({ kind: "demo", store });
  const [sync, setSync] = React.useState("");
  React.useEffect(() => {
    if (!game.ready) return;
    let alive = true; let busy = false;
    const run = async () => {
      if (!alive || busy || document.visibilityState === "hidden") return;
      busy = true;
      try {
        const { configuredCloud } = await import("@/lib/ova-demo/cloud");
        const cloud = configuredCloud();
        if (cloud) await syncDemo(store.db, cloud, text => { if (alive) setSync(text); });
      } catch { if (alive) setSync("Tu aventura sigue en este equipo. La copia remota no está disponible."); }
      finally { busy = false; }
    };
    const interval = setInterval(() => void run(), 15_000);
    const wake = () => { void run(); };
    window.addEventListener("online", wake); window.addEventListener("focus", wake); document.addEventListener("visibilitychange", wake);
    void run();
    return () => { alive = false; clearInterval(interval); window.removeEventListener("online", wake); window.removeEventListener("focus", wake); document.removeEventListener("visibilitychange", wake); };
  }, [game.ready, store]);
  return <OvaNavigation standalone><OvaNativeLifecycle flush={game.flushLocal} /><OvaAdventure game={game} tools={<OvaDemoTools game={game} store={store} sync={sync} />} /></OvaNavigation>;
}
