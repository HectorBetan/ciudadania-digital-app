# Auditoría de plataforma y plan de integración — Fase 1

Fecha: 2026-09-27. Base Git inspeccionada: `d799add` (`1.0`), más el contenido real del directorio de trabajo. Estado: auditoría terminada; implementación de fases posteriores pendiente de autorización explícita.

## 1. Alcance, evidencia y límites

Se leyó completamente `docs/master-platform-roadmap.md` antes de realizar cambios. Se inspeccionaron código, configuración, dependencias, reglas, consultas, flujos, bancos, recursos educativos, documentación y los dos Word originales. Este documento es el único archivo de entrega creado en el repositorio. No se modificaron código de aplicación, reglas, encuestas, bancos, dependencias ni lockfiles; no se migraron datos ni se desplegó nada.

**Diferencia de ubicación:** `ciudadania-digital/` no existe en este checkout. La aplicación React/Vite está en **`convivencia-digital/`**, dentro del mismo repositorio. Su README, `src/data/story.ts` y `src/App.tsx` contienen “¿Qué harías tú? — Decisiones que cambian la historia”; es la implementación que se compara aquí con la aplicación raíz. No se renombró la carpeta ni se trató como un proyecto externo.

Al comenzar ya estaban eliminados en el árbol de trabajo `CONTINUATION_PROMPT.md`, `docs/QA_CHECKLIST.md` y el ZIP de entrega v1.17.0. `convivencia-digital/`, `docs/encuestas/` y el roadmap estaban sin seguimiento Git. Se preservaron esos cambios. Se consultaron las versiones de los dos Markdown eliminados mediante `git show HEAD:...`, como antecedentes históricos, sin restaurarlas. No se encontraron instrucciones `AGENTS.md` aplicables.

La auditoría distingue:

- **Observado:** contenido local, resultados de comandos y comprobaciones locales descritos abajo.
- **Inferencia estática:** comportamiento deducido de código/reglas, con evidencia y límites indicados.
- **Pendiente de comprobación remota:** reglas efectivamente publicadas, índices, documentos históricos, permisos reales, configuración de Google Auth, respaldos y despliegues. No se accedió a la consola Firebase ni se escribieron respuestas reales. La presencia de `.env.local` no demuestra el estado del servicio.

La revisión UX se basa principalmente en componentes, estilos y flujos. Se inspeccionaron capturas de las portadas de ambas aplicaciones en Chrome headless de escritorio. No constituye una certificación de accesibilidad, una prueba completa de dispositivos ni una ejecución autenticada por rol. Las capturas exploratorias de ventanas pequeñas no se usaron para concluir defectos responsive: el viewport efectivo del navegador no quedó validado en esas capturas.

## 2. Dictamen

**La integración en una sola aplicación Next.js es viable y no exige reescribir el sistema entero.** La raíz ya tiene un flujo investigativo considerable; la segunda aplicación aporta una experiencia pedagógica con datos narrativos separados de buena parte de la presentación. No hay una dependencia de backend Vite que obligue a conservar un segundo despliegue.

Antes de ampliar la recolección deben resolverse garantías que actualmente no están completas: recepción fiable, reglas verificables, permisos, aislamiento de información pública/privada, reproducibilidad de cálculos y política de identificadores. Las nuevas encuestas no deben heredar automáticamente el formulario obligatorio, los identificadores persistentes ni las escalas del instrumento actual.

Hallazgos prioritarios:

1. El envío inicial normal puede ser rechazado por un valor `undefined` en `payload.pcde`; se presenta como problema de conexión y se coloca en una cola local.
2. Las reglas locales utilizan `toLowerCase()` donde la API de reglas de Firestore documenta `lower()`. Su publicación/ejecución no está validada y no existe infraestructura local de emuladores.
3. Sesiones, hashes de contraseña, token de reinicio y control ético están en documentos de lectura pública. La contraseña es una barrera de interfaz, no una autorización de escritura.
4. `anonId` se conserva por institución y `deviceId` por navegador; permiten correlación entre aplicaciones del instrumento. El emparejamiento pre/post depende del dispositivo y puede confundir estudiantes en equipos compartidos.
5. Los snapshots son sobrescribibles; los cálculos de CDEC y parte de la interpretación de dilemas usan los bancos JSON actuales, no necesariamente el contenido aplicado.
6. El build raíz falla porque su TypeScript incluye también el proyecto Vite. No es un fallo introducido por este documento.

## 3. Inventario de las dos aplicaciones

| Aspecto | Aplicación raíz | `convivencia-digital/` |
| --- | --- | --- |
| Paquete | `gv-cdec-dilemas-app`, 1.17.0 | `decidir-tambien-es-convivir`, 0.1.0 |
| Framework | Next.js App Router; instalado 14.2.35 | Vite; lockfile 7.3.6 |
| React | 18.3.1 | Lockfile 19.3.0; rango declarado `^19.1.0` |
| TypeScript | `strict: true`; instalado 5.9.3; uso frecuente de `any` | `strict: true`; lockfile 5.9.3; modelos narrativos explícitos |
| Gestor | `packageManager: pnpm@9.0.0`, `pnpm-lock.yaml` | `package-lock.json`, instrucciones históricas npm; sin workspace pnpm |
| Presentación | Tailwind 3.4.19, componentes propios, Recharts 2.15.4 | CSS propio, iconos SVG propios, sin biblioteca visual adicional |
| Identidad | Google/Firebase Auth y `role_grants` | Sin autenticación; código/seudónimo escrito por participante |
| Persistencia | SDK web Firebase 10.14.1 → Firestore; almacenamiento local auxiliar | `localStorage`; envío opcional Apps Script → Google Sheets |
| Navegación | 25 archivos `page.tsx`, rutas reales | Una SPA; pantallas y vistas en estado React, sin router |
| Servidor propio | No hay Route Handlers/API, Admin SDK ni middleware de autorización | Apps Script opcional; no servidor Node de aplicación |
| Dimensión | 51 archivos TS/TSX, aproximadamente 12.769 líneas | 26 archivos TS/TSX, aproximadamente 4.024 líneas, más 3.236 líneas CSS |

Las versiones son las inspeccionadas/instaladas, no una recomendación de actualización. No se hizo una auditoría exhaustiva de vulnerabilidades de dependencias.

### 3.1. Mapa funcional raíz

| Rutas | Función actual y observaciones |
| --- | --- |
| `/`, `/s`, `/s/[instId]/[sid]` | Inicio con institución + sesión + contraseña; `/s` conserva acceso mediante query; aplicación CDEC/dilemas, revisión, envío, copia y pendientes locales. No hay despachador de actividades heterogéneas. |
| `/admin` | Panel compartido docente/superadmin. Crea, comparte, cierra/reabre sesiones; configura ciclo, pre/post, forma, versión, kiosco, intentos y recepción tardía. |
| `/admin/institutions` | Instituciones y permisos por correo. Superadmin administra; docente registra expertos dentro de sus instituciones. No es un directorio de estudiantes. |
| `/admin/instruments`, `/quality`, `/import` bajo instruments | Banco editable, siembra desde JSON, validación, umbral, alistamiento, importación/exportación CSV/JSON. |
| `/expert`, `/expert/review`, `/admin/expert-progress`, `/admin/cvi` | Revisión de ítems por expertos, seguimiento, CVI y acuerdo exploratorio. El rol experto debe mantenerse en el diseño final aunque el roadmap priorice otros roles. |
| `/admin/sessions/[sid]`, `/admin/operations` | Envíos y trazabilidad de una sesión; seguimiento de conteos y estado operativo. La institución llega por query en el detalle. |
| `/admin/dashboard`, `/admin/reports` | Agregaciones CDEC, distribuciones, indicadores de calidad/tiempos, exportación y reporte imprimible. |
| `/admin/analysis`, `/admin/analysis/items` | Navegación analítica e indicadores por ítem, alfa y correlaciones. |
| `/admin/analysis/dilemmas`, `/coding`, `/agreement` bajo dilemmas | Respuestas abiertas, señales por palabras, codificación humana y acuerdo entre codificadores. |
| `/admin/thesis-report`, `/admin/methodology-report`, `/admin/ethics` | Reporte integrado, instrumento aplicado, evidencia metodológica y control ético agregado. |
| `/admin/analysis/pcde-cdec` | Ruta conservada pero bloqueada visualmente por la configuración de alcance; PCDE permanece reservado. |

