/** Child-facing prompts. The source mission JSON and its applied version stay unchanged. */
export type RoutePrompt = { meaning: string; question: string };

export const routeGuidance: Record<string, RoutePrompt[]> = {
  S01: [
    { meaning: "Pausa: detente antes de tocar Compartir.", question: "Tomás tiene una foto de Luna. ¿Qué harías antes de enviarla?" },
    { meaning: "Pregunta: escucha lo que quiere la persona de la foto.", question: "Luna dijo que no quiere publicarla. ¿Qué harías con esa respuesta?" },
    { meaning: "Protege: cuida su privacidad y cómo se siente.", question: "¿Qué puedes hacer para que la foto de Luna no circule sin su permiso?" },
    { meaning: "Repara: actúa si la foto ya se compartió.", question: "Si alguien ya la envió, ¿cómo frenarías los reenvíos y apoyarías a Luna?" },
  ],
  S02: [
    { meaning: "Corta: evita que más personas reciban la burla.", question: "¿Qué harías con el audio de Samuel si llega a tu chat?" },
    { meaning: "Ubica: piensa en la persona afectada.", question: "Samuel dejó de participar. ¿Qué podría necesitar de sus compañeros?" },
    { meaning: "Interviene: ayuda sin ponerte en riesgo.", question: "Mariana teme que se burlen de ella. ¿Cómo podría ayudar sin enfrentarse sola al grupo?" },
    { meaning: "Da aviso: busca a alguien que pueda ayudar.", question: "Si las burlas siguen, ¿a qué adulto de confianza acudirías?" },
    { meaning: "Repara: corrige el daño sin repetirlo.", question: "¿Qué pueden hacer quienes enviaron el audio para detenerlo y apoyar a Samuel?" },
  ],
  S03: [
    { meaning: "Para: no compartas el aviso por la urgencia.", question: "El mensaje pide reenviar rápido. ¿Qué harías antes de obedecer?" },
    { meaning: "Averigua: busca quién publicó la información.", question: "El aviso no dice quién lo escribió. ¿Cómo buscarías una fuente identificable?" },
    { meaning: "Ubica: revisa fecha, contexto y pruebas.", question: "El aviso dice «mañana», pero no tiene fecha. ¿Qué necesitas saber?" },
    { meaning: "Confirma: compara con un canal confiable.", question: "¿Dónde consultarías si el aviso escolar es real? No inventes una confirmación." },
    { meaning: "Actúa: decide qué hacer con lo comprobado.", question: "Mientras no tengas confirmación, ¿qué harías con el aviso y por qué?" },
  ],
  S04: [
    { meaning: "Alto: puedes dejar de responder.", question: "JugadorExperto pide datos a Iris. ¿Qué puede hacer ella antes de contestar?" },
    { meaning: "Limita: reconoce los datos que son privados.", question: "¿Qué información le pide la cuenta a Iris que ella no debería entregar?" },
    { meaning: "Examina: busca señales de presión.", question: "La cuenta promete monedas y pide secreto. ¿Qué te hace desconfiar?" },
    { meaning: "Recurre: pide ayuda sin sentir culpa.", question: "¿A qué adulto de confianza podría contarle Iris lo que pasó?" },
    { meaning: "Toma medidas: protege la conversación y los datos.", question: "Con ayuda, ¿convendría salir, bloquear o reportar la cuenta? Explica tu idea." },
    { meaning: "Actúa sin culpa: recibir un mensaje no es culpa de Iris.", question: "¿Qué le dirías a Iris para que se anime a pedir ayuda?" },
  ],
  S05: [
    { meaning: "Pausa: detén lo que aumenta el conflicto.", question: "El meme sigue circulando. ¿Qué debería detenerse primero?" },
    { meaning: "Ubica: separa lo que pasó de lo que supones.", question: "¿Qué ocurrió con la captura de Samuel y qué parte aún necesitas escuchar?" },
    { meaning: "Escucha: reconoce necesidades distintas.", question: "¿Qué podrían necesitar Samuel y Zoe para sentirse escuchados?" },
    { meaning: "Nombra: mira el daño y la responsabilidad.", question: "¿Qué derecho de Samuel se afectó y qué puede asumir Zoe?" },
    { meaning: "Traza: propone una acción concreta.", question: "Además de retirar el meme, ¿qué acción ayudaría a reparar el daño?" },
    { meaning: "Evalúa: el acuerdo debe ser seguro y voluntario.", question: "Si Samuel no quiere conversar, ¿cómo respetarías ese límite y pedirías apoyo?" },
  ],
  S06: [
    { meaning: "Detén: observa antes de decidir.", question: "En el festival aparecen varios problemas. ¿Cuál requiere una pausa inmediata?" },
    { meaning: "Examina: escucha y comprueba información.", question: "Ante el rumor, ¿qué dato falta y a quién escucharías?" },
    { meaning: "Cuida: protege datos y personas.", question: "¿Qué dato o persona necesita más protección en uno de los retos?" },
    { meaning: "Imagina: compara opciones y resultados posibles.", question: "Elige un reto. ¿Qué dos acciones podrías tomar y qué pasaría con cada una?" },
    { meaning: "Decide: elige una acción y busca apoyo.", question: "¿Qué harías primero en ese reto y quién podría ayudarte?" },
    { meaning: "Evalúa: revisa si tu decisión cuidó a todos.", question: "Después de actuar, ¿qué revisarías y qué corregirías si hiciera falta?" },
  ],
};

export function routePrompt(missionId: string, index: number, fallback: string): RoutePrompt {
  return routeGuidance[missionId]?.[index] ?? { meaning: "Piensa en esta parte de la historia.", question: fallback };
}

export const firstDecisionPrompt: Record<string, string> = {
  S01: "La foto es de Luna. ¿Qué harías antes de que alguien la comparta?",
  S02: "El audio de Samuel está circulando. ¿Qué harías primero?",
  S03: "Recibiste un aviso escolar sin confirmar. ¿Qué harías primero?",
  S04: "Una cuenta desconocida le pide datos a Iris. ¿Qué harías primero?",
  S05: "El meme con la captura de Samuel está circulando. ¿Qué harías primero?",
  S06: "En el festival hay varios retos. ¿Cuál sería tu primera acción?",
};
