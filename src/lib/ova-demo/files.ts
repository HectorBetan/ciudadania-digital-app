import type { ExportFile } from "./exporters";
import { isNative } from "./platform";
/** Browser destination; native destinations are selected by the platform adapter. */
export async function saveExport(file: ExportFile) {
  if (isNative()) return (await import("./native")).saveNative(file);
  const blob = new Blob([new Uint8Array(file.bytes)], { type: file.mimeType });
  const url = URL.createObjectURL(blob); const link = document.createElement("a");
  link.href = url; link.download = file.filename; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return true;
}
