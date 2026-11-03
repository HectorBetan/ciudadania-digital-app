# Guardianes Digitales · Auditoría y ejecución UI/UX de 20 capturas

Fecha: 2026-11-02. Base inspeccionada: `37a4673` (restauración completa del proyecto). Se conservaron los archivos existentes; copia local previa en `.guardianes-staging/recovery-before-uiux`. Esta fase complementa V14, no reconstruye el OVA.

## Fuentes y precedencia

Leídos LEER_PRIMERO, megaprompt completo, índice, matriz CSV y flujos del nuevo paquete. Las 20 PNG se abrieron individualmente. Verificación ZIP/carpeta: 27 de 28 archivos idénticos; LEER_PRIMERO contiene una ampliación del usuario sobre identidad por misión, conservada sin sobrescribir. No fue necesario volver a extraer. Las capturas son evidencia, no recursos del juego.

Se mantiene la última instrucción del usuario: juego horizontal obligatorio en móviles/tabletas táctiles hasta 1024 px. Los tamaños verticales se prueban como bloqueo y recuperación al rotar, no como modo de juego.

## Diagnóstico comparativo

Estado inicial de los 20 grupos, tras comprobar la salida de pantalla completa y el estilo activo del menú: **2 YA CUMPLE, 14 CUMPLE PARCIALMENTE, 4 DEFECTO**. Se conservaron los dos correctos y se trabajaron los 18 con diferencias. Esto no equivale a una certificación de accesibilidad ni de todos los dispositivos.

Los nombres abreviados de componentes corresponden a `src/components/ova/`. Evidencias visuales nuevas: `.guardianes-staging/qa-uiux/`; capturas de los recorridos existentes: `test-results/`, copiadas al cierre.

