import { activityStory } from './story';

export type OfflineSessionId = 'session-1' | 'session-2' | 'session-3';
export type PrintableSessionId = OfflineSessionId;
export type StorySequenceSessionId = Extract<OfflineSessionId, 'session-1' | 'session-2'>;
export type OfflineAvailability = 'available' | 'planned';
export type OfflineResourceType = 'audio' | 'transcript' | 'story' | 'printable' | 'teacher-guide';
export type OfflineResourceAction =
  | 'download-file'
  | 'download-transcript'
  | 'open-story-print'
  | 'open-student-print'
  | 'open-teacher-print';

export type OfflineSession = {
  id: OfflineSessionId;
  number: number;
  title: string;
  dilemma: string;
  description: string;
  availability: OfflineAvailability;
};

export type OfflineResource = {
  id: string;
  sessionId: OfflineSessionId;
  title: string;
  description: string;
  type: OfflineResourceType;
  audience: 'Estudiantes' | 'Docentes' | 'Docentes y estudiantes';
  availability: OfflineAvailability;
  action: OfflineResourceAction;
  path?: string;
  downloadName?: string;
  fileSize?: string;
  buttonLabel: string;
};

export const offlineSessions: OfflineSession[] = [
  {
    id: 'session-1',
    number: 1,
    title: 'Decidir con información incompleta',
    dilemma: 'La broma que se salió de control · Primera parte',
    description: 'Inicio de la historia, chat del grupo y primera decisión antes de conocer toda la información.',
    availability: 'available',
  },
  {
    id: 'session-2',
    number: 2,
    title: 'Revisar, decidir y argumentar',
    dilemma: 'La broma que se salió de control · Segunda parte',
    description: 'Continuación de la historia: nueva información, perspectivas, segunda decisión, revisión y cierre.',
    availability: 'available',
  },
  {
    id: 'session-3',
    number: 3,
    title: 'Participar también es decidir juntos',
    dilemma: 'El último cambio del mural',
    description: 'Nuevo caso impreso sobre participación, acuerdos y responsabilidad en un trabajo digital compartido.',
    availability: 'available',
  },
];

export const offlineResources: OfflineResource[] = [
  {
    id: 'session-1-printable',
    sessionId: 'session-1',
    title: 'Actividad imprimible · Primera parte',
    description: 'Inicio del dilema, conversación del grupo, alternativas y primera decisión con espacio para responder.',
    type: 'printable',
    audience: 'Docentes y estudiantes',
    availability: 'available',
    action: 'open-student-print',
    buttonLabel: 'Preparar actividad de la sesión 1',
  },
  {
    id: 'session-1-female-audio',
    sessionId: 'session-1',
    title: 'Audio introductorio · voz femenina',
    description: 'Audio “Antes de decidir: pensar también es convivir”, para iniciar la ruta de pensamiento.',
    type: 'audio',
    audience: 'Docentes y estudiantes',
    availability: 'available',
    action: 'download-file',
    path: 'audio/decidir-tambien-es-convivir-Voz-Femenina.mp3',
    downloadName: 'decidir-tambien-es-convivir-voz-femenina.mp3',
    fileSize: '4,8 MB',
    buttonLabel: 'Descargar audio – voz femenina',
  },
  {
    id: 'session-1-male-audio',
    sessionId: 'session-1',
    title: 'Audio introductorio · voz masculina',
    description: 'El mismo guion introductorio, narrado con voz masculina.',
    type: 'audio',
    audience: 'Docentes y estudiantes',
    availability: 'available',
    action: 'download-file',
    path: 'audio/decidir-tambien-es-convivir-Voz-Masculina.mp3',
    downloadName: 'decidir-tambien-es-convivir-voz-masculina.mp3',
    fileSize: '4,8 MB',
    buttonLabel: 'Descargar audio – voz masculina',
  },
  {
    id: 'session-1-transcript',
    sessionId: 'session-1',
    title: 'Transcripción accesible del audio',
    description: 'Texto completo del audio, generado desde el mismo guion que utiliza la aplicación.',
    type: 'transcript',
    audience: 'Docentes y estudiantes',
    availability: 'available',
    action: 'download-transcript',
    downloadName: 'transcripcion-decidir-tambien-es-convivir.txt',
    buttonLabel: 'Descargar transcripción',
  },
  {
    id: 'session-1-teacher-guide',
    sessionId: 'session-1',
    title: 'Orientaciones docentes · Primera parte',
    description: 'Guía para acompañar la lectura del chat y una primera decisión con información incompleta.',
    type: 'teacher-guide',
    audience: 'Docentes',
    availability: 'available',
    action: 'open-teacher-print',
    buttonLabel: 'Preparar orientaciones de la sesión 1',
  },
  {
    id: 'session-2-printable',
    sessionId: 'session-2',
    title: 'Actividad imprimible · Segunda parte',
    description: 'Nueva información, perspectivas, decisiones, consecuencias y reflexión final de la misma historia.',
    type: 'printable',
    audience: 'Docentes y estudiantes',
    availability: 'available',
    action: 'open-student-print',
    buttonLabel: 'Preparar actividad de la sesión 2',
  },
  {
    id: 'session-2-teacher-guide',
    sessionId: 'session-2',
    title: 'Orientaciones docentes · Segunda parte',
    description: 'Guía para trabajar perspectivas, consecuencias, revisión de la decisión y argumentación.',
    type: 'teacher-guide',
    audience: 'Docentes',
    availability: 'available',
    action: 'open-teacher-print',
    buttonLabel: 'Preparar orientaciones de la sesión 2',
  },
  {
    id: 'session-3-story',
    sessionId: 'session-3',
    title: 'Relato del caso',
    description: 'Historia completa “El último cambio del mural”, con personajes, dilema abierto y preguntas iniciales.',
    type: 'story',
    audience: 'Docentes y estudiantes',
    availability: 'available',
    action: 'open-story-print',
    buttonLabel: 'Preparar relato de la sesión 3',
  },
  {
    id: 'session-3-printable',
    sessionId: 'session-3',
    title: 'Actividad para estudiantes',
    description: 'Guía de análisis con perspectivas, laboratorio de alternativas, mapa de consecuencias y decisión revisada.',
    type: 'printable',
    audience: 'Estudiantes',
    availability: 'available',
    action: 'open-student-print',
    buttonLabel: 'Preparar actividad de la sesión 3',
  },
  {
    id: 'session-3-teacher-guide',
    sessionId: 'session-3',
    title: 'Orientaciones para el docente',
    description: 'Planeación completa con mediación, DUA, evaluación, retroalimentación y cierre.',
    type: 'teacher-guide',
    audience: 'Docentes',
    availability: 'available',
    action: 'open-teacher-print',
    buttonLabel: 'Preparar orientaciones de la sesión 3',
  },
];

