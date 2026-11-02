# Fase 6 — Modelo de datos, Firebase y privacidad

> **Actualización del 26 de octubre de 2026:** este informe describe el modelo anterior de Fase 6. El flujo de investigación vigente usa códigos aleatorios por sesión y compara resultados agregados sin parear estudiantes, según la [guía operativa vigente](research-prepost-operations.md). Las respuestas anteriores no se convierten ni se reescriben retroactivamente. La revocación de credenciales de la sección 9 sigue pendiente.

Fecha de revisión: 28 de septiembre de 2026.

La auditoría cubre el código resultante de las fases 2A–5 y las correcciones locales de esta entrega. El modelo mantiene cuatro dominios: pretest/postest, caracterización estudiantil, caracterización familiar e intervención didáctica. Las pruebas usan exclusivamente Firebase Auth y Firestore locales, con el proyecto `demo-ciudadania-phase2a`.

**Estado: auditoría local realizada; publicación pendiente.** La retirada de credenciales del ejemplo está completada, pero su revocación externa no está comprobada. Tampoco está resuelta la reproducibilidad completa de la analítica histórica. Estos puntos impiden afirmar que el sistema está listo para producción o que todos sus resultados sirven como evidencia de investigación.

## 1. Hallazgos y correcciones

| Prioridad | Hallazgo | Resultado de esta fase |
| --- | --- | --- |
| P0 | `.env.example` contenía una clave privada de Firebase Admin y el secreto de admisión; existe exposición en el commit `10d87d5`. | Valores retirados; configuración ficticia, secretos vacíos y medición pública correctamente nombrada. Añadidos exclusiones de archivos locales y `pnpm security:check`. **Revocación y sustitución externas pendientes.** |
| P0 / H07 | El pre/post reutilizaba `cdec_deviceId` y `cdec_anon:{instId}` entre sesiones y podía confundir personas en equipos compartidos. | Sesiones nuevas con `analysisMode: independent`, inmutable desde el cliente. No generan ni envían `deviceId`, no reutilizan el identificador institucional y el servidor genera `anonId` por intento/sesión. El pareado excluye estas respuestas. Los datos y sesiones históricos conservan su comportamiento y se identifican como tales. |
| P0 / H09 | La recepción atribuía al snapshot histórico la versión actual del banco. | La metadata nueva proviene del snapshot aplicado, con comprobación de huella y coincidencia de institución, sesión y configuración cuando esos campos existen. Si una versión antigua carece de metadata, no se inventa. **La analítica derivada histórica sigue pendiente**, como se detalla más adelante. |
| P1 | Consultas filtradas y globales de `submissions` carecían de índices declarados. | Agregados índices de colección y grupo de colecciones; declarada ordenación global por `createdAt`. Exentos mapas de respuestas, progreso y definiciones que no se consultan por sus contenidos. Despliegue y verificación reales pendientes. |
| P1 | Un grant mal formado podía interpretarse por coincidencias de texto en el servidor; un token firmado con JSON inválido podía terminar en error interno. | Grants validados como listas de roles conocidos e instituciones válidas. Admisión valida objeto, ámbito, rutas, versión, caducidad e identificador de intento didáctico. Fallan con denegación de acceso. |
| P1 | Exportación JSON de pre/post copiaba documentos enteros, incluidos campos internos; CSV exportaba `deviceId`. | Lista explícita de campos exportables, referencias de versión y respuestas; excluidos `deviceId`, UID, campos desconocidos y hashes internos. La operación no altera los documentos originales. |

El cambio de pre/post aplica el criterio conservador del roadmap a nuevas sesiones: comparación de grupos sin vinculación personal. No constituye aprobación de un protocolo longitudinal. Si se requieren pares, debe definirse explícitamente un código anónimo, su alcance y consentimiento antes de implementarlo. No se enlazan encuestas, familias ni unidades mediante ese mecanismo.

## 2. Colecciones y responsabilidades

