# V12.2 · Pulido visual y rendimiento

2 de noviembre de 2026. Continúa V12 sobre el espacio de trabajo existente, sin reemplazar sus cambios. Respaldo de los componentes afectados en `.guardianes-staging/recovery-before-v12-polish/`. No cambia misiones, instrumentos, puntos, reglas, autenticación ni contratos de recuperación.

## Interfaz jugable

Los doce extras comparten una consola compacta: objetivo, progreso del tablero, ayuda equivalente y acceso a «Cómo jugar». Las instrucciones ampliadas y el reinicio viven en un diálogo con Escape/clic fuera y restauración de foco. Reiniciar requiere confirmación y conserva la mejor marca; cancelar conserva el intento. El tutorial sigue disponible después del tablero. La victoria enfoca su encabezado para no dejar el foco en un control que desapareció.

La zona jugable aparece antes en móviles. El recorrido de exploración a 390 px pasa de la extensa introducción de V12 a un tablero visible desde aproximadamente 530 px en una captura sin desplazamiento. No es una medición de velocidad de carga; es una reducción de espacio ocupado por instrucciones. Hay contadores específicos de fragmentos, parejas, pistas, enlaces, piezas, señales y estaciones. Indican estado del puzle, nunca calificación moral ni puntos anticipados.

Canales utiliza seis brújulas SVG con marcas de destino y agujas que giran; la conexión correcta tiene un estado visual propio. Las parejas tienen reverso, revelado y estado logrado. Llave, portal, destellos y estados del mapa usan iconos SVG coherentes, decorativos dentro de controles con nombre accesible. La ruta del Consejo muestra conexiones posibles discontinuas, el trayecto elegido y la estación actual. No se reemplazan fondos o personajes aprobados con SVG.

Las transiciones son breves, sin bucles ambientales; respetan reducción de movimiento del sistema y del juego. No se introducen motores, dependencias nuevas, animación continua ni audio automático.

## Revisión y variante del farol

Se inspeccionó el farol anterior a 256 px y en las casillas: los adornos finos perdían claridad. Se editó con la herramienta integrada `image_gen__imagegen` aplicando la habilidad `imagegen`. La variante conserva cristal cian, marfil, azul y oro, pero amplía las formas y el núcleo. Se inspeccionó en las casillas y en los faroles de señales. El recurso anterior permanece intacto.

Archivos de la app:

- `public/ova/assets/v12/farol-conecta-v12-2.webp`: 256², 16006 bytes.
- `public/ova/assets/v12/farol-conecta-v12-2-128.webp`: 128², 6144 bytes.
- `public/ova/assets/v12/farol-conecta-v12-2-64.webp`: 64², 2866 bytes.

`OvaLantern` proporciona `srcset` y tamaños; en Chrome DPR 1 las casillas solicitan la variante de 64 px, frente a 14946 bytes del farol previo. El original generado y las capturas se guardan en `.guardianes-staging/qa-v12-polish/`. El manifiesto V12 contiene sus hashes y mantiene la aprobación artística humana como pendiente.

Prompt exacto de edición:

> Use case: precise-object-edit. Asset type: transparent collectible sprite for a browser adventure game. Input image: edit target, existing Ciudad Conecta lantern. Refine this same lantern for clear readability at 32 to 64 pixels. Preserve its turquoise glowing crystal, ivory architectural cradle, warm gold trim, navy accents and premium illustrated finish. Simplify only the fine filigree and tiny hanging decorations: use four bold supporting ribs and broad clean facets, a compact rounded diamond silhouette, thicker top cap and small sturdy base. Enlarge the glowing cyan core relative to the frame. Keep a balanced three-quarter view and crisp painted highlights, no excessive bloom. Single centered object occupying about 85 percent of canvas height and 65 percent width, with safe transparent padding. Genuine transparent background; no floor, no text, no watermark, no characters. This is a refined secondary collectible, not a new mascot.

## Optimización de recursos aprobados

`node scripts/optimize-ova-ui-media.cjs` genera 19 derivados WebP de nueve fuentes: mapa, logo, retrato de Bit y seis portadas. Comprueba cada hash antes de leer; nunca sobrescribe los originales. Usa Chrome Canvas para tamaño/codificación, no para redibujar arte. La salida y procedencia están en `V12_RESPONSIVE_ASSETS.json`; `media.responsive.json` relaciona las URL originales con sus variantes.

| Recurso | Original | Variante móvil observada, Chrome DPR 1 |
| --- | ---: | ---: |
| Logo | 259564 B | 192 px, 8886 B |
| Mapa | 624692 B | 640 px, 87788 B |
| Retrato de Bit | 24112 B | 96 px, 2792 B |
| Suma de estos tres archivos | 908368 B | 99466 B, aproximadamente 89% menos |

La suma compara esos archivos, no toda la transferencia de la página ni tiempos de carga. El navegador eligió realmente esas variantes a 390 px; a 1280 px eligió el mapa de 1600 px/345872 B. Evidencia: `image-selection.json`. Las pantallas de alta densidad pueden elegir archivos mayores. Los originales siguen disponibles como alternativa. Las portadas en fondos de tableros usan derivados de 960 px.

