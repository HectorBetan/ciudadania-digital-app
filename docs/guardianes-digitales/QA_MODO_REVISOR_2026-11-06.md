# Exploración libre del demo · 2026-11-06

## Implementación local

El botón «Exploración libre» se presenta en la barra de herramientas únicamente cuando el usuario ya entró al modo demostración. Empieza apagado en cada visita. Al activarlo, Bit ofrece una introducción con recorrido guiado u opción para explorar por cuenta propia. La guía contextual explica el mapa, la selección de una misión, la barra de siete pasos, la interacción, el regreso al mapa y la desactivación. Continúa del mapa a la misión elegida por el evaluador, destaca controles reales y se puede omitir, retroceder o reiniciar desde «Guía de Bit».

El mapa y la biblioteca permiten entrar a cualquiera de las seis misiones sin cambiar su estado `completed`. La barra superior existente se vuelve interactiva: sus siete pasos se pueden abrir en cualquier orden y distingue el paso actual y los visitados en esta exploración. El cierre de cada misión y el gran final están disponibles como vistas previas explícitas. Los desafíos opcionales quedan visibles para revisión.

Las respuestas, el paso visitado y los intentos de desafíos del revisor viven solo en el estado de React. Las funciones de actualización, finalización y puntuación del guardado real no se llaman en esta ruta. El estado se descarta al desactivar la opción, reiniciar el demo, abandonar la página o recargar. Una partida con código de sesión no puede activar la función porque los controles y las rutas de revisión comprueban `game.demo && game.admitted`.

## Verificación

- Tipado de TypeScript: correcto.
- Recorridos de navegador: activación voluntaria, misión 6 bloqueada, navegación entre pasos, cierre y gran final sin nuevo guardado; guía entre mapa y misión; recarga con revisor apagado; apertura directa de los 42 pasos de las seis misiones, incluido viewport móvil y pantalla completa.
- Compilación y regresiones: ver resultado de la ejecución final de esta fase.

## Límites de comprobación

La revisión visual en dispositivos físicos y con lector de pantalla sigue pendiente. No se ha verificado el despliegue publicado. La revocación de la clave histórica de Firebase Admin y sustitución de `PARTICIPATION_SECRET` siguen pendientes según `docs/data-model-and-privacy.md`, sección 9; esta fase no altera credenciales ni reglas.
