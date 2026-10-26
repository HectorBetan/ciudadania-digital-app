# Fase 7 — Auditoría UX integral

Fecha: 29 de septiembre de 2026.

## Resultado y alcance

La auditoría local de la plataforma integrada está terminada. Se revisaron los recorridos de administración, docentes, estudiantes, familias y expertos; se corrigieron los problemas concretos descritos abajo y se comprobaron con Chrome, Playwright y los emuladores locales de Auth y Firestore.

El resultado mejora el acceso, la recuperación en equipos compartidos, los mensajes de error y la consulta de actividades. Conserva las preguntas y opciones de los instrumentos, las versiones de la unidad, las respuestas históricas y la separación entre dominios. Código, enlace y QR siguen abriendo la misma sesión en encuestas, pretest, postest y unidades.

Esta es una auditoría de implementación y recorridos reproducibles. No incluye entrevistas ni pruebas con participantes reales, dispositivos físicos o infraestructura publicada. Tampoco acredita una certificación de accesibilidad. La siguiente fase del master roadmap es la **Fase 8 — QA, refactor y preparación para producción**.

## Recorridos por rol

| Rol | Recorrido revisado | Resultado local y evidencia |
| --- | --- | --- |
| Administración | Panel → instituciones → permisos → actividades y resultados. | Acciones cotidianas separadas de la configuración. Formularios con etiquetas asociadas, envío con Enter, validación y confirmación de escritura. Un permiso mal formado se muestra para revisión sin romper la pantalla. |
| Docente | Elegir actividad → crear sesión → compartir código/QR → consultar/exportar → cerrar. | Recorridos completos de estudiantes, familias, pre/post y unidad; QR en pantalla y PNG decodificados. Accesos a resultados de cada actividad desde el panel. |
| Docente | Herramientas → invitar experto. | Presentación y texto propios del docente, con perfil experto fijo y sin controles de administración; solo invita expertos nuevos a sus instituciones. La interfaz explica el rechazo al intentar reemplazar un permiso existente; las reglas siguen imponiendo esa limitación. |
| Estudiante | Portal por código o enlace → instrucciones → responder → revisar → enviar → recibo. | No requiere elegir el tipo técnico de sesión ni iniciar una cuenta. Pre/post conserva la contraseña. Recuperación explícita del borrador antes de mostrar respuestas. |
| Estudiante, unidad | Código → comenzar → decisiones, audio y reflexión → guardar/finalizar → recibo. | Se mantiene la experiencia migrada. Reintentos conservan el intento; los conflictos permiten recuperar la revisión del servidor. Se puede preparar el equipo para otra persona sin borrar lo recibido. |
| Familia | Código/QR/enlace → instrucciones → encuesta → revisar → enviar → recibo. | Formulario de la fuente con sus opciones literales, omisión y retiro; recuperación y confirmación de envío. Sesiones, resultados y exportación independientes de estudiantes. |
| Experto | Acceso autorizado → revisión de instrumentos; intento de abrir administración. | Navegación propia y restricciones de rol. Ante denegación puede volver a su revisión o al acceso por código. |
| Cuenta sin acceso válido | Abrir un espacio restringido. | Pantalla comprensible con salida al portal y cierre de sesión. Un registro de permisos mal formado no se interpreta como autorización. |

Las comprobaciones de creación y permisos escriben exclusivamente en el proyecto demo de los emuladores. No se crearon instituciones, cuentas ni respuestas de prueba en producción.

## Hallazgos corregidos

