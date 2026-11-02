import { bonusChallenges, bonusBoard, stepBonus } from "./bonusChallenges";
import { AppError, keys, record } from "../contracts";

export const SCORING_VERSION = "guardian-stars-1";
export const CHALLENGE_CATALOG_VERSION = "ciudad-conecta-12";
export const DEFAULT_SEASON = "inicio";
export type Challenge = { id: string; missionId: string; title: string; kind: "explore" | "memory" | "words" | "circuit" | "mosaic" | "echo" | "inspect" | "locks" | "bridge" | "trail"; objective: string; badge: string; map?: string[]; clues: string[] };
export const challenges: Challenge[] = [
  { id: "galeria", missionId: "S01", title: "Las luces de la galería", kind: "explore", badge: "Luz del respeto", objective: "Acompaña a Bit por la galería, reúne tres luces y llega al portal. Dos destellos extra esperan a quien quiera explorar.", map: ["P..#..*", ".#.#.#.", "*..#.+.", ".#...#.", ".+.K.*.", ".##D##.", "......E"], clues: ["Un permiso para tomar una foto no implica permiso para publicarla.", "La persona puede cambiar de opinión sobre su imagen.", "Antes de compartir, pregunta por el lugar y la audiencia."] },
  { id: "ecos", missionId: "S02", title: "Ecos que acompañan", kind: "memory", badge: "Eco de cuidado", objective: "Encuentra las seis parejas de señales de apoyo. Voltea las cartas a tu ritmo; puedes mantenerlas visibles con la ayuda de Bit.", clues: ["Escuchar sin exponer", "Acompañar en privado", "Pedir apoyo seguro", "Detener la difusión", "Reconocer el daño", "Dar espacio a la voz"] },
  { id: "constelacion", missionId: "S03", title: "Constelación de pistas", kind: "words", badge: "Mirada curiosa", objective: "Une el inicio y el final de FUENTE, FECHA y AUTOR en el tablero. Cada palabra abre una acción para investigar un aviso ficticio.", clues: ["FUENTE: busca quién publicó el aviso original; una captura aislada no basta.", "FECHA: compara cuándo ocurrió el hecho y cuándo se compartió.", "AUTOR: identifica quién puede confirmar la información y qué evidencia presenta."] },
  { id: "faros", missionId: "S04", title: "Los faros de la fortaleza", kind: "explore", badge: "Faro protector", objective: "Enciende tres faros y llega al portal. La llave simbólica abre la puerta del atajo central; también puedes explorar otra ruta.", map: ["P..#..*", "##.#.#.", "*..K.#.", ".###.#.", ".+...*.", ".##D##.", "+.....E"], clues: ["La llave es del puzle: nunca escribas una contraseña real.", "Un mensaje urgente puede esperar mientras consultas a una persona de confianza.", "Puedes cerrar una conversación incómoda y pedir acompañamiento."] },
  { id: "canales", missionId: "S05", title: "Canales del encuentro", kind: "circuit", badge: "Conexión de diálogo", objective: "Gira las seis señales hasta que cada flecha enlace con su marca. Reconstruye el canal para que todas las voces lleguen al encuentro.", clues: ["Escuchar", "Hacer una pausa", "Explicar necesidades", "Proponer reparación", "Acordar sin imponer", "Volver a conversar"] },
  { id: "fragmentos", missionId: "S06", title: "Fragmentos de Ciudad Conecta", kind: "explore", badge: "Ciudad compartida", objective: "Recoge los seis fragmentos de las rutas y llega al Consejo. Esta exploración pertenece a la misión 6: puedes seguir tu aventura sin completarla.", map: ["P.*#..*", ".#.#.#.", "*..K.*.", ".#...#.", ".+.*.*.", ".##D##.", "+.....E"], clues: ["4P: pausar antes de compartir.", "CUIDA: acompañar sin amplificar el daño.", "PAUSA: contrastar la información.", "ALERTA: cuidar los datos y pedir apoyo.", "PUENTE: escuchar y reparar sin imponer.", "DECIDE: considerar perspectivas y construir acuerdos."] },
];
challenges.push(...bonusChallenges);
export const MAX_CHALLENGE_POINTS = 100;
export const MAX_TOTAL_POINTS = challenges.length * MAX_CHALLENGE_POINTS;
export const challengeById = (id: string) => { const c = challenges.find(c => c.id === id); if (!c) throw new AppError("validation", "Desafío inexistente."); return c; };
export const memoryCards = [0, 3, 1, 4, 2, 5, 4, 0, 5, 2, 3, 1];
export const wordGrid = ["FUENTE", "ALIRSA", "FRULRO", "EMANTO", "COPQAR", "HAUTOR", "ARUTIL"];
export const wordPaths = [[0, 5], [12, 36], [31, 35]];
export const circuitTarget = [0, 1, 2, 0, 3, 1];
export type ChallengeState = { board: number[]; round: number; message: string; position: number; collected: number[]; open: number[]; matched: number[]; words: number[]; rotations: number[]; finished: boolean; score: number };
export type ChallengeDraft = { events: number[]; status: "playing" | "abandoned" | "success" };
export type ChallengeResult = { score: number; badge: string; challengeId: string; missionId: string; updatedAt?: string | null };
export type ChallengeSubmission = { challengeId: string; scoringVersion: string; seasonId: string; events: number[] };
export type ChallengeBook = { seasonId: string; drafts: Record<string, ChallengeDraft>; best: Record<string, ChallengeResult>; pending: ChallengeSubmission[]; confirmed: Record<string, ChallengeResult>; publicAlias?: string };
export const emptyChallenges = (): ChallengeBook => ({ seasonId: DEFAULT_SEASON, drafts: {}, best: {}, pending: [], confirmed: {} });
export function replayChallenge(id: string, events: number[]): ChallengeState {
  const c = challengeById(id);
  if (!Array.isArray(events) || events.length > 4096 || events.some(n => !Number.isInteger(n) || n < 0 || n > 48)) throw new AppError("validation", "Acciones del desafío inválidas.");
  const state: ChallengeState = { board: bonusBoard(c.kind), round: 0, message: "", position: c.map?.join("").indexOf("P") ?? 0, collected: [], open: [], matched: [], words: [], rotations: [1, 2, 0, 3, 1, 2], finished: false, score: 0 };
  const tiles = c.map?.join("") ?? "";
  for (const event of events) {
    if (state.finished) throw new AppError("validation", "El desafío ya terminó.");
    if (c.kind === "explore") {
      const tile = tiles[event]; const dx = Math.abs(event % 7 - state.position % 7); const dy = Math.abs(Math.floor(event / 7) - Math.floor(state.position / 7));
      if (!tile || tile === "#" || dx + dy !== 1 || (tile === "D" && !state.collected.some(i => tiles[i] === "K"))) throw new AppError("validation", "Busca un camino libre; la puerta necesita la llave.");
      state.position = event;
      if ("*+K".includes(tile) && !state.collected.includes(event)) state.collected.push(event);
      state.finished = tile === "E" && [...tiles].every((t, i) => t !== "*" || state.collected.includes(i));
    } else if (c.kind === "memory") {
      if (event >= memoryCards.length || state.matched.includes(event) || state.open.includes(event)) throw new AppError("validation", "Elige otra carta.");
      if (state.open.length === 2) state.open = [];
      state.open.push(event);
      if (state.open.length === 2 && memoryCards[state.open[0]] === memoryCards[state.open[1]]) { state.matched.push(...state.open); state.open = []; }
      state.finished = state.matched.length === memoryCards.length;
    } else if (c.kind === "words") {
      if (event >= 42) throw new AppError("validation", "Casilla inválida.");
      state.open.push(event);
      if (state.open.length === 2) {
        const word = wordPaths.findIndex(([a, b]) => (a === state.open[0] && b === event) || (b === state.open[0] && a === event));
        if (word >= 0 && !state.words.includes(word)) state.words.push(word); state.open = [];
      }
      state.finished = state.words.length === 3;
    } else if (c.kind === "circuit") {
      if (event >= 6) throw new AppError("validation", "Señal inválida.");
      state.rotations[event] = (state.rotations[event] + 1) % 4;
      state.finished = state.rotations.every((value, i) => value === circuitTarget[i]);
    } else stepBonus(c, state, event);
  }
  if (state.finished) state.score = c.kind === "explore" ? 80 + Math.min(2, state.collected.filter(i => tiles[i] === "+").length) * 10 : 100;
  return state;
}
export function challengeUnlocked(missionId: string, missions: Record<string, { completed: boolean }>) {
  const index = Number(missionId.slice(1)); return index === 1 || Boolean(missions[`S0${index - 1}`]?.completed);
}
export const challengeTotal = (rows: Record<string, ChallengeResult>) => Object.values(rows).reduce((sum, row) => sum + row.score, 0);
export function parseChallenges(value: unknown): ChallengeBook {
  if (value === undefined) return emptyChallenges();
  const b = record(value); keys(b, ["seasonId", "drafts", "best", "pending", "confirmed", "publicAlias"]);
  if (typeof b.seasonId !== "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(b.seasonId)) throw new AppError("validation", "Temporada inválida.");
  const drafts: ChallengeBook["drafts"] = {};
  for (const [id, raw] of Object.entries(record(b.drafts))) { const draft = record(raw); keys(draft, ["events", "status"]); replayChallenge(id, draft.events as number[]); if (!["playing", "abandoned", "success"].includes(String(draft.status))) throw new AppError("validation", "Estado inválido."); drafts[id] = draft as ChallengeDraft; }
  const results = (raw: unknown) => Object.fromEntries(Object.entries(record(raw)).map(([id, v]) => { const row = record(v); const c = challengeById(id); if (!Number.isInteger(row.score) || Number(row.score) < 0 || Number(row.score) > 100) throw new AppError("validation", "Puntos inválidos."); return [id, { challengeId: id, missionId: c.missionId, score: Number(row.score), badge: c.badge }]; }));
  if (!Array.isArray(b.pending) || b.pending.length > challenges.length) throw new AppError("validation", "Cola de retos inválida.");
  const pending = b.pending.map(v => { const row = record(v); keys(row, ["challengeId", "scoringVersion", "seasonId", "events"]); if (row.scoringVersion !== SCORING_VERSION || typeof row.seasonId !== "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(row.seasonId) || !replayChallenge(String(row.challengeId), row.events as number[]).finished) throw new AppError("validation", "Resultado inválido."); return row as ChallengeSubmission; });
  return { seasonId: b.seasonId, drafts, best: results(b.best), confirmed: results(b.confirmed), pending, ...(typeof b.publicAlias === "string" ? { publicAlias: b.publicAlias } : {}) };
}
