import master from "../../../docs/GUARDIANES_DIGITALES_CODEX_JUEGO_OVA/OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json";
import media from "./media.generated.json";

type SourceAsset = { asset_id: string; sesion: number | null; tipo: string; titulo: string; ruta_sugerida: string; estado: string; alt?: string; transcripcion?: string | null };
export type OvaAsset = { id: string; missionId: string | null; type: string; title: string; finalUrl: string; fallbackUrl: string | null; currentUrl: string | null; alt: string; transcript: string | null; status: string; source: string; version: string };
export const ovaResourceVersion = "guardianes-2026-10-31-v11";
export const installedMedia: Record<string, { url: string; sha256: string; bytes: number; package: string }> = media;
const items = master.catalogo_recursos.elementos as SourceAsset[];
export const ovaAssets: Record<string, OvaAsset> = Object.fromEntries(items.map(item => {
  const missionId = item.sesion ? `S${String(item.sesion).padStart(2, "0")}` : null;
  const finalUrl = `/${item.ruta_sugerida.replace(/^public\//, "")}`;
  const globalFallbacks: Record<string, string> = {
    global_mapa: "/ova/ciudad-conecta-mapa.svg",
    global_mascota: "/ova/guia-chispa.svg"
  };
  const fallbackUrl = globalFallbacks[item.asset_id] ?? (missionId && ["imagen", "grafico", "global"].includes(item.tipo) ? `/ova/${missionId}_escena_provisional.svg` : null);
  const installed = installedMedia[item.asset_id];
  const ready = item.estado === "aprobado" || item.estado === "integrado";
  return [item.asset_id, { id: item.asset_id, missionId, type: item.tipo, title: item.titulo, finalUrl,
    fallbackUrl, currentUrl: installed?.url ?? (ready ? finalUrl : fallbackUrl), alt: item.alt || item.titulo, transcript: item.transcripcion ?? null,
    status: installed ? "integrado_revision_docente_pendiente" : item.estado, source: installed?.package ?? "V5", version: installed ? ovaResourceVersion : "V5" }];
}));
export function ovaAsset(id: string): OvaAsset {
  const item = ovaAssets[id]; if (!item) throw new Error(`Recurso OVA desconocido: ${id}`); return item;
}