| Hallazgo | Problema observado | Cambio y comprobación |
| --- | --- | --- |
| UX01 — Recuperación de la unidad | Volver a abrir el enlace podía reanudar y mostrar el recorrido que dejó otra persona. | Pantalla previa que pide confirmar que el recorrido es propio. No llama a iniciar/recuperar el intento ni muestra sus respuestas antes de esa elección. Prueba de navegador con contador de solicitudes y reflexión oculta. |
| UX02 — Recuperación pre/post | El progreso local y los envíos pendientes se recuperaban sin una decisión explícita de quien usa el equipo. | Ocultar las respuestas hasta «Continuar mi borrador». La cola no reintenta antes de confirmar y admitir la sesión. Se conserva la confirmación del mismo intento tras una respuesta de red perdida. |
| UX03 — Limpieza local ambigua | Borrar un borrador podía confundirse con retirar lo enviado o perder una confirmación sin explicación. | Componente común para continuar, salir, conservar o confirmar el borrado local. Explica que el servidor conserva lo recibido y advierte sobre envíos sin confirmar. Pruebas comprueban que permanecen la respuesta y el recorrido guardados. |
| UX04 — Acceso sin salida útil | Un acceso inválido o sin permisos podía dejar a la persona sin siguiente acción clara. | Reintento y regreso al portal para pre/post inválido; acceso por código y destino de rol en la denegación de permisos. Estados de carga y errores anunciados. |
| UX05 — Error presentado como ausencia de sesiones | Una consulta fallida se parecía a una lista vacía y podía mostrar totales cero. | Estados distintos para carga, vacío y error en las listas de estudiantes, familias y unidades. Error con «Reintentar carga» y cifras no disponibles. Tres pruebas fuerzan un 503 y comprueban la recuperación. |
| UX06 — Teclado y celular en pre/post | La entrada no usaba un formulario con envío mediante Enter y algunas etiquetas no estaban asociadas. La navegación estrecha necesitaba ajuste. | Contraseña y reinicio con etiquetas asociadas, entrada con Enter y estado ocupado; navegación flexible a 320 px; selección de escala expuesta mediante `aria-pressed`. |
| UX07 — Resultados anteriores al fallar una consulta nueva | La vista podía conservar los resultados consultados para otra sesión. | Limpiar el resultado anterior al iniciar una nueva consulta. Así, un fallo no presenta información de otra sesión como si fuera la recién seleccionada. |
| UX08 — Permisos con lenguaje interno y datos inválidos | La administración exponía nombres de implementación y asumía que todos los registros tenían listas válidas. | «Instituciones y permisos» / «Invitar expertos», perfiles con nombres comprensibles, validación de correo e instituciones, estados de guardado y manejo seguro de registros incompletos. Prueba adicional con teclado y lectura directa del resultado en Firestore Emulator. |
| UX09 — Interpretación histórica sin contexto visible | Dashboard e informes podían sugerir que todas las puntuaciones correspondían a la versión aplicada, aunque aún usan el banco base disponible. | Aviso visible antes de los filtros/configuración, incluido al imprimir, y enlace a sesiones/versiones. Se comunica el límite; no se modifica el cálculo ni se da por resuelto H09. |
| UX10 — Acceso a resultados desde el panel | La acción de consulta del grupo dirigía al panel pre/post, dejando menos claros los resultados de otras actividades. | Enlaces explícitos a respuestas de estudiantes, respuestas de familias, progreso de unidades y resultados pre/post, conservando la separación metodológica. |

## Equipos compartidos y recuperación

`src/components/LocalDraftRecovery.tsx` unifica las decisiones de recuperación sin mostrar el contenido guardado. El encabezado recibe foco al abrir el aviso y al entrar en la confirmación de borrado. Sus acciones muestran estado ocupado y anuncian errores.

| Acción | Encuesta | Pretest/postest | Unidad |
| --- | --- | --- | --- |
| Continuar | Abre el borrador propio, manteniendo el intento pendiente si existe. | Abre el progreso propio; renueva/verifica el acceso de la sesión y confirma el mismo intento pendiente. | Verifica la versión y recupera el mismo intento mediante su acceso privado; conserva el manejo de conflictos. |
| Salir sin abrir | Vuelve al portal conservando la copia local. | Igual. | Igual. |
| Conservar la copia | Cancela la confirmación de borrado. | Igual. | Igual. |
| Borrar copia local | Tras confirmación, elimina la copia de esa encuesta. | Elimina progreso, acceso y pendientes de esa sesión; conserva pendientes de otras sesiones. | Espera las escrituras locales ya en curso antes de eliminar el acceso y borrador, para impedir que una escritura tardía restaure la copia. |
| Lo recibido en servidor | Permanece guardado. | Permanece guardado. | Permanece guardado; la siguiente persona comienza otro intento. |

