# Controles de exploración en horizontal · 2026-11-03

Continuación sobre el OVA V14, sin alterar mapas, pistas, premios ni reglas de los doce desafíos.

## Hallazgo y corrección

En un teléfono horizontal de 844 × 390, el tablero de exploración empezaba aproximadamente después del borde inferior de la primera pantalla y el control de flechas aparecía solo al terminar de desplazarse por todo el mapa. Eso separaba la acción de su resultado.

Se compactó la cabecera del desafío únicamente en pantallas horizontales bajas. El objetivo sigue visible encima de los controles. El tablero y la cruceta aparecen juntos; la cruceta permanece visible mientras se desplaza el tablero. En pantallas estrechas no táctiles se conserva la disposición de una columna. El grupo tiene un nombre accesible y cada flecha conserva su etiqueta para lectores de pantalla.

## Evidencia

- Chrome con tacto simulado: 844 × 390 y 667 × 375. El tablero empieza a 255 y 269 px respectivamente, dentro del primer alto visible; la cruceta aparece al lado y permanece a 16 u 8 px del borde superior tras desplazarse.
- Capturas de pantalla reales: `.guardianes-staging/qa-uiux/minigame-viewport-844.png`, `minigame-full-844.png`, `minigame-viewport-667.png` y `minigame-full-667.png`. No se observó desbordamiento horizontal.
- `tests/e2e/ova-minigame-layout.spec.ts`: dos casos aprobados. Comprueban tablero y cruceta visibles, movimiento táctil de Bit, permanencia de los controles al desplazar, anchura de página y contraste alto.
- La regresión de los doce desafíos completó los doce con ratón y los doce con tacto en emuladores locales de Auth/Firestore del proyecto demo. La partida demo no hizo solicitudes a la nube y sus recompensas siguieron sin duplicarse.
- El build de producción generó 49 rutas y pasó tipado/lint; persisten solo avisos de lint preexistentes en administración y expertos. `git diff --check` terminó sin errores.

Pendiente: tacto y rotación en dispositivos físicos, lectura humana con lector de pantalla y ensayo con estudiantes. No se ha desplegado esta modificación.
