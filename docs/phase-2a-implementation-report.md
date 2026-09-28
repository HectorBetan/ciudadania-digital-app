# Fase 2A — Implementación de fundaciones y encuesta estudiantil

Fecha de cierre: 28 de septiembre de 2026, America/Bogota; trabajo y verificaciones iniciados el 27. Alcance: aplicación Next.js de la raíz. No se desplegó aplicación, reglas ni índices; no se escribieron datos de prueba en producción.

## Resultado y recorrido disponible

Se implementó una encuesta estudiantil conectada a Firestore mediante recepción validada en el servidor. No utiliza respuestas simuladas. La verificación de persistencia se hizo con Firebase Auth y Firestore Emulator Suite, proyecto `demo-ciudadania-phase2a`. La operación contra el proyecto real requiere configurar las credenciales privadas y desplegar coordinadamente la aplicación, reglas e índices después de una autorización posterior.

1. Docente autenticado con grant `teacher` o `superadmin`: panel `/admin` → **Encuesta de estudiantes**, o directamente `/admin/surveys`.
2. Selecciona una institución autorizada y crea una sesión con un nombre, sin nombres de estudiantes. La creación publica la versión si todavía no existe y fija su huella en la sesión.
3. Comparte el código de 14 caracteres o el enlace `/encuesta/{code}`. Puede abrir/cerrar y consultar el contador de recepciones.
4. Estudiante: abre el enlace o escribe el código en `/participar`; lee el instrumento y decide si participa. No necesita Google, una institución escrita manualmente ni un identificador personal.
5. Responde por secciones, puede dejar preguntas vacías, revisar, recargar y continuar su borrador. El envío muestra éxito solamente tras una confirmación del servidor.
6. Docente: **Ver resultados** → recuentos por opción, omisiones, preferencias de no responder y textos abiertos; exportación CSV o JSON con la definición aplicada.

La encuesta de familias, el banco de unidades, la migración de `convivencia-digital/`, el rediseño general y la decisión de emparejamiento pre/post permanecen fuera del alcance.

## Referencias y fidelidad documental

Se leyeron íntegramente, en el orden solicitado, el roadmap, la auditoría y la instrucción operativa de Fase 2A. El tercer documento determina esta entrega. La segunda aplicación real continúa en `convivencia-digital/`.

Fuente autoritativa: `docs/encuestas/Encuesta diagnóstica estudiantes grado 5.docx`.

SHA-256 conservado:

```text
8342dfd60b3ef8694be5d4b532315c895c2e134ca4f72d80384576d9f1646e3b
```

Definición: `src/data/student-characterization.v1.json`. Identificador `student-characterization`; versión `student-characterization-v1`; `digitalVersion: 1`. Se conservaron título, destinatarios, instrucciones, participación/no participación, 25 preguntas, 138 opciones, campos complementarios, código/fecha, recordatorio final y pie de autoría. Cada pregunta conserva número original, orden y párrafo fuente; las opciones también conservan párrafo fuente, contado desde 1 e incluyendo párrafos de tablas.

`scripts/verify-student-survey.py` comprueba el hash y coteja la transcripción completa con los **139 párrafos y 22 tablas** del DOCX, incluidas las opciones agrupadas en una misma celda. Rechaza contenido textual fuente que no tenga correspondencia, salvo espacios y renglones de escritura. No modifica el Word ni genera una reinterpretación del instrumento.

La pregunta 4 admite selección múltiple; las preguntas 23–25 admiten texto. Las restantes usan selección única. No se añadieron puntuaciones, inversiones de ítems ni equivalencias con CDEC. Las instrucciones de navegación son textos operativos diferenciados del contenido original.

## Estado de los hallazgos H01–H18

