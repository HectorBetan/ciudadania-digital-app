export type StoryImageId =
  | 'cover'
  | 'conflict'
  | 'andresAppearsToLaugh'
  | 'samuelThinking'
  | 'privateMessage'
  | 'andresPerspective'
  | 'samuelPerspective'
  | 'groupPerspective'
  | 'alternatives'
  | 'closing';

export type StoryImage = {
  id: StoryImageId;
  fileName: string;
  alt: string;
};

export const storyImages: Record<StoryImageId, StoryImage> = {
  cover: {
    id: 'cover',
    fileName: 'img01.png',
    alt:
      'Estudiantes frente a una situación digital, como introducción a una historia sobre escuchar, pensar y decidir.',
  },
  conflict: {
    id: 'conflict',
    fileName: 'img02.png',
    alt:
      'Compañeros observan una conversación digital en la que circula una broma dentro del grupo.',
  },
  andresAppearsToLaugh: {
    id: 'andresAppearsToLaugh',
    fileName: 'img03.png',
    alt:
      'Andrés aparece sonriendo frente al grupo en una escena donde todavía no se conoce cómo se siente.',
  },
  samuelThinking: {
    id: 'samuelThinking',
    fileName: 'img04.png',
    alt:
      'Samuel observa la conversación digital y piensa qué podría hacer antes de tomar una decisión.',
  },
  privateMessage: {
    id: 'privateMessage',
    fileName: 'img05.png',
    alt:
      'Andrés escribe un mensaje privado a Samuel para contarle cómo se siente con la situación.',
  },
  andresPerspective: {
    id: 'andresPerspective',
    fileName: 'img06.png',
    alt:
      'Andrés presenta su punto de vista sobre la broma y cómo vivió la conversación del grupo.',
  },
  samuelPerspective: {
    id: 'samuelPerspective',
    fileName: 'img07.png',
    alt:
      'Samuel expresa su duda entre cuidar lo que Andrés le contó y pensar en cómo intervenir.',
  },
  groupPerspective: {
    id: 'groupPerspective',
    fileName: 'img08.png',
    alt:
      'Integrantes del grupo explican cómo interpretaron la reacción de Andrés dentro de la conversación.',
  },
  alternatives: {
    id: 'alternatives',
    fileName: 'img09.png',
    alt:
      'Escena de reflexión sobre varias alternativas y posibles consecuencias antes de decidir.',
  },
  closing: {
    id: 'closing',
    fileName: 'img10.png',
    alt:
      'Grupo en una escena de cierre relacionada con escuchar, pensar y decidir en convivencia digital.',
  },
};

export function getImageSrc(image: StoryImage): string {
  return `${import.meta.env.BASE_URL}images/${image.fileName}`;
}
