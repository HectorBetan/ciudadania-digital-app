# Retos, puntos y clasificación · V9

> Actualización V12: el catálogo vigente tiene **doce extras, dos por misión, máximo 1200 por ciclo**. Los seis/600 descritos en este informe corresponden a V9. Las reglas de puntos de los IDs anteriores no cambiaron y sus premios se conservan; ver [matriz V12 y compatibilidad](V12_12_DESAFIOS_ESTADO_Y_QA.md).

Implementación local del 1 de noviembre de 2026, a partir de `prompt3.md`. Supersede las afirmaciones de V7 sobre ausencia de puntos y alias; conserva sus seis misiones, 42 momentos y talleres obligatorios. Respaldo previo: `.guardianes-staging/recovery-before-v9/`, 80 archivos con hashes, sin secretos. No hubo despliegue ni publicación de reglas.

## Auditoría y decisión por misión

| Misión | Mantener | Ampliar con extra voluntario | Riesgo / corrección | Tiempo orientativo extra |
| --- | --- | --- | --- | --- |
| S01 · Galería | 4P, decisiones y ruta ordenable | Las luces de la galería: Bit, colisiones, fragmentos, llave, puerta y portal | No asociar puntos a permisos ni respuestas éticas | 3–6 min |
| S02 · Plaza | CUIDA, perspectivas y conexiones | Ecos que acompañan: seis parejas de señales | La ayuda mantiene cartas visibles sin penalización | 2–5 min |
| S03 · Observatorio | PAUSA e investigación | Constelación de pistas: sopa FUENTE/FECHA/AUTOR con pistas contextuales | Alternativa por botones a selección de extremos | 2–4 min |
| S04 · Fortaleza | ALERTA y escudo de protección | Los faros de la fortaleza: laberinto con atajo y llave | Llave simbólica, nunca contraseña real; no afirmar que el atajo es obligatorio | 3–6 min |
| S05 · Puente | PUENTE y construcción de acuerdos | Canales del encuentro: seis señales giratorias | Es un puzle de orientación; no evalúa una respuesta moral | 2–4 min |
| S06 · Consejo | DECIDE, fichas, carta final | Fragmentos de Ciudad Conecta: exploración de seis fragmentos | Sigue dentro de S06, sin séptima misión | 3–6 min |

Las duraciones son estimaciones de diseño, no resultados de un ensayo. No aumentan los 360 minutos planificados de la secuencia base: los extras pueden omitirse o reservarse para otro espacio. El banco de doce ideas se usa como inspiración, no como doce actividades obligatorias. Se priorizaron cuatro familias de interacción sin añadir un motor pesado ni sustituir talleres. La dificultad y atractivo necesitan ensayo con quinto grado.

## Puntuación y equidad

Fuente única: `src/lib/ova/challenges.ts`, versión `guardian-stars-1`. Cada extra tiene tope de 100; seis extras, máximo 600 por participante y ciclo. Exploración: 80 por terminar con todos los fragmentos y hasta dos destellos opcionales de 10. Parejas, palabras y señales: 80 por resolver y 20 por completar todas las piezas (100 al terminar). Ningún clic aislado acredita puntos. No se suman tiempo, velocidad, respuestas libres, elecciones éticas, pretest o postest. Ayudas, texto, teclado y destinos simplificados dan idénticos puntos; los destinos generan pasos legales del mismo tablero.

Se conserva el mejor resultado por aula, participante, ciclo, versión y desafío. Rejugar, recargar, doble envío y concurrencia no multiplican puntos. Un intento incompleto no resta. La demo muestra marcas locales de práctica; REAL muestra solo confirmados y distingue pendientes. S01 está abierto al entrar; los demás siguen el desbloqueo pedagógico de su misión. Resolver un extra nunca desbloquea una misión ni sustituye el taller. No se muestra posición competitiva en el recorrido del estudiante.

## Persistencia, identidad y seguridad

- El paso del extra se guarda localmente con la partida V7 (cifrado en REAL). La cola contiene como máximo un mejor resultado por reto. No se guarda el secreto en claro.
- El cierre pedagógico sigue sincronizándose solo al completar misión. Excepción V9: `POST /api/ova/play`, acción `challenge`, transmite una traza numérica acotada al completar un extra. Antes se vacían los checkpoints pendientes para validar desbloqueos. No se envía cada movimiento ni se almacenan trazas remotas.
- El servidor reproduce las reglas, verifica token/credencial vigente, aula, versión, ciclo, apertura, vencimiento y desbloqueo remoto. Rechaza puntuaciones impuestas, IDs ajenos y campos adicionales. La transacción actualiza resultado y agregado solo si mejora.
- Resultado histórico: `institutions/{inst}/ova_sessions/{sid}/runs/{participant}/challenge_results/{cycle}_{version}_{challenge}`. Agregado privado en run: `challengeScores`, `scoreSeasonId`, `scoringVersion`, `scoresUpdatedAt`, `publicAlias`; configuración/ciclo en sesión. Las reglas existentes deniegan acceso SDK a estos datos; no fue necesario abrir permisos ni publicar reglas.
- Alias aleatorio independiente `Guardián-XXXXXXXX`. No autentica, no deriva del nombre ni del secreto. Se asigna a nuevos participantes; en partidas V7 previas aparece al confirmar el primer reto. La recuperación siempre exige el código privado.
- Named: nombre exclusivamente en seguimiento privado autorizado. Anonymous: no se admite nombre real. No se cruzan participantes con investigación.
- El navegador es manipulable: puede fabricar una secuencia legal o consultar soluciones. La reproducción impide puntuaciones arbitrarias, movimientos ilegales y duplicación, pero NO prueba autoría humana ni ofrece anti-trampas infalible. Los puntos son recreativos.