| Hallazgo | Estado en esta fase | Evidencia y límites |
| --- | --- | --- |
| H01, P0 | Corregido en recepción | `withoutUndefined`, contrato legacy y recepción Admin. PCDE ausente se elimina explícitamente; no se depende de un paso accidental por JSON. Pruebas unitarias, Firestore y navegador. |
| H02, P0 | Corregido y verificable localmente | Reglas con `lower()`, configuración de emuladores y pruebas de permisos. No afirma que las reglas desplegadas sean estas; no se consultó ni modificó producción. |
| H03, P0 | Corregido en las rutas de participación | Sesiones, snapshots, configuración y respuestas no son de lectura pública directa. El servidor devuelve una vista permitida y verifica contraseña legacy. Hash/salt/reset/ética privada quedan fuera de la vista pública. |
| H04, P0 | Contrato de recepción corregido; protección de abuso parcial | Listas permitidas, tipos, longitudes, versión, opciones, coherencia de sesión, máximo de cuerpo de 150.000 bytes, timestamp servidor y errores diferenciados. Límite de solicitudes por acceso en memoria; queda protección distribuida y prueba de carga del despliegue. |
| H05, P0 | Corregido | Un docente solo crea grants nuevos de experto en instituciones propias. No actualiza/elimina grants existentes ni se asigna privilegios. Superadmin conserva administración. |
| H06, P0 | Corregido para nuevas revisiones y recálculos | API obtiene autor de ID token verificado; rechaza `expertEmail` del cliente; guarda revisión y agregados en transacción. Escrituras directas de revisión/agregados bloqueadas. Los históricos no verificables requieren nueva confirmación del experto. |
| H07, P0 | Aislado en encuesta; pendiente en legacy | La encuesta no usa UID/email/nombre/perfil/deviceId/anonId. Se mantienen las claves e históricos legacy y su emparejamiento actual; no se decidió sustituirlos ni eliminarlos. |
| H08, P0 | Corregido para nuevas publicaciones | Snapshot legacy y sesión se crean atómicamente, sin reemplazo; reglas niegan update/delete del snapshot. Versión de encuesta inmutable y hash cotejado al crear/resolver/recibir/consultar. Reconstruir una sesión antigua queda expresamente marcado como reconstrucción, no evidencia histórica. |
| H09, P0 | Resuelto en encuesta; pendiente en analítica legacy | Resultados nuevos usan la definición publicada de su sesión. Legacy recibe desde snapshot verificado cuando existe. Los cálculos históricos de `analytics.ts` aún usan bancos actuales; no se afirma reproducibilidad histórica completa. |
| H10, P1 | Corregido por intento | ID estable antes de red, bloqueo de envío, transacción create-only, comparación de contenido y recibo reutilizable. Reintentos concurrentes, doble clic y confirmación perdida probados. No significa una respuesta por persona: iniciar deliberadamente otro intento genera otro ID. |
| H11, P1 | Corregido | Canal participante omite credenciales administrativas; la recepción no usa cookies/Authorization. Se quitó la redirección automática del inicio al detectar un docente. Pruebas con una cuenta docente abierta. |
| H12, P1 | Corregido en frontera; históricos pendientes | Estado ético legacy comprobado al admitir y recibir; notas privadas. No se limpiaron posibles datos personales históricos de notas. La encuesta conserva participación voluntaria; el protocolo institucional externo debe verificarse antes de aplicarla. |
| H13, P1 | Pendiente por alcance | No se modificó el transporte Apps Script de `convivencia-digital/`. |
| H14, P1 | Corregido | TypeScript raíz limitado a `src`, Next y sus tipos generados; Vite excluido de lint. Validaciones independientes para ambos proyectos. |
| H15, P1 | Corregido | `sidFilter` añadido a las dependencias del memo del dashboard; prueba de navegador cambia únicamente la sesión y comprueba los recuentos. |
| H16, P1 | Corregido en exportaciones raíz | `csvCell` central protege fórmulas y escapa comillas, comas, CR/LF, también en exportaciones de expertos que antes usaban JSON como CSV. No cambia el dato almacenado. Apps Script sigue pendiente con H13. |
| H17, P1 | Parcial | Consulta de detalle legacy filtrada por SID y un índice compuesto versionado; consulta global de submissions reservada a superadmin. Resultados de encuesta paginados de 250 en 250; listado de sesiones limitado a 100. Otros paneles legacy siguen con consultas amplias. |
| H18, P2 | Parcial, sin refactor general | Contratos, servidor, dominio y componentes de encuesta separados; funciones puras de instrumentos extraídas para reutilizarlas sin Firebase cliente. Persisten páginas legacy grandes, `any` y avisos de hooks. |

