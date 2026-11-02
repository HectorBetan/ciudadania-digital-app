# V14 · QA adaptable y DUA

## Matriz del hub

Pruebas en Chrome local automatizado. En cada tamaño se cambiaron Normal, Alto contraste y Baja estimulación visual, se comprobó ausencia de desbordamiento horizontal y una sola opción activa. Son 21 combinaciones, con capturas reales.

| Resolución | Uso de la comprobación | Resultado en los tres modos |
|---|---|---|
| 360×800 | Ventana estrecha de escritorio / zoom; no emula un teléfono táctil | Correcto |
| 844×390 | Formato móvil horizontal | Correcto |
| 932×430 | Formato móvil horizontal amplio | Correcto |
| 1024×768 | Tableta horizontal | Correcto |
| 1280×720 | Computador | Correcto |
| 1440×900 | Computador | Correcto |
| 1920×1080 | Computador amplio | Correcto |

Los seis talleres A01–A06 se probaron además a 844×390, 1024×768 y 1440×900, en los tres modos: **54 combinaciones**. Las imágenes decodifican, los controles quedan fuera del rectángulo del arte, mantienen altura mínima de 44 px y no aparece scroll horizontal. Capturas `v14-stage-SXX-<ancho>-<modo>.png`.

## Interacción y orientación

- En dispositivo táctil emulado a 390×844 aparece Gira tu dispositivo para jugar; el contenido queda inert y Escape no permite saltarse el bloqueo. Al pasar a 844×390 se recupera el mismo momento y el diálogo que estaba abierto.
- Se corrigió un fallo comprobado: el puntero principal puede cambiar a ratón tras interactuar, aunque el dispositivo siga siendo táctil. La detección usa capacidad táctil estable y la orientación/tamaño actuales.
- La restricción horizontal corresponde a la última instrucción expresa del usuario, por encima de V14. No se fuerza la API de bloqueo de orientación ni fullscreen para lograrla.
- Doce desafíos completados con tacto emulado horizontal. Se mantiene prueba de teclado, foco, salida y recuperación. Ventanas estrechas no táctiles siguen usables.
- A07 conserva siete fichas accesibles con teclado y restauración de foco. Los nombres no cubren rostros; a 1000 px o menos se ocultan los hotspots y permanece la lista. El fallback de imagen también oculta hotspots.
- Modal nativo con Escape, cierre explícito y regreso al activador. Ajustes accesibles con radios y casillas. Ayuda sin revelar soluciones.
- Normal conserva arte; alto contraste usa superficies opacas y bordes; baja estimulación reduce saturación del arte, movimiento y efectos. También se respeta prefers-reduced-motion. No se aplica un filtro global al texto.

## Revisión visual efectuada

Se abrieron capturas reales del hub en distintos tamaños/modos, bloqueo vertical, Consejo y los seis talleres. Se corrigieron bandas laterales grandes de los escenarios mediante panel contiguo, selección activa durante misiones, ubicación de avisos, estructura vertical de 4P y contraste del fondo. Las veinte capturas originales del paquete se revisaron separadamente y nunca se incorporaron al juego.

Evidencias locales: `.guardianes-staging/qa-v14/screenshots/` y trazas de corridas en `.guardianes-staging/qa-v14/e2e/`, `final-focused/`, `layout/`. Las capturas derivadas son pruebas, no arte de producción.

## Pendientes manuales concretos

1. Safari/iOS y Chrome/Android en equipos físicos: rotación automática, teclado virtual, barras del navegador, áreas seguras, voz y permisos fullscreen. La emulación no sustituye esa revisión.
2. Lectura con NVDA/VoiceOver y usuarios con necesidades de accesibilidad; no se afirma certificación WCAG.
3. Ensayo con estudiantes y docente para valorar dificultad, densidad de lectura, utilidad de ayudas y tamaño del mapa en equipos reales.
4. Auditoría artística formal de A10 completo; dos poses candidatas seleccionadas no equivalen a aprobar las veinte.
5. Medición de rendimiento en teléfonos modestos y red lenta. Se verificaron carga diferida, variantes y peso de compilación, no un informe Lighthouse ni FPS de hardware físico.
6. Revisión autorizada del entorno Vercel/Firebase después del despliegue manual. Esta fase no publica servicios ni reglas.
