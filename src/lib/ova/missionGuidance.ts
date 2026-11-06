/** Child-facing prompts. The source mission JSON and its applied version stay unchanged. */
export type RoutePrompt = { meaning: string; question: string; label?: string };

export const routeGuidance: Record<string, RoutePrompt[]> = {
  S01: [
    { meaning: "Pausa: detenerse antes de compartir.", question: "Tomás quiere enviar una foto de Luna. ¿Qué le aconsejarías hacer antes de tocar «Compartir»?" },
    { meaning: "Pregunta: escuchar la respuesta de Luna.", question: "Luna dice que no quiere compartir la foto. ¿Qué le aconsejarías a Tomás después de escucharla?" },
    { meaning: "Protege: cuidar la foto y a Luna.", question: "¿Qué le propondrías a Tomás para proteger la foto de Luna?" },
    { label: "Propón una reparación", meaning: "Propón una reparación: si la foto ya circuló, piensa cómo reducir el daño y apoyar a Luna.", question: "La foto ya se compartió. ¿Qué acciones concretas propondrías para detener su difusión y apoyar a Luna?" },
  ],
  S02: [
    { meaning: "Corta: evita que más personas reciban la burla.", question: "Si recibieras el audio de Samuel, ¿qué harías para no seguir difundiéndolo?" },
    { meaning: "Ubica: piensa en la persona afectada.", question: "Samuel dejó de participar. ¿Qué apoyo le aconsejarías ofrecer a sus compañeros?" },
    { meaning: "Interviene: ayuda sin ponerte en riesgo.", question: "Mariana teme que se burlen de ella. ¿Qué forma segura de ayudar le sugerirías?" },
    { meaning: "Da aviso: busca a alguien que pueda ayudar.", question: "Si las burlas siguen, ¿a qué persona adulta le aconsejarías acudir a Mariana?" },
    { meaning: "Repara: corrige el daño sin repetirlo.", question: "¿Qué acciones concretas propondrías a quienes enviaron el audio para reparar el daño?" },
  ],
  S03: [
    { meaning: "Para: no compartas el aviso por la urgencia.", question: "El mensaje pide reenviar rápido. ¿Qué aconsejarías hacer antes de compartirlo?" },
    { meaning: "Averigua: busca quién publicó la información.", question: "El aviso no dice quién lo escribió. ¿Dónde aconsejarías buscar al autor?" },
    { meaning: "Ubica: revisa fecha, contexto y pruebas.", question: "El aviso dice «mañana», pero no tiene fecha. ¿Qué dato aconsejarías comprobar?" },
    { meaning: "Confirma: compara con un canal confiable.", question: "¿Qué canal de la escuela aconsejarías consultar para comprobar el aviso?" },
    { meaning: "Actúa: decide qué hacer con lo comprobado.", question: "Mientras nadie confirme el aviso, ¿qué aconsejarías hacer con él?" },
  ],
  S04: [
    { meaning: "Alto: puedes dejar de responder.", question: "JugadorExperto pide datos a Iris. ¿Qué le aconsejarías hacer antes de contestar?" },
    { meaning: "Limita: reconoce los datos que son privados.", question: "¿Qué dato le aconsejarías a Iris no compartir con esa cuenta?" },
    { meaning: "Examina: busca señales de presión.", question: "La cuenta promete monedas y pide secreto. ¿Qué señal le dirías a Iris que observe?" },
    { meaning: "Recurre: pide ayuda sin sentir culpa.", question: "¿A qué persona adulta de confianza le aconsejarías acudir a Iris?" },
    { meaning: "Toma medidas: protege la conversación y los datos.", question: "Con ayuda de una persona adulta, ¿qué medida le propondrías a Iris para protegerse?" },
    { meaning: "Actúa sin culpa: recibir un mensaje no es culpa de Iris.", question: "¿Qué palabras usarías para animar a Iris a pedir ayuda sin sentirse culpable?" },
  ],
  S05: [
    { meaning: "Pausa: detén lo que aumenta el conflicto.", question: "El meme sigue circulando. ¿Qué aconsejarías detener primero?" },
    { meaning: "Ubica: separa lo que pasó de lo que supones.", question: "¿Qué hecho le contarías al grupo y qué necesitarías escuchar antes de opinar?" },
    { meaning: "Escucha: reconoce necesidades distintas.", question: "¿Cómo propondrías escuchar a Samuel y a Zoe sin obligarlos a conversar?" },
    { meaning: "Nombra: mira el daño y la responsabilidad.", question: "¿Qué daño señalarías y qué responsabilidad le propondrías asumir a Zoe?" },
    { meaning: "Traza: propone una acción concreta.", question: "Además de retirar el meme, ¿qué acción de reparación propondrías?" },
    { meaning: "Evalúa: el acuerdo debe ser seguro y voluntario.", question: "Si Samuel no quiere conversar, ¿qué aconsejarías hacer para respetar su decisión?" },
  ],
  S06: [
    { meaning: "Detén: observa antes de decidir.", question: "En el festival aparecen varios problemas. ¿Cuál le aconsejarías atender primero al Consejo?" },
    { meaning: "Examina: escucha y comprueba información.", question: "Ante el rumor, ¿qué dato le aconsejarías comprobar al Consejo?" },
    { meaning: "Cuida: protege datos y personas.", question: "Elige un reto. ¿Qué dato o persona le recomendarías proteger al Consejo?" },
    { meaning: "Imagina: compara opciones y resultados posibles.", question: "Elige un reto. ¿Qué dos acciones le propondrías al Consejo para compararlas?" },
    { meaning: "Decide: elige una acción y busca apoyo.", question: "De esas acciones, ¿cuál le aconsejarías intentar primero al Consejo?" },
    { meaning: "Evalúa: revisa si tu decisión cuidó a todos.", question: "Después de actuar, ¿qué le aconsejarías revisar o corregir al Consejo?" },
  ],
};

