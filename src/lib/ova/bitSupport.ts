import type { OvaMission } from "./catalog";
import type { MissionProgress } from "./progress";
import { ovaGames } from "./games";
import { workshops } from "./workshops";
import { bitHints } from "./bitGuidance";
import { creationGuidance, routePrompt } from "./missionGuidance";

export type BitSupport = { context: string; action: string; clue: string; example: string; target: string; key: string };

const subjects: Record<string, string> = {
  S01: "la foto de Luna", S02: "el audio de Samuel", S03: "el aviso escolar",
  S04: "el mensaje que recibió Iris", S05: "el meme de Samuel", S06: "los retos del festival",
};

const workshopExamples: Record<string, string> = {
  S01: "Puedes empezar así: «Primero preguntaría a Luna si quiere compartir su foto; después respetaría su respuesta». Ordena las 4 P como te ayuden a hacer eso.",
  S02: "Puedes empezar así: «No reenviaría el audio, hablaría con Samuel en privado y pediría ayuda si las burlas continúan».",
  S03: "Puedes empezar así: «Buscaría el aviso en un canal de la escuela y revisaría la fecha antes de compartirlo».",
  S04: "Puedes empezar así: «Iris no daría su contraseña; guardaría el mensaje para mostrárselo a un adulto de confianza».",
  S05: "Puedes empezar así: «Retiraría el meme, escucharía a Samuel y solo propondría conversar si él quiere».",
  S06: "Por ejemplo: «Daría una ficha para detener la foto sin permiso y otra para acompañar a quien recibió la burla. Pediría a una persona adulta que ayude con los retos restantes».",
};

const routeStarters: Record<string, string[]> = {
  S01: ["Le aconsejaría a Tomás detenerse y...", "Después de escuchar el no de Luna, le aconsejaría...", "Para proteger la foto, le propondría...", "Para reparar el daño, propondría..."],
  S02: ["Si recibo el audio, yo...", "Samuel podría necesitar...", "Mariana puede ayudar sin enfrentarse sola si...", "Le contaría lo ocurrido a...", "Para reparar el daño, el grupo podría..."],
  S03: ["Antes de reenviar el aviso, yo...", "Buscaría quién lo publicó en...", "Revisaría la fecha porque...", "Preguntaría en...", "Mientras no esté confirmado, yo..."],
  S04: ["Antes de responder a la cuenta, Iris puede...", "El dato que no compartiría es...", "Me hace desconfiar que...", "Iris podría hablar con...", "Con ayuda, Iris podría...", "Le diría a Iris que..."],
  S05: ["Primero detendría...", "Sé que pasó..., pero aún necesito escuchar...", "Samuel podría necesitar..., y Zoe...", "El daño fue..., y Zoe puede...", "Una reparación posible sería...", "Si Samuel no quiere conversar, yo..."],
  S06: ["Primero pausaría...", "Antes de creer el rumor, buscaría...", "Protegería a... porque...", "Podría hacer... o...; cada opción...", "Elegiría primero... y pediría apoyo a...", "Después revisaría si..."],
};

function countWorkshop(mission: OvaMission, entry: MissionProgress) {
  const total = workshops[mission.id]?.cards?.length ?? mission.steps.length;
  const workshop = entry.workshop;
  if (mission.id === "S02" || mission.id === "S04") return { done: Object.keys(workshop?.links ?? {}).length, total, unit: "conexiones" };
  if (mission.id === "S06") return { done: Object.values(workshop?.allocations ?? {}).reduce((sum, value) => sum + value, 0), total: 3, unit: "fichas" };
  if (mission.id === "S05") return { done: workshop?.order.length ?? 0, total, unit: "piezas" };
  return { done: workshop?.inspected.length ?? 0, total, unit: mission.id === "S03" ? "pistas" : "tarjetas" };
}

