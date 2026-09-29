import { record } from "@/lib/contracts";
import { validateDecisionProgress } from "./validation";
import { getBriefResponseFlags, getSupportLevel } from "./narrative";
export function exportDecisionEvidence(input: unknown) {
  const progress = validateDecisionProgress(input, record(input).screen === "done");
  return { screen: progress.screen, highestStep: progress.highestStep, audioIdea: progress.audioIdea, audioVoice: progress.audioVoice,
    firstDecision: progress.firstDecision, secondDecision: progress.secondDecision, reviewDecision: progress.reviewDecision,
    changedViewAfterNewInfo: progress.changedViewAfterNewInfo, ...progress.reflection, affectedPeople: progress.reflection.affectedPeople.join(" | "),
    supportRequests: progress.supportRequests.join(" | "), perspectivesViewed: progress.perspectivesViewed.join(" | "),
    adaptiveLevel: getSupportLevel(progress, progress.reflection.justification), briefResponseFlags: getBriefResponseFlags(progress).join(" | ") };
}
