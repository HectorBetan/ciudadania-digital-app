import source from "../../docs/instrucciones/instrumentos.json";
import { AppError } from "./contracts";

export type ResearchPhase = "pretest" | "postest";
export type ResearchInstrument = typeof source;
export const researchInstrument: ResearchInstrument = source;
export const researchVersion = source.meta.packageVersion;

export function researchForm(definition: ResearchInstrument, phase: ResearchPhase) {
  const form = definition.forms[phase];
  const likertIds = form.blocks[0].itemIds;
  const dilemmaIds = form.blocks[1].itemIds;
  const items = new Map(definition.likert.items.map(item => [item.id, item]));
  const dilemmas = new Map(definition.dilemmas.items.map(item => [item.id, item]));
  return {
    phase,
    version: definition.meta.packageVersion,
    label: form.label,
    likertInstructions: definition.likert.instructions,
    dilemmaInstructions: definition.dilemmas.instructions,
    responseLabels: definition.likert.responseLabels,
    notApplicableLabel: definition.likert.notApplicableLabel,
    likert: likertIds.map(id => {
      const item = items.get(id);
      if (!item) throw new AppError("version", `Falta el ítem ${id}.`, 409);
      return { id: item.id, text: item.text, allowNotApplicable: item.allowNotApplicable };
    }),
    dilemmas: dilemmaIds.map(id => {
      const item = dilemmas.get(id);
      if (!item) throw new AppError("version", `Falta el dilema ${id}.`, 409);
      return { id: item.id, title: item.title, situation: item.situation45, questions: item.questions, questionIds: item.questionIds };
    }),
  };
}

export type PublicResearchForm = ReturnType<typeof researchForm>;

export function assertResearchInstrument(definition: ResearchInstrument = source) {
  const items = definition.likert.items;
  const dilemmas = definition.dilemmas.items;
  const unique = (ids: string[]) => new Set(ids).size === ids.length;
  if (items.length !== 36 || dilemmas.length !== 12 || !unique(items.map(x => x.id)) || !unique(dilemmas.map(x => x.id))) throw new Error("El banco de investigación tiene IDs duplicados o cantidades incorrectas.");
  const dimensions = new Set(definition.research.dimensions.map(x => x.id));
  const indicators = new Set(definition.research.indicators.map(x => x.id));
  if (!unique(definition.research.dimensions.map(x => x.id)) || !unique(definition.research.indicators.map(x => x.id)) || definition.research.dimensions.length !== 11 || definition.research.indicators.length !== 27) throw new Error("Taxonomía de investigación incompleta.");
  if (items.some(item => !dimensions.has(item.dimensionId) || item.indicatorIds.some(id => !indicators.has(id))) || dilemmas.some(item => item.dimensionIds.some(id => !dimensions.has(id)) || item.scoredDimensionIds.some(id => !dimensions.has(id)) || item.indicatorIds.some(id => !indicators.has(id)))) throw new Error("Hay referencias inválidas a dimensiones o indicadores.");
  if (definition.likert.responseLabels.join("|") !== "Nunca|A veces|Casi siempre|Siempre" || definition.rubric.criteria.length !== 6 || !unique(definition.rubric.criteria.map(x => x.dimensionId))) throw new Error("Escalas o rúbrica incompletas.");
  const pre = researchForm(definition, "pretest");
  const post = researchForm(definition, "postest");
  for (const form of [pre, post]) {
    if (form.likert.length !== 36 || form.dilemmas.length !== 6 || !unique(form.likert.map(x => x.id)) || !unique(form.dilemmas.map(x => x.id)) || form.dilemmas.some(x => x.questions.length !== 3 || x.questionIds.length !== 3)) throw new Error(`Formulario ${form.phase} incompleto.`);
  }
  if (pre.likert.some(x => post.likert.find(y => y.id === x.id)?.text !== x.text)) throw new Error("Los ítems Likert difieren entre fases.");
  if (pre.dilemmas.some(x => post.dilemmas.some(y => y.id === x.id))) throw new Error("Los dilemas pre/post deben ser diferentes.");
  if (definition.comparability.dilemmas.equivalencePairs.length !== 6) throw new Error("Faltan pares equivalentes.");
  if (definition.comparability.dilemmas.equivalencePairs.some(pair => !pre.dilemmas.some(item => item.id === pair.pretestId) || !post.dilemmas.some(item => item.id === pair.postestId))) throw new Error("Un par equivalente no existe en sus formularios.");
  if (pre.dilemmas.some(item => !unique(item.questionIds)) || post.dilemmas.some(item => !unique(item.questionIds))) throw new Error("Hay preguntas abiertas con IDs duplicados.");
  return true;
}
