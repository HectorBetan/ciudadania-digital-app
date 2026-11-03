# Registro de integración por paquete

Se procesaron secuencialmente los ocho ZIP de `docs/guardianes-digitales/`. `scripts/integrate-guardianes.py` comprobó apertura, CRC, rutas seguras y contenido frente al ZIP antes de instalar cada recurso. La extracción de trabajo está en `.guardianes-staging/` (ignorada por Git); los originales no se modificaron. Cada `paquete-XX.json` registra nombre y hash del ZIP, rutas internas, IDs, URL y hash del archivo instalado. `scripts/audit-guardianes.py` coteja manifiestos originales y el catálogo de 132 IDs.

| Fase | Recursos públicos | Integración funcional |
| --- | ---: | --- |
| 00 | 4 WebP | Marca, mapa interactivo con seis zonas, Bit y hoja contextual de personajes; contrato visual y nombres definitivos. |
| 01 | 9 WebP | Galería del Respeto, escenas por momento, rama visual neutral o específica según decisión y actividad de organización. |
| 02 | 11 WebP y 2 Markdown | Plaza de las Voces, escenas, perspectivas y actividad sobre escucha y cuidado. |
| 03 | 8 WebP | Observatorio de Pistas, comprobación de información, actividad de investigación y relato apoyado. |
| 04 | 8 WebP y 2 Markdown | Fortaleza de los Datos, privacidad, actividad de protección y perspectivas. |
| 05 | 7 WebP | Puente del Encuentro, reparación y mediación, actividad de acuerdos. |
| 06 | 12 WebP | Consejo de la Ciudad, deliberación, acuerdos propios y carta de convivencia digital. |
| Audio V11 | 24 MP3 | Intro y caso de cada misión en dos voces; controles de reproducción, pausa, reinicio, volumen y texto alternativo. |

Los 50 IDs que tienen un archivo proporcionado, 73 representados por funciones existentes o nuevas y nueve apoyos de contenido opcional sin archivo se declaran individualmente en `MANIFIESTO_RECURSOS_INTEGRADOS.json`. Un ID funcional no implica que exista un archivo físico. Los seis MP3 largos y los archivos de referencia no se instalaron. El registro de hashes originales indica cuáles rutas de PNG de las auditorías extensas faltan del paquete ligero suministrado; no son archivos dañados ni se presentan como instalados.

La revisión de continuidad detectó nombres previos en texto V5 y los presenta como Luna, Iris y Zoe sin alterar el JSON fuente. La escena final de S01 solo acompaña las ramas compatibles; las demás usan la imagen neutral. Las escenas finales de S02–S06 no ilustran un resultado favorable obligatorio.


## Evolución V7 · prompt2 · 1 de noviembre de 2026

La auditoría confirmó que la integración de recursos estaba completa. Se respaldó el espacio de trabajo antes de modificarlo; no se reimportaron archivos. Se implementaron menú y estados de juego, pantalla completa, seis mecánicas, voz modificable desde Inicio, demo local, cifrado privado, checkpoints por misión, recuperación y controles docentes, biblioteca ZIP y documentación operativa. El modelo V7 supersede el bloqueo de voz durante la misión y el guardado remoto por etapa de la iteración anterior. Los resultados y límites están en `PRUEBAS_Y_RESULTADOS.md`; los pendientes humanos/remotos siguen abiertos.

## Evolución V9 · prompt3 · 1 de noviembre de 2026

Se respaldaron 80 archivos antes de ampliar V7. Se implementaron seis extras voluntarios, reproducción de eventos en servidor, puntos por mejor resultado, alias, clasificación docente y proyección separada. No se reemplazaron talleres, misiones, contenidos ni activos. No hubo despliegue ni acceso a datos reales. Contratos y herramientas en RETOS_PUNTOS_Y_CLASIFICACION.md; evidencias finales en PRUEBAS_Y_RESULTADOS.md.

## Evolución V12 · prompt4 · 2 de noviembre de 2026

Sobre `fd0d7bc`, respaldo de 57 archivos. Mapa-hub único, estados/diálogos, retorno, tutoriales, CUIDA con un único avance y seis extras adicionales: doce jugables en total. Se conserva recuperación V11 y se aclara la etiqueta nominal. Farol original generado, WebP 256²/14946 bytes, sin reemplazar recursos aprobados. Ver cinco informes `V12_*` y manifiesto de assets.