Los P0 metodológicos **H07 y H09 en legacy siguen abiertos**. La defensa distribuida contra abuso de H04 requiere configuración y validación del entorno de publicación; la protección en memoria no equivale a ella. No hay autorización de despliegue ni certificación de seguridad de producción en este informe.

## Arquitectura y autorización

```text
Participante sin cuenta
  /participar -> /encuesta/{code}
  -> POST /api/participation/survey
  -> definición publicada + admisión firmada
  -> contrato por versión -> transacción Admin SDK -> recibo

Participante legacy
  inicio o /s/{instId}/{sid}
  -> POST /api/participation/legacy
  -> contraseña + estado/ética + snapshot -> contrato -> recibo

Docente/experto
  Firebase Auth -> ID token verificado -> role_grants -> institución/rol
  -> /api/surveys o /api/admin/reviews
```

Los handlers usan runtime Node y módulos `server-only`. Firebase Admin se inicializa perezosamente; no requiere credenciales durante `next build`, pero sí en la ejecución real de los endpoints. No deriva credenciales privadas de la configuración pública del cliente.

**Admin SDK omite Firestore Rules**: por ello `authorization.ts` verifica firma/revocación del ID token, correo verificado, grant y pertenencia institucional antes de cada operación administrativa. Los endpoints públicos verifican admisión HMAC, ámbito (`survey` o `legacy`), vigencia de 24 horas, sesión, versión y contrato. Ninguna afirmación de rol del cuerpo de una petición autoriza una escritura.

Las transacciones de recepción crean documentos con ID técnico estable. El mismo ID y contenido devuelven el recibo existente; otro contenido con el mismo ID produce conflicto sin sobrescritura. Una sesión cerrada impide recepciones nuevas, pero permite confirmar un intento ya guardado. El contador y la creación de respuesta se confirman juntos. Legacy también busca el `attemptId` en documentos históricos con ID automático para no duplicar una cola previamente recibida.

Las rutas devuelven códigos distinguibles: `validation`, `session`, `closed`, `ethics`, `authorization`, `version`, `conflict`, `rate_limit`, `configuration`, `internal`; el cliente distingue `connectivity`/timeout y nunca los llama éxito. No se registran cuerpos, respuestas, tokens o credenciales en los logs de aplicación.

El limitador local cuenta por acceso/sesión, sin almacenar IP, UID o dispositivo: 120 consultas/admisiones legacy por minuto, 300 resoluciones de encuesta y 600 intentos de recepción por sesión y proceso. No es distribuido; varias instancias o reinicios no comparten esos contadores. Una publicación real debe añadir controles del proveedor sin enlazar identidad a respuestas.

## Modelo de datos de encuesta

| Ruta | Datos y autoridad |
| --- | --- |
| `survey_definitions/student-characterization/versions/{versionId}` | Definición íntegra publicada, `contentHash`, `publishedAt`; creación única desde servidor. |
| `institutions/{instId}/survey_sessions/{sid}` | Tipo `student_characterization`, nombre, código, versión, huella, estado, `createdAt`, contador de respuestas; administración autorizada. |
| `access_codes/{code}` | Referencia a tipo/institución/sesión; solo servidor. Código aleatorio de 56 bits; colisiones verificadas en transacción. |
| `institutions/{instId}/survey_sessions/{sid}/responses/{responseId}` | `responseId`, `instId`, `sid`, `versionId`, `contentHash`, `requestHash`, `receivedAt`, `responseDate`, `answers`. Sin campos de identidad. |

`responseId` contiene 128 bits aleatorios por intento. Sirve para idempotencia y comprobante, no para representar una persona. `requestHash` es un control interno del contenido; no se devuelve en resultados/exportaciones. `receivedAt` procede de Firestore; `responseDate` es la fecha opcional del formulario, no un dato de identidad inferido.

Cada respuesta de pregunta tiene `status: omitted | answered | declined`. Las preguntas cerradas conservan IDs de opciones; las abiertas, texto; las complementarias, `otherText`. El servidor completa omisiones faltantes explícitamente. No convierte ausencias en cero ni inventa una opción «no aplica». Si el instrumento contiene una opción sustantiva de ese tipo, su ID y etiqueta la distinguen de una omisión.

## Publicación, históricos y revisiones

