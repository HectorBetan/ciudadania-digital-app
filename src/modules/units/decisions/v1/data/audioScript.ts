export type AudioSection = {
  id: string;
  title: string;
  text: string;
};

export type AudioVoice = 'femenina' | 'masculina';

export type AudioTrack = {
  voice: AudioVoice;
  label: string;
  durationLabel: string;
  fileName: string;
};

export const audioTracks: AudioTrack[] = [
  {
    voice: 'femenina',
    label: 'Voz femenina',
    durationLabel: '05:11 aprox.',
    fileName: 'decidir-tambien-es-convivir-Voz-Femenina.mp3',
  },
  {
    voice: 'masculina',
    label: 'Voz masculina',
    durationLabel: '05:14 aprox.',
    fileName: 'decidir-tambien-es-convivir-Voz-Masculina.mp3',
  },
];

export const audioSections: AudioSection[] = [
  {
    id: 'pantalla',
    title: 'Lo que pasa detrás de la pantalla',
    text:
      'Antes de comenzar esta experiencia, quiero proponerte algo sencillo: piensa por un momento en un grupo de mensajería con tus compañeros. Alguien manda una imagen, otra persona hace una broma, varios reaccionan con emojis y, en pocos minutos, muchas personas ya están participando.\n\nA veces, cuando algo ocurre detrás de una pantalla, parece menos importante. Podemos pensar: “solo fue un mensaje”, “solo fue un meme” o “yo ni siquiera fui quien empezó”. Pero lo que hacemos en los espacios digitales también puede afectar a otras personas. Un mensaje puede hacer reír, ayudar, acompañar o aclarar una situación, pero también puede incomodar, excluir o hacer sentir mal a alguien.',
  },
  {
    id: 'convivir',
    title: 'Decidir también es convivir',
    text:
      'Por eso, convivir en internet no significa solamente saber usar una aplicación, enviar mensajes o compartir archivos. También significa aprender a pensar antes de actuar. Cuando reenviamos una captura, compartimos una foto, dejamos a alguien por fuera de un grupo o nos quedamos callados frente a una situación, estamos tomando decisiones.\n\nY toda decisión puede tener consecuencias.',
  },
  {
    id: 'preguntas',
    title: 'Preguntas antes de actuar',
    text:
      'Antes de decidir, puede ayudarnos hacernos varias preguntas. La primera es: ¿cuál es realmente el problema? A veces reaccionamos muy rápido y no nos detenemos a entender qué está pasando. La segunda es: ¿quiénes están involucrados? No siempre existe una sola persona afectada. Una decisión puede cambiar lo que siente, piensa o hace todo un grupo.\n\nTambién es importante mirar la situación desde diferentes perspectivas. Imagina que algo te parece gracioso, pero otra persona se siente incómoda. Tal vez alguien guarda silencio porque tiene miedo de quedar mal frente a los demás. Quizás otra persona participa porque cree que todos están de acuerdo. En una misma situación pueden existir diferentes maneras de verla.\n\nEso no quiere decir que todas las decisiones sean iguales. Significa que, antes de actuar, necesitamos intentar comprender mejor lo que está ocurriendo.',
  },
  {
    id: 'alternativas',
    title: 'Alternativas y consecuencias',
    text:
      'Otra pregunta importante es: ¿qué opciones tengo? A veces pensamos que solo existen dos posibilidades: hacerlo o no hacerlo, hablar o quedarse callado. Pero puede haber otras alternativas. Podemos preguntar, buscar ayuda, conversar con alguien, detenernos antes de compartir algo o pensar en una manera distinta de intervenir.\n\nDespués viene una pregunta muy importante: ¿qué podría pasar si elijo esta opción? Algunas consecuencias aparecen inmediatamente y otras pueden aparecer después. También podemos preguntarnos: ¿a quién podría ayudar?, ¿a quién podría afectar?, ¿estoy resolviendo el problema o simplemente evitando involucrarme?',
  },
  {
    id: 'historia',
    title: 'Cómo usar la historia',
    text:
      'Durante esta experiencia vas a encontrarte con una situación de convivencia digital. Vas a tomar decisiones y la historia irá cambiando según lo que elijas. No aparecerán mensajes que digan simplemente “correcto” o “incorrecto”, porque el propósito no es adivinar la respuesta que otra persona espera.\n\nLo importante será que puedas pensar, comparar opciones y explicar tus razones.\n\nEn algunos momentos podrás pedir una pista. Usar una pista no significa que estés haciendo mal la actividad. Significa que estás buscando una ayuda para pensar mejor. También podrás conocer la perspectiva de algunos personajes. Tal vez esa nueva información confirme lo que ya pensabas, o quizá te haga mirar la situación de otra manera.',
  },
  {
    id: 'revisar',
    title: 'Mantener o revisar una decisión',
    text:
      'Y hay algo importante que quiero que recuerdes: cambiar de opinión no significa necesariamente que antes estabas equivocado. A veces conocemos nueva información y eso nos ayuda a comprender mejor una situación. También puede pasar lo contrario: escuchamos otras ideas y decidimos mantener nuestra posición, pero ahora podemos explicarla con mejores razones.\n\nArgumentar no significa pelear. Argumentar es decir qué piensas y explicar por qué. También significa escuchar las razones de los demás. Una buena conversación puede ayudarnos a descubrir una consecuencia que no habíamos visto o una perspectiva que no habíamos tenido en cuenta.',
  },
  {
    id: 'ruta',
    title: 'Una ruta para decidir',
    text:
      'Mientras avanzas por la historia, intenta recordar esta ruta: primero identifica el problema; después piensa en las personas involucradas y en sus diferentes puntos de vista; luego busca varias alternativas; analiza qué consecuencias podría tener cada una; toma una decisión y explica tus razones.\n\nAl final vas a encontrar unas preguntas sobre el recorrido que hiciste. No necesitas memorizar este audio. Solo intenta quedarte con una idea que pueda ayudarte durante la actividad.\n\nTal vez sea pensar en las consecuencias antes de actuar. Tal vez sea escuchar otra perspectiva. Tal vez sea recordar que quedarse callado también puede tener un efecto. La idea que elijas será tuya.\n\nAhora sí, comienza la historia. Lee con atención, usa las ayudas si las necesitas y recuerda algo que también sirve fuera de esta actividad: en los espacios digitales, nuestras decisiones también forman parte de la convivencia.\n\nDecidir también es convivir.',
  },
];

export const audioScript = audioSections.map((section) => section.text).join('\n\n');
