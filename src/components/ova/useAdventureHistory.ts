"use client";
import React from "react";
import type { GameScreen } from "@/lib/ova/gameState";
export type AdventureLocation = { screen: GameScreen; id?: string };
const hashFor = (view: AdventureLocation) => `#${view.screen}${view.id ? `/${encodeURIComponent(view.id)}` : ""}`;
const screens: GameScreen[] = ["hubMap", "missions", "mission", "challenges", "challenge", "journal", "celebration", "finale"];
/** Only view IDs enter history. Names, answers, recovery codes and tokens never do. */
export function useAdventureHistory(view: AdventureLocation, restore: (view: AdventureLocation) => AdventureLocation, transient = false) {
  const last = React.useRef("#hubMap");
  const wasTransient = React.useRef(false);
  const restoreRef = React.useRef(restore); restoreRef.current = restore;
  React.useEffect(() => {
    // A refresh deliberately returns to the hub, while saved mission progress survives.
    history.replaceState(history.state, "", `${location.pathname}${location.search}#hubMap`);
    last.current = "#hubMap";
    // One same-URL entry absorbs an accidental Back from the first map view.
    // Mark it so reloads do not grow the stack; a second Back remains available.
    if (!history.state?._ovaHubEntry) {
      const state = history.state && typeof history.state === "object" ? history.state : {};
      history.pushState({ ...state, _ovaHubEntry: true }, "", `${location.pathname}${location.search}#hubMap`);
    }
    const pop = () => {
      const [screen, rawId] = location.hash.slice(1).split("/");
      let id: string | undefined;
      try { id = rawId ? decodeURIComponent(rawId) : undefined; } catch { /* Invalid view is sent to hub. */ }
      const next = restoreRef.current({ screen: screens.includes(screen as GameScreen) ? screen as GameScreen : "hubMap", id });
      last.current = hashFor(next);
      if (location.hash !== last.current) history.replaceState(history.state, "", `${location.pathname}${location.search}${last.current}`);
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const nextHash = hashFor(view);
  React.useEffect(() => {
    const next = nextHash;
    const replace = transient || wasTransient.current;
    wasTransient.current = transient;
    if (next === last.current) return;
    last.current = next;
    // The teacher's temporary views must not become normal mission history entries.
    if (replace) history.replaceState(history.state, "", `${location.pathname}${location.search}${next}`);
    else history.pushState(history.state, "", `${location.pathname}${location.search}${next}`);
  }, [nextHash, transient]);
}
