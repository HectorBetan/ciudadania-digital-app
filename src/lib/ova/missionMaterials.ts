import data from "./missionMaterials.json";

export type MissionMaterialId = keyof typeof data;
export const missionMaterials = data;

export function materialPaths(id: MissionMaterialId) {
  const slug = id.toLowerCase();
  return { casePdf: `/ova/materiales/${slug}-caso.pdf`, readingPdf: `/ova/materiales/${slug}-lectura.pdf` };
}
