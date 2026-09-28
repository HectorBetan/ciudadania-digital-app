import { AppError, keys, record, textValue } from "@/lib/contracts";
import type { SurveyAnswers, SurveyDefinition } from "./definition";
export function validateSurveySubmission(input: unknown, definition: SurveyDefinition) {
  const body = record(input);
  keys(body, ["responseId", "versionId", "participation", "responseDate", "answers"]);
  const responseId = textValue(body.responseId, 32, 32);
  if (!/^[a-f0-9]{32}$/.test(responseId)) throw new AppError("validation", "Identificador de envío inválido.");
  if (body.participation !== "yes") throw new AppError("participation", "No se registra una encuesta sin participación voluntaria.");
  if (body.versionId !== definition.versionId) throw new AppError("version", "La versión de la encuesta no coincide.", 409);
  const responseDate = body.responseDate == null || body.responseDate === "" ? null : textValue(body.responseDate, 10, 10);
  if (responseDate && (!/^\d{4}-\d{2}-\d{2}$/.test(responseDate) || Number.isNaN(Date.parse(responseDate)) || new Date(responseDate).toISOString().slice(0,10) !== responseDate)) throw new AppError("validation", "Revisa la fecha.");
  const provided = record(body.answers); keys(provided, definition.questions.map(q => q.id));
  const answers: SurveyAnswers = {};
  for (const question of definition.questions) {
    const answer = record(provided[question.id] ?? { status: "omitted" });
    keys(answer, ["status", "optionIds", "otherText", "text"]);
    if (answer.status === "omitted") { keys(answer, ["status"]); answers[question.id] = { status: "omitted" }; continue; }
    if (question.type === "text") {
      keys(answer, ["status", "text"]);
      const text = textValue(answer.text);
      if (answer.status !== "answered" || !text.trim()) throw new AppError("validation", "Marca como omitida una respuesta vacía.");
      answers[question.id] = { status: "answered", text }; continue;
    }
    keys(answer, ["status", "optionIds", "otherText"]);
    if (!Array.isArray(answer.optionIds) || !answer.optionIds.length || answer.optionIds.some(x => typeof x !== "string") || new Set(answer.optionIds).size !== answer.optionIds.length) throw new AppError("validation", "Selección inválida.");
    const ids = answer.optionIds as string[];
    if (question.type === "single" && ids.length !== 1) throw new AppError("validation", "Selecciona una sola opción.");
    if (ids.some(id => !question.options.some(o => o.id === id))) throw new AppError("validation", "Opción no reconocida.");
    const selected = question.options.filter(o => ids.includes(o.id));
    const status = selected.some(o => o.nonResponse) ? "declined" : "answered";
    if (status !== answer.status) throw new AppError("validation", "El estado de la respuesta no coincide con la opción.");
    if (answer.otherText !== undefined && !selected.some(o => o.allowsText)) throw new AppError("validation", "El campo complementario no corresponde a la selección.");
    answers[question.id] = { status, optionIds: selected.map(o => o.id), ...(answer.otherText !== undefined ? { otherText: textValue(answer.otherText, 1000) } : {}) };
  }
  return { responseId, versionId: definition.versionId, responseDate, answers };
}
