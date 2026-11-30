"use client";
import React from "react";
import { isNative } from "@/lib/ova-demo/platform";
export function OvaNativeLifecycle({ flush }: { flush: () => Promise<void> }) {
  const latest = React.useRef(flush); latest.current = flush;
  React.useEffect(() => {
    if (!isNative()) return;
    if ((window as Window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__) {
      let disposed = false; let remove: (() => void) | undefined;
      void import("@tauri-apps/api/window").then(async ({ getCurrentWindow }) => {
        const appWindow = getCurrentWindow();
        const unlisten = await appWindow.onCloseRequested(async event => {
          event.preventDefault();
          try { await latest.current(); await appWindow.destroy(); }
          catch { window.alert("No se pudo guardar. Exporta tu aventura antes de cerrar."); }
        });
        if (disposed) unlisten(); else remove = unlisten;
      }).catch(() => {});
      return () => { disposed = true; remove?.(); };
    }
    let disposed = false; const remove: (() => Promise<void>)[] = [];
    void import("@capacitor/app").then(async ({ App }) => {
      const back = await App.addListener("backButton", async () => {
        const dialogs = document.querySelectorAll<HTMLDialogElement>("dialog[open]");
        const dialog = document.activeElement?.closest<HTMLDialogElement>("dialog[open]") ?? dialogs[dialogs.length - 1];
        if (dialog) { dialog.dispatchEvent(new Event("cancel", { cancelable: true })); return; }
        const close = document.querySelector<HTMLButtonElement>('[aria-label="Cerrar ajustes"], [aria-label="Cerrar diálogo"]');
        if (close) { close.click(); return; }
        if (location.hash && location.hash !== "#hubMap") { history.back(); return; }
        if (window.confirm("¿Salir de Guardianes Digitales? Tu avance guardado se conserva.")) {
          try { await latest.current(); await App.exitApp(); } catch { window.alert("No se pudo guardar. Conserva esta ventana y exporta tu aventura."); }
        }
      });
      const state = await App.addListener("appStateChange", ({ isActive }) => {
        if (isActive) window.dispatchEvent(new Event("focus")); else void latest.current().catch(() => {});
      });
      if (disposed) { await back.remove(); await state.remove(); } else remove.push(() => back.remove(), () => state.remove());
    }).catch(() => {});
    return () => { disposed = true; for (const cleanup of remove) void cleanup(); };
  }, []);
  return null;
}