El borrado no es una retirada de datos del servidor. Si una confirmación se perdió, se explica que la operación pudo haber llegado y que borrar el acceso impide confirmarla con esa copia. Cuando el navegador rechaza el borrado, la interfaz informa del fallo en vez de afirmar que el equipo está preparado.

La elección explícita reduce la exposición accidental al abrir un equipo compartido. No verifica la identidad ni convierte el almacenamiento del navegador en una zona privada protegida frente a otra persona con acceso al mismo perfil. No cambia los plazos de retención documentados en Fase 6.

## Interfaz, accesibilidad y tamaños

La revisión conserva el sistema visual de Fase 2B y la identidad de la unidad. Las capturas muestran tarjetas y botones legibles, navegación que se adapta al ancho y mensajes junto a la acción correspondiente.

| Aspecto | Comprobación realizada | Límite |
| --- | --- | --- |
| Tamaños | Recorridos existentes a 390, 768 y 1365 px; recuperación de unidad, pre/post, permisos y estados de rol a 320 px. Comprobación de ausencia de desplazamiento horizontal en las pantallas probadas. | Son tamaños de ventana en Chrome; no acreditan todos los dispositivos o navegadores. |
| Teclado | Entrada a pre/post e instituciones/permisos mediante Enter; botones nativos; foco en recuperación y región de resultados de la unidad. | Falta una sesión completa con usuarios de tecnologías de asistencia. |
| Etiquetas y selección | Campos de acceso/permisos con `label` asociado; opciones de escala con `aria-pressed`; encuestas conservan controles nativos con sus etiquetas. | No se ejecutó una auditoría automática exhaustiva de accesibilidad. |
| Mensajes | `role="status"` para cargas/confirmaciones y `role="alert"` para errores de acceso, recuperación y listas. Denegación con siguiente acción disponible. | Los formularios administrativos anuncian sus validaciones mediante estado; puede revisarse la asociación por campo en Fase 8. |
| Foco y controles | Se conserva el enlace «Saltar al contenido», estilos de foco visible y controles comunes con altura mínima de 44 px. | No se certifica el contraste de cada combinación de color ni el tamaño de cada control histórico. |
| Movimiento y recursos | Se mantienen las reglas de movimiento reducido, transcripciones de audio y recursos imprimibles de la unidad. La regresión comprueba audio servido, transcripción y PDF. | No se añadieron nuevas animaciones ni se sustituyeron recursos originales. |

La revisión de las capturas a 320 px incluye recuperación, pre/post y cuenta sin permisos. También se revisaron el panel docente, la encuesta familiar y la reflexión de la unidad en celular. Los archivos generados quedan en `test-results/screenshots/`, ignorados por Git y regenerables con las pruebas.

Capturas nuevas de referencia:

- `ux-unit-recovery-320.png`: la unidad todavía no muestra respuestas ni reanuda el intento.
- `ux-prepost-320.png`: navegación, escala y estado seleccionado en pantalla estrecha.
- `ux-unassigned-320.png`, `ux-malformed-320.png`, `ux-expert-320.png`, `ux-superadmin-320.png`: salidas y navegación por rol.
- `ux-institutions-320.png`, `ux-invite-expert-390.png`: administración e invitación limitada del docente.

## Fidelidad y límites metodológicos

Esta fase no cambia las definiciones de las encuestas ni sus Word, los enunciados de pre/post, los contenidos/recursos versionados de la unidad, las decisiones del relato, las condiciones de completitud o las respuestas almacenadas. Las comprobaciones existentes de contratos y huellas siguen siendo aplicables.

Las encuestas permiten omitir preguntas y distinguen las opciones literales de reserva/indecisión. El pre/post conserva sus condiciones actuales de envío completo; cualquier cambio en esa política necesita una decisión metodológica explícita. No se presenta el estado «pendiente» como una respuesta recibida.