`OvaImage` reserva dimensiones cuando se conocen, conserva carga diferida fuera de imágenes prioritarias y memoiza imágenes cuyos props no cambian. Si falla una variante vuelve al original; si también falla muestra descripción. Se comprobó y corrigió el error que podía ocurrir antes de la hidratación. Sin imagen, el mapa se convierte en una cuadrícula de territorios, preservando botones y evitando hotspots superpuestos.

La reproducción determinista del estado del extra usa `useMemo`, de modo que abrir ayuda o recibir una actualización de sincronización no vuelve a recorrer eventos si estos no cambiaron. La validación del servidor y del guardado siguen intactas. El JS inicial de `/ova` pasó de 203 a 206 kB: no se afirma que se redujo JavaScript; la ganancia cuantificada está en imágenes y se evitan cálculos de interfaz redundantes.

## Evidencias y comprobaciones

Capturas reales en `.guardianes-staging/qa-v12-polish/`: `hub-390.png`, `hub-1280.png`, `map-fallback.png`, tableros de exploración, brújulas, resonancias y ruta a 390/1280 px. Los nombres de tablero comienzan por el ancho y los primeros doce caracteres del título. Comparación anterior: `.guardianes-staging/qa-v12/v12-touch-*.png`. Se inspeccionaron el farol, tableros, mapa y alternativa sin imagen.

La ejecución de pruebas y límites de esta continuación se registra al cierre en el apartado siguiente. Continúan pendientes ensayo docente/estudiantes, contraste exhaustivo, lectores de pantalla, zoom nativo y dispositivos físicos. Chrome con tacto emulado no certifica iOS/Safari, Firefox ni equipos de aula modestos. No se han medido FPS, Core Web Vitals de campo ni carga concurrente.

No se desplegaron cambios ni se publicaron reglas. No se modificó `.env.local`. Siguen pendientes la revocación/sustitución de la clave Firebase Admin históricamente expuesta y de `PARTICIPATION_SECRET`, conforme a AGENTS.md. No se necesita conectar otro MCP para reproducir este trabajo local.

## Resultado de las pruebas ejecutadas

- `pnpm test`: **111/111**, 15 archivos.
- `pnpm typecheck`: pasó; compilación final también verificó tipado.
- `NEXT_DIST_DIR=.next-guardianes-polish-final pnpm build` (variable de proceso PowerShell): pasó, incluido lint. Continúan advertencias previas de hooks en admin/expert y Browserslist; no aparecen nuevas advertencias OVA.
- E2E completo en Auth/Firestore demo: 22 escenarios pasaron y falló el caso nuevo de imagen que falla antes de hidratar. Tras corregir `OvaImage`, se repitieron los seis casos de medios y los tres de mapa: **9/9**. Quedan comprobados los **23 escenarios únicos**, sin presentar las dos ejecuciones como una única ejecución íntegra de 23/23.
- La primera iteración detectó además cierre prematuro del tooltip por scroll al hacer hover y una aserción errónea de `naturalWidth`: con `srcset` expresa ancho corregido por densidad. Se corrigió la apertura del tooltip y la prueba ahora verifica el archivo realmente seleccionado (`currentSrc`) y su carga. Ambos escenarios pasaron.
- El E2E completo volvió a resolver los doce extras con ratón/tacto emulado, verificar 1200 puntos sin duplicación, recorrer 42 momentos, voces, demo sin API, recuperación entre contextos, ranking/proyección y materiales de impresión. Las pruebas nuevas verifican ayuda/reinicio sin perder el intento al cancelar, brújulas con Enter y movimiento reducido, archivos pequeños seleccionados y doble fallo de imagen sin bloquear el mapa.
- `python scripts/audit-guardianes.py`: 250 hashes de fuente, 87 archivos aprobados y 132 IDs intactos. Los derivados nuevos se auditan separadamente mediante sus manifiestos.
- `pnpm security:check` y `git diff --check`: pasaron. El escaneo no resuelve la exposición histórica de credenciales.
- Las 49 pruebas de reglas/servidor de V12 permanecen como resultado de la fase anterior; no se repitió esa suite aislada porque este pulido no cambia backend, reglas ni puntuación. Sí se ejecutaron los recorridos E2E con los emuladores.

Comando E2E completo, con JDK 25, proyecto demo y `NEXT_DIST_DIR=.next-guardianes-v12-e2e`:

```powershell
pnpm exec firebase emulators:exec --only firestore,auth --project demo-ciudadania-phase2a "pnpm exec playwright test tests/e2e/ova-hub.spec.ts tests/e2e/ova-challenges.spec.ts tests/e2e/ova.spec.ts tests/e2e/ova-mobile.spec.ts tests/e2e/guardianes-media.spec.ts"
```

Revalidación posterior a la corrección de imágenes:

```powershell
pnpm exec firebase emulators:exec --only firestore,auth --project demo-ciudadania-phase2a "pnpm exec playwright test tests/e2e/ova-hub.spec.ts tests/e2e/guardianes-media.spec.ts"
```