En otro dispositivo se recuperan puntos confirmados y cierres pedagógicos, no un intento local inconcluso ni puntos todavía pendientes. Al iniciar nuevo ciclo no se trasladan pendientes antiguos; quedan como práctica local. Debe recuperarse la aventura para recibir el ciclo actual. Rejugar permite obtener resultados en el nuevo ciclo.

## Docente y proyección

En `/admin/ova`, abrir seguimiento de una aplicación. Clasificación privada con filtros por misión/desafío, nombres solo en named, alias, puntos, logros, oportunidades y última confirmación. Actualización cada 30 s con pestaña visible, más botón manual. Los empates comparten posición; el orden estable por alias no desempata por tiempo. Diferentes oportunidades/versiones generan advertencia: comparar el mismo reto, no interpretar total como capacidad o calificación.

Competición y proyección están desactivadas inicialmente. El docente puede elegir hasta cinco alias, hasta diez o solo logros colectivos, ocultar participantes y abrir una ventana segura. `/admin/ova/proyeccion` requiere sesión docente autorizada y consulta una operación separada `project`: solo alias/puntos/logros y resumen colectivo. Nunca recibe nombre, correo, ID de participante, secreto o respuestas. Al desactivar, cerrar o perder autorización, la proyección se limpia en la siguiente consulta (cada 15 s); no es revocación instantánea de una pantalla ya vista. No proyectar la tabla privada. Los filtros de la tabla privada no se trasladan a la ventana; esta muestra el total del ciclo con advertencia sobre oportunidades.

Nuevo ciclo exige escribir el ID de la aplicación. Cambia ciclo y apaga exposición, conserva resultados históricos y progreso pedagógico. La interfaz actual consulta el ciclo vigente: aún no hay navegador/exportación dedicado de ciclos pasados. No se borran sus resultados; el borrado recursivo de la aplicación sí abarca los resultados históricos conforme a la conservación V7.

## Versiones y costos operativos

Partidas V7 sin `challenges` reciben un libro vacío sin cambiar el esquema 7 ni sus respuestas. No convertir puntuaciones de reglas distintas: cambiar `SCORING_VERSION` requiere nuevo ciclo, migrador explícito del libro local (incluidas colas), pruebas y despliegue coordinado; no basta editar la constante. No se implementó migración futura hipotética.

Una entrega válida lee sesión, run y resultado (3 documentos) y, si mejora, escribe resultado y run (2). Un replay no escribe. Transacciones reintentadas, recuperación y autorización añaden operaciones. El ranking lee sesión y todos los runs del aula; no utiliza listeners por estudiante ni documentos públicos. Una pestaña privada visible consulta hasta 120 veces/hora y una proyección hasta 240 veces/hora: con 30 runs, aproximadamente 3.720 y 7.440 lecturas/hora respectivamente, sin contar autorización y otros flujos. Cerrar proyecciones al terminar. No se midió facturación real ni carga masiva; para aulas grandes evaluar paginación/agregación y caché autorizada. No se añadió servicio de pago, dependencia, CDN ni imagen nueva.

## Auditoría de herramientas de esta sesión

El inventario se comprobó en las herramientas disponibles; disponibilidad no equivale a permisos remotos verificados.

| Capacidad / nombre verificado | Clasificación | Uso y límite |
| --- | --- | --- |
| Playwright local, `pnpm exec playwright test`, capturas PNG | Disponible y probado | Chrome local, recorridos y capturas; sin datos de producción |
| `mcp__playwright__browser_navigate`, `mcp__playwright__browser_take_screenshot` | Innecesario para esta fase | Disponibles, no invocados; las pruebas CLI cubren navegación y capturas reproducibles |
| Firebase CLI + emuladores Firestore/Auth, JDK 25 | Disponible y probado | Proyecto demo exclusivamente; no exige claves reales |
| `mcp__firebase__firebase_list_projects`, `mcp__firebase__auth_get_users` | Disponible sin autorización para publicar/operar datos reales | Métodos visibles; no se usaron para leer alumnos ni desplegar. Reglas las publica el propietario |
| `mcp__vercel__list_projects` | Disponible sin acceso remoto verificado | No usado; el 403 del equipo documentado anteriormente no se considera resuelto |
| Git local | Disponible y probado | Estado/diferencias y respaldos; sin commit/push |
| `image_gen__imagegen` y habilidades de imagen/audio | Innecesario | Se reutilizó arte/audio aprobado; no se generó ni encargó material externo |
| Editor especializado de sprites | No instalado/verificado | No necesario: tiles, colisiones e interfaces en TypeScript/CSS |
| Auditoría Python de hashes y medios WebP/MP3 | Disponible y probado | Sin recomprimir ni alterar identidades visuales |

No se recomienda instalar ningún MCP para terminar este bloque. No hay costos nuevos contratados ni permisos adicionales solicitados; precios de herramientas remotas no verificados. Si se necesita arte nuevo después del ensayo, evaluar primero las herramientas ya disponibles y autorización de costos.

Referencias consultadas en HTML: [Interland oficial](https://beinternetawesome.withgoogle.com/es_es/interland) (mundos y controles) y [halloween.dev](https://halloween.dev/) (presentación narrativa y alternativa ante incompatibilidad). No se completó un recorrido interactivo de esos juegos ni se copió su código, arte o audio. La estética se construye con recursos propios aprobados de Ciudad Conecta.
