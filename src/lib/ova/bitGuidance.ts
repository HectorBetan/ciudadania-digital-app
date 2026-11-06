import type { OvaMission } from "./catalog";
import type { MissionProgress } from "./progress";
import { ovaGames } from "./games";
import { routePrompt } from "./missionGuidance";

type HintPair = [string, string];

const guidance: Record<string, Record<number, HintPair>> = {
  S01: {
    1: ["En esta historia, Luna aparece en una foto. Fíjate en quién quiere compartirla y en lo que Luna desea.", "Si una persona sale en una foto, su opinión importa aunque el grupo tenga ganas de publicarla."],
    2: ["Busca la opción que respete lo que Luna ha dicho sobre su foto.", "Antes de decidir, pregúntate: ¿Luna dio permiso para ese uso y para ese público?"],
    3: ["Explica qué podría sentir Luna si su foto circula sin que ella lo quiera.", "Puedes escribir una acción concreta, por ejemplo detener el envío o hablar con quien tiene la foto."],
    5: ["Tu propuesta puede decir quién hablará con el grupo y cómo cuidará la decisión de Luna.", "Si la foto ya circula, piensa en pedir que se detengan los reenvíos y en acompañar a Luna."],
    6: ["Revisa si tu nueva decisión escucha a Luna y evita publicar por presión del grupo.", "Cambiar de opinión está bien. Explica qué viste ahora que antes no habías considerado."],
    7: ["Piensa en una regla que usarías la próxima vez antes de compartir una imagen de otra persona.", "Una regla posible: preguntar primero y respetar la respuesta, incluso cuando sea «no»."],
  },
  S02: {
    1: ["Samuel recibe burlas por un audio. Observa quiénes pueden ayudar y quiénes siguen enviándolo.", "Mariana quiere apoyar, pero teme que se burlen de ella. La ayuda puede buscarse sin exponerse sola."],
    2: ["Piensa qué acción detiene la difusión del audio y cuál acompaña a Samuel.", "No reenviar ayuda, pero Samuel también podría necesitar apoyo de un compañero o adulto."],
    3: ["Escribe a quién afecta el audio, aunque alguien diga que era una broma.", "¿Cómo podrías acercarte a Samuel sin pedirle que repita la historia delante de todos?"],
    5: ["Propón dos pasos: detener los envíos y preguntar a Samuel qué apoyo necesita.", "Si la burla continúa, incluye a un adulto de confianza en tu propuesta."],
    6: ["Compara tu decisión con lo que Samuel necesita ahora, no solo con lo que hace el grupo.", "La opción segura no exige que Mariana se enfrente sola a quienes se burlan."],
    7: ["Guarda una idea para cuando veas una burla circular en un chat.", "Puedes elegir no reenviar, acompañar en privado y pedir ayuda si continúa."],
  },
  S03: {
    1: ["El aviso escolar pide actuar rápido. Busca quién lo publicó y cuándo.", "Una imagen con apariencia de noticia todavía necesita una fuente y una fecha comprobables."],
    2: ["Antes de compartir, mira si el aviso muestra una fuente identificable.", "Si no sabes si es real, puedes esperar y consultar un canal oficial de la escuela."],
    3: ["Separa lo que sabes del aviso de lo que aún falta confirmar.", "Escribe qué dato buscarías: fuente, fecha, contexto o prueba."],
    5: ["Tu plan puede indicar dónde verificarías el aviso y qué harías mientras tanto.", "No necesitas inventar una respuesta de la escuela; basta con proponer una forma de comprobarla."],
    6: ["Revisa si tu decisión evita que un rumor siga circulando.", "¿Qué cambiaría si el aviso fuera antiguo o lo hubiera escrito alguien ajeno a la escuela?"],
    7: ["Piensa en tres datos que revisarías ante otra noticia urgente.", "Fuente, fecha y pruebas son buenas pistas para comenzar."],
  },
  S04: {
    1: ["Iris recibe una oferta de una cuenta que no conoce. Observa qué datos le pide.", "Una promesa de monedas no obliga a compartir contraseñas ni a guardar secretos."],
    2: ["Busca una opción que proteja los datos de Iris y le permita pedir ayuda.", "Si la cuenta insiste o pide secreto, Iris puede dejar de responder."],
    3: ["Nombra el dato que la cuenta pide y por qué conviene protegerlo.", "Iris no tiene la culpa de recibir ese mensaje; puede contárselo a alguien de confianza."],
    5: ["Tu propuesta puede incluir salir de la conversación, bloquear o reportar con ayuda.", "Di a qué adulto acudiría Iris y qué le mostraría, sin enviarle sus claves."],
    6: ["Revisa si tu decisión evita entregar información privada.", "Pedir ayuda es una acción concreta y segura aunque Iris haya respondido antes."],
    7: ["Piensa qué harías la próxima vez que alguien ofrezca premios a cambio de datos.", "Una pista útil: detener la conversación y hablar con un adulto de confianza."],
  },
  S05: {
    1: ["Zoe difundió una captura de Samuel. Escucha qué ocurrió y qué siente cada persona.", "No necesitas adivinar la intención de Zoe para reconocer el daño que causó el meme."],
    2: ["Busca una acción que detenga el meme y respete lo que Samuel necesita.", "Retirar el contenido puede ser el comienzo de una reparación, no todo el acuerdo."],
    3: ["Distingue un hecho de una suposición sobre lo que pensaba Zoe.", "Escribe cómo podría sentirse Samuel y qué sería seguro preguntarle."],
    5: ["Propón un paso concreto para retirar el daño y otro para escuchar a Samuel.", "Un acuerdo debe ser voluntario; Samuel puede decidir que todavía no quiere conversar."],
    6: ["Revisa si tu decisión evita exigir perdón o una conversación inmediata.", "Reparar también implica asumir responsabilidad por haber compartido la captura."],
    7: ["Piensa en una forma de reparar cuando se comparte una broma que hiere a alguien.", "Detener la difusión y escuchar a la persona afectada es un buen comienzo."],
  },
  S06: {
    1: ["En el festival coinciden varios retos. Busca cuál necesita atención inmediata.", "Puedes usar lo aprendido sobre permiso, burlas, rumores y datos privados."],
    2: ["Elige una primera acción concreta para el reto que tienes delante.", "Puedes pausar, verificar, proteger datos o pedir apoyo según el problema."],
    3: ["Explica qué persona o dato necesita protección en tu decisión.", "Si hay varias opciones, cuenta por qué una te parece el primer paso más seguro."],
    5: ["Tu plan puede repartir tareas: quién verifica, quién acompaña y quién pide apoyo.", "No tienes que resolver todos los retos a solas. Elige una prioridad y explica por qué."],
    6: ["Revisa si tu decisión cuida a las personas y evita extender el problema.", "Si aparece información nueva, el Consejo puede ajustar su plan."],
    7: ["Elige una estrategia del festival que te serviría fuera del juego.", "Explica cuándo la usarías: ante una foto, una burla, un rumor o un mensaje extraño."],
  },
};

