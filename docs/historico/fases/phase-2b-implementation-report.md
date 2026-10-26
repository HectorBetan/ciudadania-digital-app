# Fase 2B — Base visual, navegación y espacios por rol

Fecha: 28 de septiembre de 2026.

## Alcance y orden real

Esta entrega continúa la instrucción de seguir el master roadmap después del cierre de 2A. Completa el bloque pendiente de **fundaciones visuales y de navegación de la Fase 2**. Se denomina 2B para mantener trazabilidad con 2A, que adelantó la encuesta estudiantil prevista originalmente en Fase 3.

Se revisaron el roadmap, la auditoría, el informe 2A, la implementación actual, las reglas de acceso de las pantallas y `convivencia-digital/src/styles.css` y `App.tsx`. No se digitalizan encuestas de familias ni se migra la unidad didáctica. No se cambia el cuestionario estudiantil, su definición publicada, su validación, su modelo de anonimato, los servicios de recepción ni las reglas de Firestore. No se despliega a producción.

## Cambios visibles

| Espacio | Comportamiento de esta entrega |
| --- | --- |
| Inicio `/` | Dos entradas: participar con código y acceso de cuentas autorizadas. Se elimina la obligación de escoger entre «encuesta» e instrumentos antes de escribir el código. |
| Participación `/participar` | Código primero. Los códigos de encuesta conducen a la versión publicada; para sesiones pre/post se solicitan después institución y contraseña. Errores de acceso en la misma pantalla. |
| Panel `/admin` | Portada de tareas diferenciada para docente y administración; acceso directo a encuesta, sesiones y resultados. La creación de sesiones deja de ocupar toda la portada. |
| Sesiones `/admin/sessions` | Se conserva la creación y gestión pre/post existente. Identificador personalizado, clave de reinicio y huella técnica quedan en detalles desplegables; se añaden etiquetas asociadas a controles. |
| Encuesta `/admin/surveys` | Institución por nombre, resumen de sesiones mostradas/abiertas/respuestas, estado de carga, código destacado, resultados y exportación. IDs/versiones permanecen disponibles en detalles de soporte. |
| Herramientas `/admin/tools` | Preparación, validación, seguimiento y análisis agrupados por tarea. Acceso diferenciado a administración de permisos o invitación de expertos. |
| Espacio experto | Mantiene su avance real y revisión; incorpora navegación propia y etiqueta de institución asociada. Un experto sin rol docente no ve accesos de gestión de encuestas. |

La navegación usa los roles existentes, indica la ubicación actual con `aria-current` y aparece en las pantallas que ya usan `AuthGate`. La autorización real sigue en las reglas y APIs; ocultar un enlace no constituye un permiso. Los enlaces profundos a formularios y detalles conservan sus URLs. El antiguo formulario pre/post de `/admin` está ahora en `/admin/sessions`; un marcador antiguo de `/admin#crear-sesion` debe actualizarse a `/admin/sessions#crear-sesion`.

No se introduce una institución global implícita: cada herramienta mantiene su selector y su alcance autorizado. El resumen de encuesta muestra únicamente las últimas 100 sesiones cargadas de la institución elegida, no un total institucional ilimitado ni una actualización en tiempo real. La carga descarta respuestas antiguas al cambiar rápidamente de institución.

## Diseño y accesibilidad

La base toma como referencia la paleta azul/violeta, superficies claras y tarjetas redondeadas de la segunda aplicación. Se adapta en componentes Next/Tailwind, sin importar su CSS global ni su lógica React 19. Los colores principales están en variables `--platform-*` de `src/app/globals.css`; los componentes compartidos están en `src/components/ui.tsx`.

- Encabezado común y enlace «Saltar al contenido» con destino enfocable.
- Navegación que se ajusta por filas en pantallas pequeñas, sin depender de un menú oculto.
- Foco visible para enlaces, botones, campos y desplegables; controles principales de al menos 44 px.
- Preferencia de movimiento reducido y exclusión del encabezado/navegación en impresión.
- Formularios con etiquetas; foco en los datos adicionales del acceso y en resultados al consultarlos.
- Estados abiertos/cerrados mediante texto además de color; mensajes de error o actualización anunciables.
- Sin recursos gráficos ni tipografías remotas nuevos.

La encuesta conserva literalmente el contenido del Word y sus opciones de omisión, retiro y no participación. La base visual compartida no cambia esos derechos ni convierte el avance por secciones en obligación de responder.

## Persistencia en Firebase preservada

El formulario de acceso utiliza las APIs públicas existentes con `credentials: omit` y sin adjuntar tokens de la cuenta docente. Los ayudantes de códigos se extraen a `src/lib/accessCodes.ts`, sin importar Firebase Auth/Firestore en `/participar`. `sessionAccess.ts` los reexporta para conservar compatibilidad de sus consumidores anteriores.

La encuesta continúa con el recorrido de 2A:

1. Resolver código y obtener definición/versionado y admisión firmada.
2. Guardar borrador local y conservar un identificador de intento al enviar.
3. Validar y guardar en una transacción real de Firestore en `institutions/{instId}/survey_sessions/{sid}/responses/{responseId}`.
4. Mostrar recepción únicamente después de la confirmación del servidor; un reintento conserva el mismo intento y no duplica el registro.
5. Consultar y exportar desde una cuenta autorizada para la institución.

La evidencia de esta entrega usa **Firebase Auth y Firestore Emulator**, no la base de producción. No se añadieron nombres, correos, UID, identificadores de dispositivo ni enlaces longitudinales a la encuesta. Las decisiones H07/H09 sobre los instrumentos históricos permanecen pendientes como se documentó en 2A.