La definición JSON es el borrador de desarrollo. La primera creación de sesión publica una copia `status: published`; las sesiones posteriores reutilizan exactamente ese contenido. Si se cambia contenido manteniendo el mismo `versionId`, la creación falla. Para publicar una revisión metodológicamente aprobada hay que crear otro identificador de versión; los registros anteriores permanecen referidos a su versión original. No se construyó un CMS.

En legacy, `saveInstrumentSnapshot` comprueba colisión de sesión/snapshot y escribe ambos en una transacción; las reglas también exigen su relación mediante `getAfter`. Un snapshot existente nunca se reemplaza. `buildAndSaveInstrumentSnapshot`, usado para sesiones antiguas sin snapshot, añade una nota de reconstrucción con el banco vigente. Esa nota no prueba qué vieron participantes anteriores. Los snapshots recibidos se verifican contra su contenido y huella; un contenido corrupto bloquea admisión en vez de sustituirse silenciosamente por el banco actual.

Las revisiones nuevas llevan `authorVerified: true`, colocado exclusivamente por servidor. Los recálculos solo consideran revisiones verificadas con el texto actual del ítem; las revisiones viejas se conservan, pero **no se certifica retroactivamente su autoría**. El experto debe abrir y volver a guardar su revisión para confirmarla. La edición/importación del contenido invalida agregados antes del recálculo. Los paneles históricos de CVI/avance aún pueden mostrar revisiones antiguas; su presentación completa por versión/autoría queda pendiente, sin modificar los históricos.

## Anonimato, código, fecha y participación

La encuesta no crea cuenta ni almacena UID, correo, nombre, perfil, `deviceId`, `anonId`, código de unidad, identidad de intervención o clave familiar. El identificador aleatorio de envío se presenta en el campo de código anónimo del Word; no se pide al estudiante introducir un código institucional reutilizable. Esta es la decisión conservadora provisional: **no hay evidencia suficiente para convertir ese campo en una clave de enlace entre instrumentos**.

La fecha se deja inicialmente vacía; permite un día válido `YYYY-MM-DD` o `null`. Se conserva por separado del timestamp de recepción. No se deduce de edad, cumpleaños, identidad o datos de otro módulo.

«No deseo participar» y el retiro antes de enviar no llaman a recepción, no crean una respuesta ficticia y borran el borrador. Todas las preguntas pueden omitirse conforme a la instrucción original, incluida una encuesta consentida con todas las preguntas omitidas: cuenta como recepción, y cada pregunta sigue marcada como omitida, sin puntuación sustantiva. La revisión no presiona mediante porcentaje de completitud.

Después de iniciar un envío cuya confirmación se perdió, la UI conserva el mismo contenido y pide confirmarlo. Borrar su copia local no afirma que se haya retirado del servidor. No existe una promesa de localizar y eliminar posteriormente una respuesta por identidad personal, porque no se recopila esa identidad.

Este diseño limita los campos estructurados, pero no puede impedir que una persona escriba un nombre en texto libre. La UI indica que no lo haga. También deben revisarse los logs y la retención del proveedor de alojamiento: no se afirma anonimato frente a toda la infraestructura de red, grupos pequeños o el contenido de respuestas abiertas.

## Borradores, dispositivos compartidos y recuperación

Clave local nueva: `survey:1:student-characterization:{code}`. El sobre valida esquema, sesión y versión; no reutiliza claves de CDEC. Un borrador ordinario vence a las 24 horas y se descarta al volver a abrirlo; no existe un proceso que pueda limpiar navegadores cerrados remotamente. Un envío pendiente se conserva hasta confirmación o descarte explícito para no generar un segundo intento inadvertido.

En un dispositivo compartido se ofrece continuar el borrador propio o borrarlo y empezar. Tras recibir confirmación se sustituyen las respuestas por un comprobante sin respuestas; «Preparar este equipo para otra persona» elimina ese comprobante. Si el almacenamiento local falla, la UI lo advierte y no presenta ese borrador como recibido.

Los reintentos de encuesta son explícitos. Una recarga sin conexión conserva lo ya guardado, pero para resolver el enlace y recuperar el formulario necesita volver a conectar. Esto no es una PWA completamente offline. En legacy permanece la cola existente, ahora enviada por la frontera de servidor y con el mismo `attemptId`; los intentos pendientes requieren un acceso vigente y no se muestran como enviados.

