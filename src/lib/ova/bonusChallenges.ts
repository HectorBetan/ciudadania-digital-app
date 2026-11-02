import { AppError } from "../contracts";
import type { Challenge, ChallengeState } from "./challenges";
export const bonusChallenges: Challenge[] = [
  { id: "mosaico", missionId: "S01", title: "El mural de los permisos", kind: "mosaic", badge: "Mural reconstruido", objective: "Reconstruye la imagen de la galería. Toca dos piezas para intercambiarlas; los números muestran dónde encaja cada una.", clues: ["El permiso tiene un uso concreto.", "La audiencia también importa.", "Puedes volver a preguntar."] },
  { id: "resonancia", missionId: "S02", title: "Resonancias de la plaza", kind: "echo", badge: "Voces conectadas", objective: "Devuelve a la plaza sus tres señales. Lee la secuencia de símbolos y toca los faroles en ese orden. Sin prisa: la secuencia permanece visible.", clues: ["Escucha", "Compañía", "Apoyo", "Cuidado"] },
  { id: "archivo", missionId: "S03", title: "El archivo de los avisos", kind: "inspect", badge: "Archivo contrastado", objective: "Compara el aviso original con su copia. Encuentra tres datos que cambiaron: toca las lupas y comprueba ambos documentos ficticios.", clues: ["Fecha", "Lugar", "Autor", "Actividad", "Hora", "Entrada"] },
  { id: "cerraduras", missionId: "S04", title: "El mecanismo de los faros", kind: "locks", badge: "Mecanismo abierto", objective: "Haz coincidir los cinco faros con la clave dibujada. Cada interruptor cambia su faro y los vecinos. Puedes probar de nuevo sin perder puntos.", clues: ["Clave del puzle: no uses datos ni contraseñas reales."] },
  { id: "pasarelas", missionId: "S05", title: "Las tres pasarelas", kind: "bridge", badge: "Pasarelas reparadas", objective: "Repara tres pasarelas de 3, 4 y 5 espacios. Elige una pieza y después su pasarela. Usa las seis piezas sin dejar huecos; toca una pieza colocada para retirarla.", clues: ["Escuchar", "Conversar", "Reparar"] },
  { id: "trazado", missionId: "S06", title: "La ruta del Consejo", kind: "trail", badge: "Rutas reunidas", objective: "Une los seis símbolos con un solo recorrido. Empieza en 4P, visita vecinos sin repetir y termina en DECIDE. Toca una estación anterior para retroceder.", clues: ["4P", "CUIDA", "PAUSA", "ALERTA", "PUENTE", "DECIDE"] },
];
export const echoPatterns = [[0, 2], [1, 3, 0], [2, 0, 3, 1]];
export const archiveOriginal = ["12 de mayo", "Plaza central", "Biblioteca escolar", "Lectura compartida", "10:00", "Libre"];
export const archiveCopy = ["21 de mayo", "Plaza central", "Una cuenta sin fuente", "Lectura compartida", "18:00", "Libre"];
export const lockTarget = [1, 0, 1, 0, 1];
export const plankSizes = [1, 1, 2, 2, 3, 3];
export const bridgeLengths = [3, 4, 5];
export function bonusBoard(kind: Challenge["kind"]): number[] {
  return kind === "mosaic" ? [1, 2, 0, 3, 5, 4] : kind === "locks" ? [0, 0, 0, 0, 0] : kind === "bridge" ? [-1, -1, -1, -1, -1, -1] : kind === "trail" ? [0] : [];
}
export function stepBonus(c: Challenge, s: ChallengeState, event: number) {
  s.message = "";
  const bound = c.kind === "echo" ? 4 : c.kind === "locks" ? 5 : c.kind === "bridge" ? 9 : 6;
  if (event >= bound) throw new AppError("validation", "Esa pieza no pertenece a este tablero.");
  if (c.kind === "mosaic") {
    if (!s.open.length) s.open = [event];
    else { const first = s.open[0]; [s.board[first], s.board[event]] = [s.board[event], s.board[first]]; s.open = []; }
    s.finished = s.board.every((n,i) => n === i);
  } else if (c.kind === "echo") {
    const pattern = echoPatterns[s.round];
    if (event !== pattern[s.open.length]) { s.open = []; s.message = "La señal comienza de nuevo. Mira el primer símbolo; no pierdes puntos."; }
    else { s.open.push(event); if (s.open.length === pattern.length) { s.round++; s.open = []; s.message = "¡Señal recibida! Mira la siguiente secuencia."; } }
    s.finished = s.round === echoPatterns.length;
  } else if (c.kind === "inspect") {
    if ([0, 2, 4].includes(event)) { if (!s.matched.includes(event)) s.matched.push(event); s.message = `Encontraste un cambio en ${c.clues[event].toLowerCase()}. Contrastar permite detectar lo que una copia omite o cambia.`; }
    else s.message = "Este dato coincide. Compara otro campo de los dos avisos.";
    s.finished = s.matched.length === 3;
  } else if (c.kind === "locks") {
    for (const i of [event - 1, event, event + 1]) if (i >= 0 && i < 5) s.board[i] = 1 - s.board[i];
    s.finished = s.board.every((n,i) => n === lockTarget[i]);
  } else if (c.kind === "bridge") {
    if (event < 6) { if (s.board[event] >= 0) { s.board[event] = -1; s.open = []; } else s.open = [event]; }
    else if (s.open.length) { const piece = s.open[0]; const lane = event - 6; const used = s.board.reduce((n, x, i) => n + (x === lane ? plankSizes[i] : 0), 0);
      if (used + plankSizes[piece] <= bridgeLengths[lane]) { s.board[piece] = lane; s.open = []; }
      else s.message = "Esta pieza sobrepasa el hueco. Prueba otra o retira una pieza colocada.";
    } else s.message = "Primero toca una pieza del inventario.";
    s.finished = s.board.every(n => n >= 0);
  } else if (c.kind === "trail") {
    if (s.board.includes(event)) s.board = s.board.slice(0, s.board.indexOf(event) + 1);
    else { const at = s.board[s.board.length - 1]; const adjacent = Math.abs(at % 3 - event % 3) + Math.abs(Math.floor(at / 3) - Math.floor(event / 3)) === 1;
      if (!adjacent) s.message = "Elige una estación vecina: arriba, abajo, izquierda o derecha.";
      else { s.board.push(event); if (event === 5 && s.board.length < 6) s.message = "Llegaste al Consejo, pero faltan símbolos. Retrocede tocando una estación anterior."; }
    }
    s.finished = s.board.length === 6 && s.board[5] === 5;
  }
}
