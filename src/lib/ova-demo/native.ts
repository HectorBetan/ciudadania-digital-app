import { approvedExternalUrl } from "../ova/importedActivities";
import type { ExportFile } from "./exporters";
function windows() { return Boolean((window as Window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__); }
export async function openExternal(value: string) {
  const url = approvedExternalUrl(value);
  if (windows()) { const { openUrl } = await import("@tauri-apps/plugin-opener"); await openUrl(url); }
  else { const { AppLauncher } = await import("@capacitor/app-launcher"); const result = await AppLauncher.openUrl({ url }); if (!result.completed) throw new Error("No se pudo abrir el navegador."); }
}
export async function saveNative(file: ExportFile) {
  if (windows()) {
    const [{ save }, { writeFile }] = await Promise.all([import("@tauri-apps/plugin-dialog"), import("@tauri-apps/plugin-fs")]);
    const path = await save({ defaultPath: file.filename, filters: [{ name: "Archivo de Guardianes Digitales", extensions: [file.filename.split(".").pop()!] }] });
    if (!path) return false;
    await writeFile(path, file.bytes); return true;
  }
  const [{ Filesystem, Directory }, { Share }] = await Promise.all([import("@capacitor/filesystem"), import("@capacitor/share")]);
  let binary = "";
  for (let offset = 0; offset < file.bytes.length; offset += 8192) binary += String.fromCharCode(...file.bytes.subarray(offset, offset + 8192));
  const saved = await Filesystem.writeFile({ path: `exports/${file.filename}`, data: btoa(binary), directory: Directory.Cache, recursive: true });
  await Share.share({ title: `Guardianes Digitales · ${file.filename}`, files: [saved.uri], dialogTitle: "Guardar o compartir archivo" });
  return true;
}
