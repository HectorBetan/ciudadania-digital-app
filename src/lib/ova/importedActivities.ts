export interface ImportedActivity { missionId: string; name: string; platform: string; url: string }
/** Activities selected by the author. These links are never part of progress, scores or telemetry. */
export const importedActivities: readonly ImportedActivity[] = [
  { missionId: "S01", name: "El respeto y las redes", platform: "Wordwall", url: "https://wordwall.net/es/resource/71194342/el-respeto-y-las-redes" },
  { missionId: "S02", name: "Internet con respeto: ¿Cuida o lastima?", platform: "Educaplay", url: "https://es.educaplay.com/recursos-educativos/30915557-internet_con_respeto_cuida_o_lastima.html" },
  { missionId: "S03", name: "Módulo 3: Verifica antes de compartir", platform: "Educaplay", url: "https://es.educaplay.com/recursos-educativos/30793866-modulo_3_verifica_antes_de_compartir.html" },
  { missionId: "S04", name: "Protección de datos personales en internet", platform: "Wordwall", url: "https://wordwall.net/es/resource/74052613/protecci%C3%B3n-de-datos-personales-en-internet" },
  { missionId: "S05", name: "El Espejo Empático", platform: "Educaplay", url: "https://es.educaplay.com/recursos-educativos/30498284-el_espejo_empatico.html" },
  { missionId: "S06", name: "Ciudadanía Digital", platform: "Wordwall", url: "https://wordwall.net/es/resource/111575646/ciudadan%C3%ADa-digital" },
];
export const interland = { name: "Interland — Sigue aprendiendo y explorando", platform: "Google Interland", url: "https://beinternetawesome.withgoogle.com/es-419_all/interland/" };
export function approvedExternalUrl(value: string) {
  const parsed = new URL(value);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || ![...importedActivities, interland].some(a => a.url === parsed.href)) throw new Error("Este enlace no está configurado como actividad externa.");
  return parsed.href;
}
