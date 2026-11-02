# QA del videojuego OVA · V7

> Este documento conserva las pruebas de V7/V9. Los resultados vigentes de la última fase son [Pruebas V12](V12_PRUEBAS_Y_REGRESIONES.md): 111 unitarias, 49 de emuladores y 20 E2E, con sus límites. No sumar ejecuciones históricas como pruebas nuevas.

Fecha: 1 de noviembre de 2026. Firebase Auth y Firestore emulados en `demo-ciudadania-phase2a`, Java 25 solo para el proceso y Chrome de Playwright. No se usaron datos reales ni se publicó infraestructura. Esta matriz reemplaza la del flujo V6: los resultados anteriores de voz bloqueada/guardado por etapa no certifican V7.

## Comandos y evidencia

| Comprobación | Resultado ejecutado |
| --- | --- |
| `python scripts/audit-guardianes.py` | APROBADO: 250 hashes de origen, 87 archivos instalados, 132 recursos canónicos. |
| `pnpm test` | APROBADO: 93 pruebas, 13 archivos. Incluye migración local, cola grande cifrada, conciliación y CRC ZIP. |
| `pnpm test:rules` | APROBADO: 41 pruebas, 5 archivos. Incluye 7 nuevos casos V7; las pruebas antiguas de escrituras por paso usan explícitamente aplicaciones legacy. |
| `pnpm typecheck` | APROBADO, sin errores. |
| `pnpm lint` | APROBADO con avisos previos de dependencias de hooks en pantallas administrativas ajenas al OVA. |
| `pnpm security:check` | APROBADO: sin claves privadas ni secretos de participación en archivos revisados. No audita ni resuelve exposición histórica. |
| Navegador V7 | APROBADO: 13/13 pruebas en tres archivos (2,0 min), medios, móvil 320/390 px, demo, aula y materiales. |
| Compilación optimizada | APROBADO: build optimizado en .next-guardianes-v7-build, 47 páginas estáticas y rutas dinámicas. |
| Rutas HTTP | Primer intento FALLIDO: se usó el puerto 3000 sin servidor. Repetición APROBADA: 25/25 rutas con pnpm qa:routes http://127.0.0.1:3101 sobre compilación optimizada. |

Para reproducir las pruebas en esta máquina: configurar JAVA_HOME al JDK 25 disponible y añadir su bin al Path de ese proceso; usar NEXT_DIST_DIR `.next-guardianes-v7-e2e`. `pnpm test:e2e tests/e2e/ova.spec.ts` inicia emuladores; para medios/móvil sustituir el archivo. También se ejecutó Firebase `emulators:exec --only firestore,auth --project demo-ciudadania-phase2a` con los tres archivos explícitos. No se requiere ninguna credencial remota. Las carpetas dist alternativas evitan la caché `.next` afectada por OneDrive. Retirar del tsconfig solo los includes temporales agregados por esta iteración.

## Matriz de aceptación de prompt2