| Captura | Estado inicial | Qué ya existía / problema | Acción implementada o conservada | Evidencia |
| --- | --- | --- | --- | --- |
| 01 | CUMPLE PARCIALMENTE | Menú, HUD y narración arriba ya presentes. Faltaba unidad de ancho. | OvaHome, uiux.css: consola de narración alineada con mapa y pie. | hub-1440.png |
| 02 | YA CUMPLE | Doce extras opcionales, agrupados y con estados. | Conservados. Recorridos reales con ratón y táctil, recompensas idempotentes. | ova-challenges.spec.ts |
| 03 | CUMPLE PARCIALMENTE | Aviso sobre mapa ya movido; pie aún disperso. | Footer Forma de juego → Reiniciar/Cambiar jugador → Portal; portal a /. | hub-1440.png |
| 04 | CUMPLE PARCIALMENTE | Ayuda reabrible ya existía; icono/estilo confundían funciones. | Gamepad cian para controles; bombilla dorada para reflexión. | help-S02.png |
| 05 | DEFECTO | Pantalla completa tenía icono y fallback, pero entrar en ella llamaba al mapa y perdía la vista activa. | Retirada esa navegación; entrar y salir conserva la misión, el momento y el desafío. | ova-uiux-corrections.spec.ts |
| 06 | CUMPLE PARCIALMENTE | Aviso en mapa pero persistente y posible tooltip simultáneo. | Aviso 9 s, pausa al leer con foco/hover, reabrible; selección invalida hover pendiente. | ova-uiux.spec.ts |
| 07 | CUMPLE PARCIALMENTE | Contenido/escena original de S01 y progreso correctos. | Emblema/acentos propios y Bit presenta misión; escena intacta. | v12-completed-S01.png |
| 08 | CUMPLE PARCIALMENTE | Tutorial persistente por contexto ya implementado. | Tarjeta cian y pose guía; activador gamepad, sin enlace subrayado. | hub-1440.png |
| 09 | DEFECTO | Consecuencia larga alargaba solo columna derecha. | Consecuencia en fila completa de la escena, ilustración contenida a su lado. | dilemma-1366.png |
| 10 | CUMPLE PARCIALMENTE | Perspectivas y razón originales correctas. | Pose escucha, identidad de misión; error asociado al campo vacío y foco. | ova-uiux.spec.ts |
| 11 | CUMPLE PARCIALMENTE | 4P vertical ya estaba correcto. | Anuncio del nuevo orden para lector de pantalla; guía opcional y acceso a pendiente. | help-S01.png |
| 12 | CUMPLE PARCIALMENTE | Repaso de solo lectura y propuesta exportable existentes. | Bitácora por secciones con todas las respuestas, exportación HTML escapada y vista imprimible. Se conserva exportación individual de propuesta. | journal-S01.png; bitacora.pdf |
| 13 | CUMPLE PARCIALMENTE | S02 conserva intro, audios y tutorial. | Identidad Plaza, emblema de apoyo y Bit de presentación. | v12-completed-S02.png |
| 14 | DEFECTO | Mismo vacío bajo escena en dilema S02. | Mismo componente de consecuencia a ancho completo, sin cambiar decisiones. | OvaMoment/InitialConsequence |
| 15 | CUMPLE PARCIALMENTE | Personajes originales y reflexión presentes. | Errores contextuales y ayuda de escucha; se conservan todos los textos. | OvaMoment/OvaBit |
| 16 | CUMPLE PARCIALMENTE | Conexiones jugables y editables, pero proceso poco explícito. | Cuatro pasos, feedback de conexión, pendientes exactos y ayuda gradual. | help-S02.png |
| 17 | YA CUMPLE | Ocho tarjetas CUIDA y un avance principal ya correctos. | Conservados; añadida comprobación específica de recarga en tarjeta 7 y cierre en 8. | ova-uiux.spec.ts |
| 18 | CUMPLE PARCIALMENTE | Cierre correcto pero genérico. | Escenario, emblema, frase de territorio, Bit celebra y acceso directo a bitácora. | v12-completed-S01…S06.png |
| 19 | DEFECTO | Dilema S03 expandido dejaba espacio vacío. | Consecuencia compartida a ancho completo; ninguna opción aparece preseleccionada. | OvaMoment/InitialConsequence |
| 20 | CUMPLE PARCIALMENTE | Menú Mapa/Misiones/Desafíos/Ajustes e iconos Lucide ya presentes. El activo heredaba un subrayado redundante. | Conservado el orden y un solo activo; retirado subrayado, pulidos espaciado, hover y radios visuales. No se copian imágenes de referencia con marcas de agua. | ova-uiux-corrections.spec.ts |

## Cambios y flujo

- Hub: logo/título, consola de narración de tres opciones, mapa, leyenda, ayuda de controles y pie compacto comparten contenedor. Radios siguen siendo accesibles, con etiquetas inequívocas y sin reproducción automática.
- Misiones: seis tarjetas conservadas; acciones Comenzar misión / Continuar misión / Volver a explorar. Bloqueadas permiten consultar requisitos, nunca entrar. ZIP de seis cuadernos antes de las tarjetas; Imprimir con icono por misión. Descarga general sin respuestas ni datos privados.
- Navegación: historial existente conservado. Atrás y Adelante recuperan vistas internas; la recarga vuelve al mapa y conserva respuestas. Portal explícito lleva a `/`. El botón real dice Cambiar de jugador y solo limpia copia privada local con confirmación; no reinicia misiones remotas.
- Seis identidades visuales: Galería violeta/huella; Plaza verde/apoyo; Observatorio azul/telescopio; Fortaleza azul profundo/escudo; Puente ocre/conexiones; Consejo dorado/institución. Texto, iconos y nombre acompañan color. Escenas originales sin recorte de personajes.
- Cierre y repaso comparten territorio. Bit celebra completar el recorrido, no premia una decisión moral. La bitácora muestra respuestas literales, orden/conexiones/fichas del taller, tarjetas, ruta y propuesta. HTML privado escapado, sin nombre, códigos, tokens ni solicitudes remotas. Conserva impresión/descarga individual de propuesta.
- Error de reflexión: explicación persistente, asociación aria-describedby/aria-invalid y foco. Consecuencia del dilema a ancho completo evita una larga columna estrecha. Ningún contenido pedagógico fue eliminado o sustituido.

