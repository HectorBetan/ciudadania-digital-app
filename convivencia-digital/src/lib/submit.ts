import type { AudioVoice } from '../data/audioScript';

export type SubmissionPayload = {
  studentCode: string;
  audioIdea: string;
  audioVoice: AudioVoice | '';
  firstDecision: string;
  usedHint: boolean;
  supportRequests: string[];
  adaptiveLevel: string;
  perspectivesViewed: string[];
  changedViewAfterNewInfo: string;
  secondDecision: string;
  reviewDecision: string;
  mainProblem: string;
  affectedPeople: string[];
  keyConsequence: string;
  finalDecision: string;
  justification: string;
  changedDecision: string;
  changeReason: string;
  briefResponseFlags: string[];
  submittedAt: string;
};

export type SubmitResult = {
  ok: boolean;
  mode: 'demo' | 'remote' | 'error';
  message: string;
};

const requiredTextFields: Array<keyof Pick<
  SubmissionPayload,
  | 'studentCode'
  | 'audioIdea'
  | 'firstDecision'
  | 'changedViewAfterNewInfo'
  | 'secondDecision'
  | 'reviewDecision'
  | 'mainProblem'
  | 'keyConsequence'
  | 'finalDecision'
  | 'justification'
  | 'changedDecision'
  | 'changeReason'
>> = [
  'studentCode',
  'audioIdea',
  'firstDecision',
  'changedViewAfterNewInfo',
  'secondDecision',
  'reviewDecision',
  'mainProblem',
  'keyConsequence',
  'finalDecision',
  'justification',
  'changedDecision',
  'changeReason',
];

function validatePayload(payload: SubmissionPayload): string[] {
  const missing = requiredTextFields.filter((key) => !payload[key].trim());
  const errors = missing.map((key) => `Falta el campo ${key}.`);

  if (payload.affectedPeople.length === 0) {
    errors.push('Falta seleccionar al menos una persona o grupo afectado.');
  }

  return errors;
}

export async function submitResponse(payload: SubmissionPayload): Promise<SubmitResult> {
  const validationErrors = validatePayload(payload);

  if (validationErrors.length > 0) {
    return {
      ok: false,
      mode: 'error',
      message: 'Revisa las respuestas obligatorias antes de enviar.',
    };
  }

  const endpoint = import.meta.env.VITE_SUBMISSION_ENDPOINT?.trim();

  if (!endpoint) {
    return {
      ok: true,
      mode: 'demo' as const,
      message: 'Modo demostración: la respuesta se completó, pero no se envió a una base de datos.',
    };
  }

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    try {
      await fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } finally {
      window.clearTimeout(timeout);
    }

    return {
      ok: true,
      mode: 'remote' as const,
      message: 'Respuesta enviada. Puedes cerrar esta página cuando termines.',
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      mode: 'error' as const,
      message: 'No fue posible enviar la respuesta. Informa al docente antes de cerrar la página.',
    };
  }
}
