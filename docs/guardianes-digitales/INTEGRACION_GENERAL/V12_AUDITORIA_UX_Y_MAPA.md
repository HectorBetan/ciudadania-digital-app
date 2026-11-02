# V12 · Auditoría de UX y mapa

Fecha: 2 de noviembre de 2026. Base local: `fd0d7bc`. Implementación de `../prompt4.md`, complementaria a V7/V9, sin reconstrucción. Antes de editar solo estaba sin seguimiento `prompt4.md`. Respaldo de 57 archivos y hashes: `.guardianes-staging/recovery-before-v12/`; no contiene entornos ni credenciales.

## Fuentes inspeccionadas

Se leyeron las instrucciones completas de V12, el roadmap y los informes de V7/V9, arquitectura, recuperación, puntos y recursos. También se leyó íntegro `C:/Users/kmila/Downloads/PROMPT_MAESTRO_CODEX_GUARDIANES_DIGITALES_V11_EVOLUCION_VIDEOJUEGO_Y_RECUPERACION.md`, localizado fuera del repositorio. Su recuperación sin contraseña adicional es compatible con la llave privada ya implementada. V12 actualiza la portada a mapa; no pide reconstruir el backend.

La ruta pública `/ova` respondió 200 y mostraba Inicio/Mapa separados. Se capturó la demo publicada con todas las peticiones `/api/**` bloqueadas y datos ficticios solo en localStorage de un navegador aislado. No se accedió a aulas reales. Las referencias Interland y halloween.dev se consultaron por web como referencias generales, sin copiar recursos ni afirmar haber jugado sus recorridos completos. No había capturas adjuntas accesibles del usuario; se generaron evidencias reales.

## Hallazgos y correcciones

| Evidencia anterior | Cambio aplicado | Comprobación |
| --- | --- | --- |
| Portada e Inicio/Mapa separados; varias entradas a la aventura | `hubMap` es la entrada y retorno único; `/inicio` redirige a `/ova` | E2E hub, recarga y pantalla completa |
| Hotspots entraban directamente y bloqueados no explicaban el motivo | Cuatro estados, tooltip de hover/foco, diálogo contextual y mensaje de bloqueo | Teclado, ratón, cierre fuera/Escape, restauración de foco |
| Desafíos repetidos bajo el mapa | Catálogo único con seis grupos; dos accesos contextuales por misión | 12 IDs compartidos, sin catálogo duplicado en hub |
| En CUIDA coexistían Siguiente actividad y Continuar global | Un CTA de tarjeta; última tarjeta termina la actividad | Recorrido de ocho tarjetas y paso 5 una sola vez |
| «Compara tu clasificación» atribuía una orientación general a la opción marcada | «Pista para pensar sobre esta situación» conserva el texto original | Selección Apoyar en privado y captura comparativa |
| Requisitos explicados lejos del control | Error junto a la actividad, foco y desplazamiento al campo requerido | Radio e input incompletos, sin `alert()` |
| Seis extras en V9 | Doce, todos opcionales, con ayuda y recompensa | Victoria por UI con ratón y tacto; reproducción autoritativa |
| Primer diseño V12 móvil dejaba el mapa debajo de voz/tutorial | Mapa antes de preferencias y guía en el orden del DOM | Capturas 320–1440 px |
| Tooltip se cerraba por el scroll producido al recibir foco | Apertura tras dos frames y comprobación del elemento enfocado | Regresión de foco corregida y comprobada |

La prueba inicial también detectó tres problemas del arnés tras cambiar la interfaz: un selector `alert` coincidía con el anunciador de Next, la recuperación hacía clic antes de cargar el progreso y la comprobación de cuota no provocaba ninguna escritura. Se corrigieron los selectores y la espera de admisión; el mapa expone `aria-disabled` durante la carga. La segunda ejecución completa pasó 20/20.

## Alcance y siguiente validación

Las seis misiones, 42 momentos, talleres y contenidos originales siguen íntegros. No se cambiaron instrumentos pre/post, reglas de Firestore, variables de entorno ni datos remotos. La revisión automática/visual local no sustituye una sesión con estudiantes y docente. El siguiente bloque verificable es probar una misión completa y sus dos extras en equipos del aula, observar lectura y controles, y registrar ajustes concretos de dificultad. Ver [pruebas y límites](V12_PRUEBAS_Y_REGRESIONES.md).
