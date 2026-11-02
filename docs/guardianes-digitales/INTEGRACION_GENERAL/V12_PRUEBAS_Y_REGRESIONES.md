# V12 · Pruebas y regresiones

Ejecutado el 2 de noviembre de 2026. Todo Firebase se probó con Auth/Firestore locales y `demo-ciudadania-phase2a`. Ninguna ejecución se presenta como certificación de producción.

## Comandos y resultados

| Comando / escenario | Resultado |
| --- | --- |
| `pnpm test` | **PASÓ**, 111 pruebas, 15 archivos |
| `pnpm test:rules` | **PASÓ**, 49 pruebas, 6 archivos, Auth/Firestore emulados |
| E2E OVA completo (comando abajo) | **PASÓ**, 20 pruebas, 4,4 minutos, Chrome local, un worker |
| `pnpm typecheck` | **PASÓ** |
| `pnpm lint` y lint del build | **PASÓ** con advertencias previas de hooks en rutas admin/expert ajenas al OVA |
| `NEXT_DIST_DIR=.next-guardianes-v12-build pnpm build` (variable PowerShell) | **PASÓ**, 49 páginas estáticas, `/ova` First Load JS 203 kB; advertencia Browserslist desactualizado, sin actualizar dependencias |
| `QA_BASE_URL=http://localhost:3101 pnpm qa:routes` | **PASÓ**, 25 rutas sobre build de producción local; no prueba autenticación remota |
| Navegador sobre build: `/ova`, `/admin/ova`, `/admin/ova/proyeccion`, `/ova/imprimir`, `/inicio` | **PASÓ**, cuatro 200 y alias 307; sin errores de página en estos recorridos públicos |
| `python scripts/audit-guardianes.py` | **PASÓ**, 250 hashes de fuentes, 87 archivos originales instalados, 132 IDs; farol nuevo registrado aparte |
| `pnpm security:check` | **PASÓ**, archivos revisados sin secretos; no resuelve exposición histórica |

Preparación Windows para los emuladores: JDK 25 disponible en `C:/Users/kmila/AppData/Local/Programs/Eclipse Adoptium/jdk-25.0.1.8-hotspot`; el Java 8 predeterminado no sirve. Se establece `JAVA_HOME` y se antepone su `bin` a `Path` solo en el proceso de prueba. No se editó `.env.local`.

Comando E2E ejecutado, con `NEXT_DIST_DIR=.next-guardianes-v12-e2e`, proyecto demo y credenciales CLI de producción excluidas del proceso:

```powershell
pnpm exec firebase emulators:exec --only firestore,auth --project demo-ciudadania-phase2a "pnpm exec playwright test tests/e2e/ova-hub.spec.ts tests/e2e/ova-challenges.spec.ts tests/e2e/ova.spec.ts tests/e2e/ova-mobile.spec.ts tests/e2e/guardianes-media.spec.ts"
```

La primera ejecución de 19 pruebas tuvo 15 aciertos y cuatro fallos: tooltip que se cerraba al desplazar por foco; selector ambiguo del anunciador; espera de recuperación insuficiente; escritura local no provocada por el escenario de cuota. Se corrigieron y se añadió el recorrido táctil de doce extras. La ejecución final pasó 20/20, sin reintentos automáticos. Los `PERMISSION_DENIED` de emuladores corresponden a pruebas negativas esperadas. No se ocultaron errores del producto bajando aserciones.

## Aceptación de prompt4

La numeración corresponde a su sección 20. «PASÓ» limita su alcance al escenario descrito.

