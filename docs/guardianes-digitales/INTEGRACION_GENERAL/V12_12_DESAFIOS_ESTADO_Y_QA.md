# V12 · Doce desafíos jugables

Dos extras por misión, doce IDs únicos. Todos conservan salida al mapa, reinicio, reintento, mejor marca, ayuda sin descuento y ausencia de cronómetro. No sustituyen las seis mecánicas pedagógicas de los talleres ni crean misiones adicionales.

| Misión | Extra A conservado y pulido | Extra B implementado | Mecánica y ayuda B | Resultado ejecutado |
| --- | --- | --- | --- | --- |
| S01 Galería del Respeto | `galeria` · Las luces de la galería | `mosaico` · El mural de los permisos | Intercambiar seis piezas del arte aprobado; números y modelo completo | Ambos resueltos por ratón y tacto; 100 + 100 |
| S02 Plaza de las Voces | `ecos` · Ecos que acompañan | `resonancia` · Resonancias de la plaza | Reproducir tres secuencias de faroles; secuencia siempre visible | Ambos resueltos por ratón y tacto; 100 + 100 |
| S03 Observatorio de Pistas | `constelacion` · Constelación de pistas | `archivo` · El archivo de los avisos | Detectar tres diferencias en documentos ficticios; campos señalables | Ambos resueltos por ratón y tacto; 100 + 100 |
| S04 Fortaleza de los Datos | `faros` · Los faros de la fortaleza | `cerraduras` · El mecanismo de los faros | Interruptores cambian luces vecinas; solución desde el estado actual | Ambos resueltos por ratón y tacto; 100 + 100 |
| S05 Puente del Encuentro | `canales` · Canales del encuentro | `pasarelas` · Las tres pasarelas | Distribuir seis piezas en longitudes 3/4/5; retirar y reorganizar | Ambos resueltos por ratón y tacto; 100 + 100 |
| S06 Consejo de la Ciudad | `fragmentos` · Fragmentos de Ciudad Conecta | `trazado` · La ruta del Consejo | Recorrido adyacente por seis nodos, final en DECIDE; retroceso | Ambos resueltos por ratón y tacto; 100 + 100 |

## Pulido de los seis originales

Los tres recorridos conservan paredes, llave/puerta, coleccionables y salida; ahora los faroles usan un sprite original optimizado, las casillas recogidas tienen descripción correcta y WASD acepta mayúsculas. Continúan flechas, clic vecino, pad y destinos simplificados. Ecos conserva parejas, revelado y contraste legible de parejas logradas. Constelación marca las palabras encontradas con fondo y check. Canales conserva orientación objetivo, estado conectado y ayuda de giros. Todos comparten retorno, tutorial, recompensa, catálogo por misión y estilo visual. Se comprobaron victoria y rejugabilidad, además de compilar.

Los seis nuevos admiten operaciones equivocadas recuperables y orientaciones locales. El puzzle de luces no pide credenciales reales. Archivo utiliza solo avisos ficticios; no navega ni consulta fuentes externas. Las secuencias se mantienen visibles para no exigir memoria rápida ni audio. Las piezas se activan con botones nativos: Tab/Enter, ratón o tacto, sin arrastre obligatorio. Queda pendiente ensayar dificultad y legibilidad con estudiantes reales.

## Puntos, compatibilidad y autoridad

`challenges.ts` y `bonusChallenges.ts` comparten reproducción determinista entre cliente y servidor. Se conserva `guardian-stars-1`: las reglas y puntos de los seis IDs antiguos no cambiaron. `ciudad-conecta-12` identifica la expansión de catálogo. Cada resultado sigue limitado a 100; total posible actual **1200**, 200 por misión. Los recorridos puntúan 80 + dos destellos opcionales de 10; los otros retos, 100 al cumplir el objetivo.

No se borran los premios antiguos de hasta 600 ni se recalculan: simplemente hay seis oportunidades nuevas. Todos los jugadores del mismo catálogo pueden acceder a ellas cuando desbloquean sus misiones. El informe docente calcula oportunidades por retos disponibles, máximo 12, y conserva advertencia de oportunidades desiguales, empates y filtro por desafío. Un nuevo ciclo sigue siendo una decisión docente explícita y conserva historial. Tras un eventual despliegue conviene recargar clientes abiertos para que todos vean el mismo catálogo; no se hizo despliegue en esta fase.

El backend valida ID, versión, temporada, evidencia legal y victoria. Rejugar actualiza solo la mejor marca; no acumula infinitamente. El límite de cola pasa de seis a doce, con el mismo esquema 7. El emulador comprobó un premio previo, seis checkpoints, los doce premios, total 1200, oportunidades 12, doce documentos y respuestas pedagógicas intactas. Continúan las pruebas negativas de eventos falsos, escritura SDK, aula ajena y proyección de campos privados.

## QA reproducible

- `tests/ova-challenges.test.ts`: soluciones de los doce y errores de evidencia.
- `tests/ova-v12.test.ts`: estados, cola 12 y límite 1200, errores recuperables.
- `tests/emulator/ova-challenges.test.ts`: ocho pruebas de autoridad, continuidad, concurrencia y aislamiento.
- `tests/e2e/ova-challenges.spec.ts`: los doce por UI de escritorio, los doce por tacto emulado a 390 px, ayudas, salida, reanudación, rejuego, demo sin API y ranking nominal con proyección separada.

Las capturas `v12-touch-<id>.png` están en `.guardianes-staging/qa-v12/`. Las capturas `v9-<id>.png` de esta carpeta también muestran V12: el nombre procede del arnés conservado y la última ejecución táctil las sobreescribe. No confundirlas con las capturas históricas de `.guardianes-staging/qa-v9/`.
