# Gran final de Guardianes Digitales · 2026-11-06

## Integración local

El desenlace se abre al completar la última misión pendiente cuando las seis aparecen terminadas en el progreso real. Sustituye la celebración normal de esa última misión y no añade una misión, actividad, puntuación ni pregunta. El guardado de la misión se realiza antes de mostrar la secuencia. Las seis respuestas y los registros existentes permanecen intactos.

La nueva vista presenta tres momentos que el estudiante controla: Ciudad Conecta con sus seis territorios conectados e iluminados, un mensaje breve de Bit con la pose ya integrada `gd_bit_celebra`, y el reconocimiento «¡Lo lograste, Guardián Digital!». La introducción puede omitirse sin perder el mensaje de cierre. Se reutiliza el mapa oficial, los seis emblemas actuales y Bit; las conexiones, la insignia final, la iluminación y las transiciones se dibujan con CSS/SVG ligero. No se añadió audio porque no existe una grabación aprobada para el mensaje nuevo; la preferencia de voz no cambia.

El mapa conserva sus pines, posiciones e interacciones y muestra una placa permanente «Ciudad Conecta completada», seis pines iluminados y el botón «Ver mi gran final». El reconocimiento depende de las seis banderas `completed`, por lo que las partidas antiguas completas también lo muestran al entrar. La apertura automática solo ocurre durante la transición de una misión incompleta a seis misiones completas; recargar no la repite. `finaleSeen` es un marcador local opcional de presentación dentro del guardado V7, sin cambios del contrato del progreso ni de los checkpoints remotos. La reproducción manual no cambia puntos, respuestas ni resultados. El reinicio de demo crea un guardado nuevo y elimina la victoria.

El historial interno reconoce la vista `finale`; Atrás durante el final devuelve al mapa. La pantalla completa conserva la vista. El título de cada momento recibe foco, los botones son accesibles con teclado, el texto sigue disponible si falla una imagen y `prefers-reduced-motion`, el modo calmado y el alto contraste desactivan o simplifican los efectos.

## Verificación

- Tipado y compilación de producción: correctos. La compilación conserva advertencias previas de hooks en páginas administrativas.
- Pruebas unitarias del guardado y desbloqueo: 8/8 correctas.
- Recorridos nuevos de navegador: 3/3 correctos. Cubren el cierre con cinco misiones previas, los tres momentos, regreso y victoria del mapa, recarga sin repetición, repetición sin alterar resultados, partida antigua completa, reinicio, Atrás, teclado, móvil de 390 px, movimiento reducido, pantalla completa y fallo de imágenes.
- Pruebas de checkpoints V7 en emuladores: 10/10 correctas. Firebase CLI devolvió código 1 al apagar los emuladores después de indicar que el script de pruebas terminó correctamente.
- Suite unitaria general: 118/120. Persisten dos fallos ajenos a este final: una expectativa antigua de la guía de Bit y el hash ya documentado de `s02_easyread.md`. No se modificó ese recurso.
- Se revisó la captura móvil del reconocimiento a 390 px; no hubo desbordamiento horizontal.

## Pendientes

Quedan la observación con estudiantes, dispositivos físicos, lector de pantalla y comprobación del entorno publicado. El marcador `finaleSeen` se conserva en el dispositivo donde se presentó el final; en otro dispositivo, el progreso confirmado muestra la victoria y permite abrir el final manualmente sin repetirlo automáticamente. La revocación de la clave histórica de Firebase Admin y sustitución de `PARTICIPATION_SECRET` siguen pendientes según `docs/data-model-and-privacy.md`, sección 9. No se han modificado credenciales ni desplegado la app.