No existen módulos de caracterización de estudiantes/familias, catálogo operativo de unidades, expedientes de estudiantes ni una identidad de intervención compartida.

### 3.2. Instrumentos existentes

Fuentes: `src/data/{cdec,dilemmas,pcde}.json`, `src/lib/{banks,instruments,instrumentQuality,researchConfig}.ts`.

- CDEC-P: ciclos `23` y `45`, ocho subescalas, 48 ítems completos o 24 cortos por ciclo en el banco base. La versión corta selecciona los primeros tres ítems de cada subescala. Escala de cuatro opciones, con presentación emoji para `23`.
- Dilemas: 14 casos base; selección de seis por forma A/B y ciclo; tres respuestas abiertas por caso. Las formas del ciclo `23` comparten algunos casos. La elección `mode` y la elección `dilemmaForm` son independientes en la UI: pretest no fuerza A ni postest fuerza B.
- Banco dinámico institucional: documentos por módulo/ciclo/ítem. Filtra activos y porcentaje de validación; umbral inicial 50. Si no hay banco dinámico del módulo/ciclo, se usa el JSON local y se advierte en alistamiento. No equivale a exigir revisión experta de todo contenido servido.
- Expertos puntúan claridad, pertinencia y representatividad de 1 a 4; el porcentaje de habilitación resume criterios con valor ≥3. Este porcentaje operativo no debe confundirse con todas las métricas CVI del reporte.
- PCDE: formularios base `student23` (21), `guardian23` (9) y `student45` (19), reservado por `RESEARCH_SCOPE.pcdeVisibleInThesis = false`; creación actual fuerza `enablePcde = false`. **No es ninguna de las nuevas encuestas Word.**
- Los JSON citan `ANEXOS.docx` como origen. Ese archivo no está disponible en el árbol auditado; no puede certificarse su transcripción contra el original.

Las señales automáticas de respuestas breves, patrones o palabras son heurísticas. La rúbrica manual de dilemas tiene siete dimensiones puntuadas 0–2 y nivel global 1–4 (`dilemmaRubric.ts`); no se debe trasladar automáticamente a la unidad didáctica, cuya documentación prohíbe clasificar moralmente las decisiones.

## 4. Firebase, autorización y modelo actual

### 4.1. Conexión y operación

`src/lib/firebase.ts` inicializa una aplicación Firebase web, Auth y Firestore mediante seis variables `NEXT_PUBLIC_FIREBASE_*`. No se inicializa Storage pese a existir el campo de configuración. No hay Admin SDK, Functions, App Check, conexión a emuladores ni configuración de caché persistente Firestore. La cola propia no implica disponibilidad offline de toda la web.

No se encontraron `firebase.json`, `.firebaserc`, `firestore.indexes.json`, tests de reglas ni automatización de despliegue Firebase. El archivo `firestore.rules` es evidencia local, no prueba de qué reglas están publicadas. No se inspeccionaron valores secretos de `.env.local` ni se copiaron al informe.

### 4.2. Colecciones y fronteras de acceso

Las autorizaciones de esta tabla describen la **intención de las reglas locales**, sujeta al defecto de sintaxis señalado en H02.

| Ruta | Contenido | Lectura / escritura prevista por reglas |
| --- | --- | --- |
| `role_grants/{email}` | Roles globales e instituciones permitidas | Lectura propia o superadmin. Escritura superadmin; docente puede escribir un grant compuesto solo por experto e instituciones propias. |
| `institutions/{instId}` | Nombre y metadatos institucionales | Lectura docente asociado/superadmin; creación/actualización superadmin; sin borrado cliente. |
| `institutions/{instId}/settings/{settingId}` | Actualmente umbral en `instrument` | **Toda** configuración en ese patrón es pública; docente asociado/superadmin escribe. Riesgo si se añaden secretos a otras settings. |
| `.../instrument_items/{itemId}` | Enunciados, clasificación, validación | Público, incluso ítems inactivos/no validados. Docente asociado/superadmin edita; experto asociado puede actualizar `validation` y `updatedAt`. |
| `.../sessions/{sid}` | Configuración, código, salt/hash, reinicio, estado y ética | Público. Docente asociado/superadmin puede escribir, incluido borrar; no hay propietario individual de sesión. |
| `.../sessions/{sid}/instrument_snapshots/{snapshotId}` | Contenido aplicado, versión, hash | Público; docente asociado/superadmin puede crear **y actualizar**. No borrado cliente. |
| `.../submissions/{autoId}` | Respuestas, `attemptId`, `anonId`, `deviceId`, tiempos y metadata | Crear sin Auth si sesión admite recepción; leer docentes de institución/superadmin; no actualizar/borrar cliente. |
| `.../expert_reviews/{reviewId}` | Ítem, puntuación, comentario, correo experto | Lectura/escritura experto o docente de institución/superadmin; no se verifica propiedad de una revisión. |
| `.../dilemma_codes/{codeId}` | Referencia a intento, anonId, puntuación, notas y correo codificador | Lectura/escritura docente de institución/superadmin; no se restringe edición al codificador autor. |

No hay arrays crecientes de todas las respuestas en un único documento: cada envío/revisión/codificación es independiente, una buena base. Sí hay un snapshot completo en un documento, textos sin límites de backend y arrays locales de cola sin caducidad. El crecimiento de instrumentos necesita un presupuesto de tamaño antes de reutilizar ese patrón indiscriminadamente.

### 4.3. Autenticación, roles e instituciones

`useAuth` consulta `role_grants/{correo-en-minúsculas}` después de Google Auth. `AuthGate` solo controla renderizado cliente; la seguridad efectiva depende de Firestore. No hay autenticación anónima Firebase para estudiantes: las reglas exigen literalmente `request.auth == null` al crear respuestas.

Los permisos se asignan por correo, con roles `superadmin`, `teacher`, `expert`. `roles` e `institutionIds` son dos listas separadas: una persona docente en A y experta en B no puede representarse con permisos distintos por institución; ambos roles se aplican al conjunto completo. No hay aprobación, revocación con historial ni bootstrap documentado del primer superadmin.

`useAuth` se instancia en `AuthGate` y de nuevo en varios componentes internos: duplica observadores/lecturas de grant. Un fallo de red al leer permisos se convierte en `grant: null`, indistinguible de “sin permisos”. Cambiar el grant no produce una suscripción en vivo a ese documento. No se comprobó configuración remota de dominios autorizados ni proveedores adicionales.

Compartir navegador con un docente autenticado provoca un conflicto: la vista estudiante puede abrirse, pero sus escrituras no cumplen `request.auth == null`. No debe solucionarse asociando el UID docente a una respuesta supuestamente anónima.

### 4.4. Consultas, índices y costos