| # | Criterio | Estado y evidencia |
| --- | --- | --- |
| 01 | Arranque en menú, identidad y mapa | APROBADO local: portada, mapa oficial y seis territorios; capturas desktop/móvil. |
| 02 | Fullscreen por clic y rechazo | APROBADO local: mismo shell; recorrido Chrome y rechazo simulado a 320/390 px con continuidad en ventana. |
| 03 | Salir/volver a fullscreen sin pérdida | APROBADO mediante controles/evento fullscreenchange; NO PROBADO el Escape nativo en todos los sistemas/navegadores. |
| 04 | Continuar desde menú y misión correcta | APROBADO: recarga, clic explícito y respuesta intermedia preservada. |
| 05 | Demo local, reset y cero Firebase | APROBADO: seis misiones y recarga; monitor de solicitudes sin API OVA, Firestore ni Identity Toolkit. Reinicio confirmado. |
| 06 | Modalidad con nombre | APROBADO en navegador y emulador. Alias opcional no habilitado; se usa código privado. |
| 07 | Anónimo sin nombre | APROBADO en emulador; recorrido de navegador aprobado. Backend rechaza campo nombre. |
| 08 | Independencia de aula/nombre/secreto | APROBADO: secreto de 24 hex, aula de 14 hex y nombre separado; participante asignado en servidor. |
| 09 | Recuperación ajena y límites efectivos | APROBADO: credenciales incorrectas, otra aula, participante elegido por cliente rechazado, límite transaccional y revocación de token/código. |
| 10 | Tres cierres → S04 en otro equipo | APROBADO en emulador; prueba de dos contextos de navegador aprobada. |
| 11 | Paso local frente a checkpoint remoto | APROBADO en unitarias; prueba completa de dos navegadores aprobada. |
| 12 | Red perdida y reintento idempotente | APROBADO en unitarias/emulador; prueba de reconexión automática aprobada en navegador. |
| 13 | Equipo compartido | APROBADO: cifrado, ausencia de secreto en claro y limpieza en unitarias; navegador aprobado. |
| 14 | Tres voces/modos y cambio durante misión | APROBADO: dos recorridos de reproducción y cambio desde inicio; solo texto funcional. |
| 15 | Audio y alternativas | APROBADO técnico: 24 MP3 decodificados, pausa/reinicio, sin autoplay/solape y fallback al relato tras abortar MP3. NO PROBADA aprobación acústica humana. |
| 16 | Bit opcional | APROBADO: abrir, segunda pista, cerrar y continuar tarea. |
| 17 | 42 momentos y seis mecánicas | APROBADO: demo completa con interacciones distintas; consecuencias ausentes antes de decidir. |
| 18 | Progreso sin ranking moral | APROBADO por inspección de UI y recorrido: insignias por cierre, sin clasificación pública; consulta readonly. |
| 19 | 36 piezas, ZIP y carta/B/N | APROBADO: descargas reales de 6/36 HTML y PDF carta de los seis paquetes; escritor ZIP y CRC aprobados en unitarias. Impresión física NO PROBADA. |
| 20 | Reglas, roles, institución y modalidad fija | APROBADO: 41 pruebas de emuladores, incluidas negativas. Titularidad por institución autorizada, no por un teacherId del cliente. |
| 21 | Build, medios, teclado, responsive y movimiento | Medios, foco y 320/390 px APROBADOS; build APROBADO. Lector de pantalla y WCAG completa NO PROBADOS. |
| 22 | Separación de investigación/proyectos | APROBADO: sin cambios V7 en instrumentos ni rutas de pre/post, reglas o .env.local; emuladores demo únicamente. Se conserva el cambio previo de aserciones en survey.spec.ts. |

## Defectos encontrados y corregidos

- Las clases de la mecánica se aplicaban tanto al contenedor como al tablero: en Consejo solapaban los controles. Se separaron y se repitió el recorrido.
- Una cola cifrada de seis checkpoints podía superar el límite de argumentos de JavaScript: codificación en bloques y prueba con payload mayor a 100 KB.
- El orden de campos podía crear conflictos falsos: comparación canónica de cierres, con prueba de respuesta perdida y avance local posterior.
- Un fallo de almacenamiento conserva la finalización en memoria y ofrece reintento sin duplicar el cierre.
- Se adaptaron las aserciones que aún buscaban etiquetas y bloqueo de voz V6. Un intento de pulsar manualmente Reintentar después de la reconexión competía con el reintento automático; la prueba ahora espera la confirmación del servidor.
- Se corrigieron caracteres dañados por la codificación de una tubería PowerShell y se fijó UTF-8 en las escrituras posteriores.

Las capturas de `test-results/` son temporales; el respaldo de evidencia revisada queda en `.guardianes-staging/qa-v7/`. Se revisaron portada, laboratorio móvil y tableros; esto no sustituye evaluación con estudiantes. No se verificó Vercel/Firebase remoto. Firefox, Safari/iOS, lector de pantalla, zoom amplio y revisión artística/acústica final siguen pendientes. No se declara conformidad WCAG 2.2 AA.

## QA de la ampliación V9 · 1 de noviembre de 2026

Los resultados V7 anteriores se conservan como historia. V9 agrega puntos recreativos, alias y clasificación autorizada; no modifica el contenido base ni su evaluación. Las pruebas siguen usando Auth/Firestore locales, Chrome y el proyecto demo.

| Comprobación | Resultado V9 |
| --- | --- |
| `pnpm test` | APROBADO: 102/102 pruebas en 14 archivos. Los seis extras tienen solución de 100 puntos sin tiempo ni respuestas morales; se conserva 6/42 y migración V7. |
| Navegador V9 final | APROBADO: 16/16 en cuatro archivos (2,6 min). Incluye los 13 recorridos previos y tres nuevos; proyección activada/desactivada, ausencia de nombre/correo y puntos recuperados en otro contexto. |
| `pnpm test:rules` | APROBADO: 48/48 pruebas en seis archivos. Incluye siete casos V9 de mejor marca 80→100, replay/concurrencia, modalidades, proyección, aulas, ciclos y empates. Los PERMISSION_DENIED esperados corresponden a pruebas negativas. |
| `pnpm typecheck` | APROBADO sin errores. |
| `pnpm lint` | APROBADO con los avisos de hooks preexistentes fuera del OVA; sin errores. |
| `pnpm security:check` | APROBADO; no resuelve la exposición histórica de credenciales. |
| Auditoría de recursos | APROBADO: 250 hashes originales, 87 archivos instalados, 132 recursos canónicos. |
| `NEXT_DIST_DIR=.next-guardianes-v9-build pnpm build` | APROBADO: generación 48/48; `/ova` First Load JS 198 kB, `/admin/ova` 294 kB, proyección 283 kB, según salida de Next. No es una medición de rendimiento en equipos escolares. |
| HTTP sobre compilación optimizada, puerto 3101 | APROBADO: `pnpm qa:routes http://127.0.0.1:3101`, 25/25; comprobación adicional 200 en `/ova`, `/admin/ova`, `/admin/ova/proyeccion`. El 200 de la página no autoriza sus datos. |

