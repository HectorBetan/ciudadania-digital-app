# V14 · QA de 42 momentos y 12 extras

Recorrido UI completo en tests/e2e/ova.spec.ts: seis misiones, seis mecánicas, repaso de solo lectura y ninguna solicitud de nube en demo. Textos fuente intactos.

| ID | Momento original | Evidencia |
|---|---|---|
| S01_M01 | Misión y pulso | Recorrido UI completado; actividad y transición conservadas |
| S01_M02 | Dilema ramificado | Recorrido UI completado; actividad y transición conservadas |
| S01_M03 | Decisión individual | Recorrido UI completado; actividad y transición conservadas |
| S01_M04 | Laboratorio 4P | Recorrido UI completado; actividad y transición conservadas |
| S01_M05 | Reto multimodal | Recorrido UI completado; actividad y transición conservadas |
| S01_M06 | Segunda decisión | Recorrido UI completado; actividad y transición conservadas |
| S01_M07 | Salida | Recorrido UI completado; actividad y transición conservadas |
| S02_M01 | Misión y semáforo | Recorrido UI completado; actividad y transición conservadas |
| S02_M02 | Dilema ramificado | Recorrido UI completado; actividad y transición conservadas |
| S02_M03 | Decisión individual | Recorrido UI completado; actividad y transición conservadas |
| S02_M04 | Mapa de roles | Recorrido UI completado; actividad y transición conservadas |
| S02_M05 | Laboratorio CUIDA | Recorrido UI completado; actividad y transición conservadas |
| S02_M06 | Segunda decisión | Recorrido UI completado; actividad y transición conservadas |
| S02_M07 | Salida | Recorrido UI completado; actividad y transición conservadas |
| S03_M01 | Misión y radar | Recorrido UI completado; actividad y transición conservadas |
| S03_M02 | Dilema ramificado | Recorrido UI completado; actividad y transición conservadas |
| S03_M03 | Decisión individual | Recorrido UI completado; actividad y transición conservadas |
| S03_M04 | Laboratorio PAUSA | Recorrido UI completado; actividad y transición conservadas |
| S03_M05 | Reto de verificación | Recorrido UI completado; actividad y transición conservadas |
| S03_M06 | Segunda decisión | Recorrido UI completado; actividad y transición conservadas |
| S03_M07 | Salida interactiva | Recorrido UI completado; actividad y transición conservadas |
| S04_M01 | Misión y escudo | Recorrido UI completado; actividad y transición conservadas |
| S04_M02 | Dilema ramificado | Recorrido UI completado; actividad y transición conservadas |
| S04_M03 | Decisión individual | Recorrido UI completado; actividad y transición conservadas |
| S04_M04 | Radar de señales | Recorrido UI completado; actividad y transición conservadas |
| S04_M05 | Laboratorio ALERTA | Recorrido UI completado; actividad y transición conservadas |
| S04_M06 | Segunda decisión | Recorrido UI completado; actividad y transición conservadas |
| S04_M07 | Salida | Recorrido UI completado; actividad y transición conservadas |
| S05_M01 | Misión y semáforo | Recorrido UI completado; actividad y transición conservadas |
| S05_M02 | Dilema ramificado | Recorrido UI completado; actividad y transición conservadas |
| S05_M03 | Decisión individual | Recorrido UI completado; actividad y transición conservadas |
| S05_M04 | Miradas del conflicto | Recorrido UI completado; actividad y transición conservadas |
| S05_M05 | Taller PUENTE | Recorrido UI completado; actividad y transición conservadas |
| S05_M06 | Segunda decisión | Recorrido UI completado; actividad y transición conservadas |
| S05_M07 | Salida | Recorrido UI completado; actividad y transición conservadas |
| S06_M01 | Misión del consejo | Recorrido UI completado; actividad y transición conservadas |
| S06_M02 | Caso integrador ramificado | Recorrido UI completado; actividad y transición conservadas |
| S06_M03 | Plan individual | Recorrido UI completado; actividad y transición conservadas |
| S06_M04 | Tablero de retos | Recorrido UI completado; actividad y transición conservadas |
| S06_M05 | Asamblea de acuerdos | Recorrido UI completado; actividad y transición conservadas |
| S06_M06 | Carta y decisión final | Recorrido UI completado; actividad y transición conservadas |
| S06_M07 | Salida | Recorrido UI completado; actividad y transición conservadas |

## Extras conservados

| Misión | Desafíos | Resultado |
|---|---|---|
| S01 | galeria / mosaico | Ambos completados por ratón y tacto; hasta 100 + 100 puntos |
| S02 | ecos / resonancia | Ambos completados por ratón y tacto; hasta 100 + 100 puntos |
| S03 | constelacion / archivo | Ambos completados por ratón y tacto; hasta 100 + 100 puntos |
| S04 | faros / cerraduras | Ambos completados por ratón y tacto; hasta 100 + 100 puntos |
| S05 | canales / pasarelas | Ambos completados por ratón y tacto; hasta 100 + 100 puntos |
| S06 | fragmentos / trazado | Ambos completados por ratón y tacto; hasta 100 + 100 puntos |

Los doce conservan puntuación determinista e idempotente, mejor marca, ayuda sin penalización, reanudación y salida. Máximo 1200. Los extras siguen opcionales.

## Pruebas ejecutadas

- Unitarias: 114/114, 16 archivos.
- Integración/reglas en emuladores: 49/49, 6 archivos.
- Navegador: 30 casos únicos aprobados entre corrida general y reejecuciones focalizadas. Corrida general 26/28; se ajustaron los dos indicadores de guardado para conservar su texto en un elemento propio. Ambos pasaron después con los seis casos V14; se añadió la matriz de talleres.
- Recorrido de 42 momentos y doce extras; los doce también con tacto en horizontal.
- Dos voces, 24 audios y arte original decodificados. Fallo de audio mantiene lectura y decisiones.
- Aula anónima/con nombre, cola offline, recuperación entre dispositivos, cierre en equipo compartido, ranking docente y proyección: comprobados en emuladores.
- ZIP docente de 36 piezas y ZIP público de seis cuadernos: descargas reales. Cuadernos sin consecuencias anticipadas.
- 24 derivadas nuevas decodificadas; fallback por descarga fallida conserva controles.
- Producción: compilación correcta y 49 páginas estáticas. /ova pasa de 207 a 217 kB First Load JS. ZIP estudiantil bajo demanda.
- TypeScript/lint: sin errores. Advertencias previas en admin/expert y Browserslist; ninguna nueva en OVA.
- Seguridad estática y git diff --check correctos. No resuelven la exposición histórica de credenciales.
- Auditoría: 420 hashes de fuentes verificados, 87 archivos originales instalados y 132 IDs canónicos contabilizados.

Reproducción: JDK compatible (JDK 25 local), pnpm test, pnpm test:rules, pnpm typecheck, pnpm lint, pnpm build. E2E sobre Auth/Firestore del proyecto demo-ciudadania-phase2a mediante firebase emulators:exec. Siete archivos OVA/media, nunca producción.

Pendiente: ensayo de dificultad/comprensión con estudiantes, lector de pantalla y navegadores móviles físicos. No se certifican producción ni conformidad WCAG completa.
