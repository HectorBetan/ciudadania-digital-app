"use client";
import React from "react";
import { isNative } from "@/lib/ova-demo/platform";

type InstallEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };
const InstallPromptContext = React.createContext<{ event: InstallEvent | null; installed: boolean; consume: () => void }>({ event: null, installed: false, consume: () => {} });

export function OvaInstallPromptProvider({ children, enabled = true }: { children: React.ReactNode; enabled?: boolean }) {
  const [install, setInstall] = React.useState<InstallEvent | null>(null);
  const [isInstalled, setInstalled] = React.useState(false);
  React.useEffect(() => {
    if (!enabled || isNative()) return;
    const display = window.matchMedia("(display-mode: standalone)");
    const inspect = () => { if (display.matches || (navigator as Navigator & { standalone?: boolean }).standalone) setInstalled(true); };
    inspect(); display.addEventListener("change", inspect);
    const prompt = (event: Event) => { event.preventDefault(); setInstall(event as InstallEvent); };
    const installed = () => { setInstall(null); setInstalled(true); };
    window.addEventListener("beforeinstallprompt", prompt);
    window.addEventListener("appinstalled", installed);
    return () => { display.removeEventListener("change", inspect); window.removeEventListener("beforeinstallprompt", prompt); window.removeEventListener("appinstalled", installed); };
  }, [enabled]);
  return <InstallPromptContext.Provider value={{ event: install, installed: isInstalled, consume: () => setInstall(null) }}>{children}</InstallPromptContext.Provider>;
}
async function verify(worker: ServiceWorker, type = "VERIFY"): Promise<boolean> {
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => { channel.port1.close(); resolve(false); }, 60_000);
    channel.port1.onmessage = event => { clearTimeout(timer); channel.port1.close(); resolve(event.data?.ready === true); };
    worker.postMessage({ type }, [channel.port2]);
  });
}
export function OvaOffline({ flush, compact = false }: { flush: () => Promise<void>; compact?: boolean }) {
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
  async function installApp() {
    if (!ready || busy || !install.event) return;
    const event = install.event;
    install.consume(); setBusy(true);
    try {
      await event.prompt();
      const choice = await event.userChoice;
      setMessage(choice.outcome === "accepted" ? "Instalación aceptada. El navegador añadirá el acceso a sus aplicaciones." : "Puede instalar más adelante desde el menú del navegador. Su aventura se conserva.");
    } catch {
      setMessage("No se pudo abrir la instalación. Consulte cómo instalar desde el menú del navegador; su aventura se conserva.");
    } finally { setBusy(false); }
  }
  if (native) return <p>Los recursos educativos están incluidos en esta aplicación. Las actividades externas requieren conexión.</p>;
  return <section className={`demo-offline${compact ? " demo-offline-compact" : ""}`} aria-label="Instalación y conexión">
    {!compact ? <h3>Jugar sin conexión</h3> : null}
    {install.installed ? <p>Guardianes Digitales ya está instalado. Puede comprobar aquí sus recursos sin conexión.</p> : null}
    <p role="status" data-offline-ready={ready}>{message}</p>
    <div className="demo-actions">
      <button type="button" disabled={busy} onClick={() => void prepare()}>{ready ? "Verificar y buscar actualizaciones" : "Preparar sin conexión"}</button>
      {update ? <button type="button" disabled={busy} onClick={() => void apply()}>Guardar y aplicar actualización</button> : null}
      {install.event && !install.installed ? <button type="button" disabled={!ready || busy} onClick={() => void installApp()}>Instalar Guardianes Digitales</button> : null}
    </div>
    {install.event && !ready ? <p>Primero prepara los recursos para poder instalar esta versión.</p> : !compact && !install.installed ? <p>Si tu navegador no muestra el botón de instalación, busca «Instalar aplicación» o «Añadir a pantalla de inicio» en su menú.</p> : null}
    {!compact ? <p>Si borras los datos del navegador, perderás las aventuras y recursos locales: conserva tus respaldos.</p> : null}
  </section>;
}
