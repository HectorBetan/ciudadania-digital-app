export type UnitDefinition = {
  id: string; slug: string; versionId: string; status: string; title: string; description: string;
  grade: string; area: string; duration: string; objectives: string[]; cover: string;
  assets: { path: string; sha256: string; bytes: number; width?: number; height?: number }[];
  [contentField: string]: unknown;
};
export type UnitRegistration = {
  current: boolean;
  definition: UnitDefinition;
  initialProgress: unknown;
  validateProgress: (input: unknown, complete?: boolean) => unknown;
  exportEvidence: (input: unknown) => Record<string, unknown>;
};
export type UnitSession = {
  instId: string; sid: string; code: string; unitId: string; versionId: string; contentHash: string;
  label: string; isOpen: boolean; startedCount: number; completedCount: number; createdAt: string;
};
export type UnitRun = {
  participantId: string; revision: number; progress: unknown; status: "in_progress" | "completed";
  startedAt: string; updatedAt: string; completedAt: string | null; lastOperationId: string | null;
};
export type UnitAccess = { session: UnitSession; definition: UnitDefinition };
export type UnitAdmission = UnitAccess & { run: UnitRun; token: string };
export type UnitSave = { participantId: string; revision: number; status: UnitRun["status"]; completedAt: string | null; progress: unknown };
export type UnitExperienceProps = {
  initial: unknown; completed?: boolean; onProgressChange: (progress: unknown) => void;
  onComplete: (progress: unknown) => Promise<string>; onReset: () => void; teacherTools?: boolean;
};
