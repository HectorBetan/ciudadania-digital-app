import "server-only";
import family from "@/data/family-characterization.v1.json";
import { studentSurvey, type SurveyDefinition } from "@/lib/surveys/definition";
import { surveyCatalog, type SurveyId } from "@/lib/surveys/catalog";
import { AppError, documentId } from "@/lib/contracts";

const definitions: Record<SurveyId, SurveyDefinition> = {
  "student-characterization": studentSurvey,
  "family-characterization": family as SurveyDefinition,
};
export function surveyId(input: unknown = "student-characterization"): SurveyId {
  if (input !== "student-characterization" && input !== "family-characterization") throw new AppError("validation", "Encuesta no reconocida.");
  return input;
}
export function idForSession(session: { type?: unknown }): SurveyId {
  if (session.type === "student_characterization") return "student-characterization";
  if (session.type === "family_characterization") return "family-characterization";
  throw new AppError("version", "El tipo de encuesta no está disponible.", 409);
}
export function publishedSurvey(id: SurveyId): SurveyDefinition { return { ...definitions[id], status: "published" }; }
export function versionPath(session: { type?: unknown; versionId?: unknown }) {
  return `survey_definitions/${idForSession(session)}/versions/${documentId(session.versionId)}`;
}
export function validPublishedVersion(session: { type?: unknown; versionId?: unknown }, definition: unknown) {
  if (!definition || typeof definition !== "object") return false;
  const value = definition as Record<string, unknown>;
  return value.id === idForSession(session) && value.versionId === session.versionId && value.status === "published";
}
export { surveyCatalog };
