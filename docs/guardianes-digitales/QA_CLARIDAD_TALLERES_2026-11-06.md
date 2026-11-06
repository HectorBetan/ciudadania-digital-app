# Claridad de preguntas y talleres del OVA · 2026-11-06

## Cambio local

- Las preguntas de las seis rutas se redactaron para indicar desde qué punto de vista responde el estudiante. En la primera ruta, la cuarta P se presenta como **«Propón una reparación»**. El contenido maestro versionado y las respuestas guardadas no se reescribieron.
- El taller de la misión 1 abre una ventana al tocar cada tarjeta. Las pistas de la misión 3 y las piezas del puente de la misión 5 también muestran su explicación en una ventana. La misión 2 confirma en una ventana qué persona quedó conectada con qué apoyo y muestra una insignia legible junto al nombre.
- El escudo de la misión 4 muestra seis tarjetas numeradas y del mismo estilo, incluida **«Pedir acompañamiento»**. La cuadrícula usa tres, dos o una columna según el ancho disponible; el avance y la zona elegida quedan visibles.
- La creación de cada misión pide dos o tres acciones para continuar **esa misma historia**. Presenta tres preguntas guía y un ejemplo específico de Bit. Se retiró la consigna que mezclaba dibujos, historietas y ayuda docente. Las fichas imprimibles del laboratorio usan las mismas preguntas y consignas para estudiantes.
- Bit identifica la tarjeta o persona pendiente y, al terminar, indica qué explicación corresponde a la misión y al taller actual.

## Verificación

- Tipado, compilación de producción y comprobación de diferencias: pasaron. La compilación conserva advertencias previas de hooks en páginas administrativas ajenas al OVA.
- Tres pruebas nuevas de navegador comprobaron las ventanas, la confirmación de apoyos, la sexta tarjeta del escudo en 390, 844, 1024 y 1440 px, y las consignas y ejemplos de las seis misiones.
- Un recorrido de navegador completó las seis misiones y sus 42 etapas con las nuevas interacciones. Las pruebas existentes de Bit y de las escenas V14 también se ejecutaron; se actualizaron expectativas que describían mensajes anteriores.
- La captura local `test-results/clarity-shield-844.png` permitió revisar visualmente la cuadrícula y el estado pendiente de las seis tarjetas.

## Límites y pendientes

La comprobación con emuladores no pudo iniciarse porque Firestore CLI informó que el puerto local 8080 estaba ocupado. Las pruebas citadas arriba se hicieron en demo local, sin escribir datos de aula. Quedan la observación con estudiantes, dispositivos físicos, lector de pantalla y la verificación de la versión publicada. La revocación de la clave histórica de Firebase Admin y la sustitución de `PARTICIPATION_SECRET` siguen pendientes; véase `docs/data-model-and-privacy.md`, sección 9.