Los resultados continúan separados por dominio. Las nuevas sesiones pre/post son independientes desde Fase 6 y no se incorporan al pareado histórico. El aviso de analítica informa que H09 sigue abierto: las puntuaciones/etiquetas calculadas con el banco base no acreditan reproducibilidad para sesiones con preguntas modificadas o anteriores. Las decisiones longitudinales y de validez del instrumento tampoco quedan resueltas mediante cambios de interfaz.

## Continuidad en el otro PC

El usuario pidió el 29 de septiembre de 2026 aplazar la configuración/rotación de Firebase y `PARTICIPATION_SECRET` mientras continúa el desarrollo local. El recordatorio persistente está en [AGENTS.md](../../../AGENTS.md); Codex debe leerlo al retomar el repositorio desde el otro PC y recordar el pendiente brevemente antes de publicar.

La sustitución del ejemplo de entorno ya se realizó en Fase 6. La revocación de la clave expuesta y la sustitución del secreto donde se utilizó continúan pendientes, con el detalle en [modelo y privacidad, sección 9](../../data-model-and-privacy.md#9-credenciales-acción-externa-inmediata-pendiente). Esta fase no modifica `.env.local`, no rota credenciales y no despliega. El recordatorio no impide avanzar localmente. Para que esté disponible en el otro PC, esa copia del repositorio debe incorporar estos archivos.

## Validación local

| Comprobación | Resultado de esta fase |
| --- | --- |
| `pnpm test` | 76 pruebas aprobadas después de los cambios de recuperación y validación compartida de permisos. |
| `pnpm test:e2e` | 34 pruebas aprobadas en la ejecución integral, incluidas 7 nuevas comprobaciones de UX. |
| Comprobación adicional de permisos | 1 prueba de navegador aprobada después de completar los formularios administrativos: correo/código inválidos, perfil/institución obligatorios, envío con Enter, registro mal formado e invitación/rechazo por ámbito docente. 35 casos distintos de navegador verificados en total. |
| `pnpm test:rules` | 25 pruebas aprobadas de permisos, aislamiento, recepción, versiones, concurrencia y separación de dominios. |
| `pnpm security:check` | Sin credenciales detectadas en los archivos actuales revisados. |
| `pnpm lint` | Sin errores, con las mismas 16 advertencias existentes de dependencias de hooks. |
| `pnpm build` / `pnpm typecheck` | Aprobados después de terminar las pruebas de navegador, con los cambios finales de permisos. Build optimizado y 39 entradas de generación completadas. |

Las pruebas adicionales están en `tests/e2e/survey.spec.ts`. Fuerzan fallos de red y confirmación perdida, observan solicitudes antes de recuperar y consultan el emulador para distinguir lo borrado localmente de lo persistido. La comprobación de secretos no inspecciona el historial ni archivos ignorados.

## Pendientes para Fase 8

1. Resolver las 16 advertencias existentes de dependencias de hooks y revisar componentes administrativos grandes, efectos y consultas sin alterar contratos ni contenido científico.
2. Preparar el tratamiento de versiones aplicadas en analítica histórica, preservando los datos y separando lo independiente de lo pareado; documentar las decisiones metodológicas pendientes de Fase 6.
3. Paginar consultas históricas y revisar carga, memoria y rendimiento con volumen representativo; no presentar totales parciales como completos.
4. Completar la verificación de accesibilidad con tecnología de asistencia y pruebas con docentes, estudiantes y familias; revisar contraste y uso de teclado en recorridos secundarios.
5. Validar índices y consultas en un entorno de ensayo autorizado, retención, recuperación y protección distribuida, y preparar la publicación coordinada de aplicación, reglas e índices.
6. Antes de publicar, retomar con el usuario el pendiente de Firebase/`PARTICIPATION_SECRET` y registrar evidencia de la sustitución. Preparar `docs/next-development-roadmap.md` como entregable de Fase 8.

Los puntos anteriores son seguimiento. No se inicia toda la Fase 8 automáticamente ni se considera la plataforma publicada por haber completado esta auditoría local.