```text
role_grants/{email}
institutions/{instId}
  settings/instrument
  instrument_items/{itemId}
  expert_reviews/{reviewId}
  sessions/{sid}
    instrument_snapshots/applied
  submissions/{attemptId}
  dilemma_codes/{codeId}
  survey_sessions/{sid}
    responses/{responseId}
  unit_sessions/{sid}
    runs/{participantId}
survey_definitions/{surveyId}/versions/{versionId}
unit_definitions/{unitId}/versions/{versionId}
access_codes/{code}
```

| Ruta | Contenido y uso | Escritura |
| --- | --- | --- |
| `role_grants/{email}` | Roles administrativos y lista de instituciones. El correo pertenece a una cuenta docente/experta, no a participantes. | Superadmin; un docente solo puede crear un grant nuevo de experto dentro de sus instituciones. No puede reemplazar grants existentes. |
| `institutions/{instId}` | Identificación institucional administrativa. | Superadmin. |
| `settings/instrument` | Umbral de validación del banco. | Docente de la institución o superadmin. |
| `instrument_items` | Preguntas editables, organización y validación derivada. | Docente; editar contenido exige invalidar la validación previa. |
| `expert_reviews` | Juicio por criterio, texto revisado, correo y autoría verificada. | Servidor autenticado; el autor procede del ID token. |
| `sessions` | Ciclo, momento, forma, módulos, acceso, ética agregada, versión aplicada y política de análisis. | Cliente docente: creación conjunta con snapshot; después solo estado operativo o incorporación inicial del snapshot a una sesión antigua. |
| `instrument_snapshots/applied` | Instrumento exacto congelado, metadatos, fuente, ítems, hash. | Creación atómica con referencia coherente; sin modificación o borrado desde clientes. |
| `submissions` | Respuestas pre/post, intento, ámbito, tiempos y versión aplicada. | Recepción validada en servidor; sin escritura directa pública ni administrativa desde SDK cliente. |
| `dilemma_codes` | Codificación docente de una respuesta, rúbrica, notas y autor administrativo. | Docente de la institución; actualización solo de su propia codificación. |
| `survey_sessions` | Tipo estudiantil/familiar, versión, código, estado y contador. | Servidor autenticado por institución. |
| `responses` | Respuestas, estados de omisión, ID aleatorio de envío, versión y fecha de recepción. | Servidor con admisión pública validada. |
| `unit_sessions` | Unidad, versión, código, estado y conteos de recorridos. | Servidor autenticado por institución. |
| `runs` | Intento didáctico, progreso, revisión, estado, tiempos y hash del secreto de recuperación. | Servidor con admisión ligada al intento; conflictos de revisión no sobrescriben avances. |
| `survey_definitions` / `unit_definitions` | Contenido inmutable por versión y huella. | Servidor desde catálogos registrados. Los clientes no pueden sustituir versiones publicadas. |
| `access_codes` | Resolución de un acceso hacia su institución, actividad y sesión. | Servidor; lectura/escritura directa denegada a todos los clientes. |

La caracterización estudiantil y familiar comparten infraestructura de encuestas, pero tienen definiciones, versiones, tipos y sesiones independientes. Un resultado exige comprobar el tipo de la sesión; un código o versión de otra encuesta no se acepta como sustituto.

## 3. Permisos y aislamiento

| Actor | Respuestas y progreso | Banco y revisiones | Alcance |
| --- | --- | --- | --- |
| Público | Sin lectura directa de Firestore ni listados. Puede enviar su intento mediante API. Una unidad requiere además el secreto privado de recuperación. | API entrega solo contenido necesario para participar. | Sesión y versión admitidas. |
| Cuenta sin grant o sin correo verificado | Denegado. | Denegado. | Ninguno. |
| Experto | Sin acceso a respuestas pre/post, encuestas o recorridos. | Banco, configuración y revisiones de sus instituciones; guarda su revisión mediante servidor. Puede leer definiciones de encuestas. | Instituciones asignadas. |
| Docente | Lectura y exportación en sus instituciones. | Gestión del banco y sesiones; no puede fabricar autoría ni porcentajes de validación. | Instituciones asignadas. |
| Superadmin | Lectura global, incluida consulta `collectionGroup(submissions)`. | Administración global. | Todas las instituciones. |