| Consumidor | Consulta observada | Riesgo / decisión futura |
| --- | --- | --- |
| Resolución de acceso | `getDoc` por SID y luego `where(sessionCode == ...)`, `limit(1)` por institución/candidato | Varios intentos de lectura; código no global; unicidad comprobada sin transacción. |
| Panel de sesiones | Todas las sesiones institucionales ordenadas por `createdAt` | Sin paginación; crecerá con el historial. |
| Detalle de sesión | Todas las respuestas institucionales ordenadas y después filtro `sid` en memoria | Sobrelectura evitable; consultar sesión en backend. |
| Dashboard | Todas las respuestas de instituciones elegidas; rango de fecha opcional; filtros posteriores | Costo, memoria y tiempos proporcionales al histórico; sin agregaciones persistidas ni paginación. |
| Reportes/ítems | Igualdades por `cycle`, `cdecVersion`, opcional `sid`, orden `createdAt desc` | Revisar índices compuestos según combinaciones efectivas. No existe manifiesto reproducible. |
| Dashboard global / análisis global | `collectionGroup('submissions')` | No hay regla recursiva para autorizar el collection group; revisar además índices con alcance de grupo. |
| Instrumentos/metodología | Lectura de banco completo; algunas pantallas leen también todas las revisiones/codificaciones | `listInstrumentItemsByModule` filtra en memoria; al crear snapshot repite lecturas de banco/configuración. |
| Recalcular validación | Por cada ítem: settings, revisiones por módulo/ciclo/ítem, documento y actualización | Patrón N+1, secuencial en recálculo global; agregado calculado por cliente. |

