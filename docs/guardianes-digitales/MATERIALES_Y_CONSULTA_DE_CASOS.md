# Materiales y consulta de casos

Cada una de las seis misiones tiene dos PDF estáticos en `public/ova/materiales/`: `s01-caso.pdf` a `s06-caso.pdf` y `s01-lectura.pdf` a `s06-lectura.pdf`. El caso usa el relato original de `OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json`; las lecturas originales y la lista de personajes se editan en `src/lib/ova/missionMaterials.json`. Después de cambiar cualquiera de esas fuentes, ejecutar `pnpm build:ova-materials` y revisar los PDF generados.

La lectura complementaria amplía cada misión, es **opcional y nunca se necesita para completarla**. Se ofrece desde el primer paso. El PDF del caso aparece desde el segundo paso, cuando el relato ya se ha presentado, para evitar adelantar la historia. «Recordar el caso» está dentro de la ayuda de Bit en todos los pasos: en el primero muestra únicamente el propósito; del segundo al séptimo recupera el dilema original y sus personajes. Consultar o descargar no guarda respuestas, puntos ni registros.

La sección «Materiales de la misión» se muestra al pie de las actividades. Los PDF públicos se copian a la demo independiente y entran en su inventario de recursos sin conexión. En navegador se descargan directamente; en las aplicaciones nativas se usa el selector de guardar o compartir ya existente. El servidor local de revisión entrega `application/pdf`. La vista imprimible anterior y los cuadernos se conservan.

La guía exclusiva de Mauricio Esteban Buitrago Ropero añade una presentación de estos recursos y dos estaciones sobre controles reales: la consulta con Bit y los enlaces PDF. La vista de misión de esa guía utiliza exploración libre, sin escribir en la partida. El crédito de autoría se centraliza en los layouts y en el pie de la vista inmersiva.
