export type Cycle = "23" | "45";
export type Mode = "pre" | "post";
export type DilemmaForm = "A" | "B";
export type CdecVersion = "full" | "short";


export type EthicsControl = {
  requireBeforeStart?: boolean;
  applicationEnabled?: boolean;
  institutionalAuthorizationStatus?: "pending" | "approved" | "not_required" | "not_approved";
  institutionalAuthorizationReference?: string;
  consentExpected?: number;
  consentReceived?: number;
  assentExpected?: number;
  assentReceived?: number;
  noPIIConfirmed?: boolean;
  dataUseScopeConfirmed?: boolean;
  aiUseDeclared?: boolean;
  riskProtocolReady?: boolean;
  hypotheticalCasesConfirmed?: boolean;
  aggregatedResultsConfirmed?: boolean;
  notes?: string;
  updatedAtISO?: string;
  updatedByRole?: "teacher" | "superadmin" | "system";
};

export type SessionDoc = {
  instId: string;
  sid: string;
  sessionCode?: string;
  label?: string;
  cycle: Cycle;
  mode: Mode;
  dilemmaForm: DilemmaForm;
  cdecVersion: CdecVersion;
  enableCdec: boolean;
  enableDilemmas: boolean;
  enablePcde: boolean;
  pcdeIncludeGuardian23: boolean;
  isOpen: boolean;
  allowMultiAttempts: boolean;
  /** Nuevas sesiones: comparación de grupos, sin emparejamiento entre personas. Ausencia = comportamiento histórico. */
  analysisMode?: "independent";
  /** Conteo esperado aproximado para seguimiento operativo agregado; no identifica estudiantes. */
  expectedParticipants?: number;
  /** Modo operativo para aplicación en sala: muestra controles de pantalla completa y registra salidas de pestaña. */
  kioskMode?: boolean;
  /** Permite recibir envíos de cola offline durante una ventana controlada aunque la sesión esté cerrada. */
  allowLateOfflineSubmissions?: boolean;
  /** Timestamp Firestore hasta el cual se permite la recepción tardía de cola offline. */
  lateSubmissionUntil?: any;
  /** Umbral de validación usado para filtrar ítems dinámicos al momento de congelar la sesión. */
  validationThresholdSnapshot?: number;
  /** ID del snapshot inmutable del instrumento aplicado a esta sesión. */
  instrumentSnapshotId?: string;
  /** Hash del contenido exacto del instrumento aplicado. */
  instrumentSnapshotHash?: string;
  /** Conteos de ítems congelados por módulo. */
  instrumentSnapshotItemCounts?: { cdec: number; dilemmas: number; pcde: number };
  /** Control ético/documental agregado por sesión; no debe incluir nombres ni datos identificables de estudiantes. */
  ethicsControl?: EthicsControl;
  /** Resumen del alistamiento calculado antes de crear/congelar la sesión. */
  readinessSnapshot?: {
    status: "ok" | "warning" | "critical";
    cdecCount: number;
    dilemmaCount: number;
    pcdeCount: number;
    threshold: number;
    source?: {
      cdec?: string;
      dilemmas?: string;
      pcde?: string;
    };
    criticalCount?: number;
    warningCount?: number;
    okCount?: number;
    checkedAtISO?: string;
  };
  closedAt?: any;
  reopenedAt?: any;
  passwordSalt: string;
  passwordHash: string;
  resetToken?: string;
  createdAt?: any;
};

export type SubmissionDoc = {
  attemptId: string;
  instId: string;
  sid: string;
  anonId: string;
  analysisMode?: "independent" | "legacy";
  cycle: Cycle;
  mode: Mode;
  dilemmaForm: DilemmaForm;
  cdecVersion: CdecVersion;
  createdAt: any;
  // For offline queue / traceability
  clientCreatedAtISO?: string;
  clientCreatedAtMs?: number;
  deviceId?: string;
  meta?: {
    appVersion?: string;
    bankVersion?: string;
    bankHashOverall?: string;
    bankHashCdec?: string;
    bankHashDilemmas?: string;
    bankHashPcde?: string;
    instrumentVersion?: {
      cdec?: string;
      dilemmas?: string;
      pcde?: string;
    };
    startedAtISO?: string;
    finishedAtISO?: string;
    durationsMs?: Record<string, number>;
    kioskMode?: boolean;
    kioskExitWarnings?: number;
    qualityFlags?: Record<string, boolean>;
    qualityNotes?: string[];
    validationThreshold?: number;
    usingDynamicBank?: { cdec?: boolean; dilemmas?: boolean; pcde?: boolean };
    usingFrozenSnapshot?: boolean;
    instrumentSnapshotId?: string;
    instrumentSnapshotHash?: string;
    instrumentSnapshotItemCounts?: { cdec: number; dilemmas: number; pcde: number };
    administeredItemIds?: { cdec?: string[]; dilemmas?: string[]; pcde?: string[] };
  };
  payload: {
    cdec?: Record<string, number | null>;
    dilemmas?: Record<string, { q1: string; q2: string; q3: string }>;
    pcde?: Record<string, any>;
  };
};

export type RoleGrant = {
  roles: ("superadmin" | "teacher" | "expert")[];
  institutionIds: string[];
};

export type DilemmaCodeDoc = {
  id: string;
  instId: string;
  sid: string;
  attemptId: string;
  anonId: string;
  cycle: Cycle;
  mode: Mode;
  dilemmaForm: DilemmaForm;
  dilemmaId: string;
  coderEmail: string;
  scores: Record<string, number>;
  globalLevel?: number | null;
  notes?: string;
  createdAt?: any;
  updatedAt?: any;
};
