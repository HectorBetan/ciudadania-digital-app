import source from "@/data/student-characterization.v1.json";
export type SurveyOption = { id: string; label: string; allowsText: boolean; nonResponse: boolean; sourceParagraph: number };
export type SurveyQuestion = { id: string; sourceQuestionNumber: number; sourceParagraph: number; sectionId: string; text: string; type: "single" | "multiple" | "text"; options: SurveyOption[] };
export type SurveyDefinition = Omit<typeof source, "questions" | "status" | "participation" | "closing"> & {
  status: "draft" | "published"; questions: SurveyQuestion[];
  participation: typeof source.participation | null;
  closing: string | null;
};
export const studentSurvey = source as SurveyDefinition & { participation: typeof source.participation; closing: string };
export type SurveyAnswer = { status: "omitted" } | { status: "answered" | "declined"; optionIds?: string[]; otherText?: string; text?: string };
export type SurveyAnswers = Record<string, SurveyAnswer>;
export type SurveyPublicSession = { instId: string; sid: string; label: string; isOpen: boolean; versionId: string; contentHash: string };
export type SurveyAccess = { session: SurveyPublicSession; definition: SurveyDefinition; token: string };
export type SurveyResponse = { responseId: string; instId: string; sid: string; versionId: string; contentHash: string; receivedAt: string; responseDate: string | null; answers: SurveyAnswers; status?: "complete" | null; answerCount?: number | null; omittedCount?: number | null };
export type SurveySession = SurveyPublicSession & { code: string; createdAt: string; responseCount: number };
