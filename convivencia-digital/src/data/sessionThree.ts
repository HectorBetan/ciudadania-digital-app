export type SessionThreePerson = {
  name: string;
  role: string;
  perspective: string;
};

export type SessionThreeAlternative = {
  id: string;
  title: string;
  action: string;
};

export const sessionThree = {
  title: 'El último cambio del mural',
  subtitle: 'Un caso sobre participación, acuerdos y decisiones en un trabajo digital',
  theme: 'Participación justa y responsabilidad compartida en espacios digitales',
  introduction:
    'Este relato presenta un problema de convivencia que ocurre mientras un grupo prepara un trabajo escolar en un documento compartido. No hay una solución automática: cada posibilidad protege algo y también puede producir dificultades.',
  characters: [
    {
      name: 'Mariana',
      role: 'Organiza el trabajo y controla el archivo compartido.',
      perspective:
        'Quiere entregar a tiempo. Ha reunido las partes del grupo y teme que un cambio de última hora desordene lo que ya funciona.',
    },
    {
      name: 'Leo',
      role: 'Investigó los resultados de una encuesta del barrio.',
      perspective:
        'En casa casi no tiene conexión. Acordó conectarse desde la biblioteca para añadir sus hallazgos y explicarlos al grupo.',
    },
    {
      name: 'Sofía',
      role: 'Revisa el diseño y la claridad del mural.',
      perspective:
        'Ha corregido varias diapositivas y le preocupa que, por trabajar de prisa, se pierda información o se dañe la presentación.',
    },
    {
      name: 'Tomás',
      role: 'Participa en el equipo y observa los mensajes.',
      perspective:
        'Entiende la preocupación por el plazo, pero nota que una decisión sobre el acceso puede dejar a alguien sin participar.',
    },
  ] satisfies SessionThreePerson[],
  scenes: [
    {
      title: 'Un trabajo con tiempo contado',
      paragraphs: [
        'El grupo de Mariana, Leo, Sofía y Tomás debía crear un mural digital sobre el cuidado del agua en su barrio. La profesora había pedido combinar dibujos, resultados de una encuesta y una conclusión escrita por el equipo. El archivo debía enviarse antes de las siete de la noche.',
        'Durante la tarde, Mariana y Sofía organizaron las diapositivas. Tomás revisó la ortografía y buscó una imagen que pudiera usarse con permiso. Leo tenía la libreta con los resultados de la encuesta, pero en su casa la conexión fallaba. Por la mañana había dicho: “A las seis y cuarto estaré en la biblioteca. Allí puedo entrar al archivo y explicar qué significan los datos”.',
      ],
    },
    {
      title: 'Una decisión para proteger el trabajo',
      paragraphs: [
        'A las seis, Leo todavía no aparecía en el documento ni había enviado un mensaje nuevo. La conclusión estaba incompleta y, al mover una imagen, una diapositiva se desordenó. Sofía propuso cerrar la edición para evitar más cambios. Mariana cambió el permiso de Leo: desde ese momento podía mirar el mural, pero no editarlo.',
        '“Terminemos nosotros y pongamos su nombre. Así nadie pierde la entrega”, escribió Mariana. Sofía estuvo de acuerdo porque faltaban pocos minutos. Tomás pensó que el plan podía ayudar a cumplir el plazo, aunque también recordó que el grupo había aceptado esperar hasta las seis y cuarto.',
      ],
    },
    {
      title: 'El mensaje que faltaba',
      paragraphs: [
        'A las seis y veinte apareció un mensaje de Leo: “Ya estoy en la biblioteca. El archivo solo me deja mirar. Encontré algo importante: muchas familias dijeron que ahorran agua, pero no saben cómo informar una fuga. Necesito mostrarles cuáles respuestas son más confiables”.',
        'Mariana respondió en el chat privado del equipo: “Si volvemos a abrir el archivo, quizá no alcancemos a revisar. Podemos usar una frase de sus notas y explicarle después”. Sofía añadió que no quería borrar el trabajo de Leo, pero tampoco quería arriesgar la entrega de todo el grupo.',
        'Tomás vio que Leo seguía conectado. Podía guardar silencio y continuar, pedir que le devolvieran el acceso, proponer otra forma de incluir su aporte o explicar la dificultad a la profesora. También sabía que cualquier opción usaría parte del poco tiempo que quedaba. Puso las manos sobre el teclado, pero todavía no escribió.',
      ],
    },
  ],
  openingQuestions: [
    '¿El problema del grupo es solamente cumplir el plazo? ¿Qué otros asuntos están en juego?',
    '¿Qué crees que intenta cuidar cada personaje y qué podría estar dejando de ver?',
  ],
  alternatives: [
    {
      id: 'restore',
      title: 'Abrir un turno breve de edición',
      action: 'Devolver a Leo el acceso durante quince minutos, asignarle una parte concreta y revisar juntos antes de enviar.',
    },
    {
      id: 'mediate',
      title: 'Integrar el aporte con ayuda',
      action: 'Pedir a Leo que explique sus resultados por el chat mientras otra persona los incorpora al mural y confirma con él el texto final.',
    },
    {
      id: 'submit',
      title: 'Mantener el archivo cerrado',
      action: 'Entregar la versión actual para proteger el plazo y conversar después sobre la participación y los acuerdos del equipo.',
    },
    {
      id: 'teacher',
      title: 'Informar la dificultad',
      action: 'Escribir a la profesora antes de entregar, explicar brevemente el problema de acceso y preguntar cómo proceder.',
    },
  ] satisfies SessionThreeAlternative[],
  newInformation:
    'Antes de que Tomás responda, Leo escribe: “No quisiera que copiaran los números sin que pueda explicar cuáles respuestas son confiables. Puedo trabajar quince minutos, pero después la biblioteca cierra y pierdo la conexión”.',
  thinkingSupports: [
    'Una alternativa puede cuidar algo y, al mismo tiempo, crear un riesgo.',
    'Participar no significa solamente aparecer con el nombre en el trabajo.',
    'Un acuerdo puede revisarse cuando cambian el tiempo, la información o las posibilidades de una persona.',
  ],
};

