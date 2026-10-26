import { activityStory, routeSteps } from "@/modules/units/decisions/v1/data/story";
import { audioSections, audioTracks } from "@/modules/units/decisions/v1/data/audioScript";
import { storyImages } from "@/modules/units/decisions/v1/data/images";
import { offlineResources, offlineSessions, offlineTeacherGuides } from "@/modules/units/decisions/v1/data/offlineResources";
import { sessionThree, sessionThreeTeacherGuide } from "@/modules/units/decisions/v1/data/sessionThree";
import assets from "@/modules/units/decisions/v1/data/assets.json";
import { initialProgress } from "@/modules/units/decisions/v1/lib/narrative";
import { validateDecisionProgress } from "@/modules/units/decisions/v1/lib/validation";
import { AppError } from "@/lib/contracts";
import { exportDecisionEvidence } from "@/modules/units/decisions/v1/lib/evidence";
import type { UnitRegistration } from "./types";
export type { UnitDefinition, UnitSession, UnitRun, UnitAccess, UnitAdmission, UnitSave, UnitExperienceProps } from "./types";

const decisionsDefinition = {
  id: "decisions", slug: "que-harias-tu", versionId: "decisions-v1", status: "published",
  title: "¿Qué harías tú? Decisiones que cambian la historia",
  description: "Una historia interactiva para escuchar perspectivas, anticipar consecuencias y argumentar decisiones en ciudadanía digital.",
  grade: "5.º", area: "Ética y Valores", duration: "Tres sesiones pedagógicas",
  objectives: activityStory.reflectionDimensions,
  cover: "/units/decisions/v1/images/img01.png",
  story: activityStory, routeSteps, audioSections, audioTracks, storyImages,
  offlineResources, offlineSessions, offlineTeacherGuides, sessionThree, sessionThreeTeacherGuide, assets,
};

// Keep historical definitions and renderers when adding a new version.
export const unitVersions: UnitRegistration[] = [{ current: true, definition: decisionsDefinition, initialProgress, validateProgress: validateDecisionProgress, exportEvidence: exportDecisionEvidence }];
export const unitCatalog = unitVersions.filter(entry => entry.current);
// Reserved positions carry no invented pedagogical content and cannot be opened.
export const plannedUnitSlots = [2, 3, 4, 5, 6].map(position => ({ position, status: "pending_content" as const }));
export function getUnit(id: unknown, versionId?: unknown) {
  const unit = (versionId === undefined ? unitCatalog : unitVersions).find(entry => entry.definition.id === id && (versionId === undefined || entry.definition.versionId === versionId));
  if (!unit) throw new AppError("version", "Esta unidad o versión no está disponible.", 409);
  return unit;
}