Los roles de un grant se aplican a todas las instituciones de su lista. El modelo no expresa «docente en A y experto en B» dentro del mismo grant; esa necesidad requiere otro esquema y migración explícita. Las cuentas privilegiadas del servidor también necesitan permisos IAM limitados: los SDK de servidor no están sujetos a las reglas de clientes. [Documentación de seguridad de Firestore](https://firebase.google.com/docs/firestore/security/get-started).

Las APIs administrativas verifican ID token revocado, correo verificado, grant válido y ámbito institucional. Los contratos públicos ignoran una sesión administrativa incidental y no copian su UID, correo ni cookies a los resultados. Las reglas deniegan consultas globales a docentes; la aplicación consulta las colecciones de sus instituciones. Las reglas no son un filtro de resultados. [Reglas y consultas](https://firebase.google.com/docs/firestore/security/rules-query).

No se depende de reglas para ocultar unos campos y revelar otros de un mismo documento: la API pública selecciona campos permitidos. En pre/post nunca publica hash/salt de contraseña, clave de reinicio, notas éticas ni autor administrativo. [Lectura de documentos y control de campos](https://firebase.google.com/docs/firestore/security/rules-fields).

## 4. Admisión, recepción y consistencia

Los tokens HMAC tienen duración de 24 horas y ámbito `legacy`, `survey` o `unit`. Incluyen institución, sesión y versión; una unidad incluye también el intento. El servidor verifica firma y estructura, y vuelve a consultar el estado y el contenido autorizado. Cerrar una actividad impide nuevas recepciones; un recibo idempotente ya confirmado puede recuperarse después del cierre. La excepción pre/post para envíos offline tardíos exige una ventana habilitada y vigente.

| Actividad | Identificador del intento | Garantía |
| --- | --- | --- |
| Pre/post | `attemptId`; `anonId` derivado por servidor en sesiones independientes. | Mismo intento/contenido devuelve recibo; cambio de contenido o sesión produce conflicto. Compatibilidad con documentos antiguos cuyo ID era autogenerado. |
| Encuestas | `responseId` aleatorio de 128 bits. | Una creación por intento, contador transaccional y respuestas finales inmutables. |
| Unidad | `participantId` aleatorio de 128 bits; secreto de recuperación de 256 bits. | Inicio recuperable, revisión optimista, operación idempotente y finalización una sola vez. El servidor guarda el hash del secreto. |

La idempotencia deduplica intentos; no demuestra «una persona única». No se incorpora fingerprinting, cuenta de estudiante ni enlace con otra actividad para intentar demostrarlo.

La recepción exige JSON, objeto, campos permitidos y límites por actividad. El cuerpo se limita a 150 000 bytes antes de parsearlo. Las respuestas HTTP no se almacenan en caché; los errores inesperados del servidor registran únicamente el nombre del error, sin respuestas ni credenciales. El limitador actual vive en memoria, usa claves de sesión/código o intento didáctico y no usa IP ni identidad administrativa. **No proporciona un límite compartido entre varias instancias**; esa configuración debe probarse antes de publicar.

## 5. Versionado y resultados

Las encuestas resuelven y exportan la definición publicada asociada a la sesión. La huella se recalcula; sustituir contenido en Firestore manteniendo la misma etiqueta de versión provoca rechazo. Las unidades tienen registro de versiones y renderer correspondiente; el catálogo actual no borra las versiones anteriores. Su definición conserva contenido y referencias de assets, y la primera unidad dispone de un manifiesto de integridad frente a la fuente original.

Pre/post usa el snapshot aplicado cuando existe. La huella se comprueba excluyendo únicamente hash y campos de creación administrativa. La nueva metadata de recepción conserva la versión del snapshot; los IDs administrados proceden del contenido validado en servidor. El modo independiente es inmutable desde clientes y se comprueba de nuevo dentro de la transacción.

**Límites históricos que siguen abiertos (H09):**

- Una sesión antigua sin snapshot continúa usando el banco disponible por compatibilidad. `usingFrozenSnapshot: false` identifica esa ausencia; un snapshot creado después no reconstruye lo que se aplicó anteriormente.
- `analytics.ts` todavía obtiene codebooks, dominios y contenido de dilemas desde bancos base actuales. Preservar el snapshot en Firestore no convierte automáticamente esas puntuaciones, matrices, alfa o etiquetas en resultados de la versión aplicada.
- Dashboard y reporte de tesis usan estrategias históricas distintas para seleccionar intentos repetidos. Solo deben interpretarse tras fijar el protocolo de análisis; los registros independientes nuevos quedan excluidos del pareado.
- La agregación de validación en el servidor acepta autoría verificada y el texto vigente. Algunas pantallas CVI/reportes aún agregan revisiones históricas sin ese mismo control de procedencia. No atribuirles validación vigente ni autoría fiable sin cotejo.

La Fase 8 debe incorporar carga del codebook aplicado por sesión, separación de cohortes por huella, criterios de selección de intentos, procedencia de revisiones y pruebas con dos versiones distintas. Si falta la evidencia, debe indicar «no verificable» y conservar los datos originales. Este trabajo requiere resolver el protocolo metodológico; no se modificaron escalas, preguntas originales, rúbricas ni puntuaciones históricas en esta entrega.

Los resultados de caracterización son descriptivos y preservan omitido, declinado, selección múltiple y texto abierto. Los resultados de unidad describen el recorrido y las decisiones; no se convierten en una escala de calidad moral ni se correlacionan automáticamente con caracterización.

## 6. Consultas e índices

`firestore.indexes.json` declara los siguientes contratos de consulta:

| Colección | Ámbito | Campos |
| --- | --- | --- |
| `submissions` | Colección | `sid ASC`, `createdAt DESC` |
| `submissions` | Colección | `cycle ASC`, `cdecVersion ASC`, `createdAt DESC` |
| `submissions` | Colección | `cycle ASC`, `cdecVersion ASC`, `sid ASC`, `createdAt DESC` |
| `submissions` | Grupo de colecciones | `cycle ASC`, `cdecVersion ASC`, `createdAt DESC` |
| `submissions.createdAt` | Campo, colección y grupo | ASC/DESC de colección y DESC de grupo para dashboard global/rango de fechas. |
| `survey_sessions` | Colección | `type ASC`, `createdAt DESC` |
| `unit_sessions` | Colección | `unitId ASC`, `createdAt DESC` |

Las consultas de igualdad sobre códigos, intentos y revisiones utilizan índices automáticos y su combinación. La ordenación/paginación por ID de respuesta o recorrido usa `__name__`. Se eximen `submissions.payload`, `responses.answers`, `runs.progress`, `versions.definition` e `instrument_snapshots.modules`, ya que ninguna consulta actual filtra esos mapas. Las exenciones de mapas se heredan en sus campos anidados. [Tipos y alcance de índices](https://firebase.google.com/docs/firestore/query-data/index-overview).

Las listas de sesiones nuevas tienen límite de 100; las APIs de resultados de encuesta y unidad tienen páginas de 250, con cursor. Las pantallas acumulan páginas para exportar lo consultado. Las lecturas analíticas históricas siguen cargando colecciones completas; deben paginarse preservando totales y controlando memoria en Fase 8. No se introdujo un truncamiento silencioso de resultados.

**El emulador no valida que existan los índices compuestos necesarios en producción.** Las pruebas locales de consultas no sustituyen desplegar los índices, esperar su construcción y ejecutar esas consultas en un entorno de ensayo autorizado. [Diferencias del emulador](https://firebase.google.com/docs/emulator-suite/connect_firestore).

## 7. Exportación y separación de identidades

| Exportación | Incluye | Excluye o limita |
| --- | --- | --- |
| Encuesta CSV/JSON | ID de envío, ámbito, versión/huella, fecha de recepción, estados, códigos, etiquetas, selecciones y textos; definición asociada disponible. | UID, email, dispositivo, identidad didáctica y hashes internos. |
| Unidad CSV/JSON | Intento dentro de la unidad, versión/huella, progreso, estado y tiempos; contenido de la versión disponible. | Secreto de recuperación y su hash, tokens y hashes de operación. No enlaza identidad con encuestas. |
| Pre/post CSV de metadatos | Intento, identificador local de resultado, ámbito, momento, modalidad de análisis, recepción y huella aplicada. | Dispositivo y campos internos. No contiene respuestas; están en JSON. |
| Pre/post JSON de respuestas | Campos permitidos, respuestas, tiempos y referencias de versión. | `deviceId`, UID, hash de petición y campos superiores/metadata desconocidos. Conserva `anonId` histórico para no alterar evidencia. |
| Snapshot / control ético / revisiones | Documentación administrativa o metodológica separada. | No publicar junto con resultados abiertos: puede contener autores adultos, correos y notas introducidas por responsables. |

Las celdas CSV neutralizan fórmulas de hoja de cálculo incluso con espacios o controles al inicio, y conservan números, selección múltiple, comillas y saltos de línea. La protección se aplica al archivo exportado, sin alterar las respuestas almacenadas. Un JSON de respuestas contiene texto libre original; quitar campos de identidad estructurados no elimina nombres que una persona haya escrito en una respuesta.

Los códigos y QR contienen el destino de participación, sin contraseña, token ni parámetros de identidad. Pre/post sigue exigiendo contraseña. Descargar el QR crea un PNG local del mismo destino; no se envía el acceso a un proveedor externo de QR. Una encuesta pública puede ser reenviada por quien conoce el código: ese código no es una credencial administrativa.

## 8. Almacenamiento local y retención

| Dominio | Almacenamiento | Comportamiento y límite |
| --- | --- | --- |
| Encuestas | `survey:1:{surveyId}:{code}` | Borrador de 24 horas; recuperación explícita. Un envío pendiente de confirmación se conserva más tiempo para evitar perderlo. Tras el recibo se conserva solo el recibo. Salir/retirarse antes de enviar borra la copia local. |
| Unidad | `unit:1:{code}` | Intento, secreto de recuperación, revisión, progreso y operación pendiente. No tiene caducidad automática. El código pedagógico de la fuente permanece dentro de la unidad. Desde Fase 7, recuperar requiere confirmar que el recorrido es propio antes de mostrar respuestas; se puede borrar el acceso/copia local sin eliminar lo recibido. |
| Pre/post nuevo | `cdec_progress:{instId}:{sid}`, bloqueo y clave anónima de sesión | Progreso y bloqueo por sesión. No reutiliza `cdec_anon:{instId}` ni crea `cdec_deviceId`. La clave de sesión es operativa; el identificador exportado se deriva en servidor del intento y su ámbito. Borrar progreso elimina también la admisión en `sessionStorage`. |
| Pre/post histórico | Claves anteriores y `cdec_pendingSubmissions` | Puede conservar identificador global del navegador y uno institucional. La cola conserva intentos de varias sesiones y solo envía los de la sesión admitida. No hay caducidad automática; no se borraron pendientes ni se reescribieron documentos antiguos. |

El borrado del navegador no retira una respuesta recibida en Firestore. No existe un flujo completo de borrado/retención de datos del servidor ni TTL aprobado. Tampoco se ha verificado la retención de logs, backups o archivos exportados del alojamiento. Antes de publicación deben fijarse responsables, plazos por dominio, tratamiento de pendientes, procedimiento de retirada cuando sea viable y manejo de equipos compartidos. No se inventó un plazo de conservación ni se eliminaron datos de investigación para cumplir una política no acordada.

Actualización de Fase 7 (29 de septiembre de 2026): encuestas, pre/post y unidades comparten una recuperación explícita y confirmación de limpieza local. Los pendientes no se reanudan antes de la elección en pre/post o unidad. El alcance y límites del equipo compartido están en [la auditoría UX](historico/fases/ux-audit-final.md#equipos-compartidos-y-recuperación); los plazos de conservación siguen sin cambiar.

El anonimato tiene límites por texto abierto, tiempos exactos, grupos pequeños y correlación externa por quien conoce el contexto. Las cuentas de docentes/experto son identificadas; sus datos administrativos deben mantenerse separados al compartir datasets. No se afirma anonimato absoluto frente a toda la infraestructura de red.

## 9. Credenciales: acción externa inmediata pendiente

La clave privada y el secreto de admisión que estaban en `.env.example` se consideran expuestos. No se reprodujeron valores en este informe ni se usaron para consultar producción. El archivo actual quedó saneado; el historial permanece.

Seguimiento del 29 de septiembre de 2026: el usuario aplazó esta acción mientras continúa el desarrollo local. El recordatorio para Codex en el otro PC está en [AGENTS.md](../AGENTS.md). La siguiente lista queda pendiente antes de publicación; no se efectuó una rotación en Fase 7.

1. Revocar/eliminar en IAM la clave de cuenta de servicio expuesta y sustituir las credenciales en cada entorno que la haya usado. Confirmar la recepción con la nueva configuración.
2. Generar un nuevo `PARTICIPATION_SECRET` aleatorio y reemplazarlo en esos entornos. La rotación invalida los tokens anteriores: participantes con envíos pendientes necesitan renovar su acceso, conservando el mismo intento.
3. Revisar actividad de la cuenta y acceso a datos durante la exposición, y registrar responsable, fecha y evidencia de revocación.
4. Evaluar después una limpieza coordinada del historial y copias. Eliminar el archivo o reescribir Git no sustituye revocar la clave. [Tratamiento de claves expuestas según IAM](https://docs.cloud.google.com/iam/docs/best-practices-for-managing-service-account-keys).

No se efectuó revocación, despliegue ni reescritura de historial. `.env.local` no se modificó. `pnpm security:check` revisa archivos versionados y nuevos no ignorados, detecta PEM privados y secretos literales de participación en archivos de entorno, e informa únicamente archivo/línea/tipo. No revisa historial, archivos ignorados ni todas las clases posibles de credencial; no equivale a una certificación de ausencia de secretos.

El proyecto de servidor, configuración web y destino de despliegue deben corresponder al mismo entorno autorizado. Firebase Admin exige credenciales privadas válidas fuera de emuladores; copiar el ejemplo sin completarlo falla como configuración. Los emuladores requieren simultáneamente Auth y Firestore locales y un proyecto `demo-*`.

## 10. Verificación y siguiente fase

| Comprobación local | Resultado |
| --- | --- |
| `pnpm security:check` | Sin credenciales detectadas en los archivos actuales revisados. |
| `pnpm test` | 76 pruebas aprobadas: instrumentos originales, contratos, versiones, CSV, permisos mal formados, caducidad/rotación y filtrado de exportaciones. |
| `pnpm test:rules` | 25 pruebas aprobadas: público, instituciones, roles, grants, snapshots, versiones, concurrencia, unidades y separación pre/post. |
| `pnpm test:e2e` | 27 pruebas aprobadas: recorridos en navegador, QR decodificado en pantalla/PNG, sesiones pre/post nuevas e históricas, encuestas y unidades. |
| `pnpm lint` | Sin errores; 16 advertencias existentes de dependencias de hooks. |
| `pnpm typecheck` / `pnpm build` | Aprobados después de terminar las pruebas de navegador; build optimizado y 39 entradas de generación completadas. |

Las pruebas de separación incluyen un navegador que ya tiene identificadores históricos: dos sesiones nuevas envían sin `anonId` de navegador ni `deviceId` y reciben identificadores diferentes en Firestore. Los históricos permanecen intactos. Las pruebas de permisos comprueban correo no verificado, grants mal formados y denegación de consultas globales a docentes.

Al cerrar Fase 6, el siguiente bloque previsto era **Fase 7 — Auditoría UX integral**, con entregable `ux-audit-final.md` y revisión de recuperación/limpieza en equipo compartido, visibilidad de resultados independientes/históricos y mensajes de confirmación. Antes de producción siguen pendientes la revocación externa, la decisión metodológica longitudinal y reproducibilidad histórica, retención, protección distribuida, prueba de consultas con índices reales y publicación coordinada de aplicación/reglas/índices. La Fase 8 deberá tomar estos hallazgos como requisitos, no como problemas ya resueltos.

La verificación anterior corresponde al cierre de Fase 6. La Fase 7 ya se completó localmente y registra sus cambios y comprobaciones en [su informe histórico](historico/fases/ux-audit-final.md). El siguiente bloque vigente es Fase 8, según el master roadmap.


## 11. Guardianes Digitales V7: dominio OVA separado

Actualización del 1 de noviembre de 2026. El OVA no cruza identidades ni respuestas con investigación. Conserva `institutions/{instId}/ova_sessions/{sid}`, `runs/{participantId}` y `recovery_keys/{hash}`; añade `runs/{participantId}/mission_checkpoints/{missionId}` para cierres consolidados y `ova_recovery_limits/{hmac}` para límites compartidos sin IP ni códigos en claro. Las reglas existentes deniegan por defecto las rutas nuevas al cliente; la API con Firebase Admin valida token y alcance. La lectura docente permanece limitada al rol e institución autorizados, y la escritura directa está denegada.

La demo guarda solo en este navegador. La partida real conserva localmente el avance cifrado con AES-GCM, segregado por aula/credencial; el secreto de recuperación no queda junto al cifrado y los tokens permanecen en memoria. Firestore recibe el cierre completo de cada misión, no cada respuesta intermedia. Los códigos se guardan mediante hash; una renovación nominal incrementa la versión de credencial y revoca tokens previos. Se verifica orden, revisión y operación idempotente antes de modificar contadores.

La modalidad anónima no guarda nombre; la nominal exige autorización institucional previa y solo solicita nombre. No hay alias habilitado. Las nuevas aplicaciones tienen conservación configurable de 30–730 días (180 por defecto): el vencimiento bloquea acceso y la purga es una acción docente explícita. Cambiar de jugador borra lo local; borrar un recorrido elimina lo remoto y sus checkpoints con confirmación. No se ejecutó borrado real, rotación ni publicación en esta tarea. El TTL de limpieza física de los contadores distribuidos queda pendiente de configurar en producción.

Los detalles vigentes están en [sesiones y recuperación](guardianes-digitales/INTEGRACION_GENERAL/SESIONES_Y_RECUPERACION.md) y la [matriz QA](guardianes-digitales/INTEGRACION_GENERAL/PRUEBAS_Y_RESULTADOS.md). La sección 9 sigue vigente: la exposición histórica de credenciales no está resuelta.

### Extensión V9: puntos recreativos separados

Los resultados de extras se almacenan bajo cada run OVA en `challenge_results`, con ciclo y versión, y un agregado privado transaccional en run. No incluyen trazas, dilemas, identidad de investigación ni nombres duplicados. La proyección autorizada responde solo alias aleatorio/puntos/logros y totales colectivos; está desactivada por defecto y nunca autoriza lectura SDK del alumnado. Named conserva el nombre solo en panel privado; anonymous lo rechaza. La eliminación recursiva del run o aplicación abarca resultados. Véase [contrato y límites V9](guardianes-digitales/INTEGRACION_GENERAL/RETOS_PUNTOS_Y_CLASIFICACION.md). Los pendientes de credenciales de la sección 9 siguen abiertos.
