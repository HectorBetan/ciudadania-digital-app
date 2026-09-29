import { AppError, record, keys, textValue } from "@/lib/contracts";
import { activityStory } from "../data/story";
import { initialProgress, validateReflection, type ProgressState } from "./narrative";

const fields = Object.keys(initialProgress);
function boundedList(value: unknown, allowed?: readonly string[]) {
  if (!Array.isArray(value) || value.length > 20 || new Set(value).size !== value.length) throw new AppError("validation", "Lista inválida.");
  return value.map(item => { const text = textValue(item, 100, 1); if (allowed && !allowed.includes(text)) throw new AppError("validation", "Opción desconocida."); return text; });
}
export function validateDecisionProgress(input: unknown, complete = false): ProgressState {
  const body = record(input); keys(body, fields);
  const reflection = record(body.reflection); keys(reflection, Object.keys(initialProgress.reflection));
  const text = (key: string, max: number) => textValue(body[key], max);
  const decision = (field: string, stage: "initial" | "second" | "review") => {
    const value = text(field, 100);
    if (value && !activityStory.stages[stage].options.some(option => option.id === value)) throw new AppError("validation", "Decisión desconocida.");
    return value;
  };
  const screen = text("screen", 30);
  if (!activityStory.studentRoute.includes(screen as ProgressState["screen"] & typeof activityStory.studentRoute[number])) throw new AppError("validation", "Etapa desconocida.");
  if (!Number.isInteger(body.highestStep) || Number(body.highestStep) < 0 || Number(body.highestStep) >= activityStory.studentRoute.length) throw new AppError("validation", "Progreso inválido.");
  if (typeof body.fontScale !== "number" || !Number.isFinite(body.fontScale) || body.fontScale < 0.95 || body.fontScale > 1.4 || typeof body.highContrast !== "boolean") throw new AppError("validation", "Preferencias inválidas.");
  if (!["", "femenina", "masculina"].includes(String(body.audioVoice))) throw new AppError("validation", "Voz desconocida.");
  const supportKeys = ["apoyo-decision-inicial", "apoyo-segunda-decision", "apoyo-revision", "apoyo-reflexion-final"];
  const changed = textValue(reflection.changedDecision, 20);
  if (changed && !["Sí", "No", "Parcialmente"].includes(changed)) throw new AppError("validation", "Revisión desconocida.");
  const changedView = text("changedViewAfterNewInfo", 20);
  if (changedView && !["Sí", "Un poco", "No"].includes(changedView)) throw new AppError("validation", "Cambio de mirada desconocido.");
  const result: ProgressState = {
    screen: screen as ProgressState["screen"], highestStep: Number(body.highestStep), fontScale: body.fontScale, highContrast: body.highContrast,
    audioIdea: text("audioIdea", 350), audioVoice: body.audioVoice as ProgressState["audioVoice"],
    firstDecision: decision("firstDecision", "initial"), secondDecision: decision("secondDecision", "second"), reviewDecision: decision("reviewDecision", "review"),
    changedViewAfterNewInfo: changedView, supportRequests: boundedList(body.supportRequests, supportKeys),
    perspectivesViewed: boundedList(body.perspectivesViewed, activityStory.perspectives.map(p => p.id)),
    reflection: {
      studentCode: textValue(reflection.studentCode, 30), mainProblem: textValue(reflection.mainProblem, 650),
      affectedPeople: boundedList(reflection.affectedPeople, activityStory.affectedPeopleOptions), keyConsequence: textValue(reflection.keyConsequence, 650),
      finalDecision: textValue(reflection.finalDecision, 650), justification: textValue(reflection.justification, 950),
      changedDecision: changed, changeReason: textValue(reflection.changeReason, 750),
    },
  };
  if (complete) {
    const errors = validateReflection(result);
    if (errors.length) throw new AppError("validation", errors.join(" "));
    result.screen = "done"; result.highestStep = activityStory.studentRoute.length - 1;
  } else if (result.screen === "done") throw new AppError("validation", "Finaliza el recorrido para confirmar su recepción.");
  return result;
}
