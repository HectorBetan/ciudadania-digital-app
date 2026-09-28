import type { StoryImageId } from './images';

export const routeSteps = [
  { id: 'home', label: 'Inicio' },
  { id: 'audio', label: 'Audio' },
  { id: 'story1', label: 'Primera decisión' },
  { id: 'reveal', label: 'Nueva información' },
  { id: 'story2', label: 'Segunda decisión' },
  { id: 'review', label: 'Revisión' },
  { id: 'reflection', label: 'Mi ruta' },
  { id: 'teacher', label: 'Docente' },
  { id: 'done', label: 'Cierre' },
] as const;

export type Screen = (typeof routeSteps)[number]['id'];
export type StudentScreen = Exclude<Screen, 'teacher'>;
export type DecisionStageId = 'initial' | 'second' | 'review';
export type SupportLevel = 'steady' | 'guided' | 'challenge';

export type ChatMessage = {
  id: string;
  speaker: string;
  text: string;
  meta?: string;
  variant?: 'peer' | 'samuel' | 'private' | 'system';
};

export type DecisionOption = {
  id: string;
  label: string;
  shortLabel: string;
  consequence: string;
  reflection: string;
  perspectivePrompt: string;
};

export type DecisionStage = {
  id: DecisionStageId;
  eyebrow: string;
  title: string;
  context: string[];
  question: string;
  supportTitle: string;
  supportQuestions: Record<SupportLevel, string[]>;
  options: DecisionOption[];
};

export type Perspective = {
  id: string;
  name: string;
  role: string;
  text: string;
  question: string;
  imageId?: StoryImageId;
};

export type StoryContent = {
  unit: string;
  activity: string;
  title: string;
  subtitle: string;
  studentRoute: StudentScreen[];
  home: {
    eyebrow: string;
    title: string;
    intro: string;
    reminder: string;
  };
  audioBridge: {
    title: string;
    text: string;
    question: string;
  };
  initialChat: ChatMessage[];
  privateMessage: ChatMessage;
  perspectives: Perspective[];
  stages: Record<DecisionStageId, DecisionStage>;
  reflectionDimensions: string[];
  affectedPeopleOptions: string[];
};