| # | Estado | Escenario y evidencia |
| --- | --- | --- |
| 1 | PASÓ | Demo nueva abre mapa, `ova-hub.spec.ts`; capturas hub |
| 2 | PASÓ | `/inicio` redirige a `/ova`, datos locales conservados; no había otra ruta heredada identificada |
| 3 | PASÓ | Una sección activa en hub/catálogo y contexto de misión/desafío |
| 4 | PASÓ | Misión bloqueada foco/clic informa sin diálogo de entrada |
| 5 | PASÓ | Hover/salida y diálogo disponible; Escape/clic fuera |
| 6 | PASÓ | Continuar paso exacto tras recarga y recuperación local |
| 7 | PASÓ | Seis checks, repaso sin textarea y progreso intacto |
| 8 | PASÓ | Dialog común: fondo, Escape y restauración; Bit y ajustes comprobados; no todas las combinaciones de navegador |
| 9 | PASÓ | Sin catálogo duplicado en mapa, seis grupos y 12 entradas compartidas |
| 10 | PASÓ | CUIDA 1/8 con Siguiente tarjeta, sin Continuar global |
| 11 | PASÓ | Error local y radio enfocado antes de completar; input de ruta |
| 12 | PASÓ | Recorrido 1–8, último CTA avanza a paso 5 una vez; cursor/respuestas persistentes |
| 13 | PASÓ | Orientación general rotulada, texto pedagógico conservado |
| 14 | PASÓ | Bit y tutorial descartable/reabrible, controles nativos; lector de pantalla humano pendiente |
| 15 | PASÓ | Seis cierres, reconocimiento y retorno al mapa, siguientes estados |
| 16 | PASÓ | Doce victorias por UI, puntos válidos y retorno; salida incompleta sin premio |
| 17 | PASÓ | Exactamente dos extras por misión, pruebas de catálogo y servidor |
| 18 | PASÓ | Doce jugables con ratón y tacto emulado, controles/ayudas/reinicio y assets cargados |
| 19 | PASÓ | Rejuego no duplica; 1200 máximo; pedagogía idéntica antes/después |
| 20 | PASÓ | Recorrido de los 42 momentos y seis talleres, seis productos |
| 21 | PASÓ | 24 clips decodificados, ambas voces reproducidas, lectura/fallback, Bit, fullscreen y reducción de movimiento |
| 22 | PASÓ | Demo sin llamadas nube; REAL emulado, ranking privado, aislamiento por institución y proyección sin identidad privada |
| 23 | PASÓ | Recuperación anónima y nominal en segundo navegador sin clave adicional; último checkpoint/mismo participante |
| 24 | PASÓ / NO COMPROBADO | Hub 320/390/768/1024/1440 sin overflow, botones 44 px, tacto 390 px; zoom CSS 200% probado. Zoom nativo, iOS y dispositivos físicos no comprobados |
| 25 | PASÓ | Antes/después reales de hub, CUIDA, cierre, catálogo y exploración/parejas; rutas en control visual |
| 26 | PASÓ | Lint, tipado, unitarias, build, E2E y 49 pruebas Firebase/reglas; límites externos explícitos |

## Regresiones cubiertas

El navegador completa tres misiones reales emuladas, simula desconexión durante cierre, recupera el paso local y el último cierre en otro contexto, y limpia el equipo compartido. El ranking nominal mantiene el nombre en la tabla privada y solo alias en la proyección; apagarla revoca la vista. Se comprueban 36 piezas de impresión, ZIP de seis/global con 36 entradas y generación PDF. El emulador prueba además revocación de admisiones, límites de recuperación, concurrencia, separación de aulas, conservación de premios anteriores y expansión a 1200.

## No comprobado / revisión posterior

- Sesión con niños/docentes, aprobación pedagógica y del nuevo sprite, escucha humana de voz y equilibrio de dificultad.
- Lector de pantalla, contrastes medidos exhaustivamente, zoom nativo 200–400%, Safari/iOS/Firefox, táctil físico y equipos escolares modestos. No se declara WCAG AA certificada.
- Carga de aulas simultáneas, métricas de red lenta y conservación/TTL/índices de producción. No hay service worker ni instalación offline integral.
- Producción: no se publicaron código ni reglas ni se consultaron datos reales. La lectura pública 200 demuestra disponibilidad de la portada anterior, no el estado de Firebase ni de esta V12.
- Continúan pendientes revocar/sustituir la clave Firebase Admin expuesta y sustituir `PARTICIPATION_SECRET` donde se usó. No se modificó `.env.local`, no se rotaron secretos ni se reescribió historial.
