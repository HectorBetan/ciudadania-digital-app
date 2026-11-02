# V12 · Control visual, recursos y herramientas

## Dirección artística aplicada

Se conservan mapa panorámico, escenarios, logo y Bit aprobados: marfil, azul profundo, cian, jardines y detalles dorados. Los controles mantienen lectura oscura sobre fondos claros, objetivo separado del tablero y foco visible. Los marcadores combinan color, texto e icono; no dependen solo del color. Fondos y mosaico reutilizan las portadas originales. Las líneas SVG del recorrido son geometría interactiva, no sustitutos de ilustraciones.

Transiciones breves de escena, entrada de recompensa, selección y recogida usan CSS; respetan `prefers-reduced-motion` y el ajuste del juego. No se introducen flashes, audio automático, vídeos grandes ni dependencias de motor. No se sustituyen personajes aprobados por imágenes nuevas. El arte nuevo es un objeto secundario, no un rediseño de Bit.

## Recurso generado e integrado

Se aplicó la habilidad `imagegen` (`C:/Users/kmila/.codex/skills/.system/imagegen/SKILL.md`) y la herramienta integrada `image_gen__imagegen`. Se generó un farol transparente, se inspeccionó y se optimizó con Canvas del navegador a WebP conservando alfa. La transformación solo redimensionó/codificó; no redibujó el recurso.

- Archivo en app: `public/ova/assets/v12/farol-conecta-v12.webp`.
- Tamaño: 256 × 256, 14946 bytes; SHA-256 en `V12_MANIFIESTO_ASSETS.json`.
- Original: `.guardianes-staging/qa-v12/farol-original.png`, 1280 × 1280, respaldo ignorado por Git.
- Uso: recogida en tres recorridos, faroles de secuencias/interruptores y recompensa de los doce extras.
- Estado: integrado y revisado visualmente por el agente; aprobación artística humana pendiente. No se presenta como recurso original aprobado ni como sustitución de los 132 IDs.

Prompt exacto utilizado:

> Create a polished original 2D game collectible sprite for Guardianes Digitales / Ciudad Conecta, a hopeful futuristic garden city with ivory stone, navy enamel, cyan glass and warm brushed-gold trim. One floating little lantern artifact: faceted luminous cyan glass core held in an intricate ivory and gold architectural cradle, small navy inlays, gentle warm rim light, appealing premium illustrated adventure-game rendering, crisp silhouette readable at 48 pixels, soft internal depth and carefully painted highlights, three-quarter view. Entire object fully inside canvas, centered with generous transparent padding. Genuine transparent background, no floor, no backdrop, no text, no letters, no logo, no characters, no watermark. This is a secondary collectible prop; do not imitate or replace any existing mascot. Use case: stylized-concept. Asset type: reusable pickup and reward sprite for a browser puzzle game. Square composition.

## Evidencia visual real

Directorio local conservado: `.guardianes-staging/qa-v12/` (ignorado por Git). Las rutas siguientes son relativas a ese directorio; los originales de V9 permanecen en `../qa-v9/`.

| Vista | Antes | Después |
| --- | --- | --- |
| Portada/mapa | `before-home.png`, `before-map.png`, `deployed-context.png` | `v12-hub-1440.png`, `v12-hub-320.png`, `v12-mission-dialog.png` |
| Semáforo de apoyo | `before-cuida-deployed-demo.png` | `v12-cuida.png` |
| Cierre de misión | `before-completed-deployed-demo.png` | `v12-completed-S02.png` (aula ficticia emulada), otros S01–S06 |
| Catálogo | `before-challenges.png` | `v12-catalog.png` |
| Exploración | `../qa-v9/v9-galeria.png` | `v12-touch-galeria.png` |
| Parejas | `../qa-v9/v9-ecos.png` | `v12-touch-ecos.png` |
| Nuevas mecánicas | No existían | `v12-touch-mosaico.png`, `resonancia`, `archivo`, `cerraduras`, `pasarelas`, `trazado` con el mismo prefijo |

También hay capturas de hub 390/768/1024 y zoom CSS 200%. Se revisaron imágenes reales y se corrigió la prioridad del mapa en móvil, el tooltip de foco, textos de recompensa y legibilidad de selección. El error inicial de captura pública antes de hidratar se corrigió esperando carga de imágenes; `deployed-context.png` ya muestra el estado preparado. Las capturas no constituyen una medición de contraste ni aprobación de dirección de arte. En móviles las instrucciones largas todavía requieren desplazamiento; el ensayo con estudiantes debe valorar su carga lectora y el tamaño de los tableros.

## Auditoría de herramientas y MCP

| Herramienta | Disponibilidad comprobada | Uso real / límites |
| --- | --- | --- |
| Terminal, Git, Node, pnpm, Python | Local | Lectura, respaldo, implementación, hashes, pruebas y compilación |
| Playwright + Chrome local | Instalado en el proyecto | E2E, tacto emulado, audio/imágenes, capturas y revisión de rutas; no instala otro navegador |
| MCP Playwright | `browser_navigate`, `browser_take_screenshot` presentes | Inventariado; se prefirió CLI existente para pruebas repetibles |
| Image generation | Herramienta integrada disponible | Un sprite original transparente; no se pidió API key ni se llamó una API de pago externa |
| Firebase MCP | `firebase_list_projects` presente | Inventariado, no se invocó contra proyectos reales; pruebas por CLI y emuladores demo |
| Vercel MCP | `list_projects` presente | Inventariado; no se consultó administración ni se desplegó; solo lectura pública de `/ova` |
| Web | Disponible | Consulta de referencias [Interland](https://beinternetawesome.withgoogle.com/en_us/interland) y [halloween.dev](https://halloween.dev/); no se copiaron recursos |

No falta un MCP para reproducir este bloque ni se requiere conectar una cuenta adicional. No se instalaron plugins ni se modificaron permisos. La revisión con lector de pantalla, iOS/Safari real, equipos modestos y estudiantes requiere esos entornos/personas, no otra conexión MCP. No se usaron herramientas de música, vídeo o voces: se conservan los 24 clips aprobados. No se conoce un coste monetario de generación en esta sesión y no se inventa una cifra.

## Continuación V12.2

El farol de este informe se conserva como variante anterior. La versión activa refinada, variantes de tamaño, 19 derivados responsivos y las nuevas comprobaciones visuales se describen en [Pulido visual y rendimiento](V12_PULIDO_VISUAL_Y_RENDIMIENTO.md). Los hashes de fuentes aprobadas permanecen intactos.
