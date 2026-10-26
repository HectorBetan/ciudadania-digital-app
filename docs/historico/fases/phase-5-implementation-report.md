# Fase 5 — Banco de unidades y migración de la primera unidad

> Documento histórico. La aplicación Vite original se retiró del árbol activo el 25 de octubre de 2026; la unidad integrada y sus medios permanecen en Next.js. Véase el [roadmap vigente](../../master-platform-roadmap.md) y las [fuentes pedagógicas archivadas](../../README.md#informes-de-implementación-y-auditoría).

Fecha: 28 de septiembre de 2026. Implementación y validación local; publicación pendiente.

La Fase 3 ya estaba cubierta por la encuesta estudiantil y la Fase 4 por la encuesta familiar, como recoge el [informe anterior](phase-4-and-session-qr-report.md). Esta entrega continúa con la Fase 5 del [master roadmap](../../master-platform-roadmap.md): integra «¿Qué harías tú? Decisiones que cambian la historia» dentro de Next.js y crea la infraestructura de sesiones, progreso y resultados de intervención.

## Experiencia disponible

El docente accede a **Unidades didácticas** desde el panel o la navegación. Puede explorar la unidad, consultar sus recursos, crear una sesión institucional, compartir código/enlace/QR descargable, consultar recorridos iniciados y finalizados, cerrar/reabrir la sesión y exportar sus evidencias en CSV o JSON.

El participante entra por `/participar` o por el enlace del QR. La plataforma reconoce la unidad por el código y abre `/unidad/[code]`. El recorrido incluye audio con dos voces, transcripción, decisiones y consecuencias, perspectivas, apoyos adaptativos, reflexión y confirmación del servidor. No requiere cuenta del estudiante.

La exploración docente en `/admin/units/que-harias-tu` está identificada como preparación: no crea participantes ni respuestas del grupo. Conserva el resumen local mediante importación de CSV de la aplicación original.

La experiencia interactiva conserva la historia de Andrés y Samuel correspondiente a las sesiones pedagógicas 1 y 2. La sesión 3, «El último cambio del mural», conserva relato, actividad y guía docente imprimibles. **La sesión 3 no se convirtió en una nueva actividad interactiva ni en un nuevo formulario de resultados.** La sesión de acceso de la plataforma agrupa los recorridos de la unidad; no equivale a cada una de las tres clases.

## Inventario y decisiones de migración

Se revisó `convivencia-digital/` como fuente antes de la migración. La copia original permanece intacta como referencia; la aplicación principal utiliza únicamente los módulos migrados y sus recursos locales.

| Elemento original | Decisión | Destino o comportamiento |
| --- | --- | --- |
| `src/App.tsx`, SPA con navegación por estado | Adaptar | `src/modules/units/decisions/v1/Experience.tsx`; componente cliente dentro de las rutas Next, con progreso inicial y callbacks de guardado/finalización. |
| `AccessibilityBar`, `AudioGuide`, `ChatTranscript`, `DecisionPanel`, `OfflineResources`, `PerspectiveCards`, `PrintableActivity`, `ProgressTracker`, `StoryFigure`, `SupportPanel`, `TeacherSummary`, `UiIcon` | Migrar/adaptar | Los 12 componentes se conservan en la carpeta versionada. `StoryFigure` utiliza `next/image`; audio y recursos cambian sus rutas de assets. Las herramientas de resumen docente se habilitan en la exploración. |
| `data/story.ts`, `audioScript.ts`, `sessionThree.ts` | Migrar | Copias idénticas verificadas por tests: textos, alternativas, consecuencias, perspectivas, guion y caso de la tercera sesión. |
| `data/images.ts`, `offlineResources.ts` | Adaptar | Mismo contenido y recursos, con URLs `/units/decisions/v1/` en lugar de `import.meta.env.BASE_URL`. |
| `lib/narrative.ts`, `lib/csv.ts` | Migrar | Lógica original de ruta, apoyos, validación de reflexión, dimensiones y resumen descriptivo. Se elimina del módulo migrado la constante de almacenamiento global sin uso. |
| Diez PNG y dos MP3 | Migrar | `public/units/decisions/v1/images/` y `audio/`. Se conservan los bytes originales; manifiesto SHA-256, tamaños y dimensiones de imágenes en `data/assets.json`. |
| Recursos offline | Migrar | Transcripción descargable y documentos HTML imprimibles de las tres sesiones. Se mantiene el formato carta y margen de 0,55 pulgadas mediante una página CSS con nombre propio. |
| `src/styles.css`, colores, tipografía, responsive y animaciones | Adaptar | `experience.css`, con selectores acotados a `.didactic-experience`, variables locales, animación `decisions-v1-reveal`, impresión acotada y reduced motion. No se importa el CSS antiguo en `globals.css`. |
| Fuentes e iconos | Migrar | Fuentes del sistema y SVG de `UiIcon`; sin servicios de fuentes externos ni biblioteca nueva de iconos. |
| Estado `ProgressState` y clave global `actividad3-progress-v2` | Reemplazar almacenamiento | Borrador por sesión `unit:1:{CODE}` y progreso en Firestore. Incluye esquema/versión, revisión, credencial privada de recuperación y operación pendiente. |
| `lib/submit.ts`, `VITE_SUBMISSION_ENDPOINT`, envío `no-cors`/modo demostración | Reemplazar | API Next y transacciones de Firestore con confirmación legible, validación de contenido e idempotencia. El módulo migrado no envía a Apps Script ni considera un envío opaco como recibido. |
| Tests originales de narrativa, CSV y recursos | Migrar | 21 pruebas ejecutadas desde la raíz en `tests/units/`, además de las pruebas nuevas de migración, persistencia y navegador. |
| `main.tsx`, `index.html`, `vite-env.d.ts`, configuración Vite y despliegue de SPA | Excluir de la aplicación integrada | Next proporciona entrada, rutas, compilación y hosting. Se conserva la fuente histórica sin activar un segundo despliegue, iframe o redirección externa. |
| Dependencias React 19/Vite 7 del subproyecto | No incorporar | La migración funciona con las versiones React/Next y el pnpm del proyecto principal. Esta fase no añade dependencias. |

Los textos científicos originales no se reescribieron. Las adaptaciones afectan integración, almacenamiento, confirmación, URLs, aislamiento de estilos y preparación del equipo para otro participante. Las preguntas y materiales originales siguen disponibles; las alertas de brevedad y niveles de apoyo conservan su carácter orientativo, sin calificación moral automática.

## Registro extensible y versiones

Los contratos comunes viven en `src/lib/units/types.ts`. Una unidad registra definición, estado inicial, validador de progreso y exportador de evidencias. El contrato de progreso es `unknown` en la infraestructura compartida: cada unidad valida y adapta su estructura particular.

`src/lib/units/catalog.ts` contiene `unitVersions` para versiones conservadas y `unitCatalog` para las versiones vigentes. El indicador `current` pertenece al registro, fuera de la definición congelada. Así una versión puede dejar de ofrecerse para sesiones nuevas sin alterar su contenido histórico. Los componentes de experiencia y resultados se registran por `versionId` en `src/components/units/renderers.tsx` y se cargan dinámicamente.

La primera entrada tiene ID `decisions`, slug `que-harias-tu` y versión `decisions-v1`. Su definición incluye metadatos educativos, historia, etapas, opciones, transcripción, recursos de las tres sesiones y manifiesto de assets. Al crear la primera sesión, el servidor publica esa definición y su hash canónico. Las sesiones siguientes reutilizan la misma versión; un contenido diferente bajo el mismo ID de versión se rechaza.

La resolución, admisión, guardado y consulta de resultados verifican la definición publicada contra el hash de la sesión y la definición registrada. El navegador comprueba también la versión disponible antes de abrir la experiencia. Una versión ausente o distinta produce un error explícito; no se interpreta la sesión con contenido nuevo.

Para añadir otra unidad:

1. Crear una carpeta propia de contenido y experiencia, con recursos en una ruta versionada de `public/units/`.
2. Registrar metadatos, contenido, manifiesto, estado inicial, validador y exportador de evidencias en `unitVersions`.
3. Registrar sus componentes de experiencia y resultados por versión, con estilos y nombres CSS propios.
4. Marcar una sola versión vigente por unidad y verificar sus sesiones, permisos, recepción y exportaciones. Conservar las entradas, componentes y assets de versiones históricas.

Una edición de contenido aplicado necesita otro `versionId` y otra carpeta de assets; no se sobrescriben `decisions-v1` ni sus medios. No se construyó un CMS.

## Persistencia, recepción y recuperación

| Ruta de Firestore | Información |
| --- | --- |
| `unit_definitions/{unitId}/versions/{versionId}` | Definición publicada, hash y fecha de publicación. |
| `institutions/{instId}/unit_sessions/{sid}` | Unidad/versión/hash, código, etiqueta, estado, fechas y contadores de inicio/finalización. |
| `institutions/{instId}/unit_sessions/{sid}/runs/{participantId}` | Progreso actual, revisión, estado, fechas de inicio/actualización/finalización y metadatos privados de recuperación/reintento. |
| `access_codes/{code}` | Resolución global del código con tipo `didactic_unit`, institución y sesión. Se crea en la misma transacción que la sesión. |

El progreso conserva decisiones en las tres etapas, revisión de postura, perspectivas consultadas, apoyos solicitados, idea del audio y reflexiones. Se guardan las preferencias de lectura necesarias para recuperar la experiencia. No se añade seguimiento de clics, reproducción segundo a segundo, huellas del dispositivo o historial de navegación.

Cada recorrido tiene un ID aleatorio de 128 bits, limitado a su sesión, y una clave aleatoria privada de recuperación de 256 bits. El navegador los genera y conserva **antes** de pedir el inicio. El servidor almacena solamente el hash de esa clave. Reintentar el inicio con las mismas credenciales no incrementa dos veces el contador.

El cliente guarda el borrador local de inmediato, intenta persistirlo tras 1,5 segundos sin cambios y ofrece **Guardar avance ahora**. Las escrituras se serializan y llevan revisión e ID de operación. Un reintento conserva el mismo contenido e ID; una revisión concurrente se rechaza y permite descargar el borrador local antes de recuperar el estado más reciente del servidor. La descarga de borrador excluye la credencial privada.

Al finalizar se aplica la validación reflexiva original en cliente y servidor. La interfaz muestra finalización solo tras una confirmación válida. Si se pierde esa confirmación, conserva el envío pendiente, permite confirmarlo y reconoce un envío ya guardado al recargar. El contador de finalizados aumenta una sola vez. Un recorrido finalizado no se sobrescribe.

Cerrar la sesión impide nuevos inicios y nuevas escrituras. Sigue siendo posible recuperar un recorrido existente o confirmar un envío previamente recibido. Un token de admisión vencido se renueva mediante las credenciales del recorrido y se reintenta la misma operación. El borrador se conserva ante fallos de red y cierres; el acceso inicial ofrece reintento ante error.

Al terminar, **Preparar este equipo para otra persona** elimina el acceso local de esa sesión sin borrar el recorrido recibido en Firestore. La recuperación está limitada a ese navegador: no se ofrece traslado entre dispositivos ni recuperación a partir del seudónimo. Los borradores del origen antiguo de Vite y posibles datos de Sheets no se importan automáticamente.

## Privacidad y permisos

Las unidades utilizan su propia colección, clave local y admisión. No usan el identificador de encuestas, pre/post ni el Firebase UID de una cuenta abierta en el equipo. El campo de código/seudónimo original se conserva dentro de la intervención; la interfaz indica que debe ser exclusivo de la unidad y evitar datos personales. No representa una nueva cuenta de estudiante ni una unión automática con instrumentos anónimos.

La API administrativa aplica autorización de docente/superadministrador y pertenencia institucional en cada operación. Los expertos y docentes de otra institución no obtienen resultados. Las reglas permiten a docentes autorizados consultar sus sesiones/recorridos y deniegan escrituras directas: la recepción pasa por el servidor. Las colecciones privadas y el registro de códigos no admiten lectura pública mediante el SDK.

Los resultados JSON incluyen definición aplicada, sesión y recorridos filtrados. El CSV incluye sesión, unidad, versión/hash, ID técnico, estado, revisión, fechas y evidencias descriptivas. Ninguna exportación contiene `resumeSecret`, `secretHash`, token de admisión ni hash privado de reintento. Los textos exportados conservan la protección frente a fórmulas de hoja de cálculo existente en la plataforma.

Las sesiones se consultan con límite de 100 y filtro por unidad; los recorridos se consultan por páginas de 250. Se añadió el índice compuesto de `unit_sessions` por unidad y fecha. No se guarda un array creciente de participantes dentro de la sesión ni archivos binarios en definiciones Firestore. Para exportar una colección estable se indica cerrar la sesión y actualizar resultados.

## Validación local

Las pruebas de recepción usan Firebase Auth/Firestore Emulator con el proyecto demo. No se consultaron ni sembraron datos reales. Se verificaron roles, aislamiento institucional, acceso privado de recuperación, colisiones/reintentos, revisiones concurrentes, validación de respuestas, cierre y finalización inmutable.

| Comprobación | Resultado |
| --- | --- |
| `pnpm lint` | Correcto; 16 advertencias de hooks preexistentes en pantallas legacy, sin advertencias nuevas del módulo. |
| `pnpm typecheck` | Correcto. |
| `pnpm test` | 63 pruebas: 37 existentes, 21 migradas y 5 nuevas de integridad/contratos/exportación. |
| `pnpm test:rules` | 22 pruebas de reglas y persistencia mediante el servidor, incluidas 6 de unidades. |
| `pnpm test:e2e` | 26 recorridos aprobados. La prueba docente se repitió después de ampliarla con descarga de transcripción e impresión/PDF: también aprobada. |
| `pnpm survey:verify` | Ambos Word intactos; verificados estudiantes: 25 preguntas/138 opciones, familias: 25 preguntas/149 opciones. |
| `pnpm build` | Compilación final correcta, incluida validación de tipos/lint y generación estática de 39 entradas. |

La suite de navegador cubre el portal único, sesión/QR/descarga PNG, recursos y audios, recuperación del avance, confirmación real, confirmación perdida y resultados docentes. Prueba el recorrido de la unidad a 390, 768 y 1365 píxeles, sin desbordamiento horizontal, y genera capturas en `test-results/screenshots/unit-reflection-*.png`; se inspeccionaron visualmente durante la validación. La comprobación de conflicto exige recuperar la revisión más reciente, incluso si cambió después de detectar el conflicto. La prueba docente verifica transcripción descargada, documento imprimible visible y controles/cabecera ocultos en impresión; genera `unit-session-3.pdf`, comprobado como PDF de tres páginas en formato carta. Los artefactos de `test-results/` se regeneran en cada ejecución.

Se repitieron las pruebas de Firebase tras incorporar el rechazo de una definición publicada alterada: resolución, admisión y creación de sesión fallan explícitamente sin registrar participación. La revisión final de tipos se ejecutó después del navegador y del build; un intento intermedio coincidió con la regeneración de `.next/types` y encontró archivos temporales ausentes, sin errores de código fuente.

Las pruebas automáticas y la revisión local de foco, labels, transcripción, controles de lectura y reduced motion no sustituyen una evaluación con lectores de pantalla o un pilotaje escolar. La auditoría UX integral continúa en Fase 7.

## Continuación y límites de esta entrega

La siguiente fase es la **Fase 6: auditoría final de Firebase, datos y privacidad**, con el entregable `docs/data-model-and-privacy.md`. Debe revisar el modelo resultante de encuestas, instrumento e intervención, las decisiones metodológicas pendientes del [informe 2A](phase-2a-implementation-report.md), retención/recuperación, reglas, índices y exportaciones. Las Fases 7 y 8 conservan su alcance de UX y preparación para producción.

La publicación exige desplegar de forma coordinada la aplicación, reglas e índices y mantener la configuración de servidor/admisión descrita en 2A. Esta entrega no publica la plataforma, modifica protocolos institucionales ni migra datos históricos de Firebase o Sheets.