## Resultados y exportaciones

Se muestran nombre, sesión, estado, fecha, número de recepciones, distribución de opciones, omisiones y textos abiertos/complementarios. No se calculan perfiles, puntuaciones ni conclusiones científicas. Los recuentos de selección múltiple pueden superar el número de recepciones.

Resultados se leen en páginas de 250 hasta completar el conjunto. Para exportación estable se debe cerrar la sesión y volver a consultar: recorrer páginas de una sesión que sigue recibiendo no constituye una instantánea transaccional del conjunto. El cliente mantiene el conjunto consultado en memoria; no se afirma aptitud para decenas de miles de respuestas por sesión.

CSV conserva `response_id`, institución/sesión, versión/huella, timestamps y columnas por pregunta ordenada: estado, IDs de opciones en JSON, etiquetas en JSON y texto. Las matrices de selección múltiple no se colapsan con separadores ambiguos. JSON incluye definición, referencia de sesión y respuestas originales, sin tokens ni identificadores administrativos. La protección de fórmulas añade un apóstrofo a textos peligrosos solamente al exportar CSV; no toca Firestore ni JSON.

## Variables y preparación local

Se amplió `.env.example`; **no se modificó `.env.local`**.

| Variable | Uso |
| --- | --- |
| `FIREBASE_ADMIN_PROJECT_ID` | Proyecto del servidor; debe corresponder al Firebase del cliente en la publicación real. |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | Cuenta de servicio, solo servidor. |
| `FIREBASE_ADMIN_PRIVATE_KEY` | Clave privada, solo servidor; se admiten saltos escapados como `\n`. No versionarla ni poner prefijo `NEXT_PUBLIC_`. |
| `PARTICIPATION_SECRET` | Secreto aleatorio privado de al menos 32 caracteres para HMAC. Cambiarlo invalida admisiones anteriores, no borra datos. |
| `NEXT_PUBLIC_USE_FIREBASE_EMULATORS` | `false` fuera de pruebas. El modo local exige proyecto `demo-`. |
| `FIRESTORE_EMULATOR_HOST` / `FIREBASE_AUTH_EMULATOR_HOST` | Deben configurarse juntos y apuntar a localhost en pruebas. Deben estar ausentes en producción. |

Herramientas usadas: Node 22.19, pnpm 9, Python 3.13 para el cotejo DOCX, Java Temurin 21 para emuladores y Chrome para Playwright. No fue necesario iniciar sesión en Firebase CLI para el proyecto demo. El equipo tenía otro Java por defecto; se usó un JDK 21 temporal sin cambiar la configuración global.

```powershell
# Desde la raíz, con Java 21+ disponible en PATH
pnpm install --frozen-lockfile
pnpm survey:verify
pnpm lint
pnpm typecheck
pnpm test
pnpm test:rules
pnpm test:e2e
pnpm build
```

`test:rules` y `test:e2e` arrancan y detienen sus propios emuladores: ejecutarlos secuencialmente, con puertos 8080/9099/4400/4500/9150 libres. Las pruebas de navegador arrancan Next en 3100; requieren Chrome instalado (`channel: chrome`). Los runners eliminan `DEBUG` heredado para impedir que Firebase CLI imprima el entorno completo.

Para explorar manualmente, ejecutar `pnpm emulators` en una terminal y `pnpm dev:emulator` en otra. Este último sustituye la configuración Firebase por valores demo, incluso si `.env.local` contiene valores reales; no modifica ese archivo. La aplicación local está en `http://127.0.0.1:3100`. Para probar roles manualmente, crear una cuenta y grant exclusivamente en el emulador mediante su API/SDK o usar los fixtures reproducibles de `tests/e2e/survey.spec.ts`. No hay una ruta de login de prueba incorporada al producto.

La segunda aplicación se valida independientemente:

```powershell
cd convivencia-digital
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
npm test
npm run build
```

Se respetó su `package-lock.json`; no se añadieron funcionalidades ni se alteró su código.

## Pruebas y verificaciones

Archivos: `tests/contracts.test.ts`, `tests/emulator/platform.test.ts`, `tests/e2e/survey.spec.ts`; configuración en `vitest.config.ts`, `playwright.config.ts`, `firebase.json` y `firestore.indexes.json`.

