import {
  activityStory,
  DecisionOption,
  DecisionStageId,
  routeSteps,
  Screen,
  StudentScreen,
  SupportLevel,
} from '../data/story';
import type { AudioVoice } from '../data/audioScript';

export type ReflectionResponses = {
  studentCode: string;
  mainProblem: string;
  affectedPeople: string[];
  keyConsequence: string;
  finalDecision: string;
  justification: string;
  changedDecision: string;
  changeReason: string;
};

export type ProgressState = {
  screen: Screen;
  highestStep: number;
  fontScale: number;
  highContrast: boolean;
  audioIdea: string;
  audioVoice: AudioVoice | '';
  firstDecision: string;
  secondDecision: string;
  reviewDecision: string;
  changedViewAfterNewInfo: string;
  supportRequests: string[];
  perspectivesViewed: string[];
  reflection: ReflectionResponses;
};

export const storageKey = 'actividad3-progress-v2';

export const initialReflection: ReflectionResponses = {
  studentCode: '',
  mainProblem: '',
  affectedPeople: [],
  keyConsequence: '',
  finalDecision: '',
  justification: '',
  changedDecision: '',
  changeReason: '',
};

export const initialProgress: ProgressState = {
  screen: 'home',
  highestStep: 0,
  fontScale: 1,
  highContrast: false,
  audioIdea: '',
  audioVoice: '',
  firstDecision: '',
  secondDecision: '',
  reviewDecision: '',
  changedViewAfterNewInfo: '',
  supportRequests: [],
  perspectivesViewed: [],
  reflection: initialReflection,
};

const studentRoute = activityStory.studentRoute;

export function getRouteIndex(screen: Screen): number {
  const index = studentRoute.indexOf(screen as StudentScreen);
  return index === -1 ? studentRoute.length : index;
}

export function getStepLabel(screen: Screen): string {
  return routeSteps.find((step) => step.id === screen)?.label ?? screen;
}

export function getDecisionOption(stageId: DecisionStageId, optionId: string): DecisionOption | undefined {
  return activityStory.stages[stageId].options.find((option) => option.id === optionId);
}

export function getDecisionTrail(progress: ProgressState): DecisionOption[] {
  return [
    getDecisionOption('initial', progress.firstDecision),
    getDecisionOption('second', progress.secondDecision),
    getDecisionOption('review', progress.reviewDecision),
  ].filter((option): option is DecisionOption => Boolean(option));
}

export function getSupportLevel(progress: Pick<ProgressState, 'supportRequests' | 'perspectivesViewed'>, draftText = ''): SupportLevel {
  const words = draftText.trim().split(/\s+/).filter(Boolean);
  const hasBriefDraft = words.length > 0 && words.length < 12;

  if (progress.supportRequests.length >= 2 || hasBriefDraft) {
    return 'guided';
  }

  if (progress.supportRequests.length === 0 && progress.perspectivesViewed.length >= 2) {
    return 'challenge';
  }

  return 'steady';
}

export function addUniqueItem(items: string[], value: string): string[] {
  return items.includes(value) ? items : [...items, value];
}

export function toggleItem(items: string[], value: string): string[] {
  return items.includes(value) ? items.filter((item) => item !== value) : [...items, value];
}

export function validateReflection(progress: ProgressState): string[] {
  const errors: string[] = [];
  const { reflection, audioIdea } = progress;

  if (!progress.firstDecision) errors.push('Completa la primera decisión.');
  if (!progress.changedViewAfterNewInfo) errors.push('Responde cómo cambió tu mirada con la nueva información.');
  if (!progress.secondDecision) errors.push('Completa la segunda decisión.');
  if (!progress.reviewDecision) errors.push('Completa el momento de revisión.');
  if (!reflection.studentCode.trim()) errors.push('Escribe tu código o seudónimo.');
  if (!audioIdea.trim()) errors.push('Recupera una idea del audio.');
  if (!reflection.mainProblem.trim()) errors.push('Describe el problema principal.');
  if (reflection.affectedPeople.length === 0) errors.push('Selecciona al menos una persona o grupo afectado.');
  if (!reflection.keyConsequence.trim()) errors.push('Menciona una consecuencia que te hizo pensar.');
  if (!reflection.finalDecision.trim()) errors.push('Explica qué decisión tomarías al final.');
  if (!reflection.justification.trim()) errors.push('Agrega las razones de tu decisión.');
  if (!reflection.changedDecision.trim()) errors.push('Indica si mantuviste o cambiaste tu postura.');
  if (!reflection.changeReason.trim()) errors.push('Cuenta qué información o razón influyó en tu postura.');

  return errors;
}

export function getBriefResponseFlags(progress: ProgressState): string[] {
  const fields: Array<[keyof ReflectionResponses, string, number]> = [
    ['mainProblem', 'problema identificado', 10],
    ['keyConsequence', 'consecuencia destacada', 8],
    ['finalDecision', 'decisión final', 10],
    ['justification', 'justificación', 16],
    ['changeReason', 'razón de cambio o mantenimiento', 10],
  ];

  return fields
    .filter(([key, , minWords]) => {
      const value = progress.reflection[key];
      if (Array.isArray(value)) return false;
      const words = value.trim().split(/\s+/).filter(Boolean);
      return words.length > 0 && words.length < minWords;
    })
    .map(([, label]) => label);
}

export function getRouteCompleteness(progress: ProgressState): Record<DecisionStageId, boolean> {
  return {
    initial: Boolean(progress.firstDecision),
    second: Boolean(progress.secondDecision),
    review: Boolean(progress.reviewDecision),
  };
}