export function bitSupport(mission: OvaMission, entry: MissionProgress): BitSupport {
  const base = `${mission.id}:${entry.moment}`;
  const [storyClue, storyExample] = bitHints(mission, entry);
  const subject = subjects[mission.id] ?? "esta historia";
  if (entry.moment === 1) return { key: base, context: "Conoce la misión", action: "Lee o escucha la escena. Después pulsa Continuar para tomar la primera decisión.", clue: storyClue, example: storyExample, target: ".ova-narration" };
  if (entry.moment === 2) {
    const choice = mission.choices.find(item => item.id === entry.initialChoice);
    return { key: `${base}:${entry.initialChoice}`, context: choice ? `Elegiste: ${choice.label}` : "Tu primera decisión",
      action: choice ? "Ya elegiste. Lee «Lo que podría pasar» y compara esa consecuencia con lo que necesitan los personajes. Puedes cambiar tu elección." : "Lee las opciones y elige qué harías primero. No necesitas acertar: podrás revisar la decisión después.",
      clue: choice ? `Con «${choice.label}», podría pasar esto: ${choice.consequence}` : storyClue,
      example: storyExample, target: choice ? ".game-scene-grid > .ova-consequence" : '[name="initial-choice"]' };
  }
  if (entry.moment === 3) return { key: `${base}:${entry.initialReason.trim() ? "written" : "empty"}`, context: "Explica tu decisión",
    action: entry.initialReason.trim() ? "Ya escribiste una razón. Revisa si mencionaste a quién afecta tu decisión; puedes ampliarla antes de continuar." : "Escribe por qué elegiste esa opción y a quién podría afectar.",
    clue: storyClue, example: `Puedes comenzar: «Elegí esta opción porque con ${subject} podría pasar...». ${storyExample}`, target: "#ova-initial-reason" };
  if (entry.moment === 4 && !entry.workshop?.confirmed) {
    const state = countWorkshop(mission, entry);
    const allDone = state.done >= state.total;
    const reasonDone = Boolean(entry.workshop?.reason.trim());
    const cards = workshops[mission.id]?.cards ?? [];
    const pendingIndex = mission.id === "S02" || mission.id === "S04"
      ? cards.findIndex((_, index) => entry.workshop?.links?.[String(index)] === undefined)
      : mission.id === "S01" || mission.id === "S03"
        ? cards.findIndex((_, index) => !entry.workshop?.inspected.includes(String(index)))
        : mission.id === "S05" ? cards.findIndex((_, index) => !entry.workshop?.order.includes(String(index))) : -1;
    const pendingTitle = pendingIndex >= 0 ? cards[pendingIndex].title : "";
    const reflection: Record<string, string> = {
      S01: "Ya leíste las cuatro tarjetas. Explica el orden que propones para aconsejar a Tomás.",
      S02: "Ya conectaste a todas las personas. Explica por qué elegiste esos apoyos para Samuel y el grupo.",
      S03: "Ya exploraste las pistas. Escribe qué información falta para comprobar el aviso.",
      S04: "Ya colocaste las seis tarjetas. Explica qué debe proteger Iris y cuándo pediría ayuda.",
      S05: "Ya construiste el puente. Explica cómo se podría reparar el daño sin obligar a Samuel a conversar.",
      S06: "Ya repartiste las tres fichas. Explica qué reto atenderías primero y por qué.",
    };
    const targeted = mission.id === "S06" ? state.done === 0 ? "Hay cinco retos y solo tres fichas. Lee un reto y pulsa «Dar una ficha» donde empezarías a ayudar. Puedes dar varias al mismo reto." : `Ya repartiste ${state.done} de 3 fichas. Te quedan ${3 - state.done}; toca «Dar una ficha» en el siguiente reto que atenderías. Puedes retirar y cambiar una ficha.` : pendingTitle ? mission.id === "S04" ? `Te falta colocar la tarjeta «${pendingTitle}». Tócala y luego elige una de las tres zonas del escudo.` : mission.id === "S02" ? `Te falta elegir una acción para «${pendingTitle}». Toca esa persona y después una acción del panel de apoyos.` : mission.id === "S01" || mission.id === "S03" ? `Te falta abrir «${pendingTitle}». Toca la tarjeta; su explicación aparecerá en una ventana.` : `Te falta añadir «${pendingTitle}» al puente.` : `Te faltan ${state.total - state.done} ${state.unit}. Usa «Ir a la parte pendiente» para encontrar el siguiente control.`;
    const target = mission.id === "S06" ? ".council-add:not(:disabled)" : pendingIndex >= 0 ? mission.id === "S02" ? `#workshop-role-${pendingIndex}` : mission.id === "S04" ? `#workshop-card-${pendingIndex}` : mission.id === "S01" ? `#workshop-path-${pendingIndex}` : mission.id === "S03" ? `#workshop-clue-${pendingIndex}` : ".workshop-controls" : ".workshop-controls";
    return { key: `${base}:workshop:${state.done}:${pendingIndex}:${reasonDone}`, context: `Taller sobre ${subject} · ${state.done} de ${state.total} ${state.unit}`,
      action: !allDone ? targeted : !reasonDone ? reflection[mission.id] ?? "Explica tu propuesta y confirma la exploración." : "Tu taller está listo. Pulsa «Confirmar mi exploración» para pasar a las tarjetas.",
      clue: mission.id === "S04" && pendingTitle === "Pedir acompañamiento" ? "«Pedir acompañamiento» es la sexta tarjeta que debes colocar en el escudo; ayuda a Iris a buscar apoyo sin culpa." : storyClue,
      example: workshopExamples[mission.id], target: !allDone ? target : reasonDone ? "#workshop-confirm" : "#workshop-reason" };
  }
  if (entry.moment === 4) {
    const game = ovaGames[mission.id];
    const cursor = Math.min(entry.activityIndex ?? 0, game.cards.length + mission.steps.length - 1);
    if (cursor < game.cards.length) {
      const card = game.cards[cursor];
      const answer = entry.miniGame[cursor] ?? "";
      return { key: `${base}:card:${cursor}:${answer}`, context: `Tarjeta ${cursor + 1} · ${game.title}`,
        action: answer ? `Marcaste «${answer}». Lee la explicación de la tarjeta; si quieres, cambia tu elección antes de seguir.` : "Lee la situación de esta tarjeta y marca la opción que mejor la describe.",
        clue: answer && answer !== card.answer ? `Para revisarla, fíjate en esto: ${card.feedback}` : `La situación dice: ${card.text} ${storyClue}`,
        example: answer === card.answer ? `Tu elección se relaciona con esta idea: ${card.feedback}` : `Una forma de pensarlo: ${card.feedback} Vuelve a mirar las opciones y decide cuál encaja mejor.`,
        target: ".ova-lab-card input" };
    }
    const stepIndex = cursor - game.cards.length;
    const step = mission.steps[stepIndex];
    const prompt = routePrompt(mission.id, stepIndex, step.question);
    const written = Boolean(entry.routeAnswers[stepIndex]?.trim());
    return { key: `${base}:route:${stepIndex}:${written}`, context: `${prompt.label ?? step.label} · Ruta ${mission.route}`,
      action: written ? "Ya escribiste un consejo. Revisa si responde a la pregunta de esta historia; puedes cambiarlo." : "Escribe qué les aconsejarías a los personajes. Responde como tú, sin fingir que eres uno de ellos.",
      clue: prompt.meaning, example: `Puedes empezar así: «${routeStarters[mission.id]?.[stepIndex] ?? "Yo..."}» Luego explica por qué.`, target: ".ova-lab-card input" };
  }
  const creation = creationGuidance[mission.id];
  if (entry.moment === 5) return { key: `${base}:${entry.creation.trim() ? "written" : "empty"}`, context: "Construye tu propuesta",
    action: entry.creation.trim() ? "Tu propuesta ya comenzó. Revisa si explica qué harían, a quién ayuda y cómo comprobarían si funcionó." : "Escribe dos o tres acciones para continuar esta misma historia. No inventes una historia nueva ni repitas todo el relato.",
    clue: creation?.task ?? storyClue, example: creation?.example ?? storyExample, target: "#ova-creation" };
  if (entry.moment === 6) {
    const final = mission.choices.find(item => item.id === entry.finalChoice);
    const initial = mission.choices.find(item => item.id === entry.initialChoice);
    return { key: `${base}:${entry.finalChoice}:${entry.finalReason.trim() ? "written" : "empty"}`, context: "Revisa tu decisión",
      action: !final ? "Elige qué harías ahora con lo que descubriste." : !entry.finalReason.trim() ? "Explica por qué mantienes o cambiaste tu decisión inicial." : "Ya revisaste tu decisión. Puedes continuar cuando estés listo.",
      clue: final ? `Ahora elegiste «${final.label}». ${storyClue}` : storyClue,
      example: `Puedes empezar: «Al principio elegí ${initial?.label ?? "una opción"}; ahora ${final ? `elegí ${final.label}` : "pienso otra cosa"} porque...»`, target: final ? "#ova-final-reason" : '[name="final-choice"]' };
  }
  return { key: `${base}:${entry.exit.trim() ? "written" : "empty"}`, context: "Lleva tu idea a otra historia",
    action: entry.exit.trim() ? "Ya guardaste una idea. Léela una vez más y completa la misión cuando quieras." : "Escribe una acción que usarías si algo parecido ocurre fuera del juego.",
    clue: storyClue, example: storyExample, target: "#ova-exit" };
}