Cobertura ejercida:

- DOCX íntegro/huella, orden, tipos, opciones y trazabilidad.
- Payload parcial/completo, omisión, no participación, opción de no responder, múltiples opciones, texto complementario, campos extra/identidad, fecha inválida, longitud y opciones ajenas.
- Anónimo sin permisos de leer/listar respuestas ni cambiar definición/sesión; docente restringido a institución; experto; superadmin; grants existentes y escalamiento; autoría de revisiones.
- Recepción real en emulador con timestamp y contador, concurrencia, conflicto de contenido, sesión cerrada, token falso, versión alterada y cuerpo con campos no permitidos.
- Contraseña/ética legacy, PCDE `undefined`, snapshot verificado/corrupto y no sobrescribible, recibo e histórico de `attemptId`.
- Recorrido docente en navegador: crear, copiar enlace, consultar, descargar CSV y cerrar.
- Recorrido estudiante con anchos 390, 768 y 1365: respuesta parcial, recarga, recuperación, envío, comprobante persistente; también cuenta docente abierta, retiro y no participación.
- Pérdida de confirmación después de que el servidor recibió el dato, doble clic, recarga y reintento sin duplicación.
- Formulario legacy con pérdida de confirmación y recuperación de su cola al recargar; acceso a la encuesta desde el panel docente y cambio de filtro de sesión del dashboard.

Las capturas de `test-results/screenshots/` se inspeccionaron visualmente: controles legibles, texto ajustado, navegación y ausencia de desbordamiento horizontal. No se declara certificación WCAG ni una prueba de usabilidad con estudiantes reales.

**Resultados finales:** todos los comandos de la tabla terminaron con código de salida 0. Las pruebas que esperan denegaciones generan mensajes `PERMISSION_DENIED` del emulador; son comprobaciones exitosas de rechazo, no fallos de la suite.

| Validación | Resultado |
| --- | --- |
| Cotejo del Word | Pasa: 139 párrafos, 22 tablas, 25 preguntas, 138 opciones; hash intacto. |
| `pnpm test` | Pasa: 30 pruebas unitarias. |
| `pnpm lint` | Pasa: 16 avisos de dependencias de hooks legacy, sin errores. |
| `pnpm typecheck` | Pasa. |
| `pnpm test:rules` | Pasa: 12 pruebas de reglas, servicios y rutas con Firebase Auth/Firestore locales. |
| `pnpm test:e2e` | Pasa: 8 recorridos en Chrome, incluidos los tres anchos indicados, legacy y el filtro H15. |
| `pnpm build` | Pasa: compilación, comprobación de tipos, generación de páginas y trazas; sin omitir lint/types. |
| Vite `npm run typecheck` | Pasa. |
| Vite `npm test` | Pasa: 21 pruebas en 3 archivos. |
| Vite `npm run build` | Pasa; aviso sobre detección de configuración Tailwind del árbol padre. |

Problemas preexistentes diferenciados: TypeScript raíz incluía Vite, lint no era no interactivo y el módulo PCDE tenía hooks tras un retorno condicional. Se aisló Vite y se separó el componente reservado de su componente con hooks, sin habilitar PCDE. La regla de Next sobre una variable llamada `module` se desactiva porque ese nombre representa el dominio de instrumentos; no se manipula el objeto CommonJS. También se permite prosa JSX sin escapar comillas. Los avisos restantes de dependencias de hooks legacy no se ocultaron mediante desactivar la regla general.

Durante las pruebas nuevas se corrigieron una aserción CSV que trataba una expresión regular como texto, una expectativa de rechazo sobre un agregado ya invalidado y un recorrido de dashboard que debía seleccionar institución antes de cargar. Esos fallos pertenecían a las pruebas añadidas, no al estado inicial. Se corrigieron asimismo textos operativos con codificación dañada introducidos durante la edición. No se hicieron refactors masivos para obtener validaciones verdes.

## Preparación para una publicación posterior, sin ejecutarla

