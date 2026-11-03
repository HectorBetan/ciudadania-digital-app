import type { Challenge } from "./challenges";

/** Operational directions only. The optional aid can reveal more, without changing rewards. */
export const challengeGuideSteps: Record<Challenge["kind"], readonly [string, string, string]> = {
  explore: [
    "Mueve a Bit con las flechas, WASD, la cruceta o tocando una casilla vecina.",
    "Recoge los fragmentos. Los muros no se cruzan y una puerta puede necesitar la llave simbólica.",
    "Cuando tengas todos los fragmentos, llega al portal. Las pistas de Bit pueden mostrar destinos alcanzables.",
  ],
  memory: [
    "Toca una carta para descubrir su señal y después toca otra.",
    "Si forman pareja, quedan reunidas. Si no, prueba otras dos hasta encontrar las seis parejas.",
    "Las pistas de Bit pueden dejar visibles las señales mientras comparas las cartas.",
  ],
  words: [
    "Busca FUENTE, FECHA y AUTOR en la cuadrícula.",
    "Toca la primera y la última letra de cada palabra. Si no forman una pista, vuelve a intentarlo.",
    "Las pistas de Bit ofrecen botones alternativos para señalar las palabras.",
  ],
  circuit: [
    "Observa la marca de dirección que aparece en cada señal.",
    "Toca una señal para girarla un cuarto de vuelta y compara su flecha con la marca.",
    "Continúa hasta conectar las seis señales; puedes girarlas de nuevo sin perder puntos.",
  ],
  mosaic: [
    "Observa los números de las seis piezas y la imagen que forman.",
    "Toca una pieza y luego otra para intercambiarlas.",
    "Coloca 1, 2 y 3 arriba; 4, 5 y 6 abajo. Las pistas de Bit muestran el mural completo para comparar.",
  ],
  echo: [
    "Lee la secuencia de símbolos que aparece encima de los faroles.",
    "Toca los faroles en ese orden. La secuencia sigue visible mientras juegas.",
    "Completa las tres señales. Si te equivocas, solo comienza de nuevo la señal actual.",
  ],
  inspect: [
    "Lee un dato del aviso original y el mismo dato de la copia.",
    "Toca Comparar junto a los datos de la copia para comprobar si cambiaron.",
    "Encuentra tres cambios. Los datos que coinciden también se pueden consultar sin perder puntos.",
  ],
  locks: [
    "Observa la clave dibujada: indica cuáles de los cinco faros deben quedar encendidos.",
    "Toca un interruptor. Cambia ese faro y también sus vecinos.",
    "Compara el nuevo patrón con la clave y sigue probando hasta que coincidan los cinco.",
  ],
  bridge: [
    "Elige una pieza del inventario y mira cuántos espacios ocupa.",
    "Toca una pasarela para colocarla. Si no cabe, prueba otra pieza o retira una ya colocada.",
    "Completa las pasarelas de 3, 4 y 5 espacios usando las seis piezas.",
  ],
  trail: [
    "Empieza en 4P y toca una estación vecina: arriba, abajo, izquierda o derecha.",
    "Visita cada símbolo una vez. Puedes tocar una estación anterior para retroceder y cambiar la ruta.",
    "Llega a DECIDE después de unir los seis símbolos.",
  ],
};