Resultado final: 111 unitarias, 49 pruebas Firebase/reglas, 20 E2E, tipado/lint/build y 25 rutas locales. Hay comparativas visuales reales. No hubo despliegue, reglas publicadas, rotación de claves ni modificación de instrumentos. Pendientes humanos/remotos explícitos en `V12_PRUEBAS_Y_REGRESIONES.md` y `PENDIENTES_Y_MEJORAS.md`.

## Pulido V12.2 · interfaz, arte y rendimiento · 2 de noviembre de 2026

Se conserva V12 sin reconstruir: consola de juego compacta, ayuda contextual, confirmación de reinicio, progreso visible, brújulas y símbolos SVG, conexiones de ruta, foco de victoria y cartas pulidas. Farol generado refinado y tres tamaños; 19 derivados de mapa/logo/Bit/portadas conservando fuentes. Recuperación de imágenes fallidas incluso antes de hidratar; mapa alternativo navegable sin imagen. Memoización de imágenes y reproducción visual del estado.

111 unitarias y build/tipado/lint aprobados; 23 escenarios E2E únicos comprobados entre ejecución general y revalidación de 9 casos tras corregir el fallo de imágenes. Procedencia, medidas, capturas, comandos y límites en [Pulido visual y rendimiento](V12_PULIDO_VISUAL_Y_RENDIMIENTO.md). No se repitió la suite aislada de 49 pruebas de servidor: backend y reglas permanecieron sin cambios en este bloque. No hubo despliegue ni rotación de credenciales.

## 2026-11-02 · V14 local

Integración y validación registradas en [IMPLEMENTACION_GUARDIANES_V14.md](IMPLEMENTACION_GUARDIANES_V14.md). Hub, perfil demo, DUA, historial, A01–A09 y dos candidatas A10. 114 unitarias, 49 emuladores, 30 E2E únicos. Pendientes: revisión formal A10, equipos físicos, accesibilidad humana y publicación manual. Mantener el pendiente de credenciales.

## 2026-11-03 · Revisión UI/UX de 20 capturas y correctivo V14

Auditoría inicial y estados finales de las veinte observaciones en [QA_UIUX_20_CAPTURAS.md](../QA_UIUX_20_CAPTURAS.md). Se añadieron seis poses A10 a las dos anteriores, con revisión visual y uso acotado, sin declarar aprobación editorial de todo el paquete. Correcciones de navegación, pantalla completa, popovers, guías de los seis talleres y lectura larga; pulido de mapa, menús, cierres y bitácora. Se conservan misiones, respuestas, progreso, demo local y reglas/Firebase. Pruebas locales y límites en el informe. Ningún despliegue ni modificación de credenciales.

## 2026-11-03 · Pulido posterior de Sala de Desafíos

[QA_CATALOGO_DESAFIOS_UIUX.md](../QA_CATALOGO_DESAFIOS_UIUX.md) registra la compactación de territorios bloqueados, la identificación visual de diez mecánicas, la adaptación del pie a demo/aula y las pruebas de apertura, teclado, tacto y contraste. Los doce juegos siguen jugables y sus recompensas/progreso no se alteraron. Sin despliegue ni operaciones productivas.

## 2026-11-03 · Minijuegos de exploración en horizontal

[QA_MINIJUEGOS_HORIZONTAL.md](../QA_MINIJUEGOS_HORIZONTAL.md) documenta la cabecera compacta y la cruceta visible junto al tablero durante el desplazamiento. Se comprobaron 844 × 390 y 667 × 375 con tacto simulado, movimiento real y alto contraste. No se modificaron mapas, pistas ni puntuación.

## 2026-11-03 · Alistamiento de aulas y continuidad

[ALISTAMIENTO_OVA_2026-11-03.md](../ALISTAMIENTO_OVA_2026-11-03.md) registra la verificación de sesiones anónimas y con nombre, código privado, checkpoints, recuperación, ranking, demo aislada y despliegue remoto consultado de solo lectura. Se aclaró la interfaz de acceso y se mostró el nombre autorizado en Bit; el diálogo de entrada cabe completo en móvil horizontal. Se conservaron los datos y APIs existentes. Pasaron 116 unitarias, 49 de emulador, 7 E2E de OVA, 6 E2E de desafíos, tipado, build, lint y escaneo de secretos. La versión local aún no está desplegada; reglas productivas y credenciales históricas siguen pendientes según AGENTS.md.