export const offlineReflectionPrompts = [
  '¿Cuál consideras que era el problema principal?',
  '¿Quiénes podían verse afectados y de qué manera?',
  '¿Qué consecuencia fue la que más te hizo pensar?',
  'Después de conocer las perspectivas, ¿qué decisión tomarías?',
  '¿Qué razones apoyan tu decisión?',
  '¿Cambiaste alguna decisión durante la historia? ¿Qué hizo que la mantuvieras o cambiaras?',
];

export type OfflineTeacherGuide = {
  purpose: string;
  learningOutcomes: string[];
  suggestedUse: string[];
  mediationQuestions: string[];
  supports: string[];
  assessmentNote: string;
  closing: string;
};

const sharedAssessmentNote =
  'La actividad valora la comprensión del problema, las perspectivas, las consecuencias y la argumentación. No califica como correcta o incorrecta la opción moral elegida.';

export const offlineTeacherGuides: Record<StorySequenceSessionId, OfflineTeacherGuide> = {
  'session-1': {
    purpose:
      'Reconocer qué se sabe y qué se está suponiendo ante una situación de convivencia digital, para tomar una primera decisión con información incompleta.',
    learningOutcomes: activityStory.reflectionDimensions.slice(0, 3),
    suggestedUse: [
      'Inicia con el audio o su transcripción y pide que cada estudiante anote una idea para recordar al decidir.',
      'Presenta el chat y la primera decisión sin anticipar el mensaje privado ni la continuación de la historia.',
      'Compara las alternativas y sus posibles consecuencias sin declarar una respuesta moral única.',
    ],
    mediationQuestions: activityStory.stages.initial.supportQuestions.steady,
    supports: [
      'Leer en voz alta o usar el audio y la transcripción de manera complementaria.',
      'Distinguir en dos columnas qué se sabe con seguridad y qué se está suponiendo.',
      'Permitir respuesta individual, conversación en parejas y posterior puesta en común.',
    ],
    assessmentNote: sharedAssessmentNote,
    closing:
      'Cierra registrando la primera decisión y sus razones. Conserva la hoja para retomarla en la sesión 2, cuando aparecerá nueva información.',
  },
  'session-2': {
    purpose:
      'Revisar una decisión cuando aparece nueva información, considerar perspectivas y consecuencias, y argumentar una decisión final.',
    learningOutcomes: activityStory.reflectionDimensions,
    suggestedUse: [
      'Retoma brevemente la primera decisión de la sesión 1, sin juzgarla ni corregirla.',
      'Presenta por momentos el mensaje privado, las perspectivas, la segunda decisión y la revisión del plan.',
      'Finaliza con la reconstrucción individual de la ruta de decisión y una conversación sobre las razones.',
    ],
    mediationQuestions: [
      ...activityStory.stages.second.supportQuestions.steady,
      ...activityStory.stages.review.supportQuestions.steady,
    ],
    supports: [
      'Permitir volver al chat y a la primera decisión antes de responder.',
      'Entregar las perspectivas y preguntas por bloques, con tiempo adicional para escribir.',
      'Diferenciar entre cuidar la privacidad, guardar silencio y pedir apoyo de forma cuidadosa.',
    ],
    assessmentNote: sharedAssessmentNote,
    closing:
      'Invita a comparar la decisión inicial y la final: qué información cambió o confirmó la mirada, qué consecuencias aparecieron y qué razones sostienen la decisión.',
  },
};

// Compatibilidad para consumidores existentes: corresponde a la guía de cierre de la historia interactiva.
export const offlineTeacherGuide = offlineTeacherGuides['session-2'];

export function getOfflineResourceHref(resource: OfflineResource): string | undefined {
  return resource.path ? `${import.meta.env.BASE_URL}${resource.path}` : undefined;
}
