# CONTRATO OBLIGATORIO V5 — DUA SIN SATURACIÓN DE PANTALLAS

## Orden de prioridad
Este archivo y `politica_presentacion_progresiva_DUA_v5` del JSON V5 prevalecen sobre el lenguaje genérico de los documentos V4 («texto + audio», «mostrar transcripción»). **DUA = ofrecer opciones equivalentes, no mostrarlas todas simultáneamente**.

## Mecanismo de representación progresiva
- Pantallas con narración: representación inicial **audio**, siempre que el recurso esté disponible. Mostrar un reproductor COMPACTO, pausado, con controles y el botón explícito **«Leer texto»**. La transcripción NO aparece completa al cargar.
- Al tocar **Leer texto**, sustituir el reproductor por transcripción equivalente y un botón **«Volver a escuchar»**. No dejar ambos visibles como paneles uno al lado del otro.
- Al volver a escuchar, el texto se oculta y NO se activa automáticamente la reproducción. El usuario pulsa Reproducir.
- Sin MP3, error de carga, dispositivo sin sonido o preferencia de lectura: mostrar el texto disponible y una explicación breve y amable. Nunca mostrar un reproductor roto ni bloquear la misión.
- Ajustes de accesibilidad y preferencias personales disponibles, pero no todos visibles por defecto. Permitir lector de pantalla y teclado; conservar foco, estado del botón y tamaño de texto legible. No ocultar el control de «Leer texto» dentro de ajustes avanzados.
- Videos opcionales: póster + «Ver video»; alternativa «Ver viñetas / Leer descripción» a demanda, sin autoplay ni medios duplicados.
- Glosario, pistas 1–3, preguntas extra, ejemplo resuelto, tarjetas alternativas: PANEL O POPover solo cuando se soliciten. No reveles una pista antes de la primera decisión.
- Mostrar una sola tarea o fragmento principal a la vez; evitar barras laterales permanentes de definiciones, siete botones de configuración, largos párrafos y animación simultánea.
- **No ocultar las opciones de decisión originales**, aunque haya más de cuatro. La reducción de saturación no puede mutilar el dilema.
- **En papel**: todo el texto/diálogo/instrucciones necesario está visible y legible, separado en secciones; el papel no depende de botones ocultos. Tarjetas de consecuencias se entregan tras la primera decisión.

## Reglas funcionales para las seis misiones
1. Elegir modalidad visible en `NarrativeMediaSwitcher` o equivalente: audio|texto excluyentes, con fallback a texto.
2. Narrador por defecto pausado. El estado audio/texto no es una respuesta del instrumento ni debe registrarse como puntaje.
3. Separar pantalla de escena/elección y escena de consecuencias, sin revelar lo siguiente hasta decisión.
4. El selector de respuesta se ofrece sin desplegar a la vez área de texto, dibujo, audio y tarjetas. Selección voluntaria; NO grabar voces de menores.
5. Mantener 42 momentos y duraciones; no agregar «pantallas de accesibilidad» obligatorias con tiempo adicional.
6. Todo botón tiene nombre visible, estado comunicable, foco accesible y funciona con teclado; el modo docente y de proyección siguen las mismas reglas.

## Criterios de aceptación automatizables
- [ ] Cada S01–S06 tiene reproductor pausado y botón Leer texto al disponer de audio.
- [ ] Al abrir una misión con audio real no aparece la transcripción completa antes de pulsar Leer texto.
- [ ] Pulsar Leer texto oculta reproductor y revela texto fiel; volver hace lo inverso, sin autoplay.
- [ ] Con audio ausente o `onError`, texto aparece sin interrumpir juego; alternativa también disponible offline.
- [ ] Ayuda, glosario y opciones avanzadas permanecen colapsadas inicialmente, con controles visibles.
- [ ] Antes de elegir, consecuencias no aparecen en pantalla ni en cuaderno impreso del estudiante.
- [ ] Los 42 momentos tienen un único foco principal y un componente de ayuda optativo.
- [ ] La impresión B/N carta muestra texto completo pertinente sin imprimir controles ni elementos de reproductor.
- [ ] `npm test`, pruebas de accesibilidad, navegación por teclado, sin conexión, modo proyector y visuales se documentan honestamente.

## Anti-ejemplos
**INCORRECTO:** un MP3, debajo sus 4 párrafos completos, al lado glosario expandido y debajo todas las ayudas 1,2,3.
**CORRECTO:** escena + reproductor pausado + botón «Leer texto» + una instrucción; al pulsar, se reemplaza reproductor por texto; «¿Necesitas una pista?» abre el primer apoyo.

## Nota de implementación
El siguiente ejemplo de componente es orientativo, no código universal del repositorio. Inspecciona el stack real y adáptalo sin duplicar lógica. Ver `ejemplos_codigo/ModalidadNarrativa.tsx`.