## Talleres y ayuda operativa

Nivel 0: instrucciones existentes. Nivel 1: explicación concreta de controles. Nivel 2: localizar/enfocar parte pendiente. Nivel 3: guía de siguiente control con estado actualizado. Se abre voluntariamente y se puede cerrar; estado solo en memoria, sin notas, penalizaciones, métricas ni respuestas sugeridas. La pista reflexiva de Bit permanece separada.

| Taller | Operación conservada | Mejora de orientación |
| --- | --- | --- |
| S01 · 4P | Ordenar con Subir/Bajar | Secuencia vertical conservada; anuncio del nuevo orden; salto a reflexión. |
| S02 · CUIDA | Persona → acción, relaciones editables y compartidas | Cuatro pasos, conexión creada visible/anunciada, contador preciso de personas pendientes. |
| S03 · PAUSA | Explorar pistas y carpeta | Número de pistas pendientes, foco en próxima pista no abierta y Bit investigador en carpeta. |
| S04 · Escudo | Tarjeta → zona | Número de tarjetas sin asignar y foco en tarjeta/zona según selección. |
| S05 · Puente | Añadir/retirar piezas | Número de piezas pendientes y navegación a controles sin imponer orden. |
| S06 · Consejo | Distribuir tres fichas | Fichas restantes, foco en controles disponibles y reflexión final. |

Los ocho pasos de CUIDA y todos los validadores curriculares se conservan. El botón Confirmar explica lo que falta y ofrece Ir a la parte pendiente.

## A10 y herramientas

Se revisaron las veinte poses en composiciones de navegador sobre blanco y azul oscuro, contrastando identidad, proporción, rostro, aletas, emblema y núcleo. Ocho seleccionadas con aprobación técnica/visual de Codex por delegación del usuario; alcance y evidencias en [auditoría A10](INTEGRACION_GENERAL/AUDITORIA_A10_UIUX.json) y [matriz actualizada](INTEGRACION_GENERAL/MATRIZ_ASSETS_A01_A10.md). No se declara aprobación editorial universal. Doce quedan sin integrar, sin borrar originales. Ninguna ilustración original se sustituyó.

Derivadas nuevas: doce WebP (128/256 px) de seis poses adicionales; se mantienen las cuatro variantes de las dos poses previas. Importador verifica hashes/dimensiones y rechaza sobrescribir variantes diferentes. Escenarios A01–A09 intactos. Sin generación nueva, sin coste de servicios externos.

Herramientas disponibles auditadas: terminal, Playwright/Chrome, visualización de imágenes, Firebase/emuladores, generación de imagen, Canva y ElevenLabs. Para esta fase bastaron herramientas locales; no se necesita conectar otro MCP. No se solicitaron servicios de pago ni se publicaron reglas o despliegues.

## Verificación y límites

Las pruebas Firebase usan exclusivamente `demo-ciudadania-phase2a` y emuladores.

### Cierre correctivo V14 · 2026-11-03

La tabla anterior conserva el diagnóstico de cada captura. Esta es la clasificación final de sus veinte observaciones, contrastada con el juego actual:

