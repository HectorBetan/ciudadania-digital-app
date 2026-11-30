"use client";
import React from "react";
import { DurableDemoStore } from "@/lib/ova-demo/database";
import { syncDemo } from "@/lib/ova-demo/sync";
import { OvaAdventure } from "./OvaAdventure";
import { OvaNavigation } from "./OvaNavigation";
import { useOvaController } from "./useOvaController";
import { OvaDemoTools } from "./OvaDemoTools";
import { OvaNativeLifecycle } from "./OvaNativeLifecycle";
import { OvaVisitPersistence } from "./OvaNavigation";

export function OvaStandalonePlayer() {
  const [store] = React.useState(() => new DurableDemoStore());
  const game = useOvaController({ kind: "standalone", store });
  const { setMessage } = game;
  const visit = React.useMemo(() => ({ read: () => store.readVisit(), write: async (value: Parameters<typeof store.writeVisit>[0]) => {
    try { await store.writeVisit(value); }
    catch (error) { setMessage("No se pudo guardar el punto de la visita. Mantén esta ventana abierta y vuelve a intentarlo."); throw error; }
  } }), [store, setMessage]);
  const [sync, setSync] = React.useState("");
  React.useEffect(() => {
    if (!game.ready || !game.admitted) return;
    let alive = true; let busy = false;
    const run = async () => {
      if (!alive || busy || document.visibilityState === "hidden") return;
      busy = true;
      try {
        const { configuredCloud } = await import("@/lib/ova-demo/cloud");
        const cloud = configuredCloud();
        if (cloud) {
          if (!navigator.onLine) { if (alive) setSync("Guardado en este equipo. Se sincronizará al volver la conexión."); return; }
          await syncDemo(store.db, cloud, text => { if (alive) setSync(text); });
          const session = await store.snapshot(); const queue = await store.db.outbox.get(session.id);
          if (alive && queue?.state === "confirmed" && !queue.dirty) setSync("Guardado y sincronizado.");
        } else if (alive) setSync("Guardado en este equipo. Conexión con la nube pendiente de configurar.");
      } catch { if (alive) setSync("Tu aventura sigue en este equipo. La copia remota no está disponible."); }
      finally { busy = false; }
    };
    const interval = setInterval(() => void run(), 15_000);
    const shortly = setTimeout(() => void run(), 2500);
    const wake = () => { void run(); };
    window.addEventListener("online", wake); window.addEventListener("focus", wake); document.addEventListener("visibilitychange", wake);
    void run();
    return () => { alive = false; clearInterval(interval); clearTimeout(shortly); window.removeEventListener("online", wake); window.removeEventListener("focus", wake); document.removeEventListener("visibilitychange", wake); };
  }, [game.ready, game.admitted, store]);
  React.useEffect(() => { if (game.admitted) setSync("Guardando aventura…"); }, [game.save, game.playerName, game.admitted]);
  return <OvaNavigation standalone><OvaVisitPersistence.Provider value={visit}><OvaNativeLifecycle flush={game.flushLocal} /><OvaAdventure game={{ ...game, syncStatus: sync }} tools={<OvaDemoTools game={game} store={store} sync={sync} />} /></OvaVisitPersistence.Provider></OvaNavigation>;
}