### Recorridos y defectos V9

Primer recorrido de extras: dos aprobados y uno fallido por buscar el texto exacto de un contenedor que incluye un botón. Se cambió la aserción para verificar el aviso de validación pendiente mostrado en la recompensa. Primera batería combinada: 15 aprobados, uno fallido por la etiqueta del selector de proyección; se separó la etiqueta con `htmlFor`/`id`. Se corrigió además el aviso de desconexión que persistía después de sincronizar y el contraste/opacidad de cartas descubiertas. La repetición completa posterior pasó 16/16. Se revisaron capturas de los extras, recompensa móvil y proyección solo con alias. No se ocultaron fallos ni se marcaron como pruebas aprobadas.

### Matriz de prompt3

| # | Evidencia y alcance |
| --- | --- |
| 1 | Unitarias: exactamente seis misiones y 42 momentos; recorrido previo completo conserva seis talleres. |
| 2 | Extra se abre desde Desafíos o celebración; Seguir aventura omite el extra. Prueba móvil verifica progreso base vacío tras terminar extra. |
| 3 | Navegador completa los seis extras mediante sus controles reales; teclado y destinos simplificados en exploración. |
| 4 | Rejuego demo conserva 600; emulador acredita solo mejora 80→100, concurrencia y reenvío no suman de nuevo. |
| 5 | Teclado y destinos accesibles alcanzan 100; ayudas no forman parte de la fórmula. No se certifica accesibilidad completa de todas las mecánicas con lector de pantalla. |
| 6 | Motor recibe IDs y eventos numéricos, nunca dilemas ni resultados de investigación. Contratos rechazan campos adicionales. |
| 7 | Seis extras demo con monitor de red: cero API OVA, Firestore o Identity Toolkit. |
| 8 | Named probado en emulador; respuesta proyectable excluye nombre, correo, ID y secreto. |
| 9 | Anonymous probado en emulador: nombre null, alias aleatorio; no identificación nominal añadida. |
| 10 | Aulas separadas, docente de otra institución y rol expert rechazados. |
| 11 | Escritura SDK y campos totalScore/participantId rechazados; servidor reproduce eventos y verifica desbloqueo/versiones. |
| 12 | Concurrencia e idempotencia en emulador; navegador conserva cola tras fallo de red y recuperación local. |
| 13 | Dos contextos de navegador verifican recuperación de puntos confirmados; el intento local conserva posición al recargar. |
| 14 | Emulador verifica proyección apagada inicialmente, exclusión sin borrar, nuevo ciclo conserva resultados y checkpoint. |
| 15 | Empates con posición compartida, advertencia de oportunidades desiguales y filtro por desafío en emulador. |
| 16 | Se conservan pruebas de medios, voz, Bit, mapa, fullscreen, 36 piezas y partidas anteriores. |
| 17 | Unitarias, emuladores, tipos, lint, build y HTTP ejecutados. Sin benchmark de carga, latencia real, batería escolar ni auditoría WCAG completa. |

Para reproducir la batería de navegador: JDK 25 en el Path del proceso, `NEXT_DIST_DIR=.next-guardianes-v9-e2e`, `FIREBASE_ADMIN_PROJECT_ID=demo-ciudadania-phase2a`, DEBUG vacío y sin FIREBASE_TOKEN heredado; ejecutar `firebase emulators:exec --only firestore,auth --project demo-ciudadania-phase2a "pnpm exec playwright test tests/e2e/ova.spec.ts tests/e2e/ova-mobile.spec.ts tests/e2e/guardianes-media.spec.ts tests/e2e/ova-challenges.spec.ts"` mediante pnpm exec. No usa credenciales remotas. Capturas revisadas en `.guardianes-staging/qa-v9/`; resultados temporales en `test-results/`.

Pendientes: ensayo con quinto grado/docentes, revisión artística y acústica, impresión física, lector de pantalla, zoom y contraste sistemáticos, Safari/iOS/Firefox, rendimiento con hardware escolar, prueba de carga y verificación Vercel/Firebase publicada. No se promete offline integral ni anti-trampas infalible.
