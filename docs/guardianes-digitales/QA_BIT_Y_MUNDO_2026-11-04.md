# Bit y continuidad visual del OVA · 2026-11-04

## Alcance de esta fase local

Bit ahora consulta la misión, el momento y el avance ya guardado antes de orientar. Ofrece tres ayudas elegibles: qué hacer ahora, una pista de la historia y un ejemplo. En el taller reconoce la mecánica y las piezas pendientes; en las tarjetas y la ruta atiende el caso y la respuesta actual. Puede llevar el foco al control de la actividad. Es una ayuda estructurada dentro del juego, no un chat libre: las pistas no sustituyen la decisión del estudiante ni envían sus respuestas a un modelo externo.

La navegación de cada misión muestra siete etapas con nombre e icono. Las etapas de exploración, creación, revisión y cierre incorporan la imagen y el color del territorio; Bit acompaña junto a la actividad en pantalla amplia y se sitúa encima en pantalla estrecha. Se unificaron el mapa, las tarjetas de decisión, los tableros de taller y las respuestas escritas con una misma identidad visual. Se añadieron transiciones breves con respeto a movimiento reducido, baja estimulación y alto contraste. Se reutilizaron imágenes existentes y se mantuvieron el contenido maestro, la versión de las misiones y el modelo de datos.

## Verificación

- 3 pruebas unitarias nuevas de ayuda contextual: pasaron.
- 8 recorridos de navegador de Bit, disposición en seis talleres, tres tamaños y modos visuales: pasaron.
- 7 recorridos OVA con emuladores locales, incluidos 42 momentos, recuperación y modalidades de acceso: pasaron.
- Tipado y comprobación de espacios en el diff: pasaron.
- Compilación de producción: pasó. El lint mostró advertencias previas de dependencias de hooks en páginas administrativas ajenas al OVA.

## Comprobación humana pendiente

Las pruebas automatizadas comprueban funcionamiento y geometría; hace falta observar a niños durante las seis misiones para saber si las pistas ayudan sin revelar la respuesta y si la progresión se siente como un videojuego. Revisar también lector de pantalla y dispositivos físicos. Esta fase no certifica el despliegue de Vercel. La revocación de la clave histórica de Firebase Admin y la sustitución de `PARTICIPATION_SECRET` continúan pendientes según `docs/data-model-and-privacy.md`, sección 9.