| Captura | Estado final | Comprobación |
| --- | --- | --- |
| 01 | CORREGIDO | Consola de narración bajo título y ancho del mapa; HUD simple. |
| 02 | YA CUMPLE | Doce extras voluntarios, con entrada y resultado. |
| 03 | CORREGIDO | Aviso superior y tres controles inferiores en el orden requerido. |
| 04 | CORREGIDO | Gamepad de ayuda operativa y bombilla para la pista; ambas reabribles. |
| 05 | CORREGIDO | Pantalla completa conserva misión, momento y desafío al entrar y salir. |
| 06 | CORREGIDO | Aviso de bloqueo visible, cerrable y reabrible diez veces con ratón, teclado y tacto. |
| 07 | CORREGIDO | Introducción S01 con emblema, territorio y acompañamiento de Bit. |
| 08 | CORREGIDO | Tutorial compacto y botón permanente para reabrirlo. |
| 09 | CORREGIDO | Dilema S01: consecuencia ocupa una fila propia sin vacío bajo el arte. |
| 10 | CORREGIDO | Perspectivas S01 conservadas; foco y error junto al campo. |
| 11 | CORREGIDO | 4P vertical con numeración, botones Subir/Bajar y orden anunciado. |
| 12 | CORREGIDO | Bitácora completa con respuestas literales, impresión y descarga privadas. |
| 13 | CORREGIDO | Introducción S02 con identidad Plaza y Bit. |
| 14 | CORREGIDO | Dilema S02 y lectura apoyada expandida usan el ancho disponible. |
| 15 | CORREGIDO | Perspectivas S02 conservadas, ayuda diferenciada y error contextual. |
| 16 | CORREGIDO | CUIDA explica cuatro acciones, conexiones, pendientes y ayuda por niveles. |
| 17 | YA CUMPLE | Ocho tarjetas CUIDA y un solo avance principal, con recarga en tarjeta 7. |
| 18 | CORREGIDO | Cierre de cada territorio con emblema, escena, Bit, bitácora y salida al mapa. |
| 19 | CORREGIDO | Dilema S03: consecuencia a ancho completo y opciones sin selección automática. |
| 20 | CORREGIDO | Orden Mapa → Misiones → Desafíos → Ajustes → pantalla completa; activo único y sin subrayado, comprobado en navegador. |

El flujo de navegador también se corrigió: el primer Atrás involuntario desde el mapa permanece en el OVA; Atrás y Adelante dentro de la aventura conservan los borradores; el enlace Volver al portal lleva a `/`. No se intercepta indefinidamente Atrás. La salida de pantalla completa no modifica el historial.

Los seis talleres muestran instrucciones, cantidad pendiente, localización del siguiente control y ayuda gradual. El botón secundario «¿Qué me falta?» empieza con una pista corta, resalta/enfoca la parte pendiente en el segundo uso y ofrece un diálogo de Bit con tres pasos en el tercero. Las respuestas y validadores originales siguen intactos; no se descuentan puntos por pedir ayuda. «Siguiente tarjeta» y «Continuar» no aparecen como acciones principales simultáneas dentro del laboratorio.

Pruebas de cierre: 116 unitarias; tipado, lint (con avisos preexistentes en admin/expert), build de producción, auditoría de 420 hashes/87 archivos instalados/132 recursos, verificación de secretos actuales y `git diff --check`. Playwright verificó pantalla completa en misión y desafío; historial y portal; reapertura de misión bloqueada diez veces por cada modalidad; lectura expandida S02/S04; los seis talleres, la bitácora y sus tres modos visuales en los tamaños ensayados. La regresión núcleo de seis casos pasó con emuladores de Auth/Firestore `demo-ciudadania-phase2a`: 42 momentos en demo sin nube, pantalla completa y voz, recuperación entre dispositivos con cola sin conexión, sesión docente nominal, ZIP/36 impresiones, páginas imprimibles y fallo de almacenamiento local. Capturas reales en `.guardianes-staging/qa-uiux/`; la vista imprimible se revisó con fondo blanco. No se tocó el backend ni las reglas en esta corrección.

**PENDIENTE:** prueba perceptiva con estudiantes y docente, lector de pantalla completo y dispositivos físicos Safari/iOS/Android. **NO VERIFICADO:** funcionamiento de la versión publicada tras estas modificaciones locales, porque no se ha desplegado. Estos límites no alteran la clasificación de las observaciones locales de las capturas.

Pendiente manual: Safari/iOS y Android físicos, rotación con teclado virtual, lectura completa con NVDA/VoiceOver, calidad acústica percibida y ensayo con estudiantes/docente. No se certifica WCAG ni entorno publicado a partir de estas pruebas.

Seguridad externa pendiente: revocar/sustituir la clave histórica Firebase Admin y PARTICIPATION_SECRET expuestos; ver `docs/data-model-and-privacy.md`, sección 9. No se modificó `.env.local`, no se rotaron credenciales ni se publicó Firebase/Vercel.
