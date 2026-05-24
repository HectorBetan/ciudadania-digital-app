export const DILEMMA_RUBRIC_DIMENSIONS = [
  {
    key: "empathy",
    label: "Empatía",
    description: "Reconoce cómo se puede sentir la otra persona y evita justificar el daño.",
  },
  {
    key: "privacy",
    label: "Privacidad y consentimiento",
    description: "Identifica el cuidado de información, fotos, capturas, datos o permisos.",
  },
  {
    key: "nonSpread",
    label: "No difusión / detener daño",
    description: "Propone no compartir, borrar, detener burlas, rumores o contenidos dañinos.",
  },
  {
    key: "helpSeeking",
    label: "Búsqueda de ayuda",
    description: "Acude a docente, adulto responsable, familia, coordinación u otra figura de apoyo.",
  },
  {
    key: "repair",
    label: "Reparación",
    description: "Propone disculparse, corregir, reparar el daño o ayudar a restaurar la convivencia.",
  },
  {
    key: "selfControl",
    label: "Autocontrol",
    description: "Muestra pausa, reflexión, control de rabia, evitación de insultos o violencia.",
  },
  {
    key: "dialogue",
    label: "Diálogo y solución pacífica",
    description: "Propone conversar, mediar, llegar a acuerdos o resolver sin agresión.",
  },
] as const;

export type DilemmaRubricDimensionKey = typeof DILEMMA_RUBRIC_DIMENSIONS[number]["key"];
export type DilemmaRubricScore = 0 | 1 | 2;
export type DilemmaGlobalLevel = 1 | 2 | 3 | 4;

export const DILEMMA_SCORE_LABELS: Record<DilemmaRubricScore, string> = {
  0: "0 · No aparece",
  1: "1 · Aparece de forma básica",
  2: "2 · Aparece de forma clara",
};

export const DILEMMA_GLOBAL_LEVELS: Record<DilemmaGlobalLevel, string> = {
  1: "Nivel 1 · Respuesta impulsiva o centrada en castigo",
  2: "Nivel 2 · Reconoce el problema, pero con solución parcial",
  3: "Nivel 3 · Propone cuidado, ayuda o reparación pertinente",
  4: "Nivel 4 · Integra empatía, responsabilidad, ayuda y reparación",
};

export function emptyDilemmaScores(): Record<DilemmaRubricDimensionKey, DilemmaRubricScore> {
  return DILEMMA_RUBRIC_DIMENSIONS.reduce((acc, dim) => {
    acc[dim.key] = 0;
    return acc;
  }, {} as Record<DilemmaRubricDimensionKey, DilemmaRubricScore>);
}

export function dilemmaScoreSum(scores: Partial<Record<DilemmaRubricDimensionKey, number>> | undefined) {
  if (!scores) return 0;
  return DILEMMA_RUBRIC_DIMENSIONS.reduce((acc, dim) => acc + Number(scores[dim.key] ?? 0), 0);
}
