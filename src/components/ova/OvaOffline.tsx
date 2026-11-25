"use client";
import React from "react";
import { isNative } from "@/lib/ova-demo/platform";

type InstallEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };
const InstallPromptContext = React.createContext<InstallEvent | null>(null);

export function OvaInstallPromptProvider({ children }: { children: React.ReactNode }) {
  const [install, setInstall] = React.useState<InstallEvent | null>(null);
  React.useEffect(() => {
    if (isNative()) return;
    const prompt = (event: Event) => { event.preventDefault(); setInstall(event as InstallEvent); };
    const installed = () => setInstall(null);
    window.addEventListener("beforeinstallprompt", prompt);
    window.addEventListener("appinstalled", installed);
    return () => { window.removeEventListener("beforeinstallprompt", prompt); window.removeEventListener("appinstalled", installed); };
  }, []);
  return <InstallPromptContext.Provider value={install}>{children}</InstallPromptContext.Provider>;
}
async function verify(worker: ServiceWorker, type = "VERIFY"): Promise<boolean> {
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => { channel.port1.close(); resolve(false); }, 60_000);
    channel.port1.onmessage = event => { clearTimeout(timer); channel.port1.close(); resolve(event.data?.ready === true); };
    worker.postMessage({ type }, [channel.port2]);
  });
}
export function OvaOffline({ flush }: { flush: () => Promise<void> }) {
  const [message, setMessage] = React.useState("Prepara los recursos antes de jugar sin conexión.");
  const [busy, setBusy] = React.useState(false); const [ready, setReady] = React.useState(false);
  const [update, setUpdate] = React.useState<ServiceWorker | null>(null);
  const install = React.useContext(InstallPromptContext);
  const [native, setNative] = React.useState(false);
  React.useEffect(() => {
    if (isNative()) { setNative(true); return; }
    let alive = true;
    async function inspect() {
      if (!("serviceWorker" in navigator)) return;
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration?.active || !alive) return;
      const complete = await verify(registration.active);
      if (alive) { setReady(complete); setMessage(complete ? "Recursos verificados: puedes jugar sin conexión." : "La copia sin conexión está incompleta. Vuelve a prepararla con internet."); setUpdate(registration.waiting); }
    }
    const wake = () => { if (document.visibilityState === "visible") void inspect().catch(() => {}); };
    void inspect().catch(() => {}); document.addEventListener("visibilitychange", wake);
    return () => { alive = false; document.removeEventListener("visibilitychange", wake); };
  }, []);
  async function prepare() {
    setBusy(true); setReady(false); setMessage("Descargando y verificando los recursos. Mantén esta ventana abierta…");
    try {
      if (!("serviceWorker" in navigator)) throw new Error("Este navegador no permite preparar la aplicación sin conexión.");
      await navigator.storage?.persist?.();
      const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
      await registration.update();
      const worker = registration.installing;
      if (worker) await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => { worker.removeEventListener("statechange", check); reject(new Error("La preparación continúa. Reintenta cuando termine la descarga.")); }, 120_000);
        function check() { if (["installed", "activated", "redundant"].includes(worker!.state)) { clearTimeout(timer); worker!.removeEventListener("statechange", check); worker!.state === "redundant" ? reject(new Error("La descarga no se completó. Conservamos la versión anterior; reintenta con conexión.")) : resolve(); } }
        worker.addEventListener("statechange", check); check();
      });
      const target = registration.waiting ?? registration.active;
      if (!target || !await verify(target, "PREPARE")) throw new Error("Faltan recursos. Reintenta la preparación con conexión.");
      setUpdate(registration.waiting); setReady(!registration.waiting);
      setMessage(registration.waiting ? "Hay una actualización verificada lista para aplicar." : "Recursos verificados: puedes jugar sin conexión.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se completó la preparación. Tu aventura se conserva."); }
    finally { setBusy(false); }
  }
  async function apply() {
    if (!update) return;
    setBusy(true);
    try {
      await flush();
      if (!await verify(update)) throw new Error("La actualización está incompleta. Prepárala otra vez.");
      navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
      if (!await verify(update, "APPLY")) throw new Error("Cierra las otras ventanas de Guardianes Digitales y vuelve a aplicar la actualización.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo guardar antes de actualizar."); setBusy(false); }
  }
  if (native) return <p>Los recursos educativos están incluidos en esta aplicación. Las actividades externas requieren conexión.</p>;
  return <section className="demo-offline" aria-label="Instalación y conexión"><h3>Jugar sin conexión</h3><p role="status" data-offline-ready={ready}>{message}</p><div className="demo-actions"><button type="button" disabled={busy} onClick={() => void prepare()}>{ready ? "Verificar y buscar actualizaciones" : "Preparar sin conexión"}</button>{update ? <button type="button" disabled={busy} onClick={() => void apply()}>Guardar y aplicar actualización</button> : null}{install ? <button type="button" disabled={!ready || busy} onClick={async () => { await install.prompt(); await install.userChoice; }}>Instalar Guardianes Digitales</button> : null}</div><p>{install && !ready ? "Primero prepara los recursos para poder instalar esta versión." : "Si tu navegador no muestra el botón de instalación, busca «Instalar aplicación» o «Añadir a pantalla de inicio» en su menú."}</p><p>Si borras los datos del navegador, perderás las aventuras y recursos locales: conserva tus respaldos.</p></section>;
}
