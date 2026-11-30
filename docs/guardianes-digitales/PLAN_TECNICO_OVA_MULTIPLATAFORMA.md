# Plan técnico de evolución multiplataforma — Guardianes Digitales

Actualización: 23 de noviembre de 2026 · Continuación autorizada hasta Fase 8. Fases 2, 3, 4 y 7 implementadas y verificadas en web/local, con aceptación física PWA pendiente. Instalador Windows generado, instalado y probado localmente; APK Android generado y verificado. Cierre integral de Fase 8 pendiente de validaciones físicas y configuración de distribución. Estado vigente en 12.4–12.5, 14 y 16.

Base: rama local `main`, commit inicial `89841dd8f5eeff662fd74d4297b6de9ff54ef612`, aplicación `1.17.0`. La Fase 0 modificó únicamente este documento. La autorización F1 permite trabajar en la rama actual y sustituye la propuesta de crear otra rama. La autorización posterior del usuario amplía el trabajo hasta Fase 8, sin pedir confirmación entre fases. Se conservan los cambios locales previos. No se hicieron commits, push, despliegues, migraciones remotas ni cambios de credenciales. Este documento describe comprobaciones locales y no certifica el estado desplegado.

**Aclaración vigente del usuario:** se conservará el nombre de usuario del demo como funciona actualmente. Esta instrucción expresa del 12 de noviembre prevalece sobre «nombre no obligatorio» del texto maestro. El nombre seguirá personalizando la experiencia; la futura identidad anónima de Firebase será técnica, invisible e independiente del nombre.

## 1. Resumen ejecutivo

Se propone conservar la plataforma de investigación Next.js y su OVA integrado, y añadir un punto de entrada independiente para la demostración de Guardianes Digitales. Ambas experiencias compartirán contenidos, componentes educativos y reglas de juego. El instrumento tendrá su PWA; el demo tendrá web propia, PWA, instalador Windows y APK Android.

El OVA conserva seis misiones, 42 momentos, doce desafíos propios, dos voces, Bit, ajustes DUA, bitácoras, gran final y exploración libre. La entrada independiente comparte ese juego y mantiene el nombre obligatorio. Ahora añade sesiones IndexedDB, archivo de aventuras al reiniciar, cola transaccional, sincronización anónima separada y exportación local JSON, Excel y PDF. La demo integrada del portal conserva su almacenamiento previo; la migración durable se realiza en la entrada independiente y en su propio origen.

Se han implementado dos manifiestos y Service Workers distintos. La demo prepara y verifica todo el artefacto antes de indicar disponibilidad offline. El instrumento guarda únicamente una página pública de falta de conexión y su icono; nunca guarda respuestas ni páginas autenticadas en CacheStorage. Deben alojarse en **orígenes diferentes**: ambos SW usan ámbito raíz y no deben instalarse juntos en el mismo origen.

Las seis actividades aprobadas se incorporan sin cambiar contenido pedagógico, puntuaciones ni datos de investigación. Interland es una invitación adicional tras el reconocimiento final, independiente de S06. Los instaladores Windows y Android de pruebas están generados: Windows se instaló y ejecutó localmente; el APK tiene firma de pruebas e integridad verificadas. Las herramientas de compilación están disponibles. No se declara completada la aceptación en teléfono, VM limpia ni la entrega integral de Fase 8. La evidencia de instaladores se registra en la sección 12.5.

Las cifras de F0/F1 que siguen son evidencia histórica de esas fases. El estado y las pruebas nuevas se reúnen en 12.4; los diseños formulados en futuro en las secciones anteriores se concretan allí y no significan activación de producción. No hubo publicación, envío de datos reales ni rotación de credenciales.

## 2. Estado real del proyecto

### 2.1. Convenciones de evidencia

- **Código:** inspección de archivos existentes; no demuestra funcionamiento en un dispositivo.
- **Prueba F0:** comprobación ejecutada durante esta auditoría, con resultado indicado.
- **Prueba F1:** comprobación ejecutada sobre los cambios de separación arquitectónica; detalle y límites en la sección 12.3.
- **Histórico:** resultado referido por un informe previo; no repetido en esta fase.
- **Propuesto:** diseño para una fase posterior; no implementado.
- **Pendiente:** requiere implementación, prueba o decisión externa.

Se leyeron [la hoja de ruta vigente](../master-platform-roadmap.md), [el último informe de exploración libre](QA_MODO_REVISOR_2026-11-06.md), [privacidad y modelo de datos](../data-model-and-privacy.md), `AGENTS.md` y los adjuntos del usuario. El tercer adjunto autorizaba F1 y pedía detenerse antes de F2; la instrucción posterior autoriza continuar hasta F8 y sustituye ese límite. Se conserva el requisito de acceso para instalar la PWA y descargar EXE/APK cuando existan artefactos verificados. La guía académica local se consultó sin editarla.

### 2.2. Tecnologías y configuración

| Elemento | Evidencia local | Consecuencia |
|---|---|---|
| Next.js App Router | `package.json`: `^14.2.0`; instalado: `14.2.35`; `src/app/` | Plataforma con rutas web y API de servidor; no es un paquete estático completo |
| React / TypeScript | React instalado `18.3.1`; TypeScript instalado `5.9.3` | Componentes y contratos compartibles; comprobar versiones al fijar compilación reproducible |
| Firebase cliente / Admin | Cliente instalado `10.14.1`; Admin `13.10.0` | SDK web para autenticación/lectura docente y servidor privilegiado para participación |
| Estilo y gráficos | Tailwind, CSS del OVA, `lucide-react`, WebP/SVG locales | Iconos demo derivados de Bit y un icono distinto para el instrumento; arte original conservado |
| Utilidades actuales | Recharts, QR, ZIP propio, HTML imprimible; Dexie 4.4.7, ExcelJS 4.4.0, pdf-lib 1.17.1 y fontkit 1.1.1 | Persistencia y exportación implementadas para la entrada independiente |
| Pruebas | Vitest `2.1.9`, Playwright `1.51.0`, emuladores Firebase y fake-indexeddb 6.2.8 | Regresión ampliada a demo independiente, PWA, exportaciones y enlaces; ver 12.4 |
| Gestor y entorno | `packageManager` declara pnpm `9.0.0`; CLI actual informa `10.28.1`; Node `22.20.0`, Windows y Java `22` | Registrar esta diferencia al reproducir; no es una matriz nativa certificada |
| Configuración Next | Configuración principal conserva Strict Mode y `distDir`; solo el demo usa `output: 'export'` | Dos compilaciones, manifiestos y Service Workers independientes |
| Configuración Firebase | `firebase.json`: Auth local 9099 y Firestore local 8080 | Pruebas futuras exclusivamente en proyecto `demo-*` y emuladores |
| Nativo | CLI Tauri 2.12.4, Capacitor 8.6.2, Rust 1.100.0, MSVC/Windows SDK y Android SDK36 disponibles; WebView2 presente | EXE instalado y probado localmente; APK debug verificado; teléfono y VM limpia pendientes |

Las versiones instaladas se leyeron de `node_modules`; los rangos declarados no se presentan como versiones exactas. Vite se usa en pruebas. F1 conservó dependencias y lockfile; F2–F6 añadieron las bibliotecas indicadas con versiones JS fijadas. Cargo.lock fija la resolución Rust, con Tauri 2.12.5 y plugins dialog 2.8.4, fs 2.7.1 y opener 2.7.3; `rust-toolchain.toml` fija Rust 1.100.0 y el comando de compilación exige `--locked`. La entrada independiente reutiliza Next, React y Tailwind del repositorio.

### 2.3. Misiones y experiencia educativa

`src/lib/ova/catalog.ts` construye el catálogo a partir de `docs/GUARDIANES_DIGITALES_CODEX_JUEGO_OVA/OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json`. Los títulos coinciden con los seis del encargo:

| ID | Título comprobado | Territorio | Momentos |
|---|---|---|---|
| S01 | Antes de compartir pienso y pregunto | Galería del Respeto | 7 |
| S02 | No soy solo espectador | Plaza de las Voces | 7 |
| S03 | Detectives digitales | Observatorio de Pistas | 7 |
| S04 | Activa tu ALERTA digital | Fortaleza de los Datos | 7 |
| S05 | Repara y reconstruye el puente digital | Puente del Encuentro | 7 |
| S06 | Consejo digital en acción | Consejo de la Ciudad | 7 |

La prueba `tests/ova.test.ts` confirmó seis misiones, 42 momentos, sus ramas y 132 identificadores del catálogo de recursos. Estos 132 identificadores no equivalen a 132 archivos finales distintos. `canon.ts` conserva un mapeo editorial de nombres de personajes ya existente; no se propone reformular relatos, decisiones ni identificadores.

| Capacidad existente | Evidencia de código | Límite actual |
|---|---|---|
| Inicio con nombre de usuario | `OvaHome.tsx`, `useOvaGame.ts`, `preferences.ts` | Nombre de 2–32 caracteres, normalizado, separado del guardado educativo; se conserva por instrucción expresa |
| Mapa, biblioteca y siete pasos | `OvaWorld.tsx`, `OvaMissionAccess.tsx`, `OvaPlayer.tsx` | Reutilizar con los bloqueos de investigación intactos |
| Talleres, decisiones y creación | `OvaMoment.tsx`, `OvaWorkshop.tsx`, `OvaProduct.tsx`, `workshops.ts`, `games.ts` | Las respuestas y mecánicas ya tienen validadores; no sustituirlas |
| Doce desafíos y puntos recreativos | `OvaChallenges.tsx`, `OvaBonusBoard.tsx`, `challenges.ts`, `bonusChallenges.ts` | Puntuación separada de evaluación ética y del pre/post |
| Ayuda contextual y tutorial | `OvaBit.tsx`, `OvaReviewerGuide.tsx`, `bitSupport.ts`, `bitGuidance.ts` | Una expectativa unitaria de redacción está desactualizada o debe revisarse editorialmente |
| Exploración libre | Estados de revisión en `OvaPlayer.tsx` | Solo demo admitido; respuestas e intentos en memoria, descartados al salir; no completan la partida guardada |
| Gran final y repetición | `OvaGrandFinal.tsx`, `grandFinalUnlocked` en `gameState.ts` | Se activa por las seis misiones; revisor tiene vista previa diferenciada |
| Voces y lectura | `OvaNarration.tsx`, `audio.ts`, `reading.ts` | Narraciones de apertura/caso; no se afirma que todos los controles tengan locución |
| Ajustes y pantalla completa | `OvaSettings.tsx`, `OvaGameShell.tsx`, `preferences.ts` | APIs del navegador, requieren adaptación/prueba en WebView |
| Orientación | `OvaOrientationGate.tsx` | Horizontal obligatorio en táctiles de hasta 1024 px; decisión previa a conservar y validar en accesibilidad |
| Historial y Atrás | `useAdventureHistory.ts` | Usa hash y `popstate`; recarga vuelve al mapa conservando avance; Android requiere integración |
| Bitácora y materiales | `journal.ts`, `studentNotebooks.ts`, `OvaPrint.tsx` | HTML, impresión y ZIP actuales no equivalen a exportación completa XLSX/PDF/JSON del demo |

## 3. Arquitectura actual

### 3.1. Rutas y responsabilidades

| Dominio | Rutas existentes relevantes | Implementación / persistencia |
|---|---|---|
| Portal | `/`, `/inicio`, `/participar` | `src/app/page.tsx`, acceso por código y navegación institucional |
| Pretest/postest vigente | `/investigacion/[code]`, `/admin/research` | `src/server/research.ts`; API `/api/participation/research`, `/api/research`; borrador local y recepción transaccional |
| Instrumentos históricos | `/s`, `/s/[instId]/[sid]` | Flujos/versiones y contratos históricos a conservar |
| Encuestas | `/encuesta/[code]`, `/encuesta-familias/[code]`, paneles docentes | `SurveyRunner.tsx`, `src/server/surveys.ts` y API de participación |
| Unidades históricas | `/unidad/[code]` | `src/modules/units/`, `src/server/units.ts`; fuera del nuevo empaquetado demo |
| Demo OVA integrado | `/ova` | `OvaPlayer` sin código selecciona `OvaDemoPlayer`, con navegación del portal |
| Demo independiente F1 | `/` en el origen del demo | `apps/guardianes-demo/app/page.tsx` renderiza `OvaDemoPlayer` con navegación independiente |
| OVA de aula | `/ova/[code]` | Mismo jugador con código; API `/api/ova/play` y Firebase Admin |
| Administración OVA | `/admin/ova`, `/admin/ova/proyeccion` | `OvaAdmin.tsx`, `OvaLeaderboard.tsx`, `OvaProjection.tsx`, API `/api/ova/admin` |
| Impresos OVA | `/ova/imprimir/[id]` | `OvaPrint.tsx`; rutas de impresión separadas del jugador |

El layout raíz de investigación contiene la navegación del portal. La clase del shell OVA adapta la presentación. `OvaHome.tsx` y `OvaOrientationGate.tsx` usan `OvaPortalLink`: conserva el retorno al portal en las rutas existentes y se omite en la entrada independiente. El layout propio del demo conserva estilos y salto al contenido sin cargar el portal ni su Auth.

```mermaid
flowchart TD
  Portal[Portal Next.js] --> Instrumento[Instrumentos y encuestas]
  Portal --> Aula[OVA con código]
  Portal --> Demo[OVA demo /ova]
  Independiente[Entrada Next estática] --> DemoCompartido[OvaDemoPlayer compartido]
  Demo --> DemoCompartido
  Instrumento --> API[API Next.js y Firebase Admin]
  Aula --> API
  API --> Datos[Firestore de investigación y aula]
  Docente[Autenticación Google y roles] --> Panel[Panel docente]
  Panel --> API
  Panel --> Datos
  Aula --> Privado[localStorage cifrado y cola de checkpoints]
  DemoCompartido --> Local[localStorage demo por origen]
  DemoCompartido --> Revision[Exploración libre en memoria]
```

### 3.2. Dependencias entre investigación, OVA y Firebase

`src/lib/firebase.ts` inicializa la app Firebase cliente compartida. En F1 utiliza `firebaseAppForName` de `src/lib/firebaseApps.ts` para encontrar exactamente `[DEFAULT]`, en lugar de tomar la primera app registrada. Se conservan configuración, Auth, Firestore y conexiones de emuladores. No se crea una app demo ni se habilita Auth anónima. `src/components/auth.tsx` utiliza Google y `role_grants`; `src/server/authorization.ts` verifica token, correo verificado y ámbito institucional. El alumnado entra por contratos de participación y tokens del servidor, no por una cuenta Google.

`src/server/firebaseAdmin.ts`, `tokens.ts`, `authorization.ts`, contratos, códigos y límites de admisión forman infraestructura sensible compartida. La API OVA declara `runtime = 'nodejs'`; administra admisión, recuperación, checkpoints y desafíos. Firebase Admin no depende de las reglas cliente para autorizar sus escrituras: los controles de servidor deben conservarse además de las reglas.

| Colecciones observadas | Uso que debe conservarse |
|---|---|
| `role_grants`, `institutions`, `access_codes` | Roles, instituciones y resolución de accesos |
| `institutions/{inst}/research_sessions/{sid}` y `responses`, `audit_events`, `codings`, `exclusions` | Aplicación y análisis de pre/post |
| `institutions/{inst}/research_codes`, `research_claims`, `research_instruments/{version}` | Códigos, alcance, reclamaciones y versión aplicada |
| `institutions/{inst}/survey_sessions/{sid}/responses` | Encuestas independientes |
| `institutions/{inst}/sessions`, `submissions`, snapshots y codificaciones | Instrumentos históricos |
| `institutions/{inst}/unit_sessions/{sid}/runs` | Unidades históricas |
| `institutions/{inst}/ova_sessions/{sid}/runs/{participantId}` | Avance del OVA de aula |
| `.../runs/{participantId}/mission_checkpoints/{missionId}` | Cierres de misión idempotentes |
| `.../runs/{participantId}/challenge_results/{id}` | Puntos por ciclo y versión |
| `.../ova_sessions/{sid}/recovery_keys/{hash}`, `ova_recovery_limits` | Recuperación y límites de acceso |

La demo actual no utiliza estas colecciones. No se encontró colección ni autenticación Firebase anónima del demo. `firestore.rules` permite lecturas docentes según rol e institución, deniega escrituras cliente en los dominios de participación y no concede acceso a rutas demo inexistentes. No se consultaron reglas publicadas, cuentas, datos, cuotas ni configuración remota.

### 3.3. Almacenamiento actual

La descripción siguiente corresponde al adaptador integrado, que se conserva. La entrada independiente usa desde F2 una sesión IndexedDB que envuelve GameSave, con ID, versiones, revisiones, nombre y cola propios; añade un sincronizador separado sin alterar `sync()` del aula. Detalle en 12.4.

`src/lib/ova/localStore.ts` guarda el demo bajo `ova-demo-v7`; lee también `ova-demo-v2` y `sessionStorage` de `ova-demo-v1`. `GameSave` contiene esquema 7, progreso, revisión, pendientes, fecha, desafíos y estado del final. No contiene todavía un identificador estable de sesión demo, plataforma, versión de aplicación o propietario Firebase. El perfil y ajustes se guardan aparte; el nombre no es una contraseña ni una clave de recuperación entre dispositivos.

La partida real usa `privateStore`: AES-GCM, clave derivada del código privado y ámbito del aula, cola de escrituras y copia de conflicto. En F1 `useOvaGame.ts` conserva su interfaz e inyecta el transporte `/api/ova/play` en `useOvaController.ts`, que mantiene tokens en memoria y concilia revisiones. La función `sync()` sale inmediatamente en demo; tampoco crea checkpoints remotos del demo. Los reintentos actuales de aula reaccionan a eventos y hacen un reintento acotado tras `online`; no constituyen el motor requerido para la nueva sincronización demo.

Los instrumentos y encuestas tienen sus propios borradores, recibos y claves de almacenamiento. No se plantea trasladarlos a IndexedDB ni cambiar sus contratos como parte de esta evolución.

## 4. Hallazgos de auditoría

Hallazgos originales de F0: la tabla conserva su evidencia inicial. Las resoluciones F1 están en 12.3 y la implementación posterior en 12.4 y 14; no deben interpretarse las ausencias originales como el estado actual.

| ID | Importancia | Hallazgo y evidencia | Acción prevista |
|---|---|---|---|
| H01 | Alta | El juego compartido ya existe y la progresión tiene validación (`catalog.ts`, `progress.ts`, `gameState.ts`) | Extraer límites de servicios, conservar contenido y controles |
| H02 | Alta | Demo persistente pero sin outbox, Auth anónima ni sincronización (`useOvaGame.ts`) | Añadir repositorio demo transaccional y sincronizador independiente |
| H03 | Alta | No hay manifiesto/SW; audio usa `preload="none"` | Preparar recursos explícitamente; no confiar en caché HTTP incidental |
| H04 | Alta | Next incluye APIs Node, middleware y rutas dinámicas | No activar exportación estática en toda la plataforma; crear entrada demo acotada |
| H05 | Alta | `getApps()[0]` en Firebase selecciona la primera app registrada | Evitar que una app demo nombrada sea tomada como app de investigación; probar orden de inicialización |
| H06 | Media | El nombre demo es obligatorio y local (`enterDemo`, `OvaHome`) | Conservarlo por aclaración del usuario; separar nombre e identidad técnica |
| H07 | Alta | Solo hay exportación parcial HTML/impresión; JSON/CSV administrativos dependen de datos docentes | Generar formatos completos desde el almacén local del demo |
| H08 | Media | Revisor mantiene estado efímero y guía propia | Preservar su aislamiento; no registrar revisiones como completados ni puntos |
| H09 | Media | 154 archivos en `public/ova`, 20.723.564 bytes; 24 audios locales | Empaquetar manifiesto de recursos y verificar variantes, voces y rutas |
| H10 | Alta para reproducibilidad | Cuatro Markdown no coinciden byte a byte con el catálogo | Los hashes coinciden al normalizar CRLF a LF en memoria; fijar política reproducible con autorización, sin editar contenido pedagógico |
| H11 | Media | Una prueba de Bit espera «4 tarjetas» y el código devuelve una ayuda contextual sobre «Pausa» | Revisar contrato esperado y actualizar prueba o texto con fundamento; no ocultar el fallo |
| H12 | Alta para entrega nativa | No se localizaron Rust/Cargo/ADB/Gradle en PATH ni Android SDK/Studio en ubicaciones comprobadas | Preparar entorno y compilar prototipos antes de prometer EXE/APK |
| H13 | Alta | Pendientes históricos de credenciales documentados | Mantener seguimiento; ninguna rotación o publicación implícita |

