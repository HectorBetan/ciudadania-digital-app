# Guardianes Digitales · Auditoría y ejecución UI/UX de 20 capturas

Fecha: 2026-11-02. Base inspeccionada: `37a4673` (restauración completa del proyecto). Se conservaron los archivos existentes; copia local previa en `.guardianes-staging/recovery-before-uiux`. Esta fase complementa V14, no reconstruye el OVA.

## Fuentes y precedencia

Leídos LEER_PRIMERO, megaprompt completo, índice, matriz CSV y flujos del nuevo paquete. Las 20 PNG se abrieron individualmente. Verificación ZIP/carpeta: 27 de 28 archivos idénticos; LEER_PRIMERO contiene una ampliación del usuario sobre identidad por misión, conservada sin sobrescribir. No fue necesario volver a extraer. Las capturas son evidencia, no recursos del juego.

Se mantiene la última instrucción del usuario: juego horizontal obligatorio en móviles/tabletas táctiles hasta 1024 px. Los tamaños verticales se prueban como bloqueo y recuperación al rotar, no como modo de juego.

## Diagnóstico comparativo

Estado inicial de los 20 grupos: **4 YA CUMPLE, 13 CUMPLE PARCIALMENTE, 3 DEFECTO**. Se mantuvieron los cuatro correctos y se trabajaron los 16 con diferencias. Esto no equivale a una certificación de accesibilidad ni de todos los dispositivos.

Los nombres abreviados de componentes corresponden a `src/components/ova/`. Evidencias visuales nuevas: `.guardianes-staging/qa-uiux/`; capturas de los recorridos existentes: `test-results/`, copiadas al cierre.

| Captura | Estado inicial | Qué ya existía / problema | Acción implementada o conservada | Evidencia |
| --- | --- | --- | --- | --- |
| 01 | CUMPLE PARCIALMENTE | Menú, HUD y narración arriba ya presentes. Faltaba unidad de ancho. | OvaHome, uiux.css: consola de narración alineada con mapa y pie. | hub-1440.png |
| 02 | YA CUMPLE | Doce extras opcionales, agrupados y con estados. | Conservados. Recorridos reales con ratón y táctil, recompensas idempotentes. | ova-challenges.spec.ts |
| 03 | CUMPLE PARCIALMENTE | Aviso sobre mapa ya movido; pie aún disperso. | Footer Forma de juego → Reiniciar/Cambiar jugador → Portal; portal a /. | hub-1440.png |
| 04 | CUMPLE PARCIALMENTE | Ayuda reabrible ya existía; icono/estilo confundían funciones. | Gamepad cian para controles; bombilla dorada para reflexión. | help-S02.png |
| 05 | YA CUMPLE | Pantalla completa con icono y fallback funcional. | Conservada, comprobada también con solicitud denegada. | ova-mobile.spec.ts |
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
| 20 | YA CUMPLE | Menú Mapa/Misiones/Desafíos/Ajustes e iconos Lucide ya presentes. | Conservado orden y un solo activo. Pulidos espaciado, hover y radios visuales. No se copian imágenes de referencia con marcas de agua. | hub-1440.png |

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

Resultados finales y hallazgos de regresión se registran al cerrar la fase debajo. Las pruebas Firebase usan exclusivamente `demo-ciudadania-phase2a` y emuladores.

Pendiente manual: Safari/iOS y Android físicos, rotación con teclado virtual, lectura completa con NVDA/VoiceOver, calidad acústica percibida y ensayo con estudiantes/docente. No se certifica WCAG ni entorno publicado a partir de estas pruebas.

Seguridad externa pendiente: revocar/sustituir la clave histórica Firebase Admin y PARTICIPATION_SECRET expuestos; ver `docs/data-model-and-privacy.md`, sección 9. No se modificó `.env.local`, no se rotaron credenciales ni se publicó Firebase/Vercel.