export const sessionThreeTeacherGuide = {
  purpose:
    'Fortalecer el razonamiento ético-convivencial ante un conflicto de participación digital, para que el estudiantado compare alternativas, anticipe consecuencias y justifique decisiones que consideren tanto la tarea como a las personas.',
  unitRelation:
    'Complementa las sesiones 1 y 2 con un caso independiente. Mantiene la ruta de comprender, considerar perspectivas, analizar consecuencias, decidir, argumentar y revisar, pero cambia el conflicto: pasa de la circulación de un meme a la participación justa en un trabajo digital compartido.',
  competence:
    'Analiza dilemas de convivencia digital y construye decisiones argumentadas, considerando acuerdos, condiciones de participación, perspectivas y consecuencias para las personas y el grupo.',
  learningOutcomes: [
    'Distinguir hechos, interpretaciones y asuntos en tensión dentro de un dilema digital.',
    'Reconocer necesidades y preocupaciones legítimas desde distintas perspectivas.',
    'Construir o comparar alternativas sin reducirlas a “buena” o “mala”.',
    'Anticipar consecuencias inmediatas y posteriores para la tarea, las personas y el grupo.',
    'Justificar una decisión y revisarla cuando aparece información adicional.',
  ],
  duration: '70 a 90 minutos. También puede distribuirse en dos bloques de 40 minutos.',
  materials: [
    'Una copia del relato por estudiante, pareja o pequeño grupo.',
    'Una guía de actividad por estudiante.',
    'Lápiz o esfero; opcionalmente, notas adhesivas para comparar alternativas.',
    'No se requiere dispositivo, audio ni conexión a Internet.',
  ],
  groupOrganization: [
    'Lectura individual, compartida o acompañada, según las necesidades del grupo.',
    'Análisis inicial individual para conservar una primera postura propia.',
    'Conversación en parejas o grupos de tres antes de la decisión final individual.',
  ],
  dilemmaExplanation:
    'El caso enfrenta bienes que pueden entrar en tensión: cumplir un plazo, cuidar la calidad del trabajo, respetar acuerdos, reconocer condiciones desiguales de acceso y asegurar una participación real. Ninguna alternativa resuelve por sí sola todos estos asuntos; lo pedagógicamente importante es examinar qué protege, qué arriesga y cómo podría mejorarse.',
  steps: [
    'Presentación (5 min): explica que se analizará un caso sin buscar una respuesta única. Activa ideas sobre qué significa participar en un trabajo digital.',
    'Lectura del relato (10–15 min): permite lectura silenciosa, por turnos o mediada. Aclara vocabulario sin interpretar el dilema por el grupo.',
    'Comprensión y perspectivas (15 min): completa “Hechos, interpretaciones y asuntos en tensión” y el organizador de personajes.',
    'Laboratorio de alternativas (15–20 min): compara al menos dos opciones y permite crear una alternativa combinada o nueva.',
    'Mapa de consecuencias (10 min): diferencia efectos inmediatos y posteriores para la tarea y para las personas.',
    'Decisión provisional (5 min): cada estudiante escribe qué haría Tomás y por qué.',
    'Nueva información y revisión (10 min): lee el recuadro final; cada estudiante mantiene, amplía o cambia su decisión y explica la razón.',
    'Cierre (5–10 min): contrasta razones y recupera un acuerdo transferible a futuros trabajos digitales.',
  ],
  mediationQuestions: [
    '¿Qué sabemos con seguridad y qué estamos suponiendo sobre cada personaje?',
    '¿Poner el nombre de alguien garantiza que realmente participó?',
    '¿Qué acuerdos previos deberían influir en la decisión del grupo?',
    '¿Qué protege cada alternativa? ¿Qué riesgo introduce?',
    '¿Quién puede beneficiarse o verse limitado en cada posibilidad?',
    '¿Cómo cambiaría la decisión si hubiera más tiempo? ¿Y si quedaran solo dos minutos?',
    '¿Se pueden combinar alternativas para cuidar mejor la tarea y la participación?',
    '¿Qué nueva información sería importante preguntar antes de actuar?',
  ],
  duaSupports: [
    'Ofrecer lectura en voz alta, lectura por parejas o fragmentos separados por escenas.',
    'Permitir subrayar hechos con una marca y preocupaciones con otra; el trabajo no debe depender del color.',
    'Usar los comienzos de frase de la guía para apoyar la argumentación sin entregar una respuesta.',
    'Aceptar respuestas escritas, dictadas a un compañero o explicadas oralmente antes de registrarlas.',
    'Reducir la comparación a dos alternativas cuando sea necesario, conservando la exigencia de considerar consecuencias.',
    'Dar tiempo adicional y permitir volver al relato durante toda la actividad.',
  ],
  possibleDifficulties: [
    'Convertir el caso en un juicio rápido sobre quién “cumplió” o “incumplió”. Redirigir hacia los hechos disponibles, los acuerdos y las condiciones de acceso.',
    'Suponer que incluir el nombre equivale a participación. Preguntar qué decisiones, aportes y posibilidades reales tuvo cada integrante.',
    'Elegir una alternativa sin reconocer riesgos. Pedir una consecuencia para la tarea y otra para una persona.',
    'Centrarse únicamente en la conexión de Leo. Ampliar hacia comunicación, corresponsabilidad, tiempo, calidad y formas de participación.',
  ],
  deepening: [
    'Diseñar un protocolo breve para trabajos compartidos cuando alguien pierde acceso.',
    'Comparar quién controla los permisos digitales y qué responsabilidades acompañan ese poder.',
    'Reescribir el caso cambiando el plazo o la disponibilidad de la biblioteca y analizar si cambia la decisión.',
  ],
  evidence: [
    'Diferencia hechos de interpretaciones.',
    'Representa más de una perspectiva sin caricaturizarla.',
    'Compara beneficios, riesgos y personas afectadas.',
    'Propone una acción realizable y coherente con el tiempo del caso.',
    'Justifica con información del relato y consecuencias plausibles.',
    'Explica por qué mantiene, amplía o cambia su postura.',
  ],
  criteria: [
    'Comprensión: identifica el dilema más allá del cumplimiento del plazo.',
    'Perspectivas: considera necesidades y preocupaciones de varias personas.',
    'Alternativas y consecuencias: compara posibilidades y reconoce efectos inmediatos y posteriores.',
    'Argumentación: conecta decisión, razones, evidencia del relato y consecuencias.',
    'Revisión reflexiva: usa la nueva información para confirmar, ampliar o modificar su postura.',
  ],
  feedback: [
    '“Tu decisión es clara. Ahora agrega a quién podría afectar y de qué manera”.',
    '“Reconociste una ventaja. ¿Qué riesgo tendría esa misma alternativa?”.',
    '“Usaste la perspectiva de una persona. ¿Qué diría alguien que piensa distinto?”.',
    '“Cambiar de idea no es un error: señala qué información hizo más fuerte tu nueva razón”.',
  ],
  assessmentNote:
    'No evaluar al estudiante por escoger una alternativa determinada. Evaluar principalmente la calidad del análisis, las perspectivas consideradas, las consecuencias reconocidas y las razones utilizadas para justificar la decisión.',
  disagreementNote:
    'Si aparecen opiniones diferentes dentro del grupo, utilizarlas como oportunidad de argumentación y no como un problema que deba resolverse buscando una única respuesta. Pedir que se escuchen, comparen evidencias y reconozcan los riesgos de cada postura.',
  closing:
    'Construyan entre todos una frase para futuros trabajos digitales: “En un equipo, participar de manera justa también significa…”. Conserva varias formulaciones si están bien argumentadas; no es necesario llegar a una sola.',
};