export function bitHints(mission: OvaMission, entry: MissionProgress): HintPair {
  if (entry.moment !== 4) return guidance[mission.id]?.[entry.moment] ?? ["Mira lo que ocurrió en esta historia.", "Puedes volver a leer la escena antes de decidir."];
  if (!entry.workshop?.confirmed) {
    const workshop: Record<string, HintPair> = {
      S01: ["En la ruta de las 4 P, abre las cuatro tarjetas: Pausa, Pregunta, Protege y Propón una reparación. La reparación se piensa si la foto ya circuló.", "Prueba qué le aconsejarías primero a Tomás. Después explica tu orden; puedes cambiarlo."],
      S02: ["Toca una persona y luego una acción de cuidado. Repite hasta conectar a todas.", "Piensa en Samuel y Mariana: ayudar puede significar acompañar en privado o pedir apoyo adulto."],
      S03: ["Abre cada pista del aviso. Tu carpeta registra lo visto, pero no confirma la noticia.", "Busca si faltan fuente, fecha o pruebas. Escribe dónde comprobarías el aviso."],
      S04: ["Toca una tarjeta y después una zona del escudo. Puedes cambiarla si lo reconsideras.", "Si la tarjeta habla de contraseñas, piensa en «Datos que no comparto». Si pide secreto, busca una señal de alerta."],
      S05: ["Añade una pieza al puente. Puedes retirar la última y probar otro orden.", "Lee cada pieza y piensa en un acuerdo que Samuel acepte sin sentirse obligado."],
      S06: ["El Consejo tiene cinco retos y solo tres fichas. Lee cada tarjeta y toca «Dar una ficha» donde empezarías a ayudar. Puedes dar varias al mismo reto.", "Un reto sin ficha todavía necesita atención. Explica por qué elegiste esos primeros pasos y quién podría ayudar con los demás."],
    };
    return workshop[mission.id] ?? ["Lee los pasos del taller.", "Usa «Ir a la parte pendiente» si te falta un control."];
  }
  const game = ovaGames[mission.id];
  const cursor = entry.activityIndex ?? 0;
  if (cursor < game.cards.length) {
    const card = game.cards[cursor];
    return [
      `En esta situación: ${card.text} Busca la opción que mejor la describe.`,
      `Fíjate en este detalle: ${card.feedback} Puedes cambiar tu elección antes de seguir.`,
    ];
  }
  const index = cursor - game.cards.length;
  const step = mission.steps[index];
  const prompt = routePrompt(mission.id, index, step?.question ?? "¿Qué harías?");
  return [`${prompt.label ?? step?.label ?? "Este paso"}: ${prompt.meaning}`, `Responde como tú, con un consejo para los personajes: ${prompt.question}`];
}
