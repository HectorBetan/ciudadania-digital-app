"use client";
import React from "react";
type InstallEvent = Event & { prompt(): Promise<void>; userChoice: Promise<unknown> };
export function InstrumentInstall() {
  const [prompt, setPrompt] = React.useState<InstallEvent | null>(null);
  React.useEffect(() => {
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register("/instrument-sw.js", { updateViaCache: "none" }).catch(() => {});
    const capture = (event: Event) => { event.preventDefault(); setPrompt(event as InstallEvent); };
    window.addEventListener("beforeinstallprompt", capture);
    return () => window.removeEventListener("beforeinstallprompt", capture);
  }, []);
  return prompt ? <button className="platform-link" onClick={async () => { await prompt.prompt(); await prompt.userChoice; setPrompt(null); }}>Instalar instrumento</button> : null;
}
