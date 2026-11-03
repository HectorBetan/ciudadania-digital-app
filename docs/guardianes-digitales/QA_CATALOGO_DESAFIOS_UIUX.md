# Pulido de la Sala de Desafíos · 2026-11-03

Continuación local sobre el correctivo V14 y la auditoría de 20 capturas. Se conservaron los doce minijuegos, sus reglas, contenidos, premios, progreso, puntuación y controles. No se cambió Firebase ni el modo demo.

## Problema observado

En una demo nueva, la sala mostraba las doce tarjetas completas aunque diez aún no podían jugarse. La pantalla era extensa y repetía dos veces la misma portada por territorio. El pie decía que las marcas eran «de práctica» incluso en sesiones reales. La revisión en Chrome a 1440 × 900 y 844 × 390 no encontró desbordamiento horizontal; los ajustes seguían disponibles en las tres modalidades visuales.

## Cambios

- Las misiones ya desbloqueadas presentan sus dos retos como tarjetas. Los territorios bloqueados muestran una fila compacta que explica qué misión anterior abre sus dos desafíos. La fila despliega las tarjetas para consultarlas sin permitir entrar.
- Cada tarjeta indica su mecánica con un icono y texto; las dos portadas de cada territorio usan un encuadre diferente. Las imágenes originales permanecen intactas y siguen cargando de forma diferida.
- Los desplegables se abren y cierran con ratón, Enter y tacto; Escape devuelve el foco al resumen y un clic fuera cierra el desplegable. En alto contraste la indicación conserva texto, icono, borde y un área táctil de 60 px.
- El pie distingue demo local sin ranking oficial de una sesión real con confirmación cuando haya conexión.

## Verificación

La nueva prueba de navegador `tests/e2e/ova-challenge-catalog-uiux.spec.ts` comprueba seis territorios, doce tarjetas conservadas, solo dos visibles inicialmente, apertura y cierre repetidos, bloqueo de entrada, desbloqueo al completar la misión anterior, teclado, tacto, foco, contraste y ausencia de desbordamiento a 844 px. Dos casos aprobados. La regresión existente completó los doce minijuegos con ratón y los doce con tacto: dos casos aprobados con emuladores locales de Auth/Firestore del proyecto demo, sin llamadas a la nube en la partida demo. Capturas de comparación en `.guardianes-staging/qa-uiux/polish-challenges-1440.png` y `polish-challenges-844.png` (previas al último ajuste de área táctil; esa área se verificó por estilo calculado en navegador).

Además, aprobaron 116 pruebas unitarias, tipado, lint, build de 49 rutas, revisión de secretos actuales, auditoría de 420 hashes/87 archivos instalados/132 recursos y `git diff --check`. Lint mantiene avisos preexistentes en administración y expertos, sin errores nuevos en el OVA.

Permanece pendiente la revisión con dispositivos físicos, lectores de pantalla y estudiantes. No se ha desplegado esta fase.
