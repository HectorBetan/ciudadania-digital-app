import master from "../../../docs/GUARDIANES_DIGITALES_CODEX_JUEGO_OVA/OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json";
import { AppError } from "@/lib/contracts";
import { ovaAsset } from "./assets";
import { playableText } from "./canon";

export type OvaChoice = { id: string; label: string; consequence: string; question: string; destination: string };
export type OvaMoment = { id: string; title: string; minutes: number; activity: string; evidence: string; paper: string };
export type OvaMission = {
  id: string; title: string; territory: string; route: string; purpose: string; dilemma: string;
  moments: OvaMoment[]; choices: OvaChoice[]; steps: { label: string; question: string }[];
  laboratory: string; creation: string; feedback: string[]; criteria: string[];
  imageId: string; imageUrl: string; audioId: string; audioUrl: string | null;
};

type Bag = Record<string, unknown>;
const obj = (value: unknown): Bag => value && typeof value === "object" && !Array.isArray(value) ? value as Bag : {};
const arr = (value: unknown): unknown[] => Array.isArray(value) ? value : [];
const str = (value: unknown): string => typeof value === "string" ? playableText(value) : "";

export const ovaMissions: OvaMission[] = (master.sesiones as unknown[]).map(raw => {
  const source = obj(raw); const id = str(source.id);
  const interactive = obj(source.experiencia_interactiva_propuesta);
  const tree = obj(interactive.arbol_decisiones_propuesto);
  const print = obj(source.sistema_imprimible_v4);
  const printMoments = arr(print.moments);
  const normalized = obj(source.normalizacion_no_destructiva);
  const criteria = arr(obj(normalized.evaluacion_formativa_original).criterios).map(str).filter(Boolean);
  const feedback = arr(normalized.retroalimentacion_original).map(item => str(obj(item).mensaje)).filter(Boolean);
  const choices = arr(tree.opciones_desarrollo_propuestas).map((item, index) => {
    const c = obj(item);
    return { id: str(c.opcion_id) || `${id}_O${index + 1}`, label: str(c.texto_pedagogico_propuesto),
      consequence: str(c.consecuencia_posible_ficticia), question: str(c.pregunta_justificacion), destination: str(c.destino_escena_id) };
  });
  const moments = arr(source.secuencia_original).map((item, index) => {
    const m = obj(item); const paper = obj(printMoments[index]);
    return { id: `${id}_M${String(index + 1).padStart(2, "0")}`, title: str(m.momento), minutes: Number(m.duracion_minutos),
      activity: str(m.interaccion_ova), evidence: str(m.evidencia), paper: str(paper.equivalente_papel) || str(obj(arr(interactive.mapeo_dua_7_momentos)[index]).equivalente_papel) };
  });
  const steps = arr(source.ruta_pensamiento_original).map(item => {
    const step = obj(item); return { label: str(step.nombre) || str(step.accion), question: str(step.pregunta) };
  });
  const dilemma = obj(source.dilema_original);
  if (moments.length !== 7 || choices.length < 3 || !choices.every(c => c.id && c.label && c.consequence) || !steps.length)
    throw new Error(`Contenido OVA incompleto: ${id}`);
  return { id, title: str(source.titulo_original), territory: str(source.territorio_propuesto), route: str(source.ruta_original),
    purpose: str(source.proposito_original), dilemma: str(dilemma.texto), moments, choices, steps,
    laboratory: str(interactive.laboratorio), creation: str(interactive.reto_de_creacion), feedback, criteria,
    imageId: `${id.toLowerCase()}_scene_start`, imageUrl: ovaAsset(`${id.toLowerCase()}_scene_start`).currentUrl!,
    audioId: `${id.toLowerCase()}_case_audio`, audioUrl: ovaAsset(`${id.toLowerCase()}_case_audio`).currentUrl };
});

export const ovaVersion = str(master.version);
export function ovaMission(id: unknown): OvaMission {
  const mission = ovaMissions.find(item => item.id === id);
  if (!mission) throw new AppError("validation", "Misión inexistente.", 404);
  return mission;
}
