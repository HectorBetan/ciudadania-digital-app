> **ACTUALIZACIÓN PRIORITARIA V5 — DUA SIN SATURACIÓN:** Los apoyos existen, pero se muestran bajo demanda. En narraciones, usar **audio pausado + botón «Leer texto»**; no mostrar la transcripción completa al lado del reproductor. Cuando se elige leer, sustituir audio por transcripción; sin MP3, mostrar texto automáticamente. Las consecuencias solo después de elegir. Consultar `11_DUA_PRESENTACION_GRADUAL_V5.md` para Codex o `08_DUA_PRESENTACION_GRADUAL_PRODUCCION_V5.md` para recursos IA.

# PROMPT MAESTRO PARA CODEX — V5 · JUEGO + SECUENCIAS DIDÁCTICAS IMPRIMIBLES

Actúa como ingeniero principal de aplicaciones educativas 2D, diseñador pedagógico con enfoque DUA 3.0, experto en impresión HTML/CSS carta, pruebas y trazabilidad ADDIE. **MODIFICA EL CÓDIGO DEL REPOSITORIO DESTINO**; no entregues únicamente diagramas, propuestas o una demo inerte.

## 0. Audita antes de actuar; conserva lo ya construido
Examina repositorio actual, stack, rutas, pruebas, assets, módulos y dependencias. El proyecto anterior `HectorBetan/convivencia-digital` es un **REFERENTE** verificado de impresión con `PrintableActivity.tsx`, `OfflineResources.tsx`, `offlineResources.ts`, `@media print` y `window.print()`. Si el repo destino fuera ese mismo repo, haz los cambios sin romper experiencia y biblioteca existentes; si es distinto, toma como patrón la solución pero NO clones contenido de las tres sesiones del ejemplo ni borres otras funciones. Prioriza el stack actual (React/Vite u otro si existe). Mantén ruta dedicada `/ova` si coexiste con el proyecto de investigación.

## 1. Fuente de verdad
Lee COMPLETO `OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json`. Las seis sesiones originales están intactas en `fuente_integra_sin_modificacion`. Los 42 momentos conservan duraciones originales 5+8+5+12+15+10+5 minutos (360 en total), preguntas, rutas 4P/CUIDA/PAUSA/ALERTA/PUENTE/DECIDE y criterios originales. Toda ampliación es propuesta; no cambies instrumentos pretest/postest ni interpretes datos como evidencia de causalidad.

## 2. Juego completo, sin esperar recursos externos
Construye una aventura interactiva 2D llamada provisionalmente «Guardianes Digitales: cada decisión cuenta», ambientada en seis territorios de «Ciudad Conecta». Portada, mapa, navegado por 42 momentos, decisiones verdaderamente ramificadas, perspectiva, consecuencia contextual, reintentos no punitivos, laboratorio distinto por misión, producción creativa, segunda decisión y cierre. Genera SVG/CSS ilustrativos provisionales originales, personajes consistentes, íconos, escenas, minijuegos, transcripciones y diálogos DOM. Los seis niveles deben funcionar desde hoy aun sin ChatGPT Imágenes, ElevenLabs, Suno o videos; no depender de suscripciones, servidores externos ni CDNs durante el uso. AssetRegistry por `asset_id`: cuando reciba material final y aprobación, sustituye solo ruta/media y preserva UI/lógica.

## 3. PRIORIDAD NUEVA E INNEGOCIABLE: IMPRIMIR CADA SECUENCIA DIDÁCTICA
Cada una de las 6 misiones debe exponer desde el mapa y desde su portada: botón **«Secuencia didáctica / Imprimir»** que abra una biblioteca de la sesión. La biblioteca permite escoger:
  A. **Secuencia didáctica completa para docente**: propósito, saberes/dimensiones, 7 momentos con 60 min, mediación, preguntas, rutas, DUA específico, evaluación y evidencias, contingencias y preparación.
  B. **Cuaderno completo para estudiante**: dilema literal, 7 momentos, casillas/espacios para responder, primera decisión, laboratorio, producto, decisión revisada y salida.
  C. **Relato accesible y transcripción**: versión completa imprimible para quienes no usan audio.
  D. **Tarjetas de alternativas y consecuencias**: descargables para cortar y distribuir por el docente **después** de que el alumno complete su primera decisión (NO anticipar respuestas/consecuencias en el cuaderno).
  E. **Fichas del laboratorio/minijuego**: equivalente auténtico en papel con pasos, clasificación, decisiones, reflexión, no trivializarlo a sopa de letras genérica.
  F. **Registro y rúbrica docente**: uso formativo, sin calificación moral; fidelidad e indicadores originales.
Añade selección «Imprimir momento actual», «Secuencia completa», «Paquete de la sesión». En modo docente puedes imprimir el conjunto docente; en modo estudiante nunca deben mostrarse spoilers o claves antes de decidir. Un índice permitirá imprimir todas las seis secuencias si se desea, sin juntar historias de manera confusa.