export const activityStory: StoryContent = {
  unit: 'Decidir también es convivir',
  activity: 'Actividad 3',
  title: '¿Qué harías tú?',
  subtitle: 'Decisiones que cambian la historia',
  studentRoute: ['home', 'audio', 'story1', 'reveal', 'story2', 'review', 'reflection', 'done'],
  home: {
    eyebrow: 'Ética y Valores · Grado 5.º',
    title: 'Decidir también es convivir',
    intro:
      'Vas a vivir una situación de convivencia digital. La meta no es adivinar una respuesta esperada, sino reconocer el problema, escuchar perspectivas, anticipar consecuencias y explicar tus razones.',
    reminder:
      'Puedes leer, escuchar, pedir apoyo, volver a revisar la información y cambiar o mantener tus decisiones cuando tengas mejores razones.',
  },
  audioBridge: {
    title: 'Antes de entrar al chat',
    text:
      'El audio propone una ruta para pensar: identificar el problema, reconocer personas involucradas, mirar perspectivas, comparar alternativas, anticipar consecuencias y argumentar. Lleva una idea de esa ruta a la historia.',
    question: '¿Qué idea del audio quieres recordar mientras decides?',
  },
  initialChat: [
    {
      id: 'm1',
      speaker: 'Mateo',
      text: 'Miren el meme que hicieron de Andrés. Me dio mucha risa.',
      meta: '8:03 a. m.',
      variant: 'peer',
    },
    {
      id: 'm2',
      speaker: 'Laura',
      text: 'Jaja, lo voy a mandar al grupo del descanso.',
      meta: '8:04 a. m.',
      variant: 'peer',
    },
    {
      id: 'm3',
      speaker: 'Camilo',
      text: 'Andrés también se está riendo, entonces todo bien.',
      meta: '8:04 a. m.',
      variant: 'peer',
    },
    {
      id: 'm4',
      speaker: 'Andrés',
      text: 'Jaja.',
      meta: '8:05 a. m.',
      variant: 'peer',
    },
    {
      id: 'm5',
      speaker: 'Samuel',
      text: 'No sé si reenviarlo, dejarlo pasar o decir algo.',
      meta: '8:06 a. m.',
      variant: 'samuel',
    },
  ],
  privateMessage: {
    id: 'private-andres',
    speaker: 'Andrés',
    text:
      'La verdad sí me molestó. Me reí porque no quería que pensaran que soy demasiado sensible. Pero por favor no les digas que te conté.',
    meta: 'Mensaje privado a Samuel · 8:12 a. m.',
    variant: 'private',
  },
  perspectives: [
    {
      id: 'andres',
      name: 'Andrés',
      role: 'Persona mencionada en el meme',
      imageId: 'andresPerspective',
      text:
        'Me dio pena decir delante de todos que me estaba molestando. Me reí para que no pensaran que era demasiado sensible, pero no quería que el meme siguiera circulando.',
      question: '¿Qué puede cambiar cuando una persona se ríe para protegerse y no porque esté cómoda?',
    },
    {
      id: 'group',
      name: 'Una compañera del grupo',
      role: 'Participante de la conversación',
      imageId: 'groupPerspective',
      text:
        'Pensamos que estaba bien porque Andrés también respondió con risa. Nadie preguntó si de verdad se sentía tranquilo con el meme.',
      question: '¿Qué señales del grupo pueden confundirse con permiso o aceptación?',
    },
    {
      id: 'samuel',
      name: 'Samuel',
      role: 'Quien debe decidir cómo actuar',
      imageId: 'samuelPerspective',
      text:
        'Andrés me confió algo privado. Quiero cuidar su confianza, pero también veo que si nadie interviene el meme puede llegar a más personas.',
      question: '¿Cómo se puede cuidar la privacidad de alguien y, al mismo tiempo, buscar que la situación no siga creciendo?',
    },
    {
      id: 'teacher',
      name: 'Docente de grupo',
      role: 'Adulto de confianza',
      text:
        'A veces pedir ayuda no significa acusar a alguien, sino buscar una forma cuidadosa de frenar una situación y acompañar a quienes están involucrados.',
      question: '¿En qué momento pedir apoyo puede abrir una conversación más segura?',
    },
  ],
  stages: {
    initial: {
      id: 'initial',
      eyebrow: 'Escena 1 · Información incompleta',
      title: 'La broma que se salió de control',
      context: [
        'Samuel lee el chat del curso. Todavía no sabe cómo se siente Andrés; solo ve que respondió con risa y que otras personas quieren reenviar el meme.',
        'La primera decisión ocurre antes de conocer toda la información. Detenerse también hace parte de decidir.',
      ],
      question: '¿Qué harías si fueras Samuel en este primer momento?',
      supportTitle: 'Apoyo para decidir con información incompleta',
      supportQuestions: {
        steady: [
          '¿Qué sabes con seguridad y qué estás suponiendo?',
          '¿A quién más podría afectar que el meme se siga compartiendo?',
          '¿Qué podría pasar después si nadie pregunta cómo se siente Andrés?',
        ],
        guided: [
          'Completa esta idea: “No sé todavía si Andrés se siente...”',
          'Nombra dos personas o grupos que podrían verse afectados.',
          'Elige una consecuencia posible para hoy y otra para después.',
        ],
        challenge: [
          'Además de Andrés, ¿qué efecto puede tener esta conversación en la manera como el grupo trata futuras bromas?',
          '¿Qué alternativa cuida la convivencia sin afirmar algo que todavía no sabes?',
        ],
      },
      options: [
        {
          id: 'share',
          label: 'Reenviar el meme porque parece que a Andrés también le dio risa.',
          shortLabel: 'Reenviar el meme',
          consequence:
            'El meme llega a otro grupo y aparecen nuevas versiones. Como Andrés sigue respondiendo poco, varias personas interpretan que no hay problema.',
          reflection: '¿Que alguien se ría significa siempre que está cómodo con lo que está pasando?',
          perspectivePrompt: 'Piensa qué señales faltan antes de concluir que una persona está de acuerdo.',
        },
        {
          id: 'silent',
          label: 'No reenviarlo, pero quedarse callado para no meterse en problemas.',
          shortLabel: 'Quedarse callado',
          consequence:
            'Samuel no aumenta la circulación del meme, pero el chat continúa. Como nadie marca un límite, algunas personas creen que la broma no afecta a nadie.',
          reflection: '¿No participar es lo mismo que ayudar a detener una situación que puede afectar a alguien?',
          perspectivePrompt: 'Observa si el silencio protege a alguien o solo evita una conversación difícil.',
        },
        {
          id: 'pause',
          label: 'Pedir que esperen antes de reenviarlo y preguntar si Andrés está tranquilo con eso.',
          shortLabel: 'Pedir una pausa',
          consequence:
            'Algunas personas paran por un momento. Otras dicen que es solo una broma y que no hace falta preguntar tanto.',
          reflection: '¿Qué información te falta para comprender mejor cómo se siente Andrés?',
          perspectivePrompt: 'Fíjate en cómo una pausa puede abrir espacio para preguntar sin señalar a nadie.',
        },
        {
          id: 'private-check',
          label: 'Escribirle a Andrés en privado para saber cómo está antes de actuar en el grupo.',
          shortLabel: 'Preguntar en privado',
          consequence:
            'Samuel busca más información sin exponer a Andrés delante de todos. Mientras espera respuesta, el meme todavía puede seguir circulando.',
          reflection: '¿Qué ventaja y qué límite tiene buscar información antes de intervenir?',
          perspectivePrompt: 'Considera cuándo preguntar primero ayuda y cuándo podría ser necesario actuar rápido.',
        },
      ],
    },
    second: {
      id: 'second',
      eyebrow: 'Escena 2 · Nueva información',
      title: 'Ahora Samuel sabe algo más',
      context: [
        'Andrés le confió a Samuel que el meme sí le molestó, pero pidió que no contara el mensaje privado.',
        'La decisión ahora tiene más elementos: cuidar la privacidad, frenar la circulación y pensar en el bienestar de Andrés.',
      ],
      question: '¿Qué debería hacer Samuel ahora?',
      supportTitle: 'Apoyo para equilibrar cuidado y privacidad',
      supportQuestions: {
        steady: [
          '¿Qué información cambió tu manera de ver la situación?',
          '¿Cómo se puede cuidar a Andrés sin contar todo lo que dijo?',
          '¿Qué podría pasar si el meme continúa durante el día?',
        ],
        guided: [
          'Escribe una frase que Samuel podría decir sin revelar el mensaje privado.',
          'Separa dos asuntos: detener el meme y cuidar la confianza de Andrés.',
          'Piensa a qué adulto de confianza podría acudir si la situación crece.',
        ],
        challenge: [
          '¿Qué tensión aparece entre respetar la privacidad y buscar ayuda?',
          '¿Qué alternativa evita decidir por Andrés, pero tampoco deja solo el problema?',
        ],
      },
      options: [
        {
          id: 'ask-andres',
          label: 'Hablar con Andrés y preguntarle cómo quiere manejar la situación.',
          shortLabel: 'Hablar con Andrés',
          consequence:
            'Andrés participa en la decisión. Samuel entiende mejor qué información puede compartir y qué tipo de apoyo podría hacerle sentir cuidado.',
          reflection: '¿Qué cambia cuando la persona afectada puede expresar qué necesita?',
          perspectivePrompt: 'Vuelve a mirar si la decisión incluye la voz de la persona afectada.',
        },
        {
          id: 'ask-group',
          label: 'Pedir al grupo que pare sin revelar lo que Andrés contó en privado.',
          shortLabel: 'Pedir al grupo que pare',
          consequence:
            'El grupo recibe un límite sin conocer el mensaje privado. Algunas personas dejan de compartir; otras preguntan por qué Samuel se preocupa tanto.',
          reflection: '¿Cómo puedes defender a alguien sin revelar información que te confió?',
          perspectivePrompt: 'Piensa qué palabras podrían poner un límite sin exponer a Andrés.',
        },
        {
          id: 'adult',
          label: 'Buscar apoyo de un adulto de confianza y contar solo lo necesario.',
          shortLabel: 'Buscar apoyo adulto',
          consequence:
            'Un adulto puede acompañar la situación y ayudar a detenerla. Samuel debe cuidar qué detalles comparte y explicar que Andrés pidió reserva.',
          reflection: '¿Cuándo pedir ayuda puede ser una forma de cuidar y no de traicionar la confianza?',
          perspectivePrompt: 'Distingue entre contar por chisme y buscar apoyo para proteger a alguien.',
        },
        {
          id: 'wait',
          label: 'Esperar hasta hablar con Andrés en persona antes de intervenir.',
          shortLabel: 'Esperar un momento',
          consequence:
            'Samuel cuida la conversación privada, pero durante la espera el meme puede seguir llegando a más personas.',
          reflection: '¿Qué riesgos aparecen cuando esperar parece prudente, pero la situación sigue avanzando?',
          perspectivePrompt: 'Observa si el tiempo ayuda a pensar mejor o permite que el problema crezca.',
        },
      ],
    },
    review: {
      id: 'review',
      eyebrow: 'Momento de revisión · Antes de cerrar',
      title: 'Samuel ajusta su plan',
      context: [
        'Después de pensar en las consecuencias, Samuel se da cuenta de que su decisión necesita una forma concreta de llevarse a cabo.',
        'Revisar una decisión no significa fallar. Puede ayudar a cuidar mejor a las personas involucradas.',
      ],
      question: 'Antes de actuar, ¿qué debería revisar Samuel primero?',
      supportTitle: 'Apoyo para revisar sin empezar de cero',
      supportQuestions: {
        steady: [
          '¿Qué parte de tu decisión quieres mantener?',
          '¿Qué información nueva te hizo ajustar algo?',
          '¿Qué consecuencia quieres cuidar con más atención?',
        ],
        guided: [
          'Completa: “Mantengo mi idea de..., pero necesito revisar...”',
          'Elige una persona afectada y piensa qué necesitaría escuchar.',
          'Nombra una acción pequeña que Samuel pueda hacer hoy.',
        ],
        challenge: [
          '¿Qué detalle de tu plan podría malinterpretar el grupo?',
          '¿Cómo sabría Samuel después si su decisión ayudó a la convivencia?',
        ],
      },
      options: [
        {
          id: 'privacy',
          label: 'Qué puede decir sin revelar el mensaje privado de Andrés.',
          shortLabel: 'Cuidar la privacidad',
          consequence:
            'Samuel prepara una frase centrada en la convivencia del grupo, no en el secreto de Andrés. Así reduce el riesgo de exponerlo.',
          reflection: '¿Qué información es necesaria compartir y cuál puede mantenerse en reserva?',
          perspectivePrompt: 'Relaciona privacidad con cuidado, no solo con guardar silencio.',
        },
        {
          id: 'support',
          label: 'A quién pedir apoyo si el grupo no se detiene.',
          shortLabel: 'Planear apoyo',
          consequence:
            'Samuel identifica un adulto de confianza y piensa cómo pedir ayuda sin convertir la situación en un señalamiento público.',
          reflection: '¿Qué apoyo puede ayudar a resolver sin aumentar la exposición de Andrés?',
          perspectivePrompt: 'Piensa en apoyos proporcionales: ni dejar solo el problema ni volverlo espectáculo.',
        },
        {
          id: 'words',
          label: 'Qué palabras usar para poner un límite sin atacar a sus compañeros.',
          shortLabel: 'Elegir las palabras',
          consequence:
            'Samuel ensaya una forma de hablar que invita a detener el meme y a pensar en consecuencias, sin convertir la conversación en pelea.',
          reflection: '¿Cómo cambia una conversación cuando el límite se expresa con respeto y claridad?',
          perspectivePrompt: 'Conecta argumentar con explicar razones, no con ganar una discusión.',
        },
      ],
    },
  },
  reflectionDimensions: [
    'Comprensión del dilema',
    'Toma de perspectiva',
    'Análisis de alternativas',
    'Consideración de consecuencias',
    'Argumentación',
  ],
  affectedPeopleOptions: [
    'Andrés',
    'Samuel',
    'Quienes compartieron el meme',
    'El grupo del curso',
    'Familias o adultos que podrían acompañar',
    'Otras personas que reciban el meme',
  ],
};

export const stageOneOptions = activityStory.stages.initial.options;
export const stageTwoOptions = activityStory.stages.second.options;
export const reviewOptions = activityStory.stages.review.options;
export const perspectives = activityStory.perspectives;
