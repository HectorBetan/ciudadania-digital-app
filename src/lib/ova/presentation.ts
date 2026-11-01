import { installedMedia } from "./assets";

export type Scene = { id: string; src: string; alt: string };
const descriptions: Record<string, string> = {
  s01_cover: "Fachada de la Galería del Respeto, con arcos, jardines y caminos de Ciudad Conecta.",
  s01_scene_start: "Luna ensaya un movimiento. Tomás sostiene un teléfono para fotografiar la actividad. Bit observa.",
  s01_scene_people: "Luna levanta la mano y expresa incomodidad. Tomás la mira con el teléfono en la mano.",
  s01_scene_outcome: "Luna y Tomás hacen una pausa con Bit. Esta imagen no demuestra que el problema esté resuelto.",
  s01_scene_outcome_neutral: "Entrada de la Galería sin protagonistas; no presupone cómo se siente Luna.",
  s02_cover: "Plaza de las Voces: una fuente circular y una esfera azul, conectada por puentes a la ciudad.",
  s02_scene_start: "Samuel muestra un audio escolar ficticio. Mariana observa y Daniel escucha; la burla todavía no se representa.",
  s02_scene_people: "Samuel luce afectado. Mariana lo observa con preocupación y Daniel aparece pensativo a distancia.",
  s02_scene_outcome: "Fuente y escalinatas de la Plaza, sin protagonistas ni resultado predeterminado.",
  s03_cover: "Observatorio de Pistas, con cúpula, telescopio, jardines y puentes.",
  s03_scene_start: "Un teléfono ficticio muestra una notificación sin autor ni fecha legibles. El icono de atención no prueba que el mensaje sea falso.",
  s03_scene_people: "Mateo observa, Laura sostiene un teléfono con dudas y Andrés propone comprobar la información.",
  s03_scene_outcome: "Mesa de investigación junto al telescopio; no anticipa ningún resultado de la verificación.",
  s04_cover: "Fortaleza de los Datos, edificios junto al agua y un escudo luminoso.",
  s04_scene_start: "Iris, con trenza y chaqueta amarilla, observa sorprendida su dispositivo. No se conoce la identidad de la cuenta que le escribe.",
  s04_scene_people: "Iris reflexiona con el dispositivo entre sus manos en la Fortaleza.",
  s04_scene_outcome: "Edificios, escudo y jardines de la Fortaleza, sin personajes ni resultados de decisiones.",
  s05_cover: "Puente del Encuentro, un arco dorado sobre el río entre jardines de Ciudad Conecta.",
  s05_scene_start: "Teléfono ficticio con una imagen borrosa e ilegible; no muestra el meme ni a quién representa.",
  s05_scene_people: "Zoe, de cabello azul oscuro corto, conversa preocupada con Samuel, de cabello rizado y sudadera azul y blanca.",
  s05_scene_outcome: "Puente dorado y río, sin personajes ni señales de reparación o perdón garantizados.",
  s06_cover: "Consejo de la Ciudad, edificio cívico blanco y dorado conectado por puentes y cascadas.",
  s06_scene_start: "Festival ficticio en una plaza circular, con fuente luminosa y puestos de encuentro.",
  s06_scene_people: "Luna, Tomás, Samuel, Mariana, Iris y Zoe se reúnen con Bit alrededor de una mesa digital.",
  s06_scene_outcome: "Panel vacío ante el Consejo: los acuerdos los redacta el estudiante, no vienen resueltos.",
};

export function scene(id: string): Scene | null {
  const media = installedMedia[id];
  return media ? { id, src: media.url, alt: descriptions[id] ?? "Ilustración de Ciudad Conecta; la historia completa se encuentra en la narración o su texto." } : null;
}

/** No happy ending is implied for branches with no matching illustration. */
export function outcomeScene(missionId: string, choiceId: string): Scene | null {
  if (!choiceId.startsWith(`${missionId}_D01_O`)) return null;
  if (missionId === "S01") return scene(["S01_D01_O02", "S01_D01_O04"].includes(choiceId) ? "s01_scene_outcome" : "s01_scene_outcome_neutral");
  if (missionId === "S02") return scene("s02_scene_outcome");
  if (missionId === "S03") return scene("s03_scene_outcome");
  if (missionId === "S04") return scene("s04_scene_outcome");
  if (missionId === "S05") return scene("s05_scene_outcome");
  if (missionId === "S06") return scene("s06_scene_outcome");
  return null;
}