La tabla anterior conserva los hallazgos de F0. Su suite ejecutó 120 casos: **118 aprobados, 2 fallidos** en 18 archivos. Los fallos fueron H10 y H11. La auditoría adicional recorrió los 87 registros de `media.generated.json`: no faltaban archivos y cuatro diferían por finales de línea. Las 36 variantes de `art.v14.json` coincidían en bytes y SHA-256.

**Resolución F1:** H04 queda comprobado con una exportación Next separada y H05 se corrige seleccionando Firebase por nombre exacto, con dos pruebas de ambos órdenes de inicialización. H10 se resuelve fijando `/public/ova/assets/**/*.md text eol=lf` en `.gitattributes` y normalizando únicamente los cuatro Markdown: sus textos y los hashes esperados no se modifican. H11 era una expectativa obsoleta: el taller orienta a la primera tarjeta pendiente («Pausa»), después a la siguiente y finalmente a la reflexión. La prueba ahora comprueba el contador contextual, las acciones y sus destinos; no cambia el mensaje de Bit ni la lógica pedagógica. La suite completa queda en **123/123**. Los demás hallazgos de capacidades futuras permanecen abiertos.

## 5. Riesgos y medidas preventivas

| Riesgo | Medida y condición de aceptación |
|---|---|
| Contaminar investigación con demo | Colección raíz exclusiva, Auth demo separada, ninguna referencia a `research_codes` o `access_codes`; pruebas negativas de reglas y de APIs |
| Cerrar sesión docente al entrar al demo | Instancia Firebase nombrada y persistencia separada; probar ambos órdenes de entrada y múltiples pestañas; nunca hacer `signOut` sobre Auth de investigación |
| Cambiar accidentalmente el backend al añadir otra app Firebase | Selección explícita de app por nombre; regresión del inicializador compartido si requiere ajuste; preferencia por orígenes separados |
| Perder avance al cerrar, actualizar o fallar almacenamiento | Estado y outbox en una transacción; confirmar solo tras escritura local; respaldo de migración y pruebas de cierre forzado; cuota agotada debe mostrarse como fallo de guardado |
| Confundir Wi-Fi con Firebase disponible | Operaciones reales con timeout y confirmación de servidor; `navigator.onLine` solo orienta reintentos |
| Duplicados o sobrescritura por reintentos/pestañas | IDs estables, payload inmutable, revisión monotónica y coordinación de escritor; no usar reloj local para elegir ganadores |
| Primera apertura offline sin recursos | PWA requiere preparación previa; EXE/APK incluyen archivos; probar instalación y arranque en entorno limpio sin red |
| Actualización parcial de recursos | Manifestación versionada con hashes del artefacto servido, caché nueva completa antes de activar y copia anterior mientras haya clientes |
| Cuotas, rechazo de Auth/reglas o pérdida de UID | Persistencia local primaria, error discreto, pendiente conservado; política explícita de recuperación sin apropiarse de sesiones ajenas |
| Compatibilidad WebView | Probar IndexedDB, Crypto, `dialog`, `inert`, audio, fullscreen, descarga y navegación; el mínimo de Capacitor no certifica el mínimo real del juego |
| Tratamiento engañoso de exploración y puntos | Revisor separado; exportaciones señalan origen demo, estados incompletos y puntuaciones recreativas, sin notas éticas inventadas |
| Cambios visuales/pedagógicos no autorizados | Conservar misiones, IDs, arte y voces; validación docente y con estudiantes, sin declarar conformidad WCAG por inspección |
| Nombre o texto libre con datos personales | Mantener indicación de nombre de juego; no usarlo como credencial ni índice público; minimizar nube y exportaciones |
| Exposición histórica de credenciales | Revocar/sustituir clave Admin y `PARTICIPATION_SECRET` en los entornos afectados sigue pendiente; coordinar con propietario sin tocar `.env.local` |

La matriz de revisión académica pertenece al proyecto de grado: no se convierte en un bloqueo ni pantalla de la app. La instrucción previa sobre credenciales se mantiene visible, sin imponer una rotación automática ni reinterpretar el permiso de aplicar el pretest.

## 6. Arquitectura objetivo recomendada

### 6.1. Una base educativa y adaptadores separados

La Fase 1 mantiene `src/components/ova/` y `src/lib/ova/` como fuente común y añade límites explícitos de transporte, navegación y persistencia. Las rutas y servidor de investigación siguen en la aplicación Next actual. El contenedor estático del demo importa únicamente la entrada del jugador, sin el layout, la autenticación ni las páginas del portal.

Organización real al cierre de F1 y extensiones futuras identificadas:

```text
src/components/ova/OvaAdventure.tsx      UI educativa compartida
src/components/ova/useOvaController.ts   estado y acciones compartidos
src/components/ova/OvaPlayer.tsx         entrada compatible del portal
src/components/ova/useOvaGame.ts         adaptador compatible del transporte de aula
src/components/ova/OvaDemoPlayer.tsx     entrada demo sin transporte de investigación
src/components/ova/OvaNavigation.tsx     enlaces del portal o descarga local de cuadernos
src/lib/ova/runtime.ts                  contrato de runtime y almacén actual
src/lib/ova-demo/legacyStore.ts          adaptador del guardado y nombre existentes
src/lib/ova-demo/contracts.ts           interfaces futuras, sin implementaciones remotas
apps/guardianes-demo/                   aplicación Next estática independiente
apps/guardianes-demo/out/               artefacto generado, ignorado por Git
src/lib/ova-platform/                   futuro, no creado
apps/guardianes-demo/src-tauri/          futuro, no creado
apps/guardianes-demo/android/            futuro, no creado
```

`tests/ova-demo-boundary.test.ts` recorre imports de ejecución, incluidos los dinámicos, y comprueba que el demo comparte aventura, catálogo, desafíos, revisor y gran final sin importar API cliente, Firebase, autenticación del portal ni servidor. No se duplica el JSON maestro. El build copia `public/ova` al directorio generado del demo; el verificador compara los 154 archivos por SHA-256. Esa copia de empaquetado no es una segunda fuente editable.

`OvaAdventure` recibe un `OvaGameController` compartido. `OvaRuntime` distingue demo con `DemoSaveStore` de aula con código y `OvaRequest`. El adaptador `useOvaGame` conserva `/api/ova/play`; la demo integrada inyecta `legacyDemoStore` y la entrada independiente inyecta `DurableDemoStore`. El controlador admite guardado asíncrono, confirma después del commit y permite terminar las escrituras antes de actualizar o cerrar. Conserva una sola implementación de estado y acciones del aula, sin conocer URLs ni importar Firebase. El revisor mantiene su estado efímero. En el contenedor independiente se omiten enlaces al portal y el cuaderno individual se descarga como HTML público imprimible; en el portal se conserva la ruta de impresión.