export function routePrompt(missionId: string, index: number, fallback: string): RoutePrompt {
  return routeGuidance[missionId]?.[index] ?? { meaning: "Piensa en esta parte de la historia.", question: fallback };
}

export const creationGuidance: Record<string, { task: string; example: string }> = {
  S01: { task: "En la historia de Luna y Tomás, escribe dos o tres acciones para cuidar la foto y reparar el daño si ya circuló.", example: "Por ejemplo: pediría detener los reenvíos y preguntaría a Luna qué apoyo quiere." },
  S02: { task: "En la historia de Samuel, escribe dos o tres acciones para detener las burlas y acompañarlo con seguridad.", example: "Por ejemplo: pediría no reenviar el audio y buscaría apoyo de una persona adulta." },
  S03: { task: "En la historia del aviso escolar, escribe dos o tres pasos para comprobarlo antes de compartirlo.", example: "Por ejemplo: revisaría la fecha y consultaría un canal reconocido por la escuela." },
  S04: { task: "En la historia de Iris, escribe dos o tres acciones para proteger sus datos y pedir ayuda.", example: "Por ejemplo: le aconsejaría no enviar datos y mostrar el mensaje a una persona adulta de confianza." },
  S05: { task: "En la historia de Samuel y Zoe, escribe dos o tres acciones para detener el meme y proponer una reparación segura.", example: "Por ejemplo: pediría retirar la imagen y preguntaría a Samuel qué apoyo necesita." },
  S06: { task: "Para el Consejo, escribe dos o tres acuerdos concretos para atender los problemas del festival y revisarlos después.", example: "Por ejemplo: alguien comprobará el rumor antes de compartirlo y otra persona acompañará a quien recibió la burla." },
};

export const routePlayerInstruction = "Responde desde tu punto de vista: di qué harías o qué le aconsejarías a un personaje. No tienes que fingir que eres otra persona.";

export const firstDecisionPrompt: Record<string, string> = {
  S01: "Ayuda a Tomás a decidir sobre la foto de Luna. ¿Qué le aconsejarías hacer primero?",
  S02: "El audio de Samuel está circulando. ¿Qué le aconsejarías hacer primero al grupo?",
  S03: "Hay un aviso escolar sin confirmar. ¿Qué le aconsejarías hacer primero al grupo?",
  S04: "Una cuenta desconocida le pide datos a Iris. ¿Qué le aconsejarías hacer primero?",
  S05: "El meme con la captura de Samuel está circulando. ¿Qué le aconsejarías hacer primero al grupo?",
  S06: "En el festival hay varios retos. ¿Qué le aconsejarías atender primero al Consejo?",
};
