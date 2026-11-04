# Ruta visual y escenarios del OVA · 2026-11-04

## Cambio local

El mapa destaca el siguiente territorio disponible con su emblema, una meta breve y un botón para entrar. La banda de seis tramos muestra el avance sin exigir que el estudiante descifre los pines del mapa. Al completar las seis misiones aparece una tarjeta para volver a leer el recorrido. En teléfono, las tres opciones de narración se presentan como tarjetas compactas para que la ciudad y el destino queden más cerca del inicio de la pantalla.

Las etapas 4 a 7 ahora combinan icono, número y objetivo con imágenes de escenario distintas. La etapa de creación usa la escena de los personajes y el cierre usa una imagen neutral del resultado; ninguna imagen afirma que una decisión ya esté resuelta. Dentro del laboratorio se distinguen las situaciones y la ruta de pensamiento. La propuesta del estudiante se presenta como una creación de la misión. Se conservaron las seis historias, sus respuestas, el guardado y el modelo de datos.

Las nuevas superficies tienen reglas para alto contraste, baja estimulación, movimiento reducido y pantallas estrechas. La animación de entrada es breve y no bloquea interacción ni lectura.

## Verificación

- Tipado: pasó.
- Seis recorridos de navegador del mapa, Bit, laboratorio y etapas: pasaron. Una comprobación antigua se actualizó para verificar la explicación actual de la tarjeta.
- Comprobación adicional del mapa a 390 y 1366 px: pasó, sin desbordamiento horizontal.
- Disposición de seis talleres, tres modos visuales y tres tamaños: pasó, sin controles sobre las imágenes.
- Compilación de producción: pasó. El lint mantiene advertencias previas de dependencias de hooks en páginas administrativas ajenas al OVA.

## Límites

Las capturas y las pruebas automáticas comprueban la interfaz local. Hace falta observar si los niños encuentran la misión y entienden las etapas sin ayuda, además de revisar dispositivos físicos y lector de pantalla. No se ha comprobado la versión publicada. La revocación de la clave histórica de Firebase Admin y la sustitución de `PARTICIPATION_SECRET` siguen pendientes; véase `docs/data-model-and-privacy.md`, sección 9.