Se seleccionó y compiló un contenedor **Next estático separado**, reutilizando las dependencias instaladas y exportando únicamente el demo. Su `output: 'export'` no cambia el `next.config.js` principal. El prototipo no requirió migrar a Vite ni añadir dependencias. La referencia de F0 sobre [Tauri para Next.js](https://v2.tauri.app/start/frontend/nextjs/) fundamenta el futuro uso de recursos estáticos, pero F1 solo demuestra la web exportada, no una envoltura nativa. El diagrama siguiente conserva la arquitectura objetivo: IndexedDB, Auth demo, sincronización, exportadores y envolturas aún no están implementados.

```mermaid
flowchart LR
  Core[OVA compartido: contenido, UI y reglas] --> Aula[Adaptador de aula existente]
  Core --> Demo[Controlador demo]
  Aula --> API[API de investigación existente]
  Demo --> Local[IndexedDB: sesiones y outbox]
  Local --> Sync[Sincronizador demo]
  Sync --> Auth[Firebase Auth demo]
  Sync --> Cloud[Firestore: ova_demo_sessions]
  Demo --> Export[Exportadores locales]
  Demo --> Static[Paquete estático común]
  Static --> Web[Web y PWA demo]
  Static --> Windows[Tauri Windows]
  Static --> Android[Capacitor Android]
```

### 6.2. Selección de tecnologías

| Alternativa | Evaluación | Recomendación |
|---|---|---|
| `localStorage` actual | Simple, síncrono, un guardado principal y sin transacción entre múltiples registros | Conservar preferencias y migración de demo; no como base de la nueva cola |
| IndexedDB nativo | Transacciones y almacenes versionados, sin dependencia adicional; mayor código de infraestructura | Alternativa válida si un adaptador pequeño cubre migraciones y coordinación |
| Dexie sobre IndexedDB | API de transacciones y versiones explícitas, útil para sesión + evento + outbox atómicos | Preferido, condicionado a pruebas WebView y revisión de versión/licencia/tamaño; no usar Dexie Cloud |
| Persistencia Firestore | Caché y cola del SDK vinculadas a Auth; no sustituye datos locales previos a primera autenticación ni contratos de exportación | Mantener almacén propio como fuente primaria; inicialmente evitar una segunda cola persistente demo |
| SQLite nativo | Posible alternativa si las pruebas de durabilidad WebView fallan | No introducir dos motores antes de demostrar necesidad |
| XLSX | ExcelJS es candidato con generación local; faltan medida del bundle y prueba real | Carga diferida pero incluida en paquete/caché offline; fijar versión tras validación |
| PDF | `pdf-lib` es candidato JavaScript con fuentes embebidas; requiere maquetación y paginación | Prototipo con acentos, textos largos y fuente local licenciada; no depender de imprimir para cumplir PDF |
| JSON | Serialización y validación propias a partir de un DTO permitido | Sin biblioteca adicional salvo necesidad demostrada |

Fundamento: [versiones y diseño de Dexie](https://dexie.org/docs/Tutorial/Design), [persistencia de Firestore](https://firebase.google.com/docs/firestore/manage-data/enable-offline), [proyecto ExcelJS](https://github.com/exceljs/exceljs) y [PDF-LIB](https://pdf-lib.js.org/). Las candidatas no están instaladas ni verificadas con este OVA. No se propone actualizar masivamente Next/Firebase al introducirlas; primero se revisará compatibilidad de las versiones elegidas.

## 7. Diseño del almacenamiento y Firebase

**Contratos concretados en F2/F3:** `contracts.ts` reexporta los tipos implementados `LocalSession`, `FrozenOperation`, `QueueEntry`, `DemoCloud`, `DemoExport` y `ExportFile`, evitando mantener esquemas especulativos distintos del código. El nombre permanece local y en la exportación. Sesiones, cola, validación, migración, transacciones, conflictos y recibos están implementados; el detalle y la configuración remota todavía deshabilitada figuran en 12.4.

### 7.1. Sesiones, registros e identidad local

La propuesta inicial de modelo se conserva a continuación como referencia de diseño. F2 concretó la base exclusiva `guardianes-demo`, esquema local 1 independiente del esquema 7 de aula; los campos y tablas efectivamente implementados figuran en 12.4:

| Almacén | Clave / campos principales | Función |
|---|---|---|
| `profiles` | `localProfileId`, `displayName`, preferencias | Conservar el nombre actual; no es identidad de seguridad |
| `sessions` | `sessionId`, `localProfileId`, `kind: demo`, `mode: guided`, `schemaVersion`, `contentVersion`, `appVersion`, `platform`, `revision`, progreso, desafíos, fechas | Partida local completa y reanudable |
| `records` | `recordId`, `sessionId`, `sequence`, `missionId`, `activityId`, tipo, payload validado, `clientRecordedAt` | Decisiones, respuestas, cierres e intentos que deban conservarse; registrar acciones semánticas, no telemetría de cada pulsación |
| `outbox` | `operationId`, `sessionId`, `sequence`, `payloadHash`, payload inmutable, estado, intentos, `nextAttemptAt`, código de error | Envío y confirmación durable |
| `bindings` | `sessionId`, `ownerUid`, fecha de vinculación, revisión confirmada | Vinculación de la sesión local a Firebase; sin almacenar tokens manualmente |
| `meta` | versión de esquema, importaciones/migraciones, bloqueo de escritor | Migración, idempotencia de importaciones y recuperación |

Los IDs se crean criptográficamente en el dispositivo antes de cualquier red; no dependen del nombre, fecha o UID remoto. Cada acción persistible guarda estado, registro y outbox en **una transacción IndexedDB**. La UI podrá representar el cambio inmediatamente, pero solo indicará «guardado» tras completar la transacción. Al fallar, conservará el estado en memoria y ofrecerá reintento/exportación de emergencia, sin afirmar durabilidad.

No se reconstruirá un historial inexistente: al migrar el guardado antiguo se importará el estado disponible, marcado como legado; no se inventarán fechas de inicio, respuestas anteriores o intentos. Las nuevas sesiones sí conservarán los metadatos requeridos. Debe fijarse qué intentos se retienen y su tamaño máximo antes de habilitar una cola ilimitada.

### 7.2. Nombre del demo y exploración libre

Se conserva la entrada actual con nombre de usuario, normalización y límite de 2–32 caracteres, así como la personalización de Bit y la reanudación local. No se añaden correo, contraseña ni registro. Reabrir la app recupera perfil y partida en ese dispositivo; escribir el mismo nombre en otro equipo no recupera ni da acceso a una sesión ajena.

Se propone que `displayName` siga siendo local por defecto, como hoy. El nombre puede figurar en la exportación local de la sesión; el UID técnico no necesita aparecer en informes legibles. El nombre no se enviará automáticamente a Firebase por el solo hecho de conservarlo en la interfaz. Si se requiere un listado remoto con nombres, debe acordarse explícitamente el alcance y retención antes de implementarlo.

La exploración libre continuará en memoria, con tutorial de Bit, seis misiones y 42 pasos disponibles. Las vistas previas no generan records/outbox del recorrido normal ni puntuaciones persistentes. Los informes de una partida indicarán `mode: guided`; si posteriormente se aprueba exportar exploraciones, deberán usar una sesión distinta con `mode: exploration`, sin agregar sus resultados al progreso real.

### 7.3. Modelo remoto propuesto

Mantener el mismo proyecto Firebase, con nueva colección raíz fuera de `institutions`:

```text
ova_demo_sessions/{sessionId}
  ownerUid, kind='demo', mode, schemaVersion, contentVersion,
  appVersion, platform, revision, createdAt, updatedAt,
  resumen de progreso y revisión confirmada
ova_demo_sessions/{sessionId}/records/{recordId}
  operationId, sequence, missionId, activityId, type,
  payload validado y acotado, payloadHash, clientRecordedAt, receivedAt
```

Los registros son inmutables; no se utiliza un `addDoc` con ID nuevo en cada reintento. El resumen se actualiza con control de revisión. Si el tamaño del progreso requiere documentos de estado por misión, se concretará antes de escribir reglas; no se depositará un historial creciente en un solo documento. Los nombres de colecciones propuestos no crean colecciones reales durante la auditoría.

El DTO remoto excluye nombre por defecto, identificadores institucionales, códigos de participación, secretos, tokens, IP y datos de investigación. Los textos abiertos pueden contener información personal aunque no se solicite: la interfaz conservará orientación de cuidado, y la política de retención deberá contemplarlos. Los puntos son recreativos del demo; no se mezclan con rankings oficiales ni se presentan como medición moral validada.

### 7.4. Autenticación y alcance

Inicializar una app Firebase nombrada, por ejemplo `guardianes-demo`, con su Auth y Firestore, sin reutilizar `auth` global de investigación. Esperar la restauración del estado persistido antes de llamar a `signInAnonymously`; reutilizar el UID válido. La autenticación no bloqueará ni el formulario de nombre ni el juego. Primer inicio offline: identidad local disponible, UID pendiente. Véanse [Auth anónima](https://firebase.google.com/docs/auth/web/anonymous-auth) y [persistencia de Auth](https://firebase.google.com/docs/auth/web/auth-state-persistence).

La activación del proveedor anónimo, dominios, límites y configuración real están pendientes de verificación por el propietario. En pruebas se usará Auth Emulator. El inicializador actual `getApps()[0]` exige especial cuidado si coexisten apps nombradas en un mismo origen; no se debe confiar en el orden del array.

Si se pierde el UID después de que una sesión tenga propietario remoto, no se reasignará esa sesión silenciosamente a otro UID. Se conservará el respaldo local y se marcará el vínculo como no recuperable hasta resolverlo. Una nueva identidad podrá comenzar una nueva sesión con trazabilidad local de copia, sin escribir sobre documentos ajenos ni prometer recuperación entre equipos mediante el nombre.

### 7.5. Sincronización, confirmaciones y conflictos

Estados propuestos de operación: `pending`, `sending` con arrendamiento temporal, `confirmed`, `retry_wait`, `blocked_auth`, `blocked_rules`, `conflict`. El error local de almacenamiento es independiente del estado remoto. Las operaciones `sending` abandonadas tras un cierre vuelven a pendientes al vencer su arrendamiento.

Secuencia de trabajo:

1. Confirmar la transacción local antes de enviar.
2. Restaurar/crear Auth demo y procesar la cola en orden por sesión. Un bloqueo local transaccional evita dos escritores simultáneos; la seguridad remota no depende solo de ese bloqueo.
3. Usar una operación real contra Firestore para comprobar disponibilidad, con timeout. El aviso `online` no constituye confirmación de servicio.
4. En una transacción remota, comprobar el registro por ID y la revisión esperada. Si existe con el mismo contenido, devolver confirmación idempotente; si es diferente, conservar ambas versiones localmente como conflicto. Si no existe, crear registro y avanzar resumen atómicamente.
5. Marcar `confirmed` localmente únicamente después del acuse del servidor. Si el servidor confirmó y se perdió la respuesta, repetir con el mismo ID; el reenvío no duplica ni puntúa otra vez.
6. Reintentar con retroceso exponencial, variación aleatoria y máximo temporal configurable. Reanudar al abrir, recuperar foco o conexión; detener temporizadores al suspender la app y retomarlos al volver. Evitar bucles de autenticación o cuota.

Las [transacciones cliente de Firestore fallan offline](https://firebase.google.com/docs/firestore/manage-data/transactions); por ello el procesador remoto trabaja cuando hay servicio y la cola durable pertenece a IndexedDB. Se evitará que una caché local del SDK se interprete como recepción de servidor. Un timeout tampoco prueba que no hubo escritura: la recuperación idempotente cubre ese caso.

Para conflictos no se utilizará «última fecha gana». Revisión y hash determinan si es una repetición o una divergencia. La primera entrega no promete edición simultánea de una misma partida entre equipos; una importación crea otra sesión. Ante divergencia se conserva la copia local, se detiene esa cola, se permite exportar y se explica el estado sin bloquear otras sesiones.

### 7.6. Reglas, límites y protección de investigación

Propuesta para validar primero en emuladores:

- Exigir `request.auth != null`, proveedor anónimo y `ownerUid == request.auth.uid` para crear sesión demo.
- Mantener propietario, tipo, versión y campos de identidad inmutables; comprobar campos permitidos, tipos, valores enumerados, límites de texto, listas y mapas.
- Permitir lectura solo del propietario; consultas con filtro de propietario y sin listados globales públicos. Probar explícitamente usuario A contra sesión de B.
- Crear records solo bajo una sesión propia y compatible; denegar alteración/borrado de registros confirmados en el cliente. Coordinar revisión del padre y registro con reglas de escritura atómica, probadas frente a saltos/repeticiones.
- Definir límites conservadores de payload y cardinalidad, por ejemplo un presupuesto aplicativo de 256 KiB por operación, con reglas que limiten cada estructura y sus textos. No asumir que un hash enviado por el cliente valida por sí mismo el contenido.
- Conservar las reglas de investigación. No añadir un permiso general `allow ... if request.auth != null`; el demo no adquiere correo verificado ni `role_grants`.
- Probar también las APIs Admin: denegar tokens anónimos como credenciales docentes y accesos fuera de alcance. Las reglas por sí solas no protegen operaciones privilegiadas del servidor.

Las reglas no son una protección completa contra volumen de abuso ni certifican una puntuación calculada en un cliente manipulable. Antes de una apertura pública se acordarán cuotas, seguimiento y retención; evaluar App Check según soporte real web/WebView, sin convertir un fallo de ese servicio en un bloqueo del juego local. Un backend adicional de límites solo se añadirá si el riesgo observado lo justifica y se aprueba. No se activa un servicio de pago por defecto.

### 7.7. Migración, reinicio y respaldos

La migración se aplica solo al demo: leer claves antiguas, validar con `parseGameSave`, conservar copia original, importar una vez mediante marcador y hash, comprobar lectura equivalente y mantener rollback. No tocar `ova-private-v7:*`, borradores de investigación ni estructuras remotas existentes. Una migración fallida conserva las dos representaciones sin sustituir una válida por un objeto vacío.

Los orígenes distintos tienen almacenes distintos. El demo independiente no podrá leer automáticamente el `localStorage` de `/ova` en el origen del instrumento. Debe mantenerse la ruta existente y ofrecer un respaldo/exportación explícita en una fase autorizada; cualquier importación crea una sesión nueva. No redirigir partidas antiguas a otro origen suponiendo que migraron.

Reiniciar el demo exige conservar la confirmación existente y distinguir empezar otra aventura de borrar un respaldo. Se propone archivar la sesión anterior y crear un nuevo ID, sujeto a aprobación del comportamiento; no borrar pendientes automáticamente. El borrado remoto/retención queda como procedimiento aparte, todavía por acordar.

## 8. Estrategia multiplataforma

**Entrega local de F1:** ejecutar `pnpm build:ova-demo`, después `pnpm verify:ova-demo` y `pnpm preview:ova-demo`; el servidor estático abre `http://127.0.0.1:3200`. `pnpm test:ova-demo` ejecuta la regresión sobre el artefacto ya construido. La salida está en `apps/guardianes-demo/out/`, ignorada por Git, y puede servirse sin Node de aplicación, API ni configuración Firebase. El script de compilación excluye del proceso las variables Firebase y `PARTICIPATION_SECRET` heredadas y no copia `.env.local`. El servidor de revisión admite peticiones Range para los MP3. No hay instalación, SW, sincronización ni garantía de arranque en frío sin red en esta entrega. Al usar otro origen, el navegador mantiene un almacenamiento separado: no se migra automáticamente una partida del portal al demo independiente.

### 8.1. Web y dos PWA

Preferencia: dos orígenes HTTPS, un repositorio. El instrumento conserva su alojamiento y rutas; el nombre/dominio del alojamiento demo queda pendiente. No se han creado proyectos ni despliegues.

| Experiencia | `id` propuesto | `start_url` | `scope` | Estrategia |
|---|---|---|---|---|
| Instrumento, origen actual | `/ciudadania-digital-instrumento` | `/` | `/` | Manifiesto propio, iconos y shell público mínimo; mantener flujos de red |
| Demo, origen independiente | `/guardianes-digitales-demo` | `/` | `/` | Entrada directa a Ciudad Conecta y nombre actual; cachear paquete educativo completo |

Los valores están definidos por origen, no son URLs desplegadas. En ambos casos se validarán iconos regulares/maskable y tamaños requeridos, nombre, color y modo de visualización. `scope` del manifiesto y ámbito del Service Worker son conceptos distintos y se comprobarán por separado.

Cada origen tendrá su SW y cachés versionadas. El instrumento excluirá del cacheo respuestas API, tokens, datos docentes, resultados, Firestore y Auth; presentará un mensaje claro cuando una operación requiera red. Su instalación no convierte automáticamente la investigación en offline-first.

La PWA demo precacheará HTML, JS, CSS, datos, exportadores y recursos necesarios. Descarga y actualización usarán una caché provisional; solo se activa la versión completa. No forzar `skipWaiting` durante una partida con escritura pendiente. Mantener recursos de clientes abiertos hasta una transición segura; no mezclar lógica y contenido de versiones incompatibles.

«Disponible sin conexión» se mostrará después de comprobar todos los recursos esenciales y una versión coherente. Al abrir de nuevo, revisar disponibilidad, y si hubo expulsión de caché retirar ese estado y permitir reparar cuando vuelva la red. Solicitar persistencia de almacenamiento cuando se soporte; su concesión no es garantía absoluta contra borrado del usuario o del sistema.

Alternativa si se exige un único origen: alojar el demo bajo un prefijo dedicado como `/guardianes-demo/`, con manifiesto e SW acotados y exclusión expresa en el SW raíz. No utilizar `/ova/` como ámbito demo porque contiene `/ova/[code]` y rutas del OVA de aula. Esta alternativa requiere pruebas de controladores al cruzar ámbitos y no ofrece la misma separación de almacenamiento.

### 8.2. Acceso para instalar y descargar

Se conserva el requisito de la primera instrucción: acceso compacto «Instalar o descargar» en el inicio demo, repetido en Ajustes, que abra un modal coherente con el OVA. El portal del instrumento tendrá su propio botón de instalación.

El modal mostrará PWA, Windows y Android con estado real: disponible, ya instalada o aún no publicada. Para PWA, usar `beforeinstallprompt` cuando el navegador lo exponga, con gesto del usuario; ofrecer instrucciones del navegador cuando no lo soporte. La [documentación de instalación de MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Trigger_install_prompt) advierte que este mecanismo no está disponible de forma uniforme. No habrá botones que prometan instalar sin posibilidad real.

La descarga de EXE/APK tendrá versión, plataforma/arquitectura, tamaño y hash del artefacto publicado. Las URLs provendrán de una configuración central y solo se habilitarán tras generar, verificar y autorizar la distribución. No inventar enlaces. Fuera de línea se indicará que descargar requiere conexión; en nativo no se ofrecerá instalar la PWA como acción principal. El progreso de preparación offline será distinto del estado de instalación.

### 8.3. Windows con Tauri

Tauri es viable como envoltura del paquete estático, condicionado a un prototipo. Se propone Tauri v2, NSIS para EXE, identificador estable, iconos derivados del arte aprobado y capacidades mínimas para guardar archivos y abrir enlaces HTTPS. El paquete no contendrá Firebase Admin, APIs Next, claves privadas ni `PARTICIPATION_SECRET`.

Para instalar sin internet en una máquina sin WebView2 se propone `bundle.windows.webviewInstallMode.type = 'offlineInstaller'`, según la [guía oficial de instaladores Windows](https://v2.tauri.app/distribute/windows-installer/). El redistribuible incrementa el tamaño; no basta incluir el bootstrapper que descarga componentes. Fijar versión y arquitectura al compilar y comprobar la instalación real en VM limpia con red desconectada. El proceso de construcción puede requerir descargas iniciales; eso se distingue de la instalación final offline.

Entorno F0: `rustc` y `cargo` no encontrados en PATH; no se localizó `vswhere.exe` en su ruta habitual. Esto no demuestra que no exista ninguna instalación alternativa de herramientas. Falta comprobar/preparar Rust MSVC, Visual Studio Build Tools con C++, SDK Windows, herramientas NSIS y redistribuible WebView2, conforme a los [prerrequisitos Tauri](https://v2.tauri.app/start/prerequisites/). No se instaló nada en F0.

Pasos previstos: fijar herramientas, construir demo estático, configurar `frontendDist`, empaquetar EXE con WebView2 offline, probar instalación/actualización/desinstalación, arranque sin red, reanudación, exportaciones, reconexión Firebase y permisos de enlaces. Mantener carpeta de datos e identidad de aplicación estables entre versiones. Firma de distribución y certificado requieren decisión del propietario; un binario de prueba no se presenta como entrega firmada.

### 8.4. Android con Capacitor

Capacitor es candidato preferente para Android, usando el mismo paquete estático en `webDir`. No apuntar `server.url` a Vercel en la distribución: el contenido debe venir dentro del APK. Véase [configuración oficial](https://capacitorjs.com/docs/config). Congelar `appId`, origen local del WebView y ruta de almacenamiento para no perder datos al actualizar.

No se localizaron Android Studio ni SDK en las ubicaciones estándar consultadas; ADB y Gradle tampoco en PATH. Java 22 está presente, pero no certifica compatibilidad con la versión futura de Gradle/Capacitor. Antes de generar el proyecto se fijarán versión de Capacitor, JDK compatible, SDK, Build Tools, wrapper Gradle y dispositivo/emulador. La [documentación Android](https://capacitorjs.com/docs/android) exige comprobar versión de WebView; el código propio usa APIs modernas como `dialog`, `inert` y Crypto, así que el mínimo del wrapper no basta para declarar compatibilidad.

Adaptar Atrás de Android a modal → pantalla anterior → salida explícita, conservando el historial actual y evitando perder escrituras pendientes. Probar suspensión, cierre del proceso, teclado, áreas seguras, horizontal, audio y reanudación. Usar almacenamiento privado y selector/compartición de archivos; no solicitar acceso general a todo el almacenamiento. Mantener únicamente permisos necesarios para red y funciones utilizadas.

La salida inicial será APK de prueba. La entrega distribuible requiere firma release estable, custodia externa de la clave, hash, versión y prueba de actualización sin pérdida de datos; no se subirán claves de firma al repositorio. No se presupone publicación en Google Play ni se confunde APK con AAB.

### 8.5. Exportaciones y enlaces por plataforma

Una función común construirá un DTO de exportación desde una lectura consistente de IndexedDB. Los renderizadores devolverán bytes; cada plataforma resolverá dónde guardarlos:

- Web/PWA: Blob y descarga con gesto del usuario, con alternativas según navegador.
- Windows: diálogo nativo y escritura limitada al destino elegido.
- Android: archivo temporal privado más compartir/selector de documentos; comprobar apertura posterior fuera de la app.

XLSX tendrá hojas de sesiones, misiones, actividades, decisiones/respuestas, desafíos/puntos y metadatos, con relaciones por ID. Tratar textos de usuario como texto, nunca fórmulas. PDF incluirá nombre de juego, ID de sesión, avance, respuestas/resultados disponibles y estados pendientes, con paginación, acentos y contenido largo. JSON conservará esquema, versiones y datos educativos, sin tokens, credenciales, UID remoto ni claves de outbox internas. Un contador o estado sanitizado puede indicar sincronización; no es un recibo institucional.

La importación JSON es propuesta opcional: límite de tamaño, validación completa, rechazo de versiones desconocidas, sin URLs ejecutables ni prototipos peligrosos, nuevo ID de sesión y marcador de procedencia. No restaurar identidad Auth ni sobrescribir partidas; importación repetida debe detectarse. Hasta implementarla y probarla, la exportación JSON no promete recuperación automática entre dispositivos.

Los enlaces externos se validarán mediante `URL`, permitiendo HTTPS sin credenciales embebidas y rechazando esquemas ejecutables o locales. Web: nueva pestaña con `noopener noreferrer`; nativo: navegador externo mediante adaptador con permisos acotados. No cargar actividades externas dentro del WebView privilegiado ni enviarles respuestas o credenciales.

## 9. Recursos y dependencias offline

Inventario actualizado F1 obtenido recorriendo `public/ova` y los catálogos; tamaños en bytes, sin incluir bundles de aplicación:

| Grupo | Cantidad | Bytes | Uso / evidencia |
|---|---:|---:|---|
| WebP | 118 | 14.122.002 | Mapa, personajes, escenarios, consecuencias y variantes responsive/V12/V14 |
| MP3 | 24 | 6.587.640 | Seis misiones × apertura/caso × dos voces |
| Markdown | 4 | 4.780 | Lecturas/transcripciones S02 y S04 normalizadas a LF; hashes originales conservados |
| SVG | 8 | 9.086 | Mapa/mascota y escenas provisionales conservadas |
| Total de archivos públicos OVA | 154 | 20.723.508 | 56 bytes menos que F0 por CRLF → LF; no es el peso final de APK/EXE/PWA |

`media.generated.json` tiene 87 entradas, algunas con URL compartida, y `art.v14.json` 18 entradas con 36 variantes. No sumar estos conteos como archivos únicos. El catálogo V14 registra nueve piezas `approved_art`, una `approved_conditional_usage` y ocho `reviewed_for_scoped_use_by_codex`; no se convierten por esta auditoría en una aprobación editorial general.

| Recurso esencial | Fuente | Tratamiento previsto |
|---|---|---|
| Contenido y mecánicas | JSON maestro, `catalog.ts`, `games.ts`, `workshops.ts`, `challenges.ts` | Incluir en JS/datos locales, con versión del contenido estable |
| Escenas y personajes | `assets.ts`, `media.generated.json`, `art.v14.json`, `characters.v14.json` | Conservar arte; validar URL efectiva, fallback y usos autorizados |
| Variantes y fondos | `media.responsive.json`, `responsiveMedia.ts`, `OvaImage.tsx` | Incluir `srcset`, fondos y variantes de todas las resoluciones, no solo las visitadas |
| Narraciones | `audio.ts`, `OvaNarration.tsx`, MP3 locales | Empaquetar las 24; verificar reproducción, pausa, velocidad y búsqueda/rangos offline |
| Texto equivalente | `transcripts.generated.json`, `reading.ts`, Markdown | Lectura sin audio conservada; reproducibilidad de los cuatro Markdown corregida en F1 |
| Efectos de interfaz | `effects.ts` | Síntesis local con Web Audio; no requiere red, probar desbloqueo por gesto |
| Animaciones | CSS y componentes del OVA | Empaquetar CSS; respetar reducción de movimiento y modos DUA |
| Fuentes e iconos UI | `globals.css`: Segoe UI/system-ui; `lucide-react` | Sin CDN tipográfico detectado; para PDF seleccionar fuente local con licencia |
| Materiales imprimibles | `studentNotebooks.ts`, `OvaPrint.tsx`, `zip.ts`, estilos generados | Generación local; incluir la entrada necesaria en demo si se ofrece desde allí |
| Exportadores futuros | DTO y bibliotecas locales | También precachear chunks de importación diferida, fuentes y plantillas |
| Shell web | HTML, JS y CSS compilados | Inventario del build, no solo carpeta `public/ova` |

No se encontraron URLs HTTP externas literales en `src/components/ova` o `src/lib/ova`. La evidencia apoya un núcleo educativo con medios locales, pero no sustituye una captura de red: las llamadas Firebase/API siguen siendo remotas en la modalidad correspondiente y las actividades importadas futuras requerirán internet. Las unidades históricas tienen recursos adicionales fuera de `public/ova`; no se empaquetarán indiscriminadamente como parte del demo.

Para la preparación offline se propone generar desde el artefacto final un manifiesto con URL, tamaño, hash, versión y categoría esencial. Comprobar respuestas correctas y contenido esperado, no aceptar una página HTML de error como archivo válido. La descarga debe soportar interrupción y reanudación. El cacheo de audio requiere probar peticiones Range y búsqueda temporal, no solo un `cache.match` exitoso.

Las cuatro discrepancias observadas eran `s02_easyread.md`, `s02_transcript.md`, `s04_easyread.md` y `s04_transcript.md`. F1 normaliza esos archivos a LF y fija esa política en `.gitattributes`. El catálogo y los textos pedagógicos permanecen intactos; la prueba de integridad pasa con los archivos reales, sin normalización dentro de la prueba.

### 9.1. Inventario ampliado de audio — F1

`python scripts/audit-ova-audio.py` inspecciona archivos en `public`, `docs` y `src`, además de los ZIP encontrados; no extrae ni reemplaza medios. Identificó 26 MP3 sueltos y un archivo con 30 MP3:

| Ubicación / grupo | Cantidad | Bytes | Clasificación |
|---|---:|---:|---|
| `public/ova/assets/` | 24 | 6.587.640 | Narraciones activas: apertura y caso de cada misión, voces femenina y masculina |
| `public/units/decisions/v1/audio/` | 2 | 10.058.882 | Narraciones de la unidad histórica; no pertenecen al demo actual |
| ZIP definitivo, `01_LISTO_PARA_CODEX/public/ova/assets/` | 24 | 6.587.640 | Las 24 copias coinciden por SHA-256 con las narraciones instaladas |
| ZIP definitivo, `02_RESPALDOS_ORIGINALES_6_LOTES/` | 6 | 7.151.214 | Tres lotes originales por voz; respaldos de producción, no seis narraciones faltantes |

El archivo es `docs/guardianes-digitales/GUARDIANES_DIGITALES_AUDIO_30_MP3_DEFINITIVOS_CODEX.zip`, con raíz interna `GUARDIANES_DIGITALES_AUDIO_DEFINITIVO_CON_CODEX_V11`. Sus 30 MP3 suman 13.738.854 bytes. Los 24 clips activos se distribuyen en cuatro por misión: S01 1.121.137 bytes; S02 1.083.521; S03 1.581.728; S04 1.025.842; S05 875.376; S06 900.036. No se regeneraron, borraron ni sustituyeron audios. Los efectos de `effects.ts` se sintetizan localmente con Web Audio y no requieren archivos ni un servicio TTS. Las pruebas del demo decodifican metadatos de los 24 clips y verifican avance de reproducción de una narración; la escucha humana completa y la búsqueda temporal offline por plataforma siguen pendientes.

## 10. Actividades importadas

Selección definitiva aprobada por el usuario el 14 de noviembre de 2026. Configuración única en `src/lib/ova/importedActivities.ts`; no se han sustituido actividades ni modificado las seis misiones.

| Misión | Nombre definitivo | Plataforma | Enlace HTTPS definitivo |
|---|---|---|---|
| S01 | El respeto y las redes | Wordwall | [Abrir recurso](https://wordwall.net/es/resource/71194342/el-respeto-y-las-redes) |
| S02 | Internet con respeto: ¿Cuida o lastima? | Educaplay | [Abrir recurso](https://es.educaplay.com/recursos-educativos/30915557-internet_con_respeto_cuida_o_lastima.html) |
| S03 | Módulo 3: Verifica antes de compartir | Educaplay | [Abrir recurso](https://es.educaplay.com/recursos-educativos/30793866-modulo_3_verifica_antes_de_compartir.html) |
| S04 | Protección de datos personales en internet | Wordwall | [Abrir recurso](https://wordwall.net/es/resource/74052613/protecci%C3%B3n-de-datos-personales-en-internet) |
| S05 | El Espejo Empático | Educaplay | [Abrir recurso](https://es.educaplay.com/recursos-educativos/30498284-el_espejo_empatico.html) |
| S06 | Ciudadanía Digital | Wordwall | [Abrir recurso](https://wordwall.net/es/resource/111575646/ciudadan%C3%ADa-digital) |

Recurso adicional: **Interland — Sigue aprendiendo y explorando**, Google Interland, [enlace definitivo](https://beinternetawesome.withgoogle.com/es-419_all/interland/). Aparece después del reconocimiento de Guardián Digital en el tercer momento del gran final, con «¡Tu aventura como Guardián Digital continúa!», la invitación indicada por el usuario y el botón «Explorar Interland». No sustituye S06 ni aparece por adelantar la vista previa del revisor.

Implementación: una invitación discreta en los cierres S01–S05 y, para S06, después de su reconocimiento final; subsección «Actividades importadas» en Desafíos. Los enlaces web abren otra pestaña con `noopener noreferrer`, sin enviar nombre ni respuestas. Windows usa el navegador del sistema y Android AppLauncher; esas dos aperturas requieren todavía prueba nativa. Solo se aceptan las siete URL HTTPS exactas, sin credenciales ni parámetros añadidos. No hay eventos de actividad importada en GameSave, outbox, puntuación, evaluación ni Firebase. Offline se impide abrir y se indica que requiere conexión; el retorno conserva el juego.

Comprobación del 14 de noviembre: las siete URL respondieron HTTP 200 en contextos nuevos de Chrome sin cookies de sesión. Títulos e identificadores corresponden al recurso seleccionado. Las tres actividades Educaplay iniciaron y mostraron preguntas/cartas sin identificarse; los tres reproductores Wordwall pasaron de «Juego» a su actividad sin registro. Interland cargó su introducción animada sin pedir cuenta. No se completaron las actividades ni se enviaron respuestas. No se observó un registro obligatorio para acceder en estas pruebas; la disponibilidad, anuncios y requisitos del tercero pueden cambiar. No se sustituyó ningún recurso.

Evidencia reproducible: `pnpm verify:imported-activities`, capturas y resultados locales en `test-results/imported-activities/`. Este script abre los recursos sin credenciales y puede pulsar el inicio; no completa actividades ni envía respuestas.

## 11. Plan de implementación

El orden general 0–8 se conserva como estructura de aceptación. La autorización posterior permite avanzar hasta F8. Se implementaron las dependencias web/locales y se generaron los instaladores nativos; su aceptación en teléfono y equipo Windows limpio continúa pendiente. La tabla siguiente define los criterios; consultar los resultados observados en 12.4–12.5 y el seguimiento de la sección 14.

| Fase / dependencia | Tareas principales | Entregable | Criterio de aceptación |
|---|---|---|---|
| 0 · completada | Auditoría, inventario, diagnóstico de pruebas, arquitectura y decisiones | Este documento único | Evidencia y propuestas diferenciadas; alcance respetado; pendientes explícitos |
| 1 · autorizada en rama actual | Conservar cambios existentes; límites del controlador y adaptadores; entrada estática separada; conservar nombre; resolver línea base autorizada | Demo estático compartiendo OVA, mapa de imports y regresión; ver sección 12.3 | Investigación conserva rutas/contratos; bundle demo no incluye servidor/Admin; 6 misiones, revisor y nombre funcionan; fallos de base resueltos |
| 2 · F1 | IndexedDB y migración solo demo; identidad y Auth separadas; outbox; reglas nuevas solo en pruebas; reintentos y conflictos | Persistencia/sincronización verificadas en emuladores | Cierre y reenvío no pierden ni duplican; UID estable; sin acceso a datos ajenos o investigación; fallo remoto no impide jugar/exportar lo local |
| 3 · F2 | Manifiesto de medios, empaquetado esencial, DTO y XLSX/PDF/JSON, adaptador de archivos, importación si se aprueba | Paquete educativo y exportaciones locales | Las seis misiones y ambas voces funcionan sin servicios externos una vez cargado el paquete; archivos abren y conservan datos; sin secretos |
| 4 · F3 | Dos manifiestos/SW, iconos, instalación, verificación offline, actualización segura y modal de distribución | Dos PWA diferenciadas en entorno de prueba | Instalan juntas, abren destino correcto; demo preparado abre sin red; instrumento no cachea datos privados; ninguna etiqueta offline prematura |
| 5 · F3, F4 y herramientas | Tauri/NSIS, WebView2 offline, archivos, enlaces, ventanas y persistencia | EXE de prueba y procedimiento reproducible | VM limpia sin red instala y abre; 6 misiones, voces, exportación y posterior sincronización; actualización conserva sesiones; firma identificada |
| 6 · F3, F4 y herramientas | Capacitor, SDK/JDK, permisos mínimos, navegación y archivos | APK de prueba; release separado cuando se apruebe firma | Primer arranque modo avión, reanudación tras cierre/suspensión y actualización; exportación accesible; reconexión sin duplicados en dispositivo real |
| 7 · F1 y adaptadores | Seis registros externos, accesos discretos, estados y revisión UX | Configuración central y UI integrada | Enlaces pendientes/offline no rompen; sin puntos ni efecto en investigación; Bit y exploración completos |
| 8 · F1–F7 | Regresión integral, pruebas físicas, reglas, instaladores, exportaciones y documentación | Entrega técnica y propuesta de publicación | Sin fallos críticos; evidencia por plataforma; decisiones pendientes resueltas o limitaciones aceptadas; publicar requiere autorización aparte |

En cada cierre se actualizará este mismo archivo con cambios, pruebas y pendientes. No se eliminarán hallazgos históricos ni se sustituirán por múltiples informes redundantes. Si aparece un cambio importante de arquitectura, pedagogía, datos o coste, se presentará la decisión concreta antes de ejecutar ese cambio.

## 12. Matriz de pruebas

### 12.1. Comprobaciones ejecutadas en Fase 0

| Escenario | Plataforma | Resultado esperado | Resultado observado | Evidencia | Estado |
|---|---|---|---|---|---|
| Línea base unitaria sin emuladores | Node/Windows | Suite verde | 118 aprobadas, 2 fallidas; 16 archivos verdes y 2 con fallos | `pnpm exec vitest run --exclude 'tests/emulator/**' --no-cache` | Ejecutado, con fallos |
| Correspondencia de misiones y catálogo | Node | 6 misiones, 42 momentos y 132 IDs | Coinciden; validación de progresión aprobada | `tests/ova.test.ts` y lectura del maestro | Aprobado |
| Estado y checkpoints puros | Node | Reconciliación y guardados consistentes | 8 casos aprobados | `tests/ova-game-state.test.ts` | Aprobado; no prueba nube |
| Mecánicas de desafíos | Node | Reglas y puntuación verificables | 15 casos aprobados | `tests/ova-challenges.test.ts` | Aprobado; no prueba controles físicos |
| Integridad de medios instalados | Archivos locales | 87 registros con bytes/hash coincidentes | Todos existen; 4 difieren por CRLF; normalizados en memoria coinciden | Recorrido SHA-256 adicional y `tests/ova-integration.test.ts` | Fallo de reproducibilidad |
| Integridad de variantes V14 | Archivos locales | Hash y bytes de cada variante | 36/36 coinciden | Recorrido de `art.v14.json` con `node:crypto` | Aprobado |
| Ayuda de Bit | Node | Expectativa de texto alineada con comportamiento | 2/3 pasan; espera «4 tarjetas», recibe ayuda contextual sobre «Pausa» | `tests/ova-bit-support.test.ts:11` | Fallo; revisar contrato |
| Perfil y materiales V14 | Node | Nombre normalizado, ajustes y 6 cuadernos coherentes | 3/3 pasan | `tests/ova-v14.test.ts` | Aprobado |
| Tipado sin emitir archivos | TypeScript | Sin errores | Proceso terminado con código 0, sin diagnósticos | `pnpm exec tsc --noEmit --incremental false` | Aprobado |
| Archivo de planificación y alcance | Repositorio | 16 apartados, vínculos locales válidos, solo archivo autorizado nuevo | 16 apartados presentes, ningún vínculo local roto y cambios previos idénticos por SHA-256 | Comprobación estructural, hashes y `git status --short` | Aprobado |

La suite incluía también contratos, privacidad, análisis, instrumentos, configuración Admin y unidades; su aprobación unitaria no acredita reglas productivas ni funcionamiento de sesiones reales. No se ejecutaron en F0 build, lint, navegador, emuladores, instalaciones ni despliegues. No se modificó código para hacer pasar pruebas. Los recorridos y pruebas de emuladores descritos en informes anteriores se consideran históricos, no resultados nuevos.

### 12.2. Matriz de aceptación original y alcance por plataforma

Esta tabla conserva la matriz planteada en F0: «no ejecutado» describe esa línea base, no el estado actual. F1 se registra en 12.3 y la continuación F2–F8 en 12.4 y 14. Los resultados web no certifican instalación física PWA/EXE/APK.

| Escenario | Plataforma | Resultado esperado | Resultado observado | Evidencia prevista | Estado |
|---|---|---|---|---|---|
| Regresión de instrumentos, encuestas, recibos y roles | Web / PWA instrumento | Mismos códigos, versiones, respuestas y permisos | No ejecutado | `tests/emulator/research.test.ts`, `platform.test.ts`, `tests/e2e/survey.spec.ts` | Pendiente F1/F8 |
| Nombre demo y reanudación | Web/PWA/EXE/APK | Mismo formulario, validación y personalización; no requiere Auth para jugar | No ejecutado | Extender `ova-v14.spec.ts`; cierre/reapertura por plataforma | Pendiente F1–F6 |
| Recorrido y final completos | Demo, cuatro formatos | 6 misiones, 42 pasos, 12 desafíos, puntuación y final correctos | No ejecutado | Bases `ova.spec.ts`, `ova-challenges.spec.ts`, `ova-grand-final.spec.ts` | Pendiente |
| Exploración libre y guía | Demo, cuatro formatos | 42 pasos libres, Bit contextual, ninguna modificación del guardado normal | No ejecutado | Base `ova-reviewer.spec.ts`, comparación IndexedDB/outbox | Pendiente |
| Primer inicio online | Demo, cuatro formatos | Sesión local inmediata; un UID restaurable; sincronización posterior | No ejecutado | Emulator Auth/Firestore y logs sanitizados | Pendiente F2 |
| Primer inicio sin red en equipo limpio | Windows/Android | Nombre, seis misiones, voces y exportaciones disponibles | No ejecutado | VM sin WebView2/red; dispositivo en modo avión | Pendiente F5/F6 |
| Instalación y descarga preparatoria | Dos PWA | Cada botón instala la app correcta; offline solo tras completarse | No ejecutado | Inspección de manifiestos/controladores y red interrumpida | Pendiente F4 |
| Reinicio PWA preparada sin red | PWA demo | Arranque en frío y recursos completos, ambas voces y variantes | No ejecutado | Navegador cerrado/reabierto, caché normal vaciada, SW conservado | Pendiente F4 |
| Pérdida y regreso de conexión durante misión | Demo, cuatro formatos | Guarda, continúa, reenvía sin duplicar | No ejecutado | Cortes de red y conteo de operaciones por ID | Pendiente F2–F6 |
| Wi-Fi activo con Firebase bloqueado | Demo, cuatro formatos | Estado pendiente, sin falsa confirmación | No ejecutado | Bloqueo selectivo de Auth/Firestore, timeout | Pendiente |
| Rechazo de reglas/cuota/token | Demo | Conserva datos, clasifica error y recupera cuando procede | No ejecutado | Emuladores y transporte simulado controlado | Pendiente F2 |
| Acuse perdido tras commit remoto | Demo | Reenvío de mismo ID no duplica ni puntúa dos veces | No ejecutado | Inyección de fallo tras escritura; consulta de registros | Pendiente F2 |
| Cierre en escritura o sincronización | Demo | Recupera última transacción y cola consistente | No ejecutado | Cierre forzado/reinicio; estados `sending` vencidos | Pendiente F2/F5/F6 |
| Dos pestañas / revisión divergente | Web/PWA | Escritor coordinado y conflicto conservado, sin sobrescritura silenciosa | No ejecutado | Contextos concurrentes e inspección de versiones | Pendiente F2 |
| Migración v1/v2/v7 e importación JSON | Demo | Conserva respuestas, nombre, puntos y original; importación no sobrescribe | No ejecutado | Fixtures válidas, corruptas, repetidas y futuras | Pendiente F2/F3 |
| Cuota local agotada / almacenamiento denegado | Demo | No afirma guardado; conserva memoria y permite rescate disponible | No ejecutado | Inyección de error de transacción y prueba de recuperación | Pendiente |
| Aislamiento Auth y Firestore | Investigación + demo | Sin logout docente, sin acceso anónimo a institución ni sesiones ajenas | No ejecutado | Rules Unit Testing; ambos órdenes de inicialización; API Admin | Pendiente F2 |
| Exportaciones XLSX/PDF/JSON offline | Web/PWA/EXE/APK | Abren, conservan estructura y acentos, excluyen secretos, admiten textos largos | No ejecutado | Lectura con herramientas independientes; comparación con DTO | Pendiente F3/F5/F6 |
| Dos PWA instaladas juntas | Escritorio y móvil | Identidad, icono, arranque, actualización y datos separados | No ejecutado | Instalación real y captura de manifiestos/ámbitos | Pendiente F4 |
| Actualización con partida pendiente | PWA/EXE/APK | Mantiene datos y recursos coherentes; rollback de fallo | No ejecutado | Instalación versión N → N+1 y migración interrumpida | Pendiente |
| Audio y apoyos | Cuatro formatos | 24 clips reproducibles, pausa/búsqueda/velocidad y texto equivalente | No ejecutado | Escucha humana, automatización de carga y corte de red | Pendiente |
| Navegación física, teclado y lector | Windows/Android/web | Atrás, modal, foco, horizontal, gran texto y reducción de movimiento coherentes | No ejecutado | NVDA/VoiceOver/TalkBack según dispositivo, revisión manual | Pendiente |
| Actividades externas | Cuatro formatos | Pendiente/offline seguros, apertura externa, sin puntos ni escrituras | No ejecutado | URL vacía/inválida/válida y regreso al juego | Pendiente F7 |
| Instalación, firma y desinstalación | EXE/APK | Artefactos identificables, actualización conserva datos, retirada según decisión | No ejecutado | Hash, firma, versión, VM/dispositivo de prueba | Pendiente F5/F6/F8 |

Los emuladores se iniciarán mediante los scripts existentes con proyecto `demo-ciudadania-phase2a`. Se comprobarán los puertos antes de repetir: el roadmap registra un bloqueo previo del puerto 8080. No usar `.env.local` real para resolver un fallo de pruebas. Cada ejecución futura registrará versión, plataforma, pasos, resultado observado y evidencia sanitizada.

### 12.3. Comprobaciones ejecutadas en Fase 1

Entorno: Windows, Node 22.20.0, pnpm 9.0.0, Next 14.2.35, Chrome instalado y proyecto local `demo-ciudadania-phase2a`. Se registran resultados de la implementación retomada y cerrada el 13/11; los artefactos de la ejecución anterior conservan sus fechas de generación. Ninguna prueba utilizó una base de datos real.

| Comprobación | Comando / evidencia | Resultado F1 |
|---|---|---|
| Unitarias y contratos existentes, integridad, Bit y nuevas fronteras | `pnpm exec vitest run --exclude 'tests/emulator/**' --no-cache` | **123/123**, 20 archivos; incluye dos casos de orden Firebase y uno del grafo demo |
| TypeScript principal | `pnpm exec tsc --noEmit --incremental false` | Aprobado, código 0 |
| Lint de aplicación | `pnpm lint` | Aprobado; 16 advertencias de hooks preexistentes en áreas administrativas/revisión |
| Compilación demo | `pnpm build:ova-demo` | Aprobada; exporta `/` y `/_not-found`; página 155 kB, primera carga JS 242 kB según Next |
| Integridad y ausencia de servidor en artefacto | `pnpm verify:ova-demo` | **154 recursos idénticos**, 176 archivos de salida; sin marcadores de API OVA, Firebase Admin, endpoints Auth/Firestore, claves privadas ni variables de secretos |
| Demo servido como archivos estáticos | `pnpm test:ova-demo` | **6/6**, 3,7 minutos; sin API de investigación ni Firebase |
| Reglas y contratos de integración | `pnpm test:rules` | **56/56**, seis archivos, emuladores Auth/Firestore; incluye pre/post, permisos, OVA, desafíos y unidades |
| Compilación de plataforma principal | Next build con `NEXT_DIST_DIR=.next-guardianes-uiux-build`, proyecto demo, emuladores y valores de prueba explícitos | Aprobada; 49/49 páginas generadas y rutas API/dinámicas conservadas. No es una validación del despliegue productivo |
| Regresión del portal en navegador | `pnpm exec playwright test tests/e2e/ova.spec.ts tests/e2e/ova-reviewer.spec.ts tests/e2e/survey.spec.ts --output=test-results/phase1-main`, dentro de `firebase emulators:exec` | **40 aprobadas, 7 omitidas, 0 fallos**, 19,8 minutos; código 0 |
| Inventario ampliado de audio | `python scripts/audit-ova-audio.py` | 26 MP3 sueltos; 30 en ZIP; las 24 narraciones instaladas coinciden con el paquete definitivo |
| Inspección visual | `test-results/ova-demo/desktop-hub.png`, `touch-completed.png` | Mapa, arte, controles y estados visibles revisados; escritorio y simulación táctil horizontal |
| Revisión de secretos locales versionables | `pnpm security:check` | Aprobada; no resuelve la exposición histórica de credenciales |
| Alcance y continuidad | `git diff --check`, rama/HEAD, hashes de documentos previos y revisión de enlaces | Sin errores de whitespace; `main` y HEAD inicial conservados; dos documentos previos idénticos, 16 secciones principales y vínculos locales válidos |

Los seis escenarios del demo verifican: nombre obligatorio y normalizado, personalización y recarga; respuesta parcial restaurada, ajustes, Bit y descarga del cuaderno; recorrido de seis misiones y gran final; exploración de los 42 momentos sin modificar la partida; doce desafíos con ratón y con entrada táctil simulada, 1.200 puntos y repetición sin duplicados; metadatos de los 24 MP3, avance de reproducción y carga de imágenes visibles. El revisor no persiste completados y se desactiva al recargar. El servidor de prueba sirve únicamente el paquete exportado.

La regresión del portal aprobó los diez escenarios del OVA/revisor y treinta de instrumentos/encuestas: recorrido de 42 momentos, reanudación y nombre, checkpoints y recuperación entre navegadores, cola durante desconexión, administración docente y 36 piezas imprimibles; pretest de 54 respuestas hasta el panel docente, pre/post y QR, permisos, recibos, reintentos sin duplicados y encuestas de estudiantes/familias. Los siete casos omitidos pertenecen a unidades históricas y ya figuraban como `test.skip` en `survey.spec.ts` antes de F1; ese archivo no se modificó. No se cuentan como cobertura ejecutada. La prueba vigente de retirada de la creación de unidades y redirección al OVA sí pasó.

El primer arranque de la regresión del portal detectó el puerto 8080 retenido por un proceso huérfano del emulador local de la ejecución anterior. Se verificaron PID, proyecto demo, ruta de reglas del repositorio y ausencia del proceso padre antes de detenerlo. Un segundo arranque terminó por interrupción del proceso Java de Windows; la ejecución posterior se aisló en un proceso oculto con registros locales y completó la suite con código 0, cerrando los emuladores. Estos incidentes de infraestructura no se presentan como fallos de la aplicación ni se ocultan como ejecuciones aprobadas.

Límites: no se probaron dispositivos táctiles físicos, lectores de pantalla, PWA instaladas, WebViews nativos, instaladores, cierre forzado de IndexedDB, sincronización demo ni exportaciones XLSX/PDF/JSON. La revisión visual y automatización web no sustituyen escucha humana de todas las voces ni validación con estudiantes. La verificación del bundle combina imports de fuente, búsqueda de marcadores y hashes; no constituye una auditoría de seguridad exhaustiva.

### 12.4. Continuación autorizada F2–F8 — implementación y evidencia local

**Persistencia y sincronización (F2).** La entrada independiente utiliza Dexie 4.4.7 sobre IndexedDB `guardianes-demo`, esquema 1, tablas `sessions`, `outbox`, `meta` y `conflicts`. Cada aventura tiene UUID, versión de aplicación/contenido, fechas, nombre local, GameSave, revisiones local/remota y estado de archivo. Se migra exclusivamente el guardado demo v7/v2/v1 del mismo origen, conservando las cadenas originales y el nombre; un dato ilegible se informa y no se reemplaza silenciosamente. La demo integrada del portal sigue con su adaptador previo: el navegador no permite migrar automáticamente entre orígenes.

Guardar la aventura y marcar su cola pendiente ocurre en una transacción. Las ediciones se agrupan en una instantánea educativa; no se envía un registro por pulsación. Antes de transmitir, una operación queda congelada con UUID, revisión esperada, secuencia, JSON y SHA-256. Los reintentos mantienen ese identificador y contenido. Solo el recibo de una transacción remota permite confirmar; si hubo ediciones posteriores, su marca pendiente permanece. Dos pestañas coordinan el envío mediante una concesión renovable; las revisiones y las operaciones inmutables protegen también ante pérdida de esa coordinación. Una escritura local obsoleta conserva una copia de conflicto y no sobreescribe la revisión reciente.

Firebase usa la app nombrada `guardianes-demo`, `initializeAuth` y persistencia IndexedDB, con restauración antes de acceso anónimo. No toma ni cierra Auth `[DEFAULT]` del instrumento. Las sesiones remotas nuevas viven en `ova_demo_sessions/{sessionId}/records/{operationId}`: propiedad por UID anónimo, registros inmutables, avance de revisión y escritura atómica padre/registro. El nombre no se transmite. El snapshot retira identificadores y colas del aula. Una identidad perdida o una revisión divergente conserva los datos locales y bloquea la combinación automática. Los errores de red, permiso y autenticación conservan la cola y aplican espera progresiva. La copia remota **no está activada** en el artefacto sin configuración específica; no se habilitó el proveedor ni se publicaron reglas reales.

Reiniciar archiva la aventura anterior con sus pendientes y crea otra sesión. «Mi aventura y respaldos» permite exportar la partida actual, aventuras archivadas y copias de conflicto. Una cuota agotada aborta la transacción local completa; se informa el fallo y puede exportarse lo que sigue en memoria. No existe todavía importador JSON ni una recuperación entre equipos usando el nombre.

**Recursos y exportación (F3).** ExcelJS 4.4.0 produce seis hojas: Sesión, Misiones, Decisiones, Actividades, Desafíos y Metadatos. Los textos que comienzan con `=` se conservan como texto. pdf-lib 1.17.1 y fontkit 1.1.1 generan páginas con Noto Sans local, numeración y respaldo JSON adjunto; los caracteres sin glifo se identifican por su código Unicode y el adjunto conserva el texto exacto. JSON contiene una selección explícita de datos educativos/versiones, sin UID, credenciales o metadatos internos de transporte. La fuente y su licencia OFL están en `public/ova/fonts`; los 154 recursos educativos existentes permanecen intactos y ahora hay 156 recursos públicos OVA. Los exportadores diferidos también forman parte del inventario offline.

**PWA (F4).** `build:ova-demo` genera, desde el artefacto final, `offline-inventory.json` y `sw.js`, con tamaño y SHA-256 por recurso. Instalación y reparación verifican cada respuesta y reutilizan descargas parciales válidas. Una descarga corrupta no se acepta como disponible; se conserva la versión anterior. La UI vuelve a comprobar la caché al abrir y al regresar a la ventana. La preparación solicita almacenamiento persistente, sin dar por concedido ese permiso. La caché contiene solo recursos públicos del inventario; no intercepta Firebase, APIs o plataformas externas. Las peticiones Range de audio tienen respuestas 206 y límites válidos.

Actualizar requiere una acción explícita, terminar las escrituras locales y cerrar las otras ventanas de la demo. El instrumento tiene identidad y manifiesto propios (`/instrumento`, inicio `/participar`) y un SW distinto que solo almacena la página pública de conexión y su icono. La demo usa `/guardianes-demo`, inicio `/`, nombre e iconos propios. La instalación física de las dos PWA, especialmente iOS, queda pendiente; un test de Chrome no sustituye esa aceptación.

**Preparación nativa (F5/F6).** Tauri 2 con NSIS por usuario, WebView2 offline y capacidades limitadas; diálogo nativo de guardar y escritura en el destino elegido, apertura HTTPS acotada. Capacitor 8.6.2 genera el proyecto Android con ID estable `org.guardianesdigitales.demo`, origen local `https://localhost`, recursos de `out`, cuatro plugins (App, AppLauncher, Filesystem, Share), permiso INTERNET y archivos temporales compartibles solo bajo `cache/exports`. Sin permiso de almacenamiento global ni carga de web remota en el WebView. El código de Atrás prioriza diálogo, historial y salida confirmada después del guardado; la pausa conserva la escritura pendiente. El mismo ID/origen debe mantenerse al actualizar para no cambiar el almacenamiento.

Los scripts de compilación nativa comprueban los requisitos, recompilan y verifican el contenido antes de empaquetarlo; copian el resultado a `dist/guardianes-demo/1.17.0`, con SHA-256 y metadatos de la versión web. El diagnóstico inicial de herramientas ausentes quedó superado al instalar los componentes descritos en 12.5. El APK ya existe; sigue pendiente la prueba física de exportación, identidad persistente, navegación, suspensión, primera instalación sin red y actualización.

| Comprobación nueva | Resultado observado | Límite |
|---|---|---|
| `pnpm test` | 133/133 aprobadas, 23 archivos | Incluye almacenamiento, formatos, límites de imports y URL aprobadas |
| Suite de integración | 60/60 aprobadas en emuladores | Incluye cuatro casos nuevos de reglas demo; no certifica producción |
| Transporte Firebase real local | 1/1 aprobada | Identidad anónima, recibo repetido idempotente, conflictos y aislamiento entre propietarios; no simula persistencia del WebView |
| Demo estática, navegador | 9 casos distintos aprobados: suite inicial 8/8 y suite final focalizada 3/3, con dos casos repetidos | Nombre, seis misiones, 42 pasos de revisión, doce desafíos con ratón/tacto, medios, archivos, enlaces, Interland y actualización |
| Recorrido con red cortada | Aprobado dentro de la suite anterior | Recarga fría, seis misiones, JSON/Excel/PDF, 24 respuestas Range y reparación de caché; no demuestra una primera instalación sin haber descargado los recursos |
| Compilación independiente e integridad final | Aprobadas: 156 recursos OVA idénticos; 210 entradas offline, 25.785.213 bytes; versión `c46276796966d0293757` | 212 archivos exportados, incluyendo SW e inventario; no contiene servidor/Admin ni API del aula; copia Android idéntica |
| Tipado, lint y secretos | Aprobados | Lint conserva 16 advertencias preexistentes en pantallas administrativas |
| Portal e instrumento PWA | 7/7 regresiones OVA aprobadas; 1/1 prueba PWA aprobada sobre build de producción; build principal de 49 rutas aprobado | Un primer intento agotó 60 s al compilar API en frío. La repetición detectó reutilización de caché HTTP: se corrigió con navegación `no-store` y fallback offline y volvió a pasar |
| Actualización fallida y recuperación | Aprobada en Chrome | Recurso corrupto rechazado, versión anterior arranca offline; reintento explícito conserva ID y progreso; se exige cerrar otras ventanas antes de activar |
| Lectura independiente de exportaciones | PDF de 11 páginas abierto con pypdf, nombre conservado y JSON adjunto con la misma partida; XLSX inspeccionado como ZIP/XML con seis hojas y sin fórmulas | Archivos de prueba, no respuestas reales ni prueba de aplicaciones ofimáticas físicas |
| Instaladores Windows/Android | EXE y APK generados; pruebas y hashes actuales en 12.5 | Windows instalado y probado localmente; firma Android de pruebas válida; teléfono, VM limpia y firmas de distribución pendientes |

**Reproducir.** `pnpm install --frozen-lockfile`, `pnpm build:ova-demo`, `pnpm verify:ova-demo`, `pnpm preview:ova-demo` (puerto 3200). Abrir la demo, introducir el nombre y usar «Mi aventura y respaldos» → «Preparar sin conexión». Las pruebas de navegador se ejecutan con `pnpm test:ova-demo`; integración con `pnpm test:rules`, únicamente proyecto `demo-ciudadania-phase2a`. No se necesitan servicios remotos para jugar o exportar una vez preparado el paquete.

**Artefacto web preparado, sin publicar:** `dist/guardianes-demo/c46276796966d0293757/guardianes-digitales-demo-web.zip`, 22.624.590 bytes, SHA-256 `1f7336aca68056f999d4d920db8289bf26342e7ad3e80ee03b6533353305a441`. Contiene los 212 archivos del export estático; se verificaron contra `out` y el inventario. Debe servirse por HTTP local/HTTPS, no abrirse como `file://`. Es un paquete web, no un EXE ni un APK. La copia de recursos generada para Android coincide byte a byte; no sustituye su compilación ni prueba física.

**Configuración futura de sincronización.** `apps/guardianes-demo/.env.example` enumera únicamente valores públicos `NEXT_PUBLIC_OVA_DEMO_PROJECT_ID`, `API_KEY`, `APP_ID`, `AUTH_DOMAIN` y la bandera de emuladores. Vacíos mantienen la copia remota apagada. Nunca incluir Firebase Admin ni `PARTICIPATION_SECRET` en la demo. `NEXT_PUBLIC_OVA_DEMO_EMULATORS=true` requiere un proyecto `demo-*` y solo sirve para pruebas locales; no distribuir ese artefacto como producción. No se editó ningún `.env.local`.

Referencias de implementación: [transacciones Dexie](https://dexie.org/docs/Dexie/Dexie.transaction/), [persistencia Auth](https://firebase.google.com/docs/auth/web/auth-state-persistence), [exportación ExcelJS](https://github.com/exceljs/exceljs), [Tauri: requisitos](https://v2.tauri.app/start/prerequisites/), [Tauri: instaladores Windows](https://v2.tauri.app/distribute/windows-installer/), [Capacitor: entorno](https://capacitorjs.com/docs/getting-started/environment-setup), [AppLauncher](https://capacitorjs.com/docs/apis/app-launcher) y [archivos Capacitor](https://capacitorjs.com/docs/apis/filesystem).

### 12.5. Generación de instaladores — continuación del 15/11/2026

**Herramientas instaladas.** Rust/Cargo 1.100.0 MSVC en el perfil del usuario; Visual Studio Build Tools 2022, versión 17.14.37906.3, y Windows SDK 10.0.26100.0 instalados por el usuario con elevación. El script `scripts/install-ova-windows-build-tools.ps1` comprueba la firma Microsoft del instalador antes de ejecutarlo y no reinicia automáticamente. WebView2 ya estaba disponible.

Para Android se instalaron Command-line Tools, SDK Platform 36, Build Tools 36.0.0 y Platform Tools bajo `%LOCALAPPDATA%/Android/Sdk`. Temurin JDK 21.0.13+9 se conserva bajo `%LOCALAPPDATA%/GuardianesDigitales/jdk21`, sin sustituir el Java existente. Las descargas de JDK y Command-line Tools se comprobaron con sus SHA-256 publicados. Gradle Wrapper 8.14.3 incorpora su checksum y utiliza ese JDK. El comando de compilación detecta estas rutas locales; no requiere cambiar `.env.local` ni instalar Android Studio para generar el APK.

**APK de pruebas generado.** `dist/guardianes-demo/1.17.0/android-debug/Guardianes-Digitales-1.17.0-android-debug.apk`, 27.497.706 bytes; SHA-256 `2584166691d840757aa544889874887900baf86696551d64562eb4cee7f93002`. Compilación y lint nativos aprobados: 285 tareas, 256 ejecutadas y 29 reutilizadas; cero errores y once advertencias de versiones disponibles, recursos de plantilla sin uso e iconos monocromos pendientes. El reempaquetado final incorpora el guardado nativo de cuadernos y aprobó 214 tareas, nueve ejecutadas. `apksigner verify` valida la firma v2 con certificado Android Debug. El manifiesto compilado confirma ID `org.guardianesdigitales.demo`, versión 1.17.0/11700, mínimo API24 y destino API36. Contiene INTERNET y el permiso interno de receptor no exportado generado por AndroidX; no solicita almacenamiento general.

La revisión retiró los once PNG de arranque de la plantilla Capacitor; el arranque usa ahora el icono aprobado de Guardianes y el fondo de la aplicación. El manifiesto conserva `allowBackup=false`, añade `fullBackupContent=false` y reglas explícitas que excluyen los nueve dominios de datos tanto de copia en nube como de transferencia entre dispositivos en Android reciente. Se comprobó que estas referencias están en el manifiesto compilado. Los respaldos voluntarios del OVA siguen disponibles. Referencia: [reglas de respaldo Android](https://developer.android.com/identity/data/autobackup).

El primer reempaquetado encontró `AccessDeniedException` al retirar una carpeta temporal de recursos dentro de OneDrive. Se corrigió la ubicación de salida: en Windows, el script configura `OVA_ANDROID_BUILD_DIR` bajo `%LOCALAPPDATA%/GuardianesDigitales/build/android/<identificador-del-workspace>`. Gradle ubica allí los productos de cada módulo y el script recoge el APK de esa ubicación. Esto conserva los fuentes en el repositorio y evita depender del borrado de directorios sincronizados. La compilación y el lint posteriores aprobaron; no se borraron datos de usuario.

Se compararon los 214 archivos del directorio público Android con el APK, incluyendo los dos archivos auxiliares que añade Capacitor. Las 210 entradas del inventario `9a82aeaf23ffaa0d6256` coinciden en tamaño y SHA-256 y se incluyen las 24 narraciones. Evidencia local: `test-results/native/apk-integrity.json`. El usuario confirmó que no tiene disponible un teléfono para esta prueba; la inspección no sustituye ejecutar el APK en un dispositivo. No es una entrega firmada para Google Play. Conservar el mismo certificado debug local permite actualizar esta instalación de pruebas; pasar a otra firma requerirá preparar respaldo y migración.

**Cuadernos y regresión web.** Las descargas HTML y ZIP de cuadernos reutilizan ahora el adaptador de archivos: diálogo nativo en Windows y compartir desde caché privada en Android. Se muestran cancelaciones y errores y se evita repetir la acción mientras está en curso. Tipado aprobado; regresión focalizada de navegador aprobada: nombre obligatorio, recuperación exacta, ajustes, contenido del HTML y descarga ZIP. No cambió el contenido pedagógico ni el enlace de impresión del portal.

**Paquete web actualizado.** `dist/guardianes-demo/9a82aeaf23ffaa0d6256/guardianes-digitales-demo-web.zip`, 22.624.692 bytes; SHA-256 `57ead8f4554879f1d7975dddd0ac60d005f02790cbde9569617cdef9c0992585`. Sus 212 archivos coinciden con el export actual y el inventario contiene 25.785.474 bytes de recursos. Sustituye como entrega actual al ZIP histórico de 12.4; ninguno está publicado.

**Instalador Windows generado.** `dist/guardianes-demo/1.17.0/windows-x64/Guardianes-Digitales-1.17.0-windows-x64.exe`, 242.662.835 bytes; SHA-256 `8d785a6768b671a54e7b012adb903aea9d08af72b897654c48f5097ecbdfe10e`. NSIS x64 para el usuario actual, español, con instalador WebView2 offline incluido. Cargo.lock y Rust 1.100.0 fijan la resolución nativa. El ejecutable incorpora el runtime C++ estático por defecto de la CLI; la inspección de dependencias no mostró un redistribuible VCRUNTIME externo. No tiene firma de editor. El primer empaquetado quedó bloqueado al abrir prematuramente el ejecutable de prueba; se cerró esa instancia y la compilación completa posterior terminó correctamente.

La instalación silenciosa terminó con código cero y registró versión 1.17.0 en `%LOCALAPPDATA%/Guardianes Digitales`; el acceso normal está disponible en Inicio. La app instalada recuperó la misma sesión, nombre obligatorio y respuesta S01 tras cerrar normalmente la versión de prueba. La verificación usó un perfil WebView2 aislado bajo `%LOCALAPPDATA%/GuardianesDigitales/qa/windows-20261115`, sin datos reales. Con desconexión simulada en WebView2, la recarga conservó la partida, comprobó hashes de los 156 recursos OVA, reprodujo audio y mostró los seis avisos de conexión para actividades externas. No sustituye instalar en una VM limpia sin WebView2 ni una prueba de otra versión del sistema.

**Revisión del 23/11/2026:** reinstalación silenciosa del mismo instalador con `/S /UPDATE`, código cero, registro de versión 1.17.0 intacto y la misma sesión, nombre y respuesta conservados al reabrir con el perfil de prueba. El cierre normal de la ventana instalada también terminó el proceso. Esta prueba confirma conservación al reinstalar la **misma versión** en este equipo; una actualización entre versiones diferentes sigue pendiente.

Se guardaron JSON, Excel, PDF, HTML y ZIP desde los diálogos nativos en destinos elegidos. Lectura independiente: Excel contiene seis hojas y la respuesta guardada; PDF de cuatro páginas conserva el texto y adjunta el JSON de la misma sesión; ZIP contiene los seis cuadernos públicos sin datos de la partida. Evidencias locales: `test-results/native/windows-resume.json`, `windows-offline.json`, `windows-exports.json` y sus archivos/capturas. Se corrigió la automatización del campo de nombre de «Guardar como» antes de certificar los destinos; no fue necesario modificar el adaptador Tauri.

**Comandos desde la raíz del repositorio.** `pnpm check:ova-native` comprueba requisitos; `pnpm build:ova-android` genera y copia el APK; `pnpm build:ova-windows` genera el NSIS Windows y exige Cargo.lock. Los artefactos quedan en `dist/guardianes-demo/1.17.0/android-debug` y `windows-x64`, respectivamente, junto con `SHA256SUMS.txt` y `build-info.json`. Ambos incorporan el inventario web `9a82aeaf23ffaa0d6256`. Ejecutar las compilaciones completas de forma secuencial porque comparten `out`; en esta comprobación se sincronizó Android después de terminar el export y luego se empaquetaron ambos sin volver a cambiarlo.

## 13. Registro de decisiones

| ID / fecha | Decisión | Estado y justificación |
|---|---|---|
| D01 · 12/11/2026 | Limitar esta ejecución a F0 y un Markdown | Confirmada por instrucciones del usuario; implementación requiere nueva aprobación |
| D02 · 12/11/2026 | Conservar nombre obligatorio del demo actual | Confirmada expresamente en la continuación; prevalece sobre la frase del adjunto |
| D03 · 12/11/2026 | Nombre de juego separado de Auth anónima | Propuesto: conservar experiencia y minimizar datos remotos; no autenticar por nombre |
| D04 · 12/11/2026 | Núcleo OVA compartido con controladores/adaptadores | Propuesto: evita duplicación y mantiene contratos de investigación |
| D05 · 12/11/2026 | Demo estático en origen independiente | Propuesto: simplifica SW, Auth y empaquetado; requiere decidir alojamiento |
| D06 · 12/11/2026 | IndexedDB con Dexie como candidato preferido | Propuesto: atomicidad y migraciones; validar antes de añadir dependencia |
| D07 · 12/11/2026 | Outbox propia y registros remotos idempotentes | Propuesto: primer inicio sin Auth y confirmación explícita sin depender de caché SDK |
| D08 · 12/11/2026 | Colección raíz `ova_demo_sessions` | Propuesto, no creada: aislamiento de instituciones y reportes |
| D09 · 12/11/2026 | Mantener exploración efímera y tutorial | Propuesto sobre comportamiento existente; evita estadísticas engañosas |
| D10 · 12/11/2026 | Tauri Windows y Capacitor Android | Viabilidad documental; aceptación pendiente de prototipos y herramientas |
| D11 · 12/11/2026 | Modal de instalación/descarga y botón del instrumento | Requisito conservado del primer adjunto; publicar solo artefactos comprobados |
| D12 · 12/11/2026 | No corregir fallos, rotar credenciales o desplegar durante F0 | Restricción de F0; F1 sí autoriza H10/H11. Rotación y despliegue continúan fuera de alcance |
| D13 · 12/11/2026 | Conservar horizontal y arte con sus límites editoriales actuales | Decisión previa del proyecto; cualquier cambio de accesibilidad/arte importante debe acordarse |
| D14 · F1, cierre 13/11/2026 | Trabajar en `main`, sin crear ramas ni commits | Autorización expresa posterior del usuario; reemplaza la propuesta de rama aislada de F0 |
| D15 · F1 | Seleccionar Next estático separado | Build independiente aprobado, reutiliza dependencias y componentes; no se necesitó Vite ni cambiar la configuración principal |
| D16 · F1 | Compartir `OvaAdventure` y `useOvaController`, inyectar almacenamiento y transporte | Grafo de dependencias y prueba del artefacto sin servidor; una sola lógica educativa |
| D17 · F1 | Conservar localStorage y nombre obligatorio; preparar interfaces futuras | Evita migrar partidas o introducir sincronización sin la fase correspondiente; F2 deberá adaptar el guardado asíncrono |
| D18 · F1 | Seleccionar Firebase por nombre exacto | Evita tomar una app nombrada por orden de registro; conserva `[DEFAULT]` del instrumento |
| D19 · F1 | Normalizar LF y actualizar la expectativa de Bit | Causas comprobadas; ningún cambio de relatos, hashes, arte o voces |

## 14. Seguimiento por fases

| Fase | Estado | Funcionalidades abordadas | Archivos modificados | Pruebas | Riesgos | Pendientes |
|---|---|---|---|---|---|---|
| 0 | Auditoría completada | Arquitectura, inventario, diseño y plan | Solo este Markdown | 118/120 históricas; tipado y alcance aprobados | Fallos de base resueltos en F1; compatibilidad nativa no demostrada | Aprobación F1 recibida posteriormente |
| 1 | Completada; lista para revisión | Entrada estática, UI/controlador comunes, adaptadores, contratos, Firebase por nombre, H10/H11 e inventario | Relación completa en 14.1 | 123 unitarias, 56 de emuladores, 6 de navegador estático y 40 de portal aprobadas; 7 omitidas preexistentes; dos compilaciones aprobadas | Validación física y capacidades futuras pendientes; sin regresiones detectadas en lo ejecutado | Autorización de continuación recibida |
| 2 | Implementada; validada localmente | Dexie, migración, sesiones archivadas, cola, app Auth separada, recibos y conflictos | `src/lib/ova-demo/{database,cloud,sync}.ts`, controlador, reglas y pruebas | 6 casos locales; 60 casos de integración; transporte real en emuladores aprobado | Configuración remota no activada; retención por definir para producción | Probar restauración Auth en WebView real y configurar remoto solo al publicar |
| 3 | Implementada; validada en web y Windows | Inventario; JSON/XLSX/PDF; cuadernos HTML/ZIP y destinos nativos | Exportadores, herramientas UI, fuente OFL y scripts | Formatos web sin red; cinco guardados nativos Windows y lectura independiente aprobados | Compartir Android pendiente de teléfono | Comprobar archivos y compartir en Android |
| 4 | Implementada; aceptación física pendiente | Dos identidades PWA, preparación verificada, reparación y actualización explícita | SW, manifiestos, iconos y UI de instalación | Offline, actualización con fallo/recuperación e instrumento aprobados en Chrome | Dos instalaciones reales y actualización física no certificadas | Orígenes finales, instalar ambas y probar actualización |
| 5 | Instalador generado y probado localmente | Tauri/NSIS, WebView2 incluido, guardado, recuperación y recursos locales | `apps/guardianes-demo/src-tauri`, adaptadores y script; EXE en 12.5 | Instalación, nombre/progreso, desconexión simulada, audio y cinco exportaciones aprobados | Sin firma de editor ni VM limpia | Probar primera instalación sin red en equipo limpio y decidir firma |
| 6 | APK debug generado y verificado | Capacitor, archivos/compartir, Atrás, permisos mínimos | `apps/guardianes-demo/android`, APK y comprobaciones en 12.5 | Build aprobado; firma v2 válida; 214 archivos y 24 audios íntegros | Sin dispositivo conectado; aceptación física pendiente | Probar arranque offline, navegación, exportación, suspensión y actualización; firma release posterior |
| 7 | Implementada; validada en web | Seis enlaces aprobados más Interland final | Configuración central, cierres, Desafíos, invitación final y estilos | Seis juegos iniciados sin cuenta; introducción Interland accesible; enlaces, aviso offline y progreso inalterado aprobados | Disponibilidad de terceros | Validación final nativa y docente |
| 8 | Consolidación local realizada; cierre integral pendiente | Regresión, documentación única, instaladores y procedimientos | Este documento y pruebas/scripts relacionados | Regresión de 12.4 más prueba focalizada de cuadernos, EXE instalado y APK íntegro de 12.5 | No confundir pruebas locales con aceptación en todos los equipos | Teléfono, VM limpia, accesibilidad humana y distribución configurada |

Estado inicial F1: `main`, HEAD `89841dd8f5eeff662fd74d4297b6de9ff54ef612`; `docs/README.md` modificado, `docs/fase-diseno-ova-guia-maestra-chatgpt.md` y este plan maestro sin versionar. Los dos primeros archivos se conservan y no forman parte de la implementación. SHA-256 de referencia: README `de5caa77a0580a5a06914fefc1dfee3b27189673eba61fd5b67d61bf9b800d37`; guía académica `5f38665ced5f381eb0a6078b15accb1d73b032aa1a593a80babe2461937e287a`. No se cambió de rama ni se hizo commit.

### 14.1. Relación de archivos de Fase 1

| Estado | Archivos | Propósito |
|---|---|---|
| Nuevos | `apps/guardianes-demo/app/page.tsx`, `app/layout.tsx`, `next.config.js`, `tsconfig.json`, `next-env.d.ts`, `postcss.config.js`, `tailwind.config.js` (todos bajo `apps/guardianes-demo/`) | Entrada y configuración estática, estilo compartido sin layout del portal |
| Nuevos | `src/components/ova/OvaAdventure.tsx`, `OvaDemoPlayer.tsx`, `OvaNavigation.tsx`, `useOvaController.ts` | Extraer UI y controlador existentes; seleccionar persistencia, transporte y navegación |
| Modificados | `src/components/ova/OvaPlayer.tsx`, `useOvaGame.ts`, `OvaHome.tsx`, `OvaChallenges.tsx`, `OvaOrientationGate.tsx`, `OvaMissionAccess.tsx` | Compatibilidad de entradas, tipos compartidos y enlaces según contenedor |
| Nuevos | `src/lib/ova/runtime.ts`, `src/lib/ova-demo/legacyStore.ts`, `src/lib/ova-demo/contracts.ts` | Contratos actuales y futuros; mismas claves/esquema de guardado demo |
| Nuevo / modificado | `src/lib/firebaseApps.ts` / `src/lib/firebase.ts` | Selección explícita por nombre de app; configuración existente conservada |
| Modificado | `src/lib/ova/studentNotebooks.ts` | Descarga del cuaderno HTML público individual desde demo estático; ZIP existente conservado |
| Modificados | `.gitattributes`, `public/ova/assets/s02/s02_easyread.md`, `s02_transcript.md`, `public/ova/assets/s04/s04_easyread.md`, `s04_transcript.md` | LF reproducible, sin cambios semánticos ni de hashes del catálogo |
| Modificados | `.gitignore`, `package.json` | Ignorar recursos/salida generados; cuatro comandos de build/verificación/preview/prueba; ninguna dependencia nueva |
| Nuevos | `scripts/build-ova-demo.mjs`, `serve-ova-demo.mjs`, `verify-ova-demo.mjs`, `audit-ova-audio.py` | Compilación aislada, servidor estático local, verificación e inventario de solo lectura |
| Nuevos | `tests/firebase-app-isolation.test.ts`, `tests/ova-demo-boundary.test.ts`, `tests/standalone/ova-demo.spec.ts`, `playwright.ova-demo.config.ts` | Orden de inicialización, frontera de imports y aceptación del artefacto estático |
| Nuevo / modificado | `tests/fixtures/ova-play-extra.ts` / `tests/e2e/ova-challenges.spec.ts` | Reutilizar el mismo ayudante de interacción de los doce desafíos sin duplicarlo |
| Modificado | `tests/ova-bit-support.test.ts` | Corregir expectativa obsoleta y comprobar la guía de cada tarjeta pendiente |
| Actualizado | `docs/guardianes-digitales/PLAN_TECNICO_OVA_MULTIPLATAFORMA.md` | Único documento de seguimiento de esta evolución |

Se conservaron `src/app/`, `src/server/`, las reglas e índices Firebase, `next.config.js` principal, `tsconfig.json`, `pnpm-lock.yaml`, `.env.local`, catálogos pedagógicos, imágenes y audios. Los artefactos `out`, `.next`, recursos copiados, capturas y registros de prueba no se incorporan al código versionable. La copia de seguridad externa no se tocó.

En la comprobación final apareció además `docs/prompt-fase-diseno.md` como archivo sin versionar, ausente del estado inicial. No fue creado ni modificado por esta implementación; se conserva fuera del alcance de F1.

### 14.2. Archivos de la continuación F2–F8

| Área | Archivos principales | Cambio |
|---|---|---|
| Persistencia | `src/lib/ova-demo/database.ts`, `cloud.ts`, `sync.ts`, `contracts.ts`; `useOvaController.ts`, `OvaStandalonePlayer.tsx`, `firestore.rules` | Sesiones locales y outbox; Auth separado y recibos; reglas nuevas sin modificar permisos del estudio |
| Exportación y distribución | `export-data.ts`, `exporters.ts`, `files.ts`, `platform.ts`, `native.ts`; `OvaDemoTools.tsx`, `OvaOffline.tsx`, `OvaNativeLifecycle.tsx`; CSS y `public/ova/fonts` | Formatos y destinos, archivo, copias, preparación offline, actualización y ciclo de vida nativo |
| PWA | `scripts/prepare-ova-offline.mjs`, `ova-service-worker.js`, `prepare-app-icons.mjs`; `apps/guardianes-demo/static`; `public/instrument*`; `InstrumentInstall.tsx`, `src/app/layout.tsx` | Inventario, dos manifiestos/iconos/SW, instalación y fallback del instrumento |
| Windows/Android | `apps/guardianes-demo/src-tauri`, `capacitor.config.ts`, `android`, `package.json`, `.env.example`; `scripts/build-ova-native.mjs`, `install-ova-windows-build-tools.ps1` | Cargo.lock y toolchain Rust fijados; wrapper Gradle con checksum; diagnóstico y copia de instaladores con SHA-256; APK debug generado |
| Actividades | `src/lib/ova/importedActivities.ts`, `OvaImportedActivities.tsx`, `imported-activities.css`; `OvaChallenges`, `OvaMissionIdentity`, `OvaGrandFinal` | Seis recursos aprobados y complemento Interland, sin eventos ni puntuación |
| Validación | `tests/ova-demo-{storage,export,boundary}.test.ts`, `ova-imported.test.ts`; `tests/emulator/ova-demo*.test.ts`; `tests/standalone`; `tests/e2e/instrument-pwa.spec.ts`; scripts de integridad/enlaces | Casos de fallos, privacidad, offline, recursos, exportación, actualización y apertura externa |
| Dependencias/documentación | `package.json`, `pnpm-lock.yaml`, `.gitignore`, este plan | Versiones JS fijadas, artefactos y claves de firma ignorados, estado consolidado |

Los hashes de `docs/README.md` y de la guía académica coinciden con la línea base. `docs/prompt-fase-diseno.md` se conserva. No cambiaron las rutas API, `src/server`, índices Firestore ni configuración Next principal. La única ampliación de reglas está bajo la nueva colección demo; no se publicaron.

## 15. Información para actualizar la Fase de Diseño académica

El texto siguiente está redactado como diseño previsto, no como implementación ni resultado de aprendizaje. Se relaciona con [la guía académica local](../fase-diseno-ova-guia-maestra-chatgpt.md), consultada sin modificarla. No se afirma haber localizado o editado un documento Word definitivo.

### Storyboard y navegación — sección 2 y Anexo A

Se propone conservar las seis misiones y sus siete momentos, las decisiones narrativas, los personajes y la secuencia de reflexión. El diseño dispondrá de dos accesos: el instrumento de investigación con sus sesiones institucionales y una demostración independiente de Guardianes Digitales. La demostración mantendrá la elección del nombre de usuario para personalizar el diálogo con Bit, sin incorporar correo, contraseña ni registro de cuenta.

Se contempla una entrada directa al mapa de Ciudad Conecta, acompañada de un acceso compacto a instalación y descarga. La exploración libre permitirá al docente recorrer las 42 escenas y revisar cierres sin completar las actividades previas. Esta navegación conservará el tutorial contextual de Bit y distinguirá las vistas de revisión del avance de una partida.

### Actividades de aprendizaje — sección 3 y matriz de la sección 5

Se prevé incorporar una actividad externa complementaria por misión, configurable mediante nombre, plataforma y enlace. La selección de diseño ya está aprobada: los seis nombres, plataformas y enlaces definitivos se recogen en la sección 10. Las actividades serán opcionales y estarán separadas de los desafíos propios; no otorgarán puntos, no desbloquearán misiones ni aportarán resultados a la investigación. Requerirán conexión y se propondrán al cierre sin interrumpir el recorrido central. Interland se contemplará como invitación adicional después del reconocimiento final, sin sustituir la actividad S06. Esta decisión de diseño no implica resultados de aprendizaje demostrados.

Las decisiones, talleres, producciones y reflexiones del juego conservarán sus objetivos y mediación docente. Los puntos de desafíos se contemplan como retroalimentación recreativa; no se interpretarán como medida automática de ética o ciudadanía digital.

### Experiencia de usuario y accesibilidad — sección 6

Se diseñará un comportamiento híbrido automático: el alumnado no tendrá que escoger entre modo online y offline. La aplicación permitirá continuar la aventura y guardar localmente ante una interrupción de red; al recuperar el servicio, el sistema intentará sincronizar los registros pendientes y mostrará estados discretos de guardado.

Se conservarán lectura, narraciones masculina y femenina, apoyos de Bit y ajustes de visualización. Se contempla verificar controles táctiles, teclado, foco, lector de pantalla, tamaño de texto, reducción de movimiento y disposición horizontal en dispositivos reales. La existencia de estos apoyos será un criterio de diseño a validar; no se declarará accesibilidad universal ni conformidad normativa sin evaluación.

### Recursos tecnológicos — sección 7 y equivalencia de medios del Anexo C

Se propone una base de código compartida con una PWA para el instrumento y web/PWA/Windows/Android para la demostración. Las versiones nativas incluirán los recursos esenciales para iniciar sin internet; la PWA demo requerirá una descarga inicial verificada. Se prevé aprovechar las ilustraciones y narraciones existentes, conservando su identidad visual y sus condiciones de uso.

Para el documento de diseño se especificará una entrada web estática independiente basada en Next, alimentada por los mismos componentes, contenidos y controlador del OVA integrado. Los adaptadores distinguirán navegación, persistencia y servicios de aula para permitir una evolución gradual sin duplicar el videojuego. La demostración mantendrá su nombre obligatorio de juego; la identidad anónima técnica se contemplará como una responsabilidad independiente. Se identificarán 24 narraciones activas y seis lotes originales de respaldo, evitando contabilizar los respaldos como recursos adicionales del recorrido. Los formatos de distribución y la sincronización se expresarán como capacidades previstas sujetas a validación.

Se contempla almacenamiento local transaccional para sesiones, respuestas, decisiones y puntuaciones, con una cola de sincronización separada. Firebase conservará los datos de demostración en una estructura independiente de los instrumentos y aplicaciones de investigación. La autenticación anónima operará de forma técnica e invisible, mientras el nombre de juego seguirá personalizando la experiencia.

La aplicación permitirá exportar resultados disponibles a Excel, PDF y JSON sin depender de Firebase. El JSON se contempla como respaldo estructurado; el PDF y el Excel facilitarán consulta y revisión sin inventar valoraciones pedagógicas. Los materiales de papel seguirán siendo un apoyo complementario a la mediación docente.

### Criterios de aceptación — Anexo D

Se prevé aceptar la solución cuando conserve las seis misiones, las voces, los desafíos, el tutorial y la exploración; reanude una sesión después de cerrar; evite duplicados al reconectar; mantenga separados demo e investigación; genere archivos legibles sin red; instale ambas PWA con destinos distintos; y permita primer inicio offline de los instaladores comprobados. La aplicación mostrará disponibilidad offline únicamente cuando los recursos esenciales estén completos.

La validación incluirá observación docente y con estudiantes, dispositivos físicos y revisión de accesibilidad. Estas comprobaciones constituirán criterios de aceptación de la solución; no se presentarán como resultados educativos ya obtenidos ni como evidencia causal del estudio.

## 16. Pendientes, decisiones y siguientes pasos

La autorización para continuar hasta Fase 8 ya está recibida. No hace falta volver a aprobar F2/F3 ni las actividades seleccionadas. Los límites pendientes son de herramientas, configuración final y aceptación física, no de autorización para seguir implementando localmente.

1. El EXE está generado, instalado, reinstalado y probado localmente, con partida conservada y guardado en los destinos elegidos. Falta primera instalación sin red en VM limpia sin WebView2 y actualización entre versiones distintas. El NSIS incluye WebView2 offline; no se ha aplicado firma de editor.
2. Instalar el APK debug generado y probarlo en dispositivo real: primer arranque en modo avión, audio, teclado, Atrás, compartir archivos, suspensión, reconexión y actualización. SDK36 y JDK21 ya están instalados y `pnpm build:ova-android` reproduce el paquete. Definir una clave release custodiada fuera del repositorio cuando se prepare distribución; no se generó ni publicó una clave release.
3. Definir un origen independiente y HTTPS para la demo; alojar únicamente `apps/guardianes-demo/out`. No ubicar el SW demo en el origen raíz del instrumento. Probar instalación simultánea de ambas PWA, desinstalación, actualizaciones y almacenamiento en navegadores objetivo. Las versiones antiguas de caché se conservan para no retirar el respaldo durante una instalación fallida; revisar el espacio si se acumulan muchas actualizaciones.
4. La copia remota permanece deshabilitada sin sus variables públicas específicas. Antes de habilitarla: elegir proyecto/origen, proveedor anónimo, cuotas, retención y supresión; el propietario publica manualmente las reglas probadas. Ningún cambio de esta sesión modificó Auth o Firestore productivos.
5. La persistencia local no promete sobrevivir al borrado de datos o desinstalación. Reiniciar archiva la aventura y su cola pendiente; los respaldos JSON no tienen todavía importador automático. Conservar exportaciones y revisar las copias en conflicto sin fusionarlas a ciegas. En caso de pérdida de UID se conserva lo local y se bloquea la vinculación automática a otra identidad.
6. Completar revisión docente de las seis actividades, escucha de las dos voces y usabilidad/accesibilidad con estudiantes y dispositivos físicos. La disponibilidad de plataformas externas puede cambiar; informar antes de sustituir un recurso aprobado.
7. Completar F8 únicamente cuando existan las evidencias nativas y físicas pendientes. No hubo commit, push, despliegue ni migración productiva. Los cambios personales previos se conservan.

**Pendiente histórico de credenciales que se mantiene abierto:** revocar y sustituir la clave de cuenta de servicio Firebase Admin expuesta y generar/reemplazar `PARTICIPATION_SECRET` donde se usó. Sanear `.env.example` no resolvió la exposición histórica. No se modificó `.env.local`, no se copiaron valores, no se reescribió historial y no se realizó rotación. Véase [modelo y privacidad, sección 9](../data-model-and-privacy.md#9-credenciales-acción-externa-inmediata-pendiente).

## 17. Visita guiada de demostración para Mauricio Esteban Buitrago Ropero

La entrada del modo demo muestra una invitación breve junto al campo de nombre. Solo después de ingresar a la demo con una variante suficientemente parecida a «Mauricio Buitrago» o al nombre académico completo se monta la visita especial. `src/lib/ova/mauricioGuide.ts` normaliza acentos, mayúsculas y separadores, y compara los nombres y apellidos presentes con distancia de edición que contempla inversiones. La coincidencia no autentica ni concede permisos. El nombre de juego y los diálogos normales de Bit permanecen como estaban; la guía usa la grafía canónica.

`OvaMauricioGuide.tsx` reutiliza los modales y las ilustraciones de Bit. Primero ofrece cinco pantallas breves sobre aprendizaje interactivo, acceso y conexión, herramientas de aula, accesibilidad y recursos de consulta. Después señala once lugares: mapa, misiones, desafíos, Bit, progreso, ajustes, exploración libre, cuadernos, consulta del caso, PDF de cada misión e instalación. Las dos estaciones nuevas abren una vista previa de S01 mediante exploración libre, sin escribir en la partida. La bienvenida identifica Taller de Innovación en OVA, la Maestría en Pedagogía para la Era Digital y la Universidad Libre. Tiene pasos anterior/siguiente, cierre con Escape, foco de teclado, resaltado, desplazamiento, cierre, continuación y repetición. El botón de repetición solo existe durante la sesión demo reconocida. El recorrido no escribe puntos, registros, evaluaciones ni datos Firebase.

La guía enlaza al panel real «Mi aventura y respaldos» en la demo independiente y explica la instalación desde un navegador compatible tras preparar recursos. El ZIP de cuadernos sí se descarga desde Misiones. Los instaladores EXE y APK están generados localmente, pero no hay URL pública de descarga; la guía no muestra botones falsos. Las actividades importadas requieren internet. La partida demo se guarda localmente; la copia remota depende de configuración específica y no se promete como disponible. La experiencia de aula conserva su comportamiento de sesiones y seguimiento por separado.

Pruebas localizadas: `tests/ova-mauricio-guide.test.ts` cubre variantes y rechazos del nombre; `tests/standalone/mauricio-guide.spec.ts` cubre la secuencia completa, conservación de la revisión local, exclusión de otros nombres, acceso a instalación y vista horizontal táctil. Las pruebas físicas de APK siguen pendientes por falta de dispositivo Android disponible; tampoco se han publicado instaladores o la web demo en un origen HTTPS independiente.

Los artefactos de esta primera visita fueron reemplazados por las compilaciones de la sección 18, que incluyen los nuevos materiales. No hay URL pública de descarga ni prueba física Android.

## 18. Materiales PDF, consulta de casos y autoría

Cada misión dispone de un PDF del caso original y una lectura complementaria original. Los doce archivos se generan con `pnpm build:ova-materials` desde el caso canónico y `src/lib/ova/missionMaterials.json`; véase [Materiales y consulta de casos](MATERIALES_Y_CONSULTA_DE_CASOS.md). La lectura **es opcional, amplía la misión y nunca se necesita para completarla**. El caso PDF se ofrece desde el paso 2 para no adelantar el dilema; en el paso 1 Bit muestra solo la introducción. Desde el paso 2 al 7, «Recordar el caso» recupera el relato y los personajes sin alterar respuestas o progreso. Los botones PDF están al pie de cada pantalla de misión. En navegador descargan; en las aplicaciones nativas emplean el selector existente para guardar o compartir. Los doce archivos entran en el inventario sin conexión de la demo independiente.

La autoría se centraliza en el layout del portal, el layout independiente y el pie de la vista inmersiva, con el texto exacto «Diseñado y desarrollado por Héctor Betancourt y Paula Restrepo». La guía del profesor muestra los nuevos recursos sobre controles reales de S01. Las pruebas localizadas abarcan reconocimiento, presentación, seis casos en pasos 1/3/7, estado de avance inalterado, 12 respuestas PDF, descarga, móvil horizontal y créditos. La compilación del portal y de la demo independiente pasa; las advertencias de hooks del área administrativa preexistente no corresponden a estos componentes.

**Distribuciones locales actualizadas:** Windows EXE `dist/guardianes-demo/1.17.0/windows-x64/Guardianes-Digitales-1.17.0-windows-x64.exe` (322.871.396 bytes, SHA-256 `8b31285abb7325cb10c2be541fc805e92edfeea5449124a693c791fa554b9841`, sin firma de editor); Android APK de pruebas `dist/guardianes-demo/1.17.0/android-debug/Guardianes-Digitales-1.17.0-android-debug.apk` (27.511.918 bytes, SHA-256 `cdf0f8be2ab67ba3560c22bd5c4095e4a698fc53e5389686a8f09685ae2e2fb8`, firma debug v2 verificada); web ZIP `dist/guardianes-demo/95667c664d1e8fa52ee1/guardianes-digitales-demo-web.zip` (22.778.068 bytes, SHA-256 `0eb26caa86a37fa4602afad166d8bf5426c786eaee39a597a6f0311e52a26644`, 224 archivos, incluidos 12 PDF). No hay URL pública de descarga. Falta prueba física del APK porque no hay teléfono Android disponible.

## 19. Ajustes de instalación, autoría y nueva distribución local · 25/11/2026

El juego ofrece en **Ajustes** un acceso visible a «Instalar o descargar», con preparación y verificación sin conexión en la demo independiente. El aviso de instalación del navegador se conserva desde la entrada al juego; el botón de instalación solo aparece si el navegador lo ofrece y solo se habilita después de verificar los recursos. El portal del instrumento conserva su propia instalación y no se confunde con la demo. Las tarjetas Windows y Android muestran un enlace únicamente si están configuradas URL HTTPS, versión, tamaño y SHA-256 válido para un archivo publicado. La configuración central es `src/lib/ova/installLinks.ts`, con las cuatro variables públicas `NEXT_PUBLIC_OVA_WINDOWS_{DOWNLOAD_URL,VERSION,SIZE,SHA256}` y sus equivalentes `NEXT_PUBLIC_OVA_ANDROID_...`. No se ha configurado ninguna URL, por lo que las tarjetas informan que la descarga no está publicada. El botón de respaldo de la demo permanece disponible.

**Autores** se abre desde Ajustes y desde el reconocimiento final. El modal muestra Paula Restrepo y Héctor Betancourt en fichas con espacios explícitos para fotografía y biografía. La invitación y el cierre de la visita para Mauricio emplean voz plural («preparamos», «con nosotros»); los diálogos habituales de Bit y los datos de estudiantes no cambiaron. Se igualaron tamaño mínimo, contorno, color y foco de los controles implicados sin alterar las mecánicas.

Los archivos de la sección 18 fueron sustituidos por estas compilaciones locales de la misma versión semántica, con nuevas huellas:

| Plataforma | Archivo local | Bytes | SHA-256 | Estado |
| --- | --- | ---: | --- | --- |
| Windows x64 | `dist/guardianes-demo/1.17.0/windows-x64/Guardianes-Digitales-1.17.0-windows-x64.exe` | 322.872.469 | `f625241109a0021ebe15c5a0eff09d93e024c600dab14a5dd80e34175c6d0efd` | Compilado; sin firma de editor ni URL pública |
| Android | `dist/guardianes-demo/1.17.0/android-debug/Guardianes-Digitales-1.17.0-android-debug.apk` | 27.528.460 | `668f4914d1801a75a4ca61e9ad61f3fd89ee18e69abd21d8477382328b26c189` | APK debug; sin prueba en teléfono ni URL pública |

El script verificó el export estático antes de cada empaquetado. Las pruebas localizadas de navegador cubren Ajustes, ausencia de enlaces falsos, modal de autores, reconocimiento final, teléfono, instalación condicionada y la visita de Mauricio. Falta publicar una distribución aprobada y conectarla mediante URLs verificadas; no se subieron binarios ni se modificó la app publicada.

## 20. Decisión de aceptación de instaladores · 26/11/2026

El equipo creador acepta el EXE y el APK identificados por las rutas y huellas de la sección 19 como **distribuciones definitivas del contenido actual**. No solicita más pruebas de aceptación de estos dos archivos. Esta decisión reemplaza, para esta entrega, las pruebas físicas y de equipo limpio enumeradas como pendientes en la sección 16; allí se conserva el historial técnico, pero esas pruebas no bloquean la entrega. El EXE sigue sin firma de editor y el APK sigue firmado con certificado debug. No describirlos como firmados para una tienda ni como probados en un teléfono.

La aceptación no crea por sí sola enlaces de descarga. Los binarios están en `dist/` y no se incluyen en el push ordinario del repositorio ni en el despliegue automático de Vercel. Para habilitar los dos botones de **Ajustes**, publicar los archivos en un alojamiento HTTPS accesible a sus destinatarios y configurar las URL, versión, tamaño y SHA-256 de `src/lib/ova/installLinks.ts`. Si cambia el OVA —incluidas las futuras biografías y fotografías—, ejecutar de nuevo `pnpm build:ova-android` y `pnpm build:ova-windows` de forma secuencial, revisar las nuevas huellas y actualizar los archivos y enlaces publicados. La versión aceptada hoy no se modifica retroactivamente.

Pendientes funcionales y de contenido del OVA, independientes de esa aceptación: incorporar las minibiografías y fotografías que entregará el equipo; decidir y preparar un origen HTTPS independiente para la demo instalable desde navegador; publicar y conectar los binarios aceptados si se desea descarga desde Ajustes; y decidir si se habilita la copia remota opcional de la demo, cuya configuración, reglas y política de conservación siguen sin activar. La observación pedagógica y de accesibilidad es una mejora de validación humana, no una condición nueva para aceptar estos instaladores. Las seis misiones, la lectura PDF opcional, las actividades importadas, la visita de Mauricio y el modal de autores ya están implementados localmente.

## 21. Autores y visita pedagógica interactiva · 29/11/2026

La autoría usa los nombres completos Héctor Hernán Betancourt Ramírez y Paula Andrea Restrepo Castro. El footer común de portal, demo y vista inmersiva presenta el título del proyecto, nombres, «Ver más», maestría y Universidad Libre · Seccional Bogotá. Reutiliza `OvaAuthors` desde ese enlace, Ajustes, el reconocimiento final y la visita especial; las biografías y formación aprobadas se centralizan en `src/lib/ova/credits.ts`. Las fotos originales `docs/img1.jpeg` (Paula) y `docs/img2.jpeg` (Héctor) se conservan; sus copias públicas están en `public/ova/autores/`. El diálogo permite desplazamiento interno, Escape, botón visible y devolución de foco al contexto previo.

La ruta de Mauricio evoluciona en su único componente existente. `mauricioVisit.ts` centraliza catorce estaciones y ocho bloques del explorador; `useVisitSpotlight` mide controles renderizados y visibles, observa la llegada o retirada del elemento y ofrece una recuperación sin bloquear el avance. La bienvenida diferencia visita, exploración libre y funciones. La guía no es modal durante las interacciones: permite tocar mapa, pasos de misión, decisiones y laboratorio reales, abrir a Bit y recordar el caso, consultar PDF, cambiar ajustes intencionalmente y descargar cuadernos. Tiene índice, reducción del panel, pasos, omisión, pausa, continuación y cierre con acceso a los autores.

La clave local `ova-mauricio-visit-v2` guarda solo versión, identificador de etapa y preferencia de navegación; se valida al leer y no obliga a repetir la bienvenida. El reconocimiento flexible sigue exclusivamente dentro de la demo. `OvaAdventure` conserva una instantánea de la vista y del modo revisor anterior; durante la visita las respuestas y desafíos usan el estado de revisión en memoria. Voz y forma de juego también son temporales. Pausar o terminar restaura la vista y las respuestas previas, sin modificar GameSave, ranking ni Firebase. El historial de esas vistas se reemplaza para que Atrás no recupere una demostración como si fuera una misión normal. Los ajustes que el usuario cambia expresamente se conservan; la guía no aplica cambios automáticos de preferencias.

Esta entrega usa versión de distribución **1.18.0** (Android 11800), conservando la identidad de aplicación, la firma existente y el esquema local. Las distribuciones 1.17.0 aceptadas en la sección 20 se conservan. El usuario hace el push y Vercel despliega el portal; la demo instalable y los enlaces públicos EXE/APK continúan requiriendo alojamiento y configuración propios. La copia remota de la demo y la rotación histórica de credenciales siguen pendientes.

Para empaquetar ambas plataformas con exactamente los mismos recursos, generar primero una distribución con el comando normal y, después de comprobar su export, usar `pnpm build:ova-android --reuse-verified-web` (o el equivalente Windows). Esta opción explícita omite solo una segunda compilación web; mantiene siempre `verify-ova-demo.mjs`. Si cambia cualquier fuente del OVA, volver a usar primero el comando normal. No editar fuentes durante una compilación: los paquetes finales se generan desde el código estable.

**Verificación final del código estable:** 39 pruebas unitarias de reconocimiento y memoria; 16 recorridos focalizados de navegador sobre autores, visita, pausa/reanudación, índice, explorador, comparación de consecuencias, ausencia de escrituras académicas, tres tamaños de pantalla y recursos; dos regresiones adicionales del guardado normal y los 42 pasos del modo revisor; y comprobación del footer del portal fuera del juego. Todos aprobados. La prueba de la visita comprueba arranque sin errores de consola y compara el GameSave y la revisión local antes y después. Se verificaron Escape y devolución de foco; las fotos públicas coinciden byte a byte con los originales entregados. Compilaron portal y demo, y pasó el lint localizado sin advertencias. El build general conserva las advertencias administrativas preexistentes, ajenas a esta intervención.

**Distribuciones finales 1.18.0:** ambas incorporan el mismo export `5574f3b3268d77c06c3f`, con 226 recursos sin conexión. El APK se contrastó contra las 226 huellas del inventario sin diferencias e incluye el HTML y los controles finales de la visita; evidencia local `test-results/native/1.18.0-apk-integrity.json`. El EXE terminó su compilación optimizada y el empaquetado NSIS. Las huellas de ambos archivos se comprobaron nuevamente desde disco.

| Plataforma | Archivo local | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| Windows x64 | `dist/guardianes-demo/1.18.0/windows-x64/Guardianes-Digitales-1.18.0-windows-x64.exe` | 323.413.227 | `ce194b6fb380ebebfe7b0b6df394860178cfc70794c028142eb38e7c9d981c6f` |
| Android | `dist/guardianes-demo/1.18.0/android-debug/Guardianes-Digitales-1.18.0-android-debug.apk` | 27.821.826 | `653573427d33e398a12afb94647fb431386ee76ebd3e1013703ba4e26080529a` |

Las firmas conservan las características aceptadas: EXE sin firma de editor y APK con firma debug. No se publicaron archivos, reglas ni cambios en Firebase. El push y despliegue del portal corresponden al usuario; los enlaces HTTPS de los instaladores y el origen de la demo independiente siguen sin configurarse.

## 22. Descargas públicas verificadas · 29/11/2026

El aviso de Ajustes responde a la falta de alojamiento público, no a un fallo de compilación: los instaladores de `dist/` no se incluyen en el push ni en el despliegue de Vercel. Se preparó `pnpm publish:ova-installers`, que por defecto solo verifica ambos archivos (versión, tamaño y SHA-256) y genera notas, enlaces propuestos y sumas de comprobación en `dist/guardianes-demo/1.18.0/publication/`. No cambia enlaces de la aplicación ni publica nada en ese modo.

El usuario autorizó expresamente publicar solo los instaladores en un repositorio público separado. Se ejecutó `pnpm publish:ova-installers --publish --create-repository`, creando `HectorBetan/guardianes-digitales-descargas` y publicando [Guardianes Digitales 1.18.0](https://github.com/HectorBetan/guardianes-digitales-descargas/releases/tag/v1.18.0). Los adjuntos son únicamente los dos instaladores y `SHA256SUMS.txt`; el repositorio original conserva su visibilidad y no se subieron código, archivos de entorno ni registros de investigación. Se usó la sesión GitHub local sin escribir ni mostrar sus credenciales. El script permite reanudar la publicación y no sustituye archivos diferentes de una versión ya publicada.

El script descargó completos ambos archivos públicamente, sin autenticación, y comprobó tamaños y SHA-256 contra los originales de la sección 21. Solo entonces escribió `src/lib/ova/native-downloads.json`. Ajustes utiliza esa configuración versionada sin necesitar variables nuevas en Vercel, conservando las variables de entorno anteriores como alternativa. El usuario realiza después su push habitual para activar los botones en el portal. La estación de instalación de Mauricio explica el acceso a ambas descargas desde Ajustes.

Enlaces verificados:

- [Windows x64 · EXE 1.18.0](https://github.com/HectorBetan/guardianes-digitales-descargas/releases/download/v1.18.0/Guardianes-Digitales-1.18.0-windows-x64.exe), 323.413.227 bytes, SHA-256 `ce194b6fb380ebebfe7b0b6df394860178cfc70794c028142eb38e7c9d981c6f`.
- [Android · APK 1.18.0](https://github.com/HectorBetan/guardianes-digitales-descargas/releases/download/v1.18.0/Guardianes-Digitales-1.18.0-android-debug.apk), 27.821.826 bytes, SHA-256 `653573427d33e398a12afb94647fb431386ee76ebd3e1013703ba4e26080529a`.

Estos son exactamente los binarios aceptados de la sección 21. La instalación desde navegador de la demo independiente sigue requiriendo su origen HTTPS propio; es un pendiente separado de estas descargas. La revocación histórica de Firebase Admin y sustitución de `PARTICIPATION_SECRET` siguen pendientes.

Verificación final: seis pruebas unitarias de configuración y rechazo de enlaces inseguros; `pnpm typecheck`; lint localizado sin advertencias; compilación estática de la demo con los enlaces publicados (inventario web `0d22524ea008b40eeb79`); y tres pruebas de navegador de Ajustes/autores/móvil/instalación, todas aprobadas. Las pruebas comprueban los dos enlaces definitivos, versión y huellas visibles, controles táctiles de al menos 44 px y ausencia de desbordamiento horizontal en el diálogo. La publicación y las dos descargas públicas completas quedaron verificadas contra los originales; la configuración está lista para el push del usuario. Los binarios publicados conservan su export original `5574f3b3268d77c06c3f` y las huellas de la sección 21.

## 23. Instalación desde el navegador junto a EXE y APK · 30/11/2026

Ajustes reúne las tres alternativas en una misma cuadrícula adaptable: Windows, Android y «Desde el navegador (PWA)». `OvaBrowserInstall` explica qué es una aplicación web instalable y ofrece instrucciones desplegables para Chrome/Edge en computador, Chrome en Android y Safari en iPhone/iPad. La guía de Mauricio identifica esa tercera tarjeta y explica la disponibilidad del botón. En pantallas estrechas las tarjetas se apilan; las instrucciones conservan controles de teclado y objetivos táctiles de al menos 44 px.

La tarjeta reutiliza `OvaOffline` y el mecanismo existente de verificación de recursos. En la demo independiente, el botón real de instalación solo se habilita con recursos completos y un evento de instalación ofrecido por el navegador. El evento se consume una vez; aceptación, cancelación y errores tienen mensajes propios. La instalación detectada mediante `appinstalled` o apertura como aplicación se presenta sin volver a ofrecer ese evento. Los estados de preparación y sus errores permanecen visibles incluso si la aplicación ya está instalada.

En el portal, la tarjeta presenta instrucciones y aclara que la demo independiente aún no tiene una publicación propia para instalar desde navegador. No se ofrece una descarga ficticia ni se registra el worker del juego desde ese apartado. `OvaInstallPromptProvider` solo captura solicitudes para la demo independiente; la instalación de instrumentos mantiene su componente y manifiesto propios. El origen HTTPS independiente sigue pendiente. Referencias: [instalación de aplicaciones web](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) y [evento de instalación](https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent).

La release pública 1.18.0 y sus instaladores aceptados permanecen disponibles en el repositorio separado de descargas. Esta intervención cambia la interfaz web y sus instrucciones; los binarios ya publicados conservan sus huellas. El usuario realiza el push del repositorio principal para desplegar el portal. La revocación de la clave histórica de Firebase Admin y sustitución de `PARTICIPATION_SECRET` continúan pendientes; no se tocaron credenciales, reglas ni registros de investigación.

Verificaciones: `pnpm typecheck`, lint localizado, compilación del portal (49 páginas estáticas) y export de la demo aprobados; inventario de demo `0fe9d7f0faa060b37d41`, con 226 recursos. Cinco pruebas de navegador aprobadas: tarjetas/enlaces/autores, móvil sin desbordamiento y controles de al menos 44 px, preparación antes de instalar y aceptación/cancelación/error de la solicitud. Los eventos de instalación se simulan; cancelación y error preservan el GameSave y no generan errores de consola. Una comprobación adicional del portal en producción local confirma sus dos descargas reales, instrucciones PWA, manifiesto `/instrument.webmanifest`, solicitud «Instalar instrumento» conservada y único worker `/instrument-sw.js`, sin errores de consola. Se inspeccionaron las capturas de las dos vistas. El build general conserva las advertencias administrativas previas, ajenas a esta intervención. La demo independiente en HTTPS público y una instalación real desde ese origen quedan pendientes de su publicación.

## 24. Preparación del proyecto Vercel de la demo · 30/11/2026

El usuario autorizó crear y desplegar un proyecto independiente desde este mismo repositorio. `guardianes-digitales.vercel.app` ya responde con un sitio de seguridad digital para familias, sin el manifiesto ni el inventario de Ciudad Conecta; no se considera un origen disponible ni se modifica ese sitio. El usuario aceptó `guardianes-digitales-ova.vercel.app`, sujeto a comprobar disponibilidad en su cuenta.

Se preparó `apps/guardianes-demo/vercel.json`: proyecto estático (Framework Preset «Other»), instalación desde el lockfile raíz con pnpm 9, compilación y verificación de la demo mediante los scripts existentes, salida `out`, y cabeceras de actualización para worker, inventario y manifiesto. Al crear el nuevo proyecto, seleccionar el repositorio `HectorBetan/ciudadania-digital-app`, establecer Root Directory en `apps/guardianes-demo` y mantener activado Include files outside the root directory in the Build Step para acceder a `src/`, `public/ova/` y `scripts/` compartidos. No reutilizar la vinculación ni cambiar los ajustes del proyecto del portal.

En esta preparación inicial el acceso Vercel aún no estaba autenticado: no se encontraron credenciales locales ni token de terminal y el plugin Vercel estaba disponible pero sin añadir/conectar. Se solicitó al usuario añadir Vercel y autorizar la cuenta que administra el portal. La publicación y la comprobación del nombre quedaron pendientes de esa conexión; durante esta preparación no se creó ningún proyecto remoto ni se activó una URL de instalación sin verificar. La continuación de la sección 25 resuelve el acceso y la publicación. El push habitual del repositorio principal sigue a cargo del usuario. La revocación histórica de Firebase Admin y sustitución de `PARTICIPATION_SECRET` continúan pendientes.

Referencias de configuración: [proyectos con directorios independientes](https://vercel.com/docs/monorepos), [Root Directory y archivos compartidos](https://vercel.com/docs/builds/configure-a-build#root-directory), y [vercel.json](https://vercel.com/docs/project-configuration/vercel-json).

## 25. Publicación independiente en Vercel · 30/11/2026

Con la autorización del usuario se comprobó el acceso al equipo `hectorbetans-projects` y se creó el proyecto independiente `guardianes-digitales-ova` (`prj_FxraRujYqT9mj5wQo2WR9zFOChkI`). La dirección [guardianes-digitales-ova.vercel.app](https://guardianes-digitales-ova.vercel.app) está asignada y verificada en ese proyecto; responde públicamente mediante HTTPS sin inicio de sesión. El despliegue de producción vigente es `dpl_Ch5oJCCAyW6qrJs77Y5hSdGrdwmr`, en estado `READY`.

El proyecto está conectado a `HectorBetan/ciudadania-digital-app`, rama `main`, con raíz `apps/guardianes-demo`, archivos compartidos externos habilitados, Framework Preset «Other», Node 22 y los comandos de instalación/compilación de la sección 24. La primera publicación utiliza la salida estática local verificada mediante Build Output API v3 y `vercel deploy --prebuilt --prod`, desde una carpeta temporal vinculada exclusivamente al proyecto nuevo. Así incorpora las mejoras locales posteriores a `origin/main`, sin hacer commit ni push ni desplegar el portal. Referencia de código: HEAD local `25f52c19d16cac555113321241151faf6df6e280`, más la preparación local de Vercel conservada. Se enviaron únicamente los archivos de `apps/guardianes-demo/out` y la configuración de entrega; no se subieron entornos, servidor del portal ni datos de investigación.

La comprobación pública detectó que Vercel añadía su barra de comentarios al chunk de webpack, alterando su huella y bloqueando correctamente la preparación offline. Se deshabilitaron `enableProductionFeedback` y `enablePreviewFeedback` solo en el proyecto nuevo y se repitió la publicación del mismo paquete. Mantener ambas opciones deshabilitadas mientras la preparación offline verifique las huellas del export. La verificación final descargó los 226 recursos públicos del inventario `672fc60ec5b75a378b13` y comprobó tamaños y SHA-256 sin diferencias. También verificó manifiesto, worker, cabeceras de actualización y respuesta 404 para `/api/ova`; evidencia local ignorada: `test-results/ova-demo/vercel-public-integrity.json`. La consulta de errores/fatales del despliegue no devolvió registros; se trata de un alojamiento estático sin funciones del portal.

El proyecto existente `ciudadania-digital-app` conserva su identificador, fecha de actualización, dominios, versión de Node, protección y despliegue de producción `dpl_Bu8PrAuqBidHveqv6Qckzy9rZwZA`, iguales antes y después. No se cambiaron sus ajustes ni la interfaz del portal. Su tarjeta puede conservar el aviso anterior de disponibilidad hasta una futura actualización expresamente solicitada. El push habitual sigue a cargo del usuario; los cambios previos del espacio de trabajo permanecen.

Verificación local previa: compilación estática, comprobación de los 228 archivos de salida y sus 170 recursos OVA idénticos, y cuatro pruebas focalizadas de navegador aprobadas. Las cuatro pruebas sobre el origen HTTPS público también pasaron: preparación de los 226 recursos, recarga en frío sin red, las seis misiones y gran final, exportaciones JSON/Excel/PDF, rangos de las 24 narraciones y reparación de caché sin modificar la partida; Ajustes, descargas públicas y autores; recuperación exacta de respuestas y descarga de cuadernos; y exploración de los 42 pasos sin alterar la partida. Para las comprobaciones remotas se adaptó en archivos temporales ignorados la restricción de `localhost` al dominio público, conservando UTF-8; no se modificaron las pruebas versionadas.

La copia remota de la demo continúa deshabilitada sin sus variables específicas; no se habilitó Firebase productivo ni se publicaron reglas. La instalación real en dispositivos físicos y la instalación simultánea de ambas PWA siguen pendientes. Continúan pendientes la revocación/sustitución de la clave histórica de Firebase Admin y la generación/reemplazo de `PARTICIPATION_SECRET`; no se modificó `.env.local` ni se rotaron credenciales.

## 26. OVA independiente con respaldo Firebase · 30/11/2026

El usuario autorizó convertir la publicación independiente en el OVA de uso abierto con nombre, guardado en el equipo y respaldo Firebase, actualizar EXE/APK y mantener funcionando ambos sitios. Se conserva la implementación compartida de las seis misiones, los desafíos y la visita de Mauricio. El instrumento mantiene su demo local y el acceso de investigación por sesión; sus rutas API, permisos de investigación y datos recolectados no se migran ni modifican.

La publicación independiente utiliza el mismo proyecto Firebase `ciudadania-digital-app`, con una instancia Auth nombrada y autenticación anónima técnica persistente. No exige correo ni contraseña. Las aventuras se guardan exclusivamente en `ova_demo_sessions/{uuid}/records/{operationId}`. El nombre interno de esa colección, la base IndexedDB, los identificadores nativos y el ID PWA se conservan para mantener compatibilidad con los guardados e instalaciones existentes; no son etiquetas de modo demo en la interfaz independiente.

Cada registro contiene una instantánea educativa y un perfil versionado con nombre y punto de la visita de Mauricio. El avance de esa visita se guarda separado de las respuestas de la partida. Cambiar de nombre en el mismo equipo selecciona una aventura distinta; una identidad anónima diferente no puede leer ni sobrescribir las aventuras de otra. No hay listados públicos ni recuperación global por un nombre conocido. Para llevar una aventura a otro equipo, se exporta e importa el respaldo JSON, sin trasladar tokens ni identidades técnicas. La recuperación de la copia Firebase exige conservar la identidad y el identificador de la aventura y rechaza sobrescribir cambios locales pendientes.

Se completaron las escrituras de nombre sin respuestas, la cola duradera, las revisiones de perfil independientes, la conservación de operaciones en vuelo y las lecturas verificadas por SHA-256 de la copia remota. La interfaz independiente elimina la etiqueta Demo y el aviso permanente de guardado exclusivamente local; muestra el estado real del guardado y de la sincronización. Los errores de almacenamiento o conexión siguen siendo visibles. Ajustes del portal enlaza la dirección independiente para instalar la PWA, conservando el manifiesto y worker propios de los instrumentos.

Activación remota: se habilitó únicamente el proveedor anónimo y se añadió `guardianes-digitales-ova.vercel.app` a los dominios autorizados, preservando los anteriores. La cuenta propietaria publicó manualmente las reglas preparadas a partir de la versión que estaba realmente en producción, añadiendo solo el bloque aislado `ova_demo_sessions`. Se volvió a leer la versión publicada y coincide exactamente con el archivo preparado; las reglas previas de investigación permanecen idénticas. No se publicaron reglas desde la sesión Firebase CLI. Los cuatro valores públicos de Firebase se configuraron únicamente en el proyecto Vercel independiente. `.env.local` permanece sin cambios; las credenciales administrativas nunca se incorporan al artefacto estático ni a los instaladores.

Se publicaron los [instaladores 1.19.0](https://github.com/HectorBetan/guardianes-digitales-descargas/releases/tag/v1.19.0), conservando los identificadores de Windows/Android para permitir la actualización. Ambos se descargaron íntegramente sin autenticación y coinciden con sus SHA-256. Los instaladores consultan en su origen HTTPS el manifiesto de descargas verificadas, lo que permite anunciar los nuevos binarios sin una dependencia circular entre su contenido y su propia huella. La respuesta pública permite CORS sin credenciales y solo se aceptan enlaces del repositorio de distribución autorizado. Las publicaciones 1.18.0 se conservan.

| Instalador 1.19.0 | Bytes | SHA-256 |
| --- | ---: | --- |
| Windows x64 EXE | 323428637 | `95463d6f17748ed51c57c865883f48ee78f15a49c64806e912df50400178ba25` |
| Android APK | 27825149 | `531f64c2bff851493f2375792a93bbe36ba3444901ffa5c97a0e1edea1988527` |

Ambos paquetes se construyeron desde la misma exportación estática de producción: inventario `5232ba839e48253c2cc1`, 227 recursos y 26381994 bytes, descargados y cotejados con el origen HTTPS antes de empaquetar. El APK conserva el mismo certificado que 1.18.0 y su firma v2 se verificó; los 227 recursos embebidos coinciden con el inventario. El ejecutable Windows compilado informa versión 1.19.0 y el instalador incluye WebView2 sin conexión. Se mantienen las condiciones anteriores de distribución: Windows sin certificado de editor y Android con la firma debug acordada, fuera de Google Play.

Publicaciones finales desde el mismo código compartido, sin commit ni push y con configuración de enlace aislada para cada proyecto:

| Sitio | Proyecto Vercel | Despliegue de producción |
| --- | --- | --- |
| [OVA independiente](https://guardianes-digitales-ova.vercel.app) | `guardianes-digitales-ova` | `dpl_B1QoRqtaZLoQZsV972zpBv7gUEua` · READY |
| [Portal e instrumento](https://ciudadania-digital-app.vercel.app) | `ciudadania-digital-app` | `dpl_5RYNvCe1b9R9tm5c3aGSE7YY955o` · READY |

La web final incorpora el manifiesto de instaladores 1.19.0: inventario `a374ba9892cd16e00481`, con los 227 recursos cotejados públicamente por tamaño y SHA-256. El worker contiene la misma versión; manifiesto PWA, worker e inventarios conservan sus cabeceras de actualización y el manifiesto de descargas permite CORS sin credenciales. Los instaladores conservan la exportación anterior de esta misma entrega y descubren este manifiesto vigente al abrir Ajustes con conexión. Se mantiene desactivada la barra de comentarios de Vercel únicamente en el proyecto independiente para preservar los hashes offline.

Entrega completada y comprobada en navegador público: HTTPS 200 en ambos sitios, enlaces EXE/APK 1.19.0, entrada independiente sin etiqueta Demo, preparación de la PWA y recarga sin conexión. En el portal, la demo continúa en `/ova` y el manifiesto del instrumento sigue disponible; su enlace de instalación abre el origen independiente. La revisión bloqueó cualquier escritura de pruebas a servicios productivos: no hubo solicitudes de escritura, ni errores de página. El acceso de aula conserva `/ova/[code]`. Las evidencias operativas quedan en `test-results/ova-cloud/` (ignorado por Git); los hashes y despliegues reproducibles están registrados arriba.

Validación funcional: pasaron las 61 pruebas completas de emuladores (incluidos investigación e instrumento), las comprobaciones focalizadas de almacenamiento/exportación/frontera, ocho pruebas de enlaces de instaladores y seis recorridos del artefacto estático. Dos recorridos adicionales de navegador con Auth/Firestore emulados comprobaron el alta solo con nombre, primer respaldo, respuesta sin conexión, reconexión, sincronización y recuperación, además del guardado separado de la visita de Mauricio. La suite unitaria general tuvo un único tiempo agotado bajo compilaciones concurrentes; la repetición aislada aprobó ese caso. Tipado, lint de los archivos modificados, integridad estática y escaneo de secretos aprobados. Las escrituras de prueba usan exclusivamente emuladores y el proyecto demo; no se crean registros ficticios en producción. La aceptación física de APK/EXE y ambas instalaciones PWA continúa pendiente.

Se mantiene abierta la revocación/sustitución de la clave histórica de Firebase Admin y la generación/reemplazo de `PARTICIPATION_SECRET`. Esta fase no autoriza ni realiza rotación ni reescritura de historial.

## 27. Invitación de Mauricio debajo del saludo de Bit · 30/11/2026

El usuario solicitó únicamente reubicar la invitación especial del profesor debajo de «Bit · Tu compañero de aventura», el título y el saludo de entrada. `OvaHome` agrupa ahora el saludo y la invitación en la primera columna; el formulario de nombre permanece separado. Una regla de disposición mantiene el espacio entre ambos bloques. Se conservan los textos, el reconocimiento de Mauricio, la visita, los guardados y los comportamientos distintos de demo, aula y aplicación independiente.

La entrega usa la versión 1.19.1 y Android versionCode 11901, con los mismos identificadores nativos y de almacenamiento. La revisión inicial pública comprobó la invitación debajo de Bit, fuera del formulario y sin desbordamiento horizontal a 1280×800, 1024×768, 844×390 y 667×375; las capturas se inspeccionaron. Pasaron tipado y lint del componente. La exportación compartida para los instaladores se descargó y verificó desde producción: inventario `3f9ccf52e46787e2c6c9`, 227 recursos y 26382108 bytes. Los recursos embebidos del APK coinciden con el inventario y su firma v2 es válida.

Ambos instaladores contienen esa misma exportación. El ejecutable Windows informa versión 1.19.1; Android conserva el certificado de 1.19.0 y el paquete `org.guardianesdigitales.demo` para permitir actualizar. No se cambia el modelo de datos, las reglas ni la configuración de Firebase.

| Instalador 1.19.1 | Bytes | SHA-256 |
| --- | ---: | --- |
| Windows x64 EXE | 323426388 | `36c6a011befc2e52ed7d8c4b274b9f4b4ea201d67bec40efdbf91544d57626b7` |
| Android APK | 27825185 | `4b731563b8bf6f6f67c21439fd468e2682aa34e444551fee32c0030b25094c16` |

Los [instaladores 1.19.1](https://github.com/HectorBetan/guardianes-digitales-descargas/releases/tag/v1.19.1) están publicados y se descargaron íntegramente sin autenticación para cotejar sus tamaños y SHA-256. Las versiones anteriores permanecen disponibles. Las webs finales se prepararon como producción sin asignar dominios y se promovieron tras verificar las descargas, desde carpetas temporales vinculadas a cada proyecto:

| Sitio | Despliegue final · READY |
| --- | --- |
| [OVA independiente](https://guardianes-digitales-ova.vercel.app) | `dpl_2uQYAnSAVrbo3qydPyFjCuhJmTek` |
| [Portal e instrumento](https://ciudadania-digital-app.vercel.app) | `dpl_8L2t4tvhjQ5KmXremE9KgNDMJCXV` |

La web independiente final utiliza el inventario `64cfe416a6b4ba851815`: sus 227 recursos y 26382108 bytes se verificaron públicamente por tamaño y SHA-256. El worker coincide con esa versión y el manifiesto de descargas sirve ambos instaladores 1.19.1 con CORS y sin caché. Los paquetes nativos conservan la exportación anterior de esta misma corrección y consultan el manifiesto vigente al abrir Ajustes con conexión, como en la fase 26.

Entrega completada. La comprobación pública final pasó en ambos sitios y en los cuatro tamaños: ocho disposiciones con la invitación debajo de Bit, el formulario separado y sin desbordamientos. Se verificaron los enlaces EXE/APK 1.19.1, la preparación y recarga sin conexión de la PWA, la demo del portal y la disponibilidad del inicio y del manifiesto del instrumento. No hubo errores de página ni solicitudes de escritura a servicios productivos.

Las evidencias de esta fase se conservan en `test-results/ova-layout/`, ignorado por Git. La revisión no crea usuarios ni registros ficticios en Firebase productivo. Los cambios quedan en el espacio local, sin commit ni push. La aceptación en dispositivos físicos continúa pendiente.

## 28. Entrada guiada, cabecera, respaldos y descargas en Ajustes · 30/11/2026

El usuario solicitó mover «Mi aventura y respaldos» a Ajustes, retirar el texto aislado «Tu aventura», ocultar las huellas técnicas de los instaladores, colocar EXE/APK en una fila con PWA a todo el ancho debajo, y trasladar el logo a la cabecera reemplazando la marca de texto y estrella. El logo deja de repetirse junto al título Ciudad Conecta, que conserva su función de título del inicio. Los cambios se comparten con la demo del portal; el acceso por sesión y los guardados mantienen sus comportamientos anteriores.

Los respaldos se abren desde Ajustes y regresan al mismo panel al cerrar. Escape cierra únicamente el diálogo superior; Atrás de Android selecciona el diálogo que tiene el foco, con el último abierto como alternativa. La preparación offline permanece en la tarjeta PWA para evitar controles duplicados dentro de respaldos. Las huellas SHA-256 se conservan en los metadatos verificados y la distribución, sin mostrarse en las tarjetas. En móvil estrecho las tarjetas se apilan para mantener el espacio de los controles.

Versión de entrega 1.19.2, Android versionCode 11902. Se conservan los identificadores de aplicación y almacenamiento. Tipado y lint de los componentes modificados aprobados. La revisión inicial pública pasó a 1280×900, 844×390, 667×375 y 390×844: logo único, respaldos dentro de Ajustes, distribución de tarjetas, ausencia de desbordamientos, exportación JSON y retorno del diálogo con Escape. No hubo errores de página ni solicitudes de escritura productivas. La exportación para empaquetar se verificó públicamente: inventario `135106e8cade78ff1f6b`, 227 recursos y 26384510 bytes.

Las dos pruebas funcionales con Auth/Firestore emulados pasaron: nombre y respuestas offline con reconexión, sincronización y recuperación desde Ajustes; y memoria de la visita de Mauricio sin cambiar la partida. El primer arranque tuvo una espera agotada porque dos lecturas del emulador tardaron más de 26 segundos; se amplió la espera del test para incluir el reintento del transporte y el caso aislado pasó en 34,2 segundos. No se cambió el comportamiento del guardado por ese arranque lento. Después de añadir la guía de entrada se repitió el caso de nombre, guardado offline y recuperación: pasó en 58,6 segundos e incluyó el aviso al intentar entrar sin nombre. Se cerró un proceso local del emulador que había retenido el puerto tras finalizar.

Se incorpora la indicación para niños encima del nombre de usuario: escribir un nombre o apodo y pulsar el botón para comenzar. El botón atenuado permite solicitar ayuda cuando falta el nombre, muestra un aviso junto al botón y devuelve el foco al campo; también funciona al pulsar Enter. El aviso se desplaza automáticamente hasta quedar completamente visible, incluso si se pulsa el botón junto al borde inferior de una pantalla pequeña. El acceso con nombre de usuario a las sesiones creadas desde el instrumento recibe la misma ayuda, sin pedir nombre de aula ni otros datos. El acceso anónimo conserva su comportamiento.

Los [instaladores 1.19.2](https://github.com/HectorBetan/guardianes-digitales-descargas/releases/tag/v1.19.2) están publicados. Ambos contienen la misma exportación `135106e8cade78ff1f6b`, con la guía y el aviso de entrada completos. Windows informa versión 1.19.2; Android conserva el paquete, certificado y versionCode 11902. Se comprobaron la firma v2 y los 227 recursos embebidos del APK. Las dos descargas públicas se recuperaron íntegramente sin autenticación para cotejar tamaño y SHA-256 antes de activar los enlaces.

| Instalador 1.19.2 | Bytes | SHA-256 |
| --- | ---: | --- |
| Windows x64 EXE | 323422842 | `5083e826fdd889851ba8d09bf778731574252196eb54604338f38b1edc4e8ca5` |
| Android APK | 28035823 | `9a90df2736c837c3face2b1d45adcfdaa526e0af646e2a054ccf9d8bfb8e1687` |

Las webs se prepararon como producción sin asignar los dominios públicos y se promovieron después de verificar las descargas. Los dominios quedaron asociados a estos despliegues, ambos READY:

| Sitio | Despliegue final |
| --- | --- |
| [OVA independiente](https://guardianes-digitales-ova.vercel.app) | `dpl_i5AJhDiQyGzWMM1SznMbAHhwNWVo` |
| [Portal e instrumento](https://ciudadania-digital-app.vercel.app) | `dpl_5QR4Z2CvTz9N9uwREdAXRnnU141m` |

La web independiente final usa el inventario `c833672d339a973bd1fc`: 227 recursos y 26384510 bytes, verificados públicamente por tamaño y SHA-256. El worker coincide con el inventario; el manifiesto de descargas tiene CORS y se sirve sin caché con los dos instaladores 1.19.2. Los paquetes nativos conservan la exportación anterior de esta misma interfaz y consultan ese manifiesto vigente al abrir Ajustes con conexión.

Entrega completada. La revisión pública final pasó a 1280×900, 844×390, 667×375 y 390×844 en ambos sitios: ocho disposiciones sin desbordamientos, logo único, respaldos dentro de Ajustes, tarjetas EXE/APK equilibradas y PWA debajo. Se comprobó la instrucción encima del nombre, el aviso al pulsar el botón sin nombre o con un solo carácter, la respuesta a Enter, el foco del campo y el aviso visible junto al borde inferior. Se admite un píxel de tolerancia en la comprobación geométrica por el redondeo del desplazamiento del navegador; el texto queda completo.

También pasaron la exportación JSON, Escape y cancelación del diálogo superior con regreso a Ajustes, la preparación y recarga sin conexión de la PWA, y la disponibilidad del inicio y manifiesto del instrumento. La ayuda del nombre de usuario en inicio y recuperación de una sesión se comprobó con respuestas simuladas exclusivamente en el navegador, sin enviar altas ni recuperaciones a producción. No se añadieron campos de aula ni otros datos. No hubo errores de página ni solicitudes de escritura productivas.

Las evidencias operativas están en `test-results/ova-polish/`, ignorado por Git. Se conservan los cambios previos, sin commit ni push. No se modificaron reglas, rutas API, configuración Firebase ni datos recolectados. La instalación y aceptación en dispositivos físicos quedan para la revisión del usuario.