1. Confirmar proyecto real, cuenta de servicio con permisos necesarios, secreto, origen HTTPS y variables privadas del entorno servidor. No usar las credenciales demo del runner.
2. Revisar usuarios/grants reales, correo verificado y métodos Auth habilitados. No existe autoaprovisionamiento público de superadmin.
3. Revisar reglas e índices junto con el código nuevo. Las reglas cierran la recepción directa antigua: **no desplegarlas solas mientras se mantienen clientes viejos aplicando instrumentos**. Programar un cambio coordinado y tratar colas pendientes con acceso renovado.
4. Comparar y respaldar reglas/configuración publicadas antes de sustituirlas. No se inspeccionaron bases reales ni se presume su contenido.
5. Aplicar el índice versionado para detalle de submissions. Verificar índices adicionales requeridos por paneles históricos y sus volúmenes; el emulador no certifica todos los requisitos de índices de producción.
6. Validar en un entorno de ensayo autorizado el recorrido docente/estudiante, los logs, límites distribuidos, retención/exportación y una carga correspondiente al grupo. Reconfirmar revisiones antiguas y recalcular su banco desde el servidor antes de atribuir autoría fiable a validaciones históricas almacenadas. Confirmar el protocolo ético y la tarjeta separada de apoyo mencionada por el instrumento.
7. Publicar únicamente tras autorización explícita posterior. No se ejecutó `firebase deploy`, ninguna migración ni escritura de fixtures contra producción.

## Decisiones y límites que revisar con investigación

- Confirmar que el campo «código anónimo» puede continuar como identificador aleatorio por envío y no como clave longitudinal. Cualquier enlace futuro requiere otra decisión y no debe reutilizar silenciosamente estos IDs.
- Confirmar fecha voluntaria inicialmente vacía, plazo de conservación de borradores, tratamiento de respuestas enteramente omitidas y retención de respuestas/exportaciones.
- Definir el procedimiento de retiro cuando ya hubo recepción, sin prometer identificación retrospectiva de una persona.
- Completar protocolo institucional de consentimiento/asentimiento y apoyo fuera del formulario. No se digitalizó una tarjeta personal que vincule encuestas con solicitudes de ayuda.
- Decidir cómo auditar/reconfirmar revisiones expertas anteriores a `authorVerified` y cómo presentar en CVI las distintas versiones. No se marcaron automáticamente como verificadas.
- Resolver H07/H09 para análisis pre/post y contenido histórico. Los hashes/versiones nuevos no reconstruyen evidencia que nunca se guardó.
- El anonimato no identifica a quien repite deliberadamente la encuesta con un nuevo intento; no se introdujo tracking para impedirlo. La idempotencia garantiza un registro por intento, no un participante único.
- El limitador es por proceso y acceso, no un servicio antiabuso distribuido. El listado muestra 100 sesiones; la agregación de resultados es cliente y requiere el conjunto de páginas. Quedan pruebas de carga y mejoras para grandes volúmenes.

## Archivos principales y preservación del trabajo previo

Nuevo dominio: `src/data/student-characterization.v1.json`, `src/lib/surveys/`, `src/components/surveys/`; rutas `/participar`, `/encuesta/[code]`, `/admin/surveys`. Frontera: `src/server/` y `src/app/api/`. Fundaciones: `firestore.rules`, `src/lib/contracts.ts`, `apiClient.ts`, `instrumentSnapshots.ts`, `instrumentDomain.ts`, `instruments.ts`, `csv.ts`, `firebase.ts`, `sessionAccess.ts`; integración acotada en inicio, estudiante legacy, grants, revisiones, panel y detalle de sesión.

Tooling: `tsconfig.json`, `.eslintrc.json`, `package.json`, `pnpm-lock.yaml`, `.gitignore`, `.env.example`, configuración de emuladores/pruebas, scripts y tests indicados. Las eliminaciones que ya estaban presentes de `CONTINUATION_PROMPT.md`, `docs/QA_CHECKLIST.md` y el ZIP histórico no fueron realizadas ni restauradas por esta fase. Los documentos metodológicos y la segunda aplicación existentes se conservaron.

La Fase 2A se detiene con este entregable. No autoriza ni inicia una fase posterior.

Referencias técnicas usadas para la frontera: [verificación de ID tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens), [transacciones Firestore](https://firebase.google.com/docs/firestore/manage-data/transactions), [conexión con emuladores](https://firebase.google.com/docs/emulator-suite/connect_firestore). La evidencia de comportamiento de esta entrega son las pruebas sobre el código del repositorio.