### Debe ser generación dinámica, no seis documentos paralelos editados a mano
Implementa `PrintableSessionRenderer`, `PrintResourceLibrary`, `PrintModeSelector`, `PrintToolbar` y funciones `buildPrintableModel(master,sessionId)`/similar. Lee `sistema_imprimible_v4` y los textos originales normalizados. Toda corrección aprobada de un dilema o criterio en JSON se refleja automáticamente en juego e imprimible. Mantén diferenciación de audiencia docente/estudiante y orden de revelación. Si un modo técnico no permite generar PDF descargable nativo, `window.print()` con «Guardar como PDF» es suficiente **si se indica con honestidad** y se verifica en navegadores corrientes; no finjas que exportó un PDF.

### Estilo y funcionamiento al imprimir
HTML/CSS semántico, texto seleccionable, hoja CARTA vertical 8.5×11 in, márgenes ~0.6 in, B/N y poca tinta, tipografía y líneas de respuesta amplias, tablas que no se corten, saltos deliberados sin generar hojas vacías, encabezados sin quedar huérfanos; `@page {size: letter portrait}` y `@media print`. Oculta toolbar al imprimir. Nunca usar screenshots, canvas raster ni imágenes de fondo imprescindibles, y no incluir botones, barra del juego, datos personales o progreso en la hoja. Imprimir sin descargar media ni conectarse a servicios. Usa archivos en `ejemplos_imprimibles/` como **punto de comparación funcional**, no como versión definitiva integrada.

### Equivalencia DUA / pedagógica
Los imprimibles deben preservar decisiones y sus consecuencias (reveladas por el docente), perspectivas, laboratorios, ruta, reintentos o revisión reflexiva, creación y salida, con criterios equivalentes. Texto o lectura mediada, pictogramas con etiquetas, tarjetas alternativas al drag, respuesta por escrito/dibujo/oral sin obligación de grabar, lectura fácil opcional y no exposición de datos personales. La dificultad de razonamiento no baja por elegir papel. No copiar el efecto de una elección como si fuese respuesta correcta.

## 4. Privacidad y metodología
Solo casos ficticios, sin fotografías/cuentas/chats reales, sin recopilar nombres, sin registro automático invasivo, sin cuentas de estudiante, sin API de IA para menores. El registro de aula usa códigos solo cuando el protocolo lo autorice. Formativas distintas de pretest y postest. Ante revelación real, detener tratamiento público y activar ruta institucional.

## 5. Plan de implementación con entregas verificables
1. Auditoría breve de repo DESTINO y funciones de impresión existentes; evita rehacer módulos útiles y copia solo la arquitectura, no historias de la app referente.
2. Validar maestro V4 con `python scripts/validar_paquete.py` (adapta rutas al proyecto).
3. Crear componentes base compartidos de mapa, sesiones, decisiones, DUA, Assets, PrintCenter y normalización no destructiva.
4. Terminar S01 tanto juego como las SEIS vistas impresas. Abrir/guardar PDF de muestra y evaluar cartas, páginas y spoilers. En cuanto S01 sirva de patrón, completar S02–S06 con sus respectivas 30 vistas adicionales. **No detenerse al hacer S01.**
5. Asegurar acceso desde todas las pantallas, flujo del docente (proyector/impresión), modo local sin internet y modo individual con apoyos.
6. Pruebas automatizadas y manuales: botones activos y generan contenido, 36 vistas, las 6 secuencias completas, impresión carta B/N, panel docente, 42 momentos, ramificaciones, no spoilers, contenido igual al JSON, alt/transcripciones, teclado, movilidad reducida, offline, PDF del navegador y restauración sin media final.
7. Actualiza documentación técnica ADDIE, checklist DUA y roadmap; registrar lo probado y lo pendiente realmente. Nunca declarar finalizado basándose solo en existencia de rutas/botones.

## Instrucción final
LEE además `07_ESPECIFICACION_GENERADOR_IMPRIMIBLE.md`, `08_MATRIZ_SEIS_SECUENCIAS.md` y `09_AUDITORIA_GENERAL.md`. **Empieza a PROGRAMAR AHORA**, usando placeholders creados por ti mismo, manteniendo integración gradual de recursos finales suministrados después.


## 6. Nuevo requisito vinculante V5: experiencias sin saturación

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


### Pruebas de la presentación progresiva

- [ ] Cada S01–S06 tiene reproductor pausado y botón Leer texto al disponer de audio.
- [ ] Al abrir una misión con audio real no aparece la transcripción completa antes de pulsar Leer texto.
- [ ] Pulsar Leer texto oculta reproductor y revela texto fiel; volver hace lo inverso, sin autoplay.
- [ ] Con audio ausente o `onError`, texto aparece sin interrumpir juego; alternativa también disponible offline.
- [ ] Ayuda, glosario y opciones avanzadas permanecen colapsadas inicialmente, con controles visibles.
- [ ] Antes de elegir, consecuencias no aparecen en pantalla ni en cuaderno impreso del estudiante.
- [ ] Los 42 momentos tienen un único foco principal y un componente de ayuda optativo.
- [ ] La impresión B/N carta muestra texto completo pertinente sin imprimir controles ni elementos de reproductor.
- [ ] `npm test`, pruebas de accesibilidad, navegación por teclado, sin conexión, modo proyector y visuales se documentan honestamente.


La nueva política del JSON V5 tiene prioridad frente a expresiones anteriores como «texto junto a audio». CODEX debe IMPLEMENTAR y comprobar el comportamiento en seis misiones, no sólo documentarlo.