La entrada única tiene un límite explícito: los códigos de encuesta son hexadecimales de 14 caracteres y tienen índice global; los códigos pre/post históricos son locales a cada institución. Por eso no se puede resolver toda sesión antigua solo con un código sin cambiar datos o su seguridad. Se conserva institución y contraseña, y se ofrece ese acceso también si un identificador histórico coincide con el formato de encuesta pero no se resuelve. Los enlaces directos existentes siguen siendo la alternativa sin ambigüedad. No se ha creado un índice público de sesiones ni ampliado lecturas anónimas.

## Validaciones

| Verificación | Resultado |
| --- | --- |
| `pnpm survey:verify` | Pasa: 139 párrafos, 22 tablas, 25 preguntas y 138 opciones; Word intacto. |
| `pnpm test` | Pasan las 30 pruebas unitarias. |
| `pnpm lint` | Pasa sin errores, con los mismos 16 avisos de hooks legacy de 2A. |
| `pnpm typecheck` | Pasa. |
| `pnpm test:e2e` | Pasan 12 recorridos con Chrome y emuladores locales. |
| `pnpm test:rules` | Pasan las 12 pruebas de reglas, recepción y autorización en emuladores. |
| `pnpm build` | Pasa: compilación, lint/types y generación de 34 páginas estáticas. |
| `pnpm qa:routes http://127.0.0.1:3101` | Pasan 22 rutas con HTTP 200 sobre `next start` local del build. |

Los ocho recorridos de 2A se conservaron: creación/cierre/exportación docente, aplicación y recarga en 390/768/1365 px, omisión/retiro, confirmación perdida, recepción legacy y filtros del dashboard. Cuatro recorridos adicionales prueban:

1. Inicio con teclado y salto al contenido → código de encuesta → recepción persistida → consulta del registro y contador en Firestore, sin cabecera de autenticación en las solicitudes públicas.
2. Código desconocido y acceso con institución/contraseña a una sesión histórica.
3. Navegación docente, ubicación activa, sesiones existentes, detalles cerrados y ausencia de desbordamiento horizontal en 390/768/1365 px.
4. Espacios de experto/administración y denegación de gestión de encuestas a un experto sin rol docente.

Se inspeccionaron capturas de la encuesta móvil y del panel docente móvil y escritorio en `test-results/screenshots/` (artefactos locales ignorados por Git). No se añadieron fixtures ni rutas de prueba al producto.

Se actualizó `scripts/qa-routes.mjs` con las cuatro rutas nuevas de navegación y se corrigió su criterio previo, que consideraba un 404 como éxito. El smoke HTTP ahora requiere 2xx/3xx; comprueba disponibilidad de páginas, no sustituye las pruebas de autorización ni de persistencia.

Incidencias de esta fase: se corrigieron un aviso nuevo de limpieza de una referencia en el loader de sesiones y dos fallos de las pruebas añadidas (selector ambiguo entre error y anunciador de Next; creación repetida de cuentas locales tras reiniciar un worker). No se atribuyen esos fallos al código inicial. El aviso del antiguo `/admin` aparece ahora en `/admin/sessions`, porque se trasladó el formulario sin cambiar su lógica de carga. No se ocultan los otros avisos preexistentes.

La aplicación Vite y su lockfile no se modifican; no se repitió su suite en esta fase. Su última validación independiente figura en el informe 2A.

Las pruebas con emuladores utilizaron el proyecto demo del runner, Chrome instalado y Java 21 temporal descritos en 2A. Los mensajes `PERMISSION_DENIED` corresponden a rechazos esperados en las pruebas de seguridad. El smoke de producción se ejecutó únicamente contra `127.0.0.1`, sin publicar la aplicación ni abrir las APIs de escritura a producción.

## Archivos de esta fase

- Base compartida: `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui.tsx`, `auth.tsx`, `WorkspaceNavigation.tsx`, `src/lib/roles.ts`.
- Entrada: `src/components/HomeAccess.tsx`, `ParticipationAccess.tsx`, `src/app/participar/page.tsx`, `src/lib/accessCodes.ts` y reexportación en `sessionAccess.ts`.
- Espacios de trabajo: `src/app/admin/page.tsx`, `admin/sessions/page.tsx`, `admin/tools/page.tsx`, `admin/surveys/page.tsx`, etiqueta de institución de `src/app/expert/page.tsx`.
- Verificación y seguimiento: `tests/e2e/survey.spec.ts`, `scripts/qa-routes.mjs`, estado del master roadmap y este informe.

## Límites y siguiente revisión

- El trabajo establece la base visual y de navegación. Los paneles analíticos históricos conservan su estructura interna y parte de su vocabulario técnico; su simplificación detallada corresponde a la auditoría UX integral posterior.
- No equivale a una certificación WCAG ni a una prueba de usabilidad con estudiantes/docentes reales. Es necesaria una revisión de campo del lenguaje y la carga visual.
- Persisten los avisos de hooks legacy documentados en 2A. El formulario de sesiones se trasladó conservando su lógica; no se hizo un refactor masivo de servicios o estado.
- Persisten los requisitos de despliegue coordinado, credenciales privadas, revisión metodológica, reconfirmación de revisiones antiguas y protección distribuida contra abuso del informe 2A.
- Familias, banco de unidades, migración, auditorías finales y publicación quedan fuera de esta entrega. El siguiente bloque funcional es Fase 4, previa revisión de esta fase y de su fuente Word.

Se preservan los cambios previos del espacio de trabajo, incluidos las eliminaciones preexistentes y los documentos metodológicos. No se modifica `.env.local`, no se publican reglas y no se escriben fixtures en producción.