No se afirma que todos estos índices estén ausentes en producción: no se inspeccionó el proyecto remoto. Las reglas no filtran resultados; una consulta debe estar autorizada en su totalidad. El patrón de collection group requiere tratamiento explícito, según la [documentación oficial de consultas seguras](https://firebase.google.com/docs/firestore/security/rules-query).

## 5. Hallazgos priorizados y trazables

Prioridad **P0**: resolver antes de usar la evolución para nueva recolección. **P1**: abordar antes de migración operativa o ampliación del uso. **P2**: deuda importante planificable. No se aplicó ninguna de estas correcciones en esta fase.

| ID | Prioridad | Evidencia y efecto | Tratamiento propuesto |
| --- | --- | --- | --- |
| H01 | P0 | `src/app/s/[instId]/[sid]/page.tsx:71,744`: `trySubmit` llama `addDoc` con `payload.pcde: undefined` cuando PCDE está oculto; Firebase no configura omisión de undefined. Reproducción local sin red: `invalid-argument`, campo `payload.pcde`. | Serializar/validar explícitamente antes de escribir; distinguir error de validación, permisos y conectividad; probar recepción y reintento. |
| H02 | P0 | `firestore.rules:11,129` usa `email().toLowerCase()`. Firestore Rules documenta `lower()`, no ese método de JavaScript/Realtime Database. | Compilar/probar reglas en emulador y contrastarlas con las publicadas antes de afirmar que la seguridad funciona. No se ejecutó compilación de reglas ni despliegue. |
| H03 | P0 | Reglas de `sessions` públicas; `passwordHash`, `passwordSalt`, `resetToken`, `ethicsControl` están en el mismo documento. `studentAccessProofKey` almacena exactamente el hash público. Las reglas de envío no verifican contraseña/código ni habilitación ética. | Separar metadatos mínimos públicos de administración; validar admisión en frontera confiable. El código/contraseña actual no debe describirse como una protección de datos. |
| H04 | P0 | `submissions` valida unas pocas claves y lista negra de PII solo superior. No verifica `anonId`, `deviceId`, payload, rangos, versión, ítems, tamaño, timestamp, idempotencia ni coherencia ciclo/modo/snapshot. | Contrato por actividad con lista permitida, tipos/límites y consistencia; recepción idempotente y control de abuso proporcional. No agregar tracking persistente como sustituto. |
| H05 | P0 | `teacherCanCreateExpertGrant` y `allow write` no verifican si ya existe el grant destino ni sus roles actuales. Un docente puede reemplazar el grant de otra cuenta por experto dentro de sus instituciones, incluso degradando un superadmin. | Alta acotada o invitación confiable; impedir modificación de grants existentes ajenos y separación de autoridad. No es un permiso directo para concederse superadmin. |
| H06 | P0 | `expert_reviews` permite modificar revisiones ajenas y declarar otro `expertEmail`; `instrument_items.validation` es actualizable por expertos sin cálculo verificable. | Propiedad por autenticación, validación de criterios y cálculo confiable; preservar trazabilidad de revisión. |
| H07 | P0 | `cdec_anon:{instId}`, `cdec_deviceId`, campos persistidos y exportados. `dashboard` y `thesis-report` emparejan por anonId. | Acordar anonimato no enlazable frente a pseudonimización longitudinal; separar encuestas e intervención; no reutilizar estos IDs por defecto. |
| H08 | P0 | `instrumentSnapshots.ts:195` usa `setDoc(..., merge:false)` sobre `applied`; reglas permiten update. Crear un SID existente puede sobrescribir sesión y snapshot. El botón de congelar se oculta cuando hay hash, pero no impone inmutabilidad. | Publicación atómica con create-only y colisiones controladas; histórico inmutable; no recongelar retrospectivamente una sesión aplicada sin marcar la reconstrucción. |
| H09 | P0 | `analytics.ts:30,41,147,461`: codebook/puntuación/matrices usan JSON actual; dilemas también recuperan contenido base. No consumen snapshot por respuesta. | Analítica y exportación vinculadas a definición exacta; impedir mezclar hashes incompatibles; cotejar resultados históricos antes de migrar. |
| H10 | P1 | Autosave, cola y bloqueos solo locales. `addDoc` siempre crea otro documento. `submit` no bloquea doble clic con un estado de envío ni actualiza `lock` de React después de guardar; `flushPending` puede coincidir entre pestañas/montajes. | Idempotencia por intento sin enlace personal, exclusión de reintentos concurrentes y estados explícitos de envío. |
| H11 | P1 | `auth == null` requerido; sesión docente persistente entra en conflicto con vista estudiante. Root `useAuth` no ofrece aislamiento de contexto participante. | Diseñar canal de recepción anónimo independiente del login administrativo; no cruzar UID/perfil con respuesta. |
| H12 | P1 | `ethicsControl` es público, admite notas/referencia libres; defecto de control solo en UI, `!unlocked`; cola se intenta enviar al montar antes del bloqueo ético. | Administración ética privada, estados de admisión verificados al recibir y revisión de datos históricos en notas. |
| H13 | P1 | `convivencia-digital/src/lib/submit.ts`: `fetch no-cors` declara éxito sin comprobar persistencia; Apps Script recibe código y textos sin idempotencia, sesión, institución ni versión. | Sustituir transporte por recibo verificable de la plataforma; definir importación histórica opcional, sin presumir registros existentes. |
| H14 | P1 | `tsconfig.json` raíz incluye `**/*.ts(x)` y excluye solo node_modules; incorpora Vite y tests. Build y typecheck fallan. ESLint solicita configuración interactiva. | Delimitar proyectos y establecer checks no interactivos en una fase autorizada; no eliminar el segundo proyecto para ocultar errores. |
| H15 | P1 | `dashboard/page.tsx:213`: `effectiveSubs` usa `sidFilter` pero lo omite de dependencias del memo. | Corregir y probar filtro/exportaciones: cambiar solo la sesión puede dejar resultados de la selección anterior. |
| H16 | P1 | `src/lib/csv.ts` escapa comas/comillas pero no neutraliza fórmulas. Apps Script escribe textos directamente en Sheets. | Política de exportación segura para celdas que empiezan por operadores, conservando el dato científico original; confirmar comportamiento en herramientas de análisis. |
| H17 | P1 | Consultas sin límites, `collectionGroup` sin regla específica, sin índices/emulador versionados. | Añadir consultas e índices verificables, paginación y pruebas de aislamiento institucional. |
| H18 | P2 | Páginas raíz de 805–1.064 líneas, `any`, EthicControl duplicado, datos/Auth/UI mezclados, errores silenciados. App Vite de 806 líneas y CSS global extenso. | Extracción gradual por módulos y casos de uso; evitar refactor masivo previo a definir contratos. |

La discrepancia de H02 se contrastó con la [referencia oficial `rules.String`](https://firebase.google.com/docs/reference/rules/rules.String). No se deben extrapolar estas reglas locales a una afirmación de filtración real o intrusión observada en producción.

### 5.1. Matices importantes del fallo de envío y el modo offline

El error H01 ocurre en la primera escritura: `pcdeActive` es falso en el alcance actual. `catch` guarda la respuesta en `localStorage` mediante `JSON.stringify`; esa serialización **elimina accidentalmente las propiedades undefined**. Por ello, un reintento que recarga la cola puede enviar un objeto distinto y superar ese error, si permisos y sesión lo permiten. No corresponde afirmar que toda respuesta se pierde permanentemente; sí que el “envío online” y su mensaje son poco fiables y dependen de un segundo recorrido.

La cola es global al origen (`cdec_pendingSubmissions`), no por usuario, y se vacía al montar la página o recibir `online`. Los errores permanentes quedan como pendientes sin clasificación/caducidad. El flujo preserva respuestas/progreso tras enviar y el token de reinicio no elimina el `deviceId`. Abrir por primera vez una sesión o recargar sin recursos disponibles sigue necesitando red; no hay service worker ni garantía de arranque offline.

La ventana tardía permite **cualquier creación** dentro del plazo aunque la sesión esté cerrada; las reglas no distinguen una respuesta preparada previamente de otra nueva. `getDoc` carga el estado de sesión una vez, sin suscripción: si el docente cierra durante la actividad, la pantalla puede seguir abierta y el rechazo llegar recién al guardar.

### 5.2. Versionado y resultados históricos

Los mecanismos existentes que conviene conservar son el contenido copiado al snapshot, sus item IDs/conteos, source, umbral, versión, hash, `readinessSnapshot`, fechas y `meta.administeredItemIds`. Los hashes SHA-256 individuales de los tres JSON **coinciden** con `bankMeta.ts`; el hash agregado no se certificó porque no hay generador/documentación de su algoritmo de composición.

Faltan garantías adicionales:

- Creación de snapshot y sesión ocurre en dos escrituras, no una transacción; puede dejar snapshot huérfano o lectura inconsistente.
- Un snapshot ausente permite fallback al banco vigente incluso cuando la sesión tenía referencia a snapshot. El cliente usa el hash guardado, sin recalcular/verificar contenido contra la sesión.
- El hash incluye metadatos de sesión (institución, SID, modo), por lo que dos aplicaciones de igual contenido pueden tener hashes distintos. Para comparar definiciones conviene distinguir hash de contenido y trazabilidad de instancia.
- Revisión experta y codificación no tienen una versión inmutable de contenido/rúbrica; `reviewId` reutiliza ítem/ciclo/módulo/correo y al guardar vuelve a escribir `createdAt`.
- Reportes metodológicos consultan revisiones/bancos actuales junto con el snapshot; la evidencia de validación histórica puede cambiar. La narrativa generada afirma “snapshot inmutable” incluso sin garantía suficiente.
- `normalizeLikert` pretende aceptar 0–3 y 1–4, pero los valores 1–3 son ambiguos y se aceptan primero como 1–4. No inferir la codificación histórica por valor aislado.
- Conteos por anonId representan identificadores de navegador/institución, no necesariamente personas únicas. El número de codificaciones tampoco equivale al número de estudiantes; doble codificación exige tratamiento explícito.

Los exportadores son heterogéneos: detalle de sesión ofrece JSON completo, snapshot y CSV de **metadatos sin respuestas**; dashboard produce matrices wide/long y diccionario desde banco base; reportes generan CSV/TXT e impresión. No existe un paquete uniforme que incluya respuestas + definición aplicada + escala/rúbrica + versión del cálculo + diccionario + faltantes. Las exportaciones individuales contienen `anonId`, `attemptId` y, en el detalle, `deviceId`; algunas exportaciones administrativas contienen correos de expertos/codificadores, que deben permanecer separadas de datos de participantes.

## 6. Anonimato y metodología

### 6.1. Estado real

No se solicitan nombres, correos ni UID de estudiantes en la UI raíz. Eso es positivo, pero no basta para demostrar anonimato no enlazable.

| Dato | Alcance actual | Consecuencia |
| --- | --- | --- |
| `anonId` | Se reutiliza dentro de una institución en el navegador; también se copia a clave de sesión | Enlace longitudinal pre/post y potencial enlace de otras respuestas futuras si se reutiliza la lógica. |
| `deviceId` | Persistente en el origen web, común entre instituciones | Correlación por dispositivo incluso entre instituciones en vistas con acceso global. |
| `attemptId` | Aleatorio por clic de envío | Identificador de intento útil, pero no es ID idempotente del documento en `addDoc`. |
| Tiempos, duración, salidas de pestaña | Por respuesta; kiosco activo por defecto al crear sesión | Identificadores indirectos y telemetría que requieren justificación y retención definida. |
| Respuestas abiertas | Instrumento y unidad | Pueden contener datos personales aunque las instrucciones lo prohíban. |
| `studentCode` Vite | Texto libre definido por docente/participante; guardado local/remoto | Puede ser seudónimo identificable; no hay mecanismo que garantice que no sea un nombre. |

No hay hoy un cruce programado entre `studentCode` de la unidad y `anonId` del instrumento, porque los módulos están separados. Unificar el origen vuelve más fácil reutilizar almacenamiento: la migración debe prohibir expresamente esa reutilización, no introducir un identificador común “por comodidad”.

Se propone que caracterización de estudiante y familia tengan documentos aleatorios independientes, sin `deviceId`, UID, perfil, seudónimo de intervención ni clave familiar compartida. Para pre/post debe resolverse primero si se necesitan muestras independientes o pares longitudinales. Si se autorizan pares, se debe describir como vinculación/pseudonimización controlada, establecer su alcance y evitar enlazarlo a la identidad de intervención. No alterar ni borrar silenciosamente los identificadores históricos para simular un anonimato que no existió.

### 6.2. Fuentes Word originales

Se abrieron ambos DOCX como paquetes OOXML en modo lectura, recorriendo todos los párrafos de `word/document.xml`, incluidas tablas y partes presentes de notas/pie. No se transcribieron preguntas al repositorio, no se creó un cuestionario digital y no se resume su contenido en este informe. No se hizo una validación visual de paginación en Microsoft Word.

| Fuente documental | Inventario estructural, sin síntesis de preguntas | SHA-256 del original |
| --- | --- | --- |
| `docs/encuestas/Encuesta diagnóstica estudiantes grado 5.docx` | 34.713 bytes; 139 párrafos del cuerpo; 22 tablas; numeración 1–25 y una entrada previa de participación; pie de autoría | `8342dfd60b3ef8694be5d4b532315c895c2e134ca4f72d80384576d9f1646e3b` |
| `docs/encuestas/Encuesta diagnostica familias grado quinto.docx` | 35.326 bytes; 144 párrafos del cuerpo; 21 tablas; numeración 1–25; pie de autoría | `cbcd8b66323172fb2cdc2181a9f3ee94e6ee3cf69897219d399bbc6f46d63388` |

Implicaciones de fidelidad para fases futuras, sin sustituir el texto original:

- Preservar literalmente títulos, instrucciones, enunciados, orden, alternativas y opciones de no respuesta; revisar también tablas y pies. Una extracción de párrafos no certifica por sí sola el diseño digital.
- Las instrucciones permiten omitir respuestas o retirarse. El instrumento raíz exige completar todo antes de enviar; **no se puede reutilizar esa validación sin cambios metodológicos autorizados**.
- La entrada de participación del documento estudiantil necesita un flujo definido para negativa/retiro, sin forzar a completar el resto ni registrar una respuesta sustantiva inexistente.
- Hay selección única, múltiple, campos complementarios y texto abierto. No reducir todas las respuestas a la escala CDEC de cuatro opciones ni tratar “no responder” como cero.
- Ambos documentos incluyen campo de código anónimo y fecha. Debe decidirse su implementación sin crear un enlace entre familias, estudiantes, pre/post e intervención.
- El documento estudiantil remite a una tarjeta separada para solicitar apoyo; no se encontró ese original en el repositorio. Mantener separado el eventual canal identificado de ayuda.
- No se encontró clave de puntuación, autorización para crear índices compuestos de estas encuestas ni instrucciones completas para resolver combinaciones de alternativas excluyentes con selección múltiple. Esas decisiones no se inventan durante digitalización.

### 6.3. Otras fuentes metodológicas disponibles

Se contrastaron README/CHANGELOG raíz; antecedentes `HEAD:CONTINUATION_PROMPT.md` y `HEAD:docs/QA_CHECKLIST.md`; `researchConfig.ts`, `ethics.ts`, `methodologyReport.ts`, `dilemmaRubric.ts`, bancos y metadata; README de la unidad; `docs/arquitectura.md`, `docs/datos-actividad4.md`, `docs/despliegue-apps-script.md`, `docs/guion-audio.md`, `Guion_Audio_Final_Actividad3.md`, `PROMPT_MAESTRO_CODEX.md`; datos de historia, audio y sesión tres.

El prompt maestro Vite se trató como antecedente del diseño, no como autorización actual para implementar. Sus instrucciones de mantener Vite/Apps Script/publicar por GitHub Pages son históricas y no reemplazan la dirección actual de una sola Next.js. No se encontró el workflow `.github/workflows/deploy-pages.yml` que anuncia su README.

No están disponibles `ANEXOS.docx`, la tarjeta de apoyo mencionada, un protocolo de retención/borrado, evidencia de aprobaciones institucionales firmadas ni una decisión documental definitiva sobre vinculación longitudinal. `ethics.ts` contiene modelos orientadores, no evidencia de consentimiento obtenido. Algunas confirmaciones éticas se inicializan en verdadero; un valor por defecto no prueba revisión humana.

## 7. Unidad didáctica: inventario y clasificación de migración

La experiencia incluye más que una portada y una historia: audio con dos voces y transcripción, ocho pantallas de recorrido estudiantil, tres momentos de decisión (4, 4 y 3 alternativas), perspectivas, apoyos adaptativos, reflexión, cierre, resumen docente local y recursos imprimibles distribuidos en tres sesiones. La sesión tres tiene un caso independiente, “El último cambio del mural”, para papel. **No es otra unidad digital implementada ni una sesión Firestore.**

El motor (`narrative.ts`) guarda decisión actual de cada etapa, apoyos y perspectivas únicas, reflexión, pantalla, avance y ajustes de lectura. No guarda todos los cambios de decisión, inicio/finalización remotos, revisión de contenido aplicada ni historial de eventos. La regla adaptativa usa número de ayudas, perspectivas y longitud de texto; no es un modelo de IA. La persistencia usa una sola clave `actividad3-progress-v2`, sin partición por institución, sesión o persona.

| Elemento real | Clasificación futura | Motivo y condiciones |
| --- | --- | --- |
| `src/data/story.ts` y `sessionThree.ts` | Migrar | Conservar narrativa, decisiones, consecuencias, preguntas y material impreso; revisión pedagógica de equivalencia. |
| `src/data/audioScript.ts`, ambos guiones Markdown | Migrar/adaptar documentación | Mantener texto y secciones; resolver duplicación de fuente editorial sin modificar contenido. |
| `src/lib/narrative.ts` y sus tests | Migrar/adaptar | Motor puro reutilizable; agregar contexto/versión e identidad de intervención según decisión, sin heredar anonId. |
| `App.tsx` | Adaptar | Componente cliente orquestador dentro de Next; separar shell de unidad y almacenamiento. Evitar inicialización divergente servidor/cliente por localStorage. |
| `DecisionPanel`, `SupportPanel`, `PerspectiveCards`, `ChatTranscript` | Migrar/adaptar | Mantener ramas convergentes, apoyos y semántica; aislar estilos y probar teclado. |
| `AudioGuide` | Adaptar | Sustituir `import.meta.env.BASE_URL`; preservar selector, transcripción, errores y controles personalizados. La documentación habla de controles nativos, pero el código usa controles propios sobre `<audio>`. |
| `AccessibilityBar`, `ProgressTracker`, `UiIcon` | Migrar/adaptar | Integrar tokens compartidos, foco, alto contraste y reduced motion; no exigir biblioteca de iconos nueva. |
| `StoryFigure`, `images.ts`, `public/images/img01.png`–`img10.png` | Migrar/adaptar | Mantener imágenes/alt; rutas con espacio de nombres, dimensiones y carga eficiente. Diez PNG suman aproximadamente 20,62 MB decimales; optimizar derivados preservando originales. |
| Dos MP3 de `public/audio/` | Migrar | Aproximadamente 10,06 MB decimales combinados; servir por demanda, conservar ambas voces y descargas. No requiere motor de audio adicional. |
| `OfflineResources`, `PrintableActivity`, `offlineResources.ts` y test | Migrar/adaptar | Biblioteca de tres sesiones, transcripción TXT y vistas de impresión HTML/carta. Preservar impresión con CSS aislado; no son PDFs estáticos ya generados. |
| `TeacherSummary`, `lib/csv.ts` y test | Adaptar | Aprovechar agregación local y eventual importador histórico, detrás de rol docente cuando muestre datos persistidos. Actualmente solo abre CSV proporcionado por quien usa el navegador; no consulta datos remotos públicos. |
| `src/lib/submit.ts` | Reemplazar transporte | Recibo verificable e idempotencia, Firestore mediante frontera de admisión; modo demostración explícito y aislado de investigación. |
| `apps-script/Code.gs` | Retirar del runtime final tras transición | Preservar como referencia mientras se verifica si existen Sheets históricos; no eliminar un sistema activo sin inventario. |
| `styles.css` | Adaptar | Extraer paleta, radios, espaciado, tipografía y estados. Selectores globales `body`, títulos, botones, impresión y `.app` colisionarían con Tailwind/layout raíz. |
| `main.tsx`, `index.html`, `vite.config.ts`, declaraciones Vite | Eliminar del runtime unificado | Next proporciona arranque/documento/rutas; retirar solo tras aceptación de equivalencia. |
| Lockfile npm, dependencias Vite y plugin React | No migrar al runtime Next | Vite no es necesario para servir la unidad. Vitest es candidato para tests puros, sujeto a compatibilidad con la raíz; no arrastrar React 19 ni actualizar Next como efecto incidental. |
| `dist`, `tsconfig.tsbuildinfo` | Excluir de fuentes de producto | Son artefactos generados; `dist` ya se ignora. No constituyen contenido de la unidad ni fuente científica. |
| Fuentes y animación | Adaptar sin nueva dependencia | Fuentes de sistema (`Trebuchet MS`, `Segoe UI`); transiciones/keyframes CSS. No hay archivos de fuentes ni motor externo de animación que migrar. |

Los materiales externos no cargan imágenes desde otra web; los assets educativos están disponibles localmente. El modo offline significa recursos descargables/impresos y progreso local, no una PWA que pueda abrirse desde cero sin conexión.

## 8. Auditoría UI/UX por rol

### 8.1. Administrador

Tiene acceso a instituciones, permisos, bancos, resultados y reportes, pero comparte el panel “docente” y una red de enlaces entre pantallas. Falta un layout persistente con contexto de institución y navegación por tareas. Operaciones de riesgo (editar permisos, sobrescribir IDs, importar banco) conviven con tareas frecuentes. Los nombres `role_grants`, `institutionId`, SID y hashes aparecen en interfaz.

Propuesta posterior: inicio administrativo centrado en instituciones, personas autorizadas, catálogo y supervisión; operaciones metodológicas/avanzadas agrupadas. Roles por institución deben decidirse antes de rediseñar permisos visuales. Los cambios de autorización requieren evidencia/auditoría, no solo una casilla.

### 8.2. Docente

Hay mejoras existentes que conservar: tarjetas principales, alistamiento, código/enlace con copia, conteos, cierre/reapertura y resultados. La creación todavía exige muchas opciones técnicas a la vez y la contraseña solo queda disponible en la tarjeta posterior a creación. La definición de formulario/modo/ciclo no impide combinaciones metodológicamente inesperadas. El detalle/exportación y análisis se dispersan en muchas rutas.

Propuesta posterior: flujo “elegir actividad → configurar grupo y aplicación → revisar → compartir”; opciones avanzadas desplegables; contexto de sesión con estado, acceso, respuestas, cierre y resultados. Mantener acceso a configuración científica para responsables, sin convertir umbrales/versiones en tareas cotidianas de todos los docentes.

### 8.3. Experto

Portal con pendientes, avance y guardar/continuar ya aporta una base. Debe conservarse como tarea específica, separada de aplicar actividades. Proteger propiedad de revisiones y distinguir versión del ítem, validación histórica y borrador nuevo. El progreso visual no compensa los permisos amplios de escritura actuales.

### 8.4. Estudiante en la raíz

Ventajas: sin cuenta, instrucciones de privacidad, tipografía/objetivos táctiles razonables, progreso, modo lectura y autosave. Fricciones: tres credenciales; redirección del usuario Google desde inicio; contraseña nuevamente en enlaces directos; listas largas (hasta 48 ítems y 18 textos); jerga “snapshot”, “offline”, CDEC/forma; botón de borrar progreso durante actividad; ninguna confirmación terminal duradera que cierre el envío. Los mensajes de éxito/error desaparecen después de segundos.

Los estados de sesión inválida/cerrada/bloqueada existen, pero la falla al cargar puede acabar como “sesión inválida”. El control ético se presenta al niño con vocabulario administrativo. El progreso inicial está fijado en `cdec` incluso si la sesión habilita solo dilemas. La pantalla puede quedar en una etapa vacía hasta que el participante elija otra.

Propuesta posterior: entrada única por código/enlace, instrucciones apropiadas al tipo de actividad, navegación por secciones manejables, confirmación persistente y mensajes que distingan guardado local, pendiente, enviado y rechazado. Para las encuestas permitir omisión/retiro según los Word; no convertir “progreso” en obligación de contestar.

### 8.5. Estudiante en la unidad

Es una referencia visual útil: paleta azul/violeta/verde, tarjetas, ilustraciones con contexto, pasos visibles, apoyos no punitivos, lectura ajustable y transcripción. Se inspeccionó la portada de escritorio. La CTA y el contenido pedagógico tienen jerarquía; debe conservarse sin imponer la portada ilustrada a tablas administrativas.

Riesgos: el código/seudónimo solo se exige al final; progreso único mezcla participantes de un mismo equipo; navegación por estado no integra atrás/adelante ni enlaces profundos; el cierre remoto no confirma guardado real. Recursos impresos, reinicio y vista docente necesitan un lugar claro en el shell futuro.

### 8.6. Familia

No existe flujo familiar independiente. `guardian23` de PCDE reservado no cubre el nuevo instrumento ni su población de grado quinto. Diseñar después un enlace directo y lenguaje sencillo para celular, sin cuenta, selector de rol ni opciones técnicas. Respetar literalidad y opcionalidad del documento original.

### 8.7. Accesibilidad, responsive y estados

| Área | Evidencia actual | Brecha a comprobar/corregir en fase autorizada |
| --- | --- | --- |
| Labels/errores | HomeAccess asocia `htmlFor/id` y `aria-invalid`; varios formularios raíz usan `Label` separado sin asociación | Asociar todos los controles, instrucciones/errores con `aria-describedby`, foco al error. |
| Navegación | Botones con foco visible; Vite tiene skip link, foco programático, fieldsets y `aria-current` | Root contiene enlaces envolviendo botones, controles interactivos anidados; falta patrón consistente de salto a contenido/foco. |
| Selección Likert | Root resalta botones por color/clase | Representar selección también semánticamente; comprobar lectores de pantalla y teclado. |
| Mensajes | Vite usa `role=status`/`aria-live` en varias vistas; root usa párrafos/badges temporales | Estado de envío persistente y anuncios accesibles; no confundir error de permisos con desconexión. |
| Movimiento | Vite respeta reduced motion en CSS y navegación; root hace scroll suave sin consultar preferencia | Unificar preferencia sin copiar CSS global. |
| Tamaño/responsive | Root grids responsive y controles con mínimo `min-h-11`; Vite breakpoints 1024/820/680/380 y ajustes de texto | Probar 320/390/768/1365 px, zoom 200%, tablas, audio, formularios largos y textos aumentados; no se certificaron estos escenarios. |
| Audio/contraste | Dos voces, transcripción, alt de imágenes, alto contraste Vite | Medición de contraste y prueba manual de controles personalizados; no declarar WCAG AA solo por CSS/README. |
| Gráficas/tablas | Recharts y tablas de datos; impresiones específicas Vite | Resumen textual, encabezados, desplazamiento manejable y orden de lectura. |

## 9. Diferencias con roadmap y documentación histórica

| Afirmación o expectativa | Implementación real / implicación |
| --- | --- |
| Segunda app en `ciudadania-digital/` | Está en `convivencia-digital/`; coincidencia verificada por contenido. Confirmar nombre definitivo, sin mover ahora. |
| Plataforma Next/TS/pnpm | Correcto para raíz; Vite usa React 19 y lockfile npm, y queda incluido accidentalmente en TypeScript raíz. |
| Acceso de participante por un código | Hoy requiere institución, sesión y contraseña; sesión corta solo se resuelve dentro de institución. |
| Datos anónimos sin identificadores indirectos innecesarios | Hoy `anonId` institucional y `deviceId` global permiten correlación; hay tiempos y salidas de pestaña. No hay vínculo explícito con cuenta estudiante, pero tampoco separación no enlazable. |
| Independencia entre pre/post/encuestas/intervención | Encuestas/intervención aún no integradas; pre/post sí se emparejan intencionalmente. El roadmap debe precisar si se prohíbe todo enlace entre mediciones o solo con una identidad. |
| Snapshots inmutables / reproducibilidad histórica | Existen copias y hashes, pero son sobrescribibles; analítica sigue usando bancos base y revisiones actuales. |
| Firebase como persistencia común | Solo raíz; unidad usa localStorage y Apps Script/Sheets opcional. |
| Una unidad existente | Una experiencia interactiva con recursos de tres sesiones, incluido un caso adicional impreso; conservarlo en el inventario. |
| Roles administrador/docente/estudiante/familia | Existe además experto; no hay cuenta/rol persistido de estudiante o familia. |
| `pnpm build` correcto en README/CHANGELOG/continuación histórica | Falla en el checkout auditado al validar Vite; la afirmación histórica no describe este árbol de trabajo. |
| QA checklist y workflow disponibles | Checklist eliminado previamente (consultable en HEAD); workflow Vite anunciado no está presente. |

## 10. Arquitectura objetivo propuesta — sin implementación

### 10.1. Una aplicación, módulos separados

Mantener la raíz Next.js/TypeScript/pnpm como único runtime y despliegue. Integrar la unidad como componentes React cliente bajo rutas Next, sin iframe, segunda web ni servidor Vite en producción. Mantener temporalmente los fuentes Vite como referencia hasta verificar equivalencia y decidir retiro.

```mermaid
flowchart TD
  P[Portal público por código o enlace] --> R[Resolución y admisión de sesión]
  R --> E[Encuestas independientes]
  R --> I[Instrumento pretest / postest]
  R --> U[Unidad didáctica]
  A[Google Auth y permisos por institución] --> D[Administración / docente / experto]
  D --> S[Sesiones y definiciones versionadas]
  S --> R
  E --> N[Respuestas sin identidad compartida]
  I --> N
  U --> X[Progreso de intervención separado]
  N --> O[Resultados por instrumento y versión]
  X --> T[Resultados de intervención]
```

La política pre/post aún debe decidirse: el bloque de respuestas no debe interpretarse como autorización para conservar el emparejamiento actual. No hay flecha entre progreso de intervención y respuestas anónimas.

Propuesta de organización gradual: módulos `sessions`, `instruments`, `characterization`, `didactic-units`, `results`, `access`; utilidades científicas puras fuera de componentes; componentes de UI/tokens comunes. Rutas públicas, privadas y de participación con layouts propios; preservar enlaces `/s/[instId]/[sid]` mediante un adaptador para sesiones existentes. La jerarquía exacta de carpetas puede decidirse al implementar, sin mover hoy todos los archivos.

### 10.2. Sesiones reutilizables con contratos distintos

Extender el concepto actual en lugar de forzar encuestas/unidades dentro de `payload.cdec` o PCDE. Un encabezado común puede contener `instId`, `sid`, tipo de actividad, referencia/versión de definición, estado, fechas y política de acceso. Los campos específicos del instrumento se mantienen en su configuración; encuestas y unidades tienen contratos diferentes.

Usar un discriminante de actividad explícito, con nombres a confirmar (los del roadmap son orientativos). En lectura histórica, un adaptador reconoce la sesión legacy por sus campos existentes; no asignar tipos nuevos a datos viejos mediante supuestos silenciosos. Separar “tipo de actividad” de `mode: pre|post` evita acoplar caracterización a comparación experimental.

Un código único sin institución exige resolver colisiones globalmente: proponer un registro de códigos/admisión controlado por servidor, creado atómicamente. No convertir todas las sesiones institucionales en una colección públicamente enumerable ni buscar en todas las instituciones desde el cliente. Los enlaces actuales continúan resolviendo el mismo SID.

### 10.3. Modelo de datos conceptual, conservador

| Dominio | Propuesta | Compatibilidad y privacidad |
| --- | --- | --- |
| Instituciones, grants | Mantener conceptos; valorar membresías con roles por institución | No cambiar identidades/grants históricos sin inventario y plan de transición. |
| Sesiones | Conservar `institutions/{instId}/sessions/{sid}`; agregar configuración tipada progresivamente | Separar datos públicos mínimos y metadatos privados; autorizar por institución en cada operación. |
| Definiciones | Versiones publicadas inmutables de instrumento/encuesta/unidad | Borrador editable separado; contenido, opciones, orden, escalas, recursos y rúbrica con versión; hash de contenido estable. |
| Respuestas legacy | Mantener `submissions` existente | Adaptador de lectura/exportación; no reasignar identidad ni recalcular datos guardados destructivamente. |
| Nuevas encuestas | Respuestas separadas por ámbito/tipo con contrato de claves permitido | ID aleatorio por respuesta, sesión y versión; sin UID/deviceId/studentCode ni unión estudiante-familia. Ruta física definitiva tras acordar consultas. |
| Intervención | Progreso/intentos en ámbito separado, con referencia a sesión y versión de unidad | Código de intervención o identidad solo según decisión metodológica; ninguna referencia a respuestas anónimas. |
| Resultados | Presentación global con proveedores por tipo y versión | No mezclar métricas de caracterización, escalas y decisiones pedagógicas; agregados sin eliminar respuestas originales. |

No hace falta un CMS genérico ahora: un registro tipado en código para unidades, más versiones publicadas y metadatos, permite comenzar con una unidad. Para encuestas basta una definición versionada fiel; no adaptar el editor de CDEC hasta saber qué propiedades no representa.

### 10.4. Frontera de confianza y recepción

Se propone una frontera mínima de servidor en Next para resolver códigos y admitir respuestas sin cuenta. Justificación: el cliente actual no puede mantener secretos ni garantizar contraseña, ética, snapshot, idempotencia y validación. No requiere trasladar automáticamente todas las lecturas/docentes a servidor; puede coexistir con SDK web y reglas corregidas para operaciones autenticadas.

El servidor validaría tipo/versión/ítems/límites, estado de sesión, política ética, recibo de intento y permisos institucionales. Si se usa Admin SDK, sus operaciones deben implementar autorización explícita porque no quedan protegidas por reglas cliente. La admisión de participantes no debe vincularse a una sesión Google de administrador.

El recibo de reintento debe estar limitado a una respuesta/actividad, sin identidad compartida entre módulos. Definir qué significa “una respuesta”: en anonimato sin cuenta no se puede garantizar una persona única solo con bloqueo del navegador. No inventar una garantía de deduplicación por persona ni introducir huellas digitales.

La persistencia local requiere esquema/versionado, expiración, limpieza por actividad, recuperación y manejo de equipos compartidos. Para el origen antiguo de Vite, el navegador no permite asumir que localStorage aparecerá en el origen Next. Debe decidirse si se preserva únicamente el progreso futuro o se habilita una transición explícita de borradores.

### 10.5. Reproducibilidad y experiencia común

Las definiciones publicadas serán de solo creación; una edición genera otra versión. Sesión y versión se fijan atómicamente. Analítica utiliza la definición aplicada y el algoritmo/rúbrica versionados; si falta evidencia histórica, reporta limitación y no simula un snapshot original.

Extraer de Vite tokens de color, tipografía, espaciado, tarjetas, botones, estados, foco y reduced motion, manteniendo la densidad adecuada para tablas administrativas. Evitar importar `styles.css` completo a `globals.css`; usar estilos de unidad acotados y rutas de assets como `/units/<slug>/...`. Audio, impresión y componentes interactivos necesitan límites cliente explícitos; el catálogo puede renderizarse en servidor. La migración no necesita subir React/Next conjuntamente como requisito implícito.

## 11. Secuencia futura y criterios de aceptación

Este es un plan para revisar, **no una autorización de ejecución**. Se recomienda tratar los bloqueos P0 antes de ampliar la recolección, aunque el roadmap sitúe una auditoría final de seguridad en Fase 6. Una corrección acotada de fundaciones podría aprobarse como primer trabajo de Fase 2, sin adelantar encuestas ni migración.

| Paso futuro | Trabajo delimitado | Criterio para avanzar |
| --- | --- | --- |
| Decisiones previas | Resolver identidad, pre/post, origen de datos, ruta Vite y documentos faltantes | Acuerdos metodológicos explícitos y entorno de pruebas definido. |
| Fundaciones / Fase 2 | Build/lint reproducibles; recepción fiable; permisos y privacidad; navegación y tokens | Tests de reglas/recepción, separación institucional y no identificación; flujo legacy preservado; sin encuesta nueva. |
| Encuesta estudiante / Fase 3 | Digitalización literal y revisión documental | Cada elemento trazado al Word/hash, omisión/retiro correctos, versión congelada, exportación fiel. |
| Encuesta familia / Fase 4 | Reutilizar infraestructura, definición independiente | Flujo móvil sin cuenta, sin unión automática con estudiante, misma fidelidad documental. |
| Unidad / Fase 5 | Registro de unidades y adaptación de la experiencia inventariada | Ramas, audio, transcripción, apoyos, impresión y tres sesiones materiales conservados; recibos reales; identidad separada. |
| Fases 6–8 | Auditorías finales de privacidad, UX, datos y preparación operativa | Evidencias reproducibles, migración/rollback ensayados, protocolos de operación y límites resueltos. |

Para migración futura de datos: inventariar primero sesiones/respuestas/snapshots y, si existe, Sheets; respaldar con acceso restringido; detectar versiones/duplicados sin alterar originales; ejecutar conversión solo en staging; cotejar conteos, contenido, hashes y resultados; corte controlado por tipo de actividad; conservar rollback de código y rutas legacy. Las escrituras nuevas no se duplicarán en ambos backends como estrategia permanente. No se realizó exportación o copia de datos reales durante esta auditoría.

Pruebas que la implementación posterior deberá cubrir:

- Matriz de roles/instituciones en emulador: acceso denegado entre instituciones, propietario de revisión, alta segura de expertos, documentos públicos sin administración/PII, ausencia de collection-group abierto a docentes no autorizados.
- Recepción: válido, inválido, cerrado, pendiente ético, tardío, código erróneo, sesión Google administrativa presente, doble clic, reintento, pestañas concurrentes y confirmación perdida.
- Historia: definición modificada después de aplicación no cambia ni respuestas ni cálculo; fallback legacy explícito; importación preserva datos originales; exportación reproduce opciones, orden y faltantes.
- Privacidad: no UID/deviceId/perfil en encuestas; no enlace familia-estudiante-intervención; inspección de persistencia local y logs, retención y limpieza entre participantes.
- UX: recorrido por rol, móvil/teclado/lector, errores y foco; transcripción sin audio, recursos de tres sesiones e impresión; no calificación moral automática.

## 12. Validaciones ejecutadas

Entorno: Windows/PowerShell, Node `v22.19.0`. Raíz declara y ejecuta pnpm `9.0.0`. En la copia temporal de Vite, fuera del ámbito de ese `packageManager`, Volta ejecutó pnpm `10.28.1`; se registra para no presentar las dos validaciones como entorno idéntico.

| Aplicación / comando | Resultado observado | Clasificación |
| --- | --- | --- |
| Raíz `pnpm lint` con `CI=1` y entrada vacía | Exit 1: Next pide configurar ESLint (Strict/Base/Cancel); no existe configuración local | Bloqueo preexistente; no se seleccionó opción ni generó configuración. |
| Raíz `pnpm typecheck` | No existe script; se inspeccionó `package.json` | Se usó equivalente directo a continuación. |
| Raíz `pnpm exec tsc --noEmit --incremental false` | Exit 1: nueve errores en Vite: `ImportMeta.env`, módulos `vitest`, `vite`, plugin React | Preexistente en este checkout; inclusión global en `tsconfig.json`, dependencias Vite ausentes. |
| Diagnóstico limitado a `src` raíz, `pnpm exec tsc --project <config-temporal> --noEmit` | Exit 0 al usar `extends` del tsconfig raíz, include de `src` y typeRoots raíz | Comprueba tipos del código raíz aislado; no sustituye el check original ni certifica build. El primer ensayo temporal no resolvía tipos Node; se ajustó solo esa configuración temporal. |
| Raíz `pnpm test` | No existe script ni suite de tests raíz | No se presentó el smoke como test unitario. |
| Raíz `pnpm build` | Compila bundle; falla en validación TypeScript de `convivencia-digital/src/components/AudioGuide.tsx:40`, `ImportMeta.env` | Preexistente; no se excluyeron archivos ni desactivaron comprobaciones para hacerlo pasar. |
| Raíz `pnpm qa:routes`, servidor dev local `127.0.0.1:3100`, timeout 60 s | Exit 0, 18/18 rutas HTTP 200 | No comprueba login, Firestore, permisos ni envío. Sin `QA_INST_ID/QA_SID`, no cubre rutas de sesión reales. |
| Vite `pnpm --dir convivencia-digital typecheck/test/build` | No pudieron ejecutar `tsc`/`vitest`: no hay `node_modules` local | Dependencias ausentes previamente; se validó después en copia temporal. |
| Vite copia temporal: `pnpm import` → `pnpm install --frozen-lockfile` | Correcto, partiendo del `package-lock.json` original; sin lockfile nuevo en repo | Solo preparación temporal; pnpm avisó que omitía script de instalación de esbuild. Los comandos posteriores funcionaron. |
| Vite copia temporal: `pnpm --dir <copia> typecheck` | Exit 0 | TypeScript correcto con dependencias. |
| Vite copia temporal: `pnpm --dir <copia> test` | Exit 0; 3 archivos, **21 tests** aprobados | Narrativa, CSV y recursos offline; no prueban Apps Script, Firebase, accesibilidad completa ni persistencia remota. |
| Vite copia temporal: `pnpm --dir <copia> build` | Exit 0; 49 módulos; JS 334,58 kB / gzip 100,46 kB; CSS 44,04 kB / gzip 9,46 kB | Los PNG/MP3 se suman por separado; tamaños no son una medición de experiencia en red escolar. |
| Vite lint | No existe script/configuración lint | Ausencia documentada; no se añadió uno. |
| SDK Firebase local, proyecto ficticio `demo-platform-audit`, red deshabilitada | `addDoc({payload:{pcde:undefined}})` rechaza `invalid-argument` | Reproducción de validación cliente; no escribió ni consultó documentos reales. |
| Integridad documental/bancos | SHA-256 de ambos DOCX registrados; tres hashes JSON coinciden con metadata | No modifica documentos; hash no reemplaza revisión metodológica. |
| Portadas en Chrome headless | Inspección de escritorio de raíz y build Vite temporal | Revisión visual limitada; no hubo sesión autenticada ni aplicación de instrumentos reales. |

`qa-routes.mjs` considera éxito cualquier estado entre 200 y 499: podría aceptar un 404. En esta ejecución todos fueron 200, pero debe endurecerse posteriormente. Solo cubre 18 de las 25 rutas presentes; no cubre operaciones, reportes, expert-progress, análisis por ítems/PCDE ni rutas dinámicas sin configuración. Tampoco realiza acciones en cliente.

No se ejecutaron pruebas contra Firebase real, compilación de reglas en emulador, Apps Script desplegado, restauración de backups ni comparación de respuestas históricas por falta de configuración/evidencia local suficiente. No se autenticó ninguna cuenta ni se sembraron datos ficticios en producción.

**Atribución de errores:** todos los fallos funcionales y de build/lint descritos pertenecen al estado recibido; el único entregable añadido es Markdown. No se realizó ningún refactor para cambiar los resultados. Los artefactos de build/dev y las copias de validación son temporales/generados; no se alteraron archivos fuente de las aplicaciones.

## 13. Decisiones que deben revisarse con la dirección del proyecto

1. **Ruta e inventario:** confirmar que `convivencia-digital/` es la referencia definitiva y si el nombre deseado futuro es otro. Confirmar existencia de otros originales metodológicos fuera del checkout.
2. **Pre/post:** decidir si la comparación será de grupos independientes o longitudinal vinculada. El código y la continuación histórica favorecen emparejar; el roadmap exige evitar identificadores indirectos innecesarios. Precisar el alcance, sin borrar historia ni perpetuar un vínculo oculto.
3. **Intervención:** definir si necesita estudiante identificado, código gestionado por docente o solo intento de sesión; quién puede identificar el código, cómo se retoma progreso y cómo se opera en dispositivos compartidos.
4. **Encuestas:** confirmar el tratamiento del código/fecha originales, omisión, negativa, retiro y selecciones excluyentes; aportar la tarjeta separada de apoyo cuando corresponda. El código de familia no debe convertirse por defecto en clave de unión con el estudiante.
5. **Instrumento científico:** confirmar fuente `ANEXOS.docx`, formas/ciclos, escala histórica y política de comparabilidad entre versiones dinámicas. No usar los nuevos Word como reemplazo de CDEC/PCDE.
6. **Permisos:** definir rol por institución, quién publica versiones/cambia umbrales, propiedad de revisiones y alcance de resultados entre docentes de la misma institución.
7. **Datos existentes:** confirmar si existen respuestas productivas en Firestore/Sheets, cuáles despliegues están activos y qué pérdidas/interrupciones serían inaceptables. Sin esa evidencia no prometer una migración de históricos completa.
8. **Retención y publicación:** acordar limpieza de borradores, colas y datos, acceso a respuestas abiertas, exportaciones y tratamiento de grupos pequeños. Revisar si tiempos/kiosco son necesarios; no conservarlos solo porque el modelo ya los incluye.
9. **Siguiente trabajo autorizado:** priorizar recepción, reglas, privacidad, reproducibilidad y aislamiento de proyectos dentro de una fase acotada antes de extender UI y recolección.

La Fase 1 concluye con este diagnóstico y propuesta. **No se ha iniciado la Fase 2.**
