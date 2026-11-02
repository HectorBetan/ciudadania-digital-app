# A08 — Contrato de integración detallado para Codex
**Estado:** recursos aprobados artísticamente, no integrados. No ejecutar hasta paquete/megaprompt maestro final.

## Registro y rutas sugeridas (validar estructura real del repositorio)
- `gd_s03_prop_carpeta_pistas`: carpeta en S03 PAUSA, ruta de ejemplo `public/ova/assets/additional/s03/gd_s03_prop_carpeta_pistas.webp`.
- `gd_s02_prop_dialogo_apoyo`: icono de diálogo en S02 CUIDA, ruta de ejemplo `public/ova/assets/additional/s02/gd_s02_prop_dialogo_apoyo.webp`.
- Conservar PNG maestro como fuente de arte; WebP lossless con alfa como recurso web. Leer dimensiones/hashes de manifiesto; no crear otros artefactos para los dos candidatos descartados.
- No sobrescribir ningún ID `sXX_*`, `global_*` ni el mapa y personajes aprobados.

## Regla de uso y progresión
**Carpeta S03:** aparece como pequeña llamada a la acción del laboratorio de investigación, únicamente cuando el guion habilita revisar pistas. Botón semántico «Abrir carpeta de pistas». La acción abre un panel con las pistas ya disponibles; no insertar documentos ni fechas falsos en el PNG. Las fuentes, fechas, evidencias y contraste deben venir de los datos pedagógicos originales, y revelarse según progreso.

**Burbujas S02:** usar como icono visual discreto de la acción «Explorar perspectivas» o «Dialogar» SOLO donde la actividad lo requiere. No es el fondo de la conversación, ni contiene bocadillos de texto raster ni indica una solución o reconciliación. La conversación se muestra en tarjetas DOM adaptables, con texto original de la misión.

## Diseño y tamaños
- No tratar ambos como imágenes de página completa ni como componentes con texto incrustado. Aspecto intrínseco exacto de cada PNG en manifiesto; renderizar con `height:auto`, `object-fit:contain`, sin estirar.
- Tamaño sugerido: carpeta desktop 112–160 CSSpx / tablet 96–128 / móvil 72–96; burbujas desktop 96–144 / tablet 88–120 / móvil 64–88. Ajustar según cantidad de texto y ancho del contenedor; no obligar a ocupar un tamaño si genera solapes.
- Mantener área de toque mínima recomendada 44×44 CSSpx independiente de la imagen; focus ring visible por CSS. Imagen dentro del `<button>` con `alt=""` y nombre accesible en botón; si el arte es decorativo, no tiene `tabindex` ni tooltip.
- Desktop: ilustración junto a etiqueta breve, opción hover solo como pista. Tablet: panel lateral o apilado según espacio. Móvil: control y ficha en flujo DOM, sin hotspot raster o dependencia de `hover`.
- Compatibilidad con pantallas angostas y landscape, safe-area, tamaño texto 200%, zoom de navegador 200–400% y lector de pantalla. No superponer objetos sobre caras/personajes o regiones importantes del stage.

## Popovers, estados y tutorial
- Activación con `click`, `touch`, `Enter` y `Space`; tooltip ligero al hover (opcional) nunca como único modo; estados disponibles/visitados distinguidos por texto y no solo color.
- Ficha accesible con nombre y descripción SOLO de canon y contenido desbloqueado; popover en desktop, bottom sheet/diálogo en móvil. Cierre visible, Escape, restaurar foco, reabrible indefinidamente, un solo panel modal abierto, `aria-expanded`, `aria-controls` y anuncio de actualización sin exceso de `aria-live`.
- Tutorial recuperable de Bit explica dónde tocar y cómo cerrar y volver, no la respuesta. Evitar bucles de tutorial y no bloquear la actividad por no mirar el objeto.
- Si el dispositivo no dibuja WebP o la imagen falla, mostrar control DOM con icono profesional y conservar la acción; nunca bloquear pista por fallo de asset.

## Modos y privacidad
- **Un único arte** para normal, alto contraste y baja estimulación visual. Alto contraste: tarjetas opacas, texto >=4.5:1 (y contornos esenciales >=3:1 cuando corresponda), foco visible. Baja estimulación: no halos/pulsos/partículas; no animar el arte continuamente; respetar `prefers-reduced-motion`.
- Audio/texto equivalentes y control por parte del estudiante; sin autoplay.
- En DEMO, solicitar siempre un nombre de jugador y guardar SOLO localmente, sin Firebase/ranking. En sesión institucional, modalidad con/sin nombre a elección docente. Personalización de Bit/HUD en DOM, nunca en raster.
- No recopilar experiencias personales, fotos, nombres reales ni reproducir datos privados como pistas.

## Pruebas obligatorias en Codex
- Anchos 320, 360, 390, 430, 768, 820, 1024, 1366, 1920 CSS px; vertical y horizontal.
- `keyboard-only`, touch, zoom 200% y 400%, lector de pantalla, network offline/asset missing, los tres modos DUA, reabrir ficha tras cerrarla 5 veces y tras ir/volver de mapa.
- La carpeta abre SOLO pistas ya autorizadas, nunca adelanta veredicto ni bloquea progresión. Las burbujas permiten acceder a perspectivas sin indicar cuál es correcta y sin forzar perdón o acuerdo.
- No declarar `integrated` hasta validación funcional y visual en ejecución real.
