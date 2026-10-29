# INFORME DE AUDITORÍA GENERAL — Guardianes Digitales · 27 de octubre de 2026

## Revisión realizada
1. Comparación de los seis objetos originales incorporados en el maestro V3 con sus seis archivos JSON subidos. Coinciden: no se han corregido ni reescrito los contenidos originales.
2. Comprobación de 6 sesiones, 7 momentos por sesión, 60 min cada una (total 42 momentos/360 min), DUA integrado y catálogo multimedia con 132 IDs originales.
3. Revisión de documentos V3: buena arquitectura de decisiones y placeholders; **impresión insuficientemente especificada**.
4. Revisión **real del código** del repositorio anterior `HectorBetan/convivencia-digital` en rama `main`, sin modificaciones: `README.md`, `src/components/PrintableActivity.tsx`, `src/components/OfflineResources.tsx`, `src/data/offlineResources.ts`, `src/styles.css`.
5. Elaboración de contrato de impresión por audiencia, con preservación del razonamiento, DUA y fuentes.

## Hallazgos y acciones
| Estado anterior | Riesgo | Solución en V4 |
|---|---|---|
| Impresión mencionada en 1-2 líneas | Codex podía hacer solo un botón inerte o ficha resumida | 6 documentos definidos por sesión + vistas dinámicas |
| No había secuencia pedagógica completa especificada | Docente sin ruta 60 min en papel | Documento docente de 7 momentos + apoyos y evaluación |
| Cuaderno y consecuencias no diferenciados | Revelación anticipada perjudica segunda decisión | Tarjetas de rama bajo control docente y cuaderno libre de spoilers |
| Falta política clara de impresión | Márgenes, saltos, legibilidad, tinta y PDF inconsistentes | Carta B/N HTML semántico + @page + pruebas de formato |
| DUA de la app no siempre se traducía a impresión | Exclusión de quienes trabajan sin audio, ratón o Internet | Ruta y tarjetas equivalentes; lectura y expresión multimodal |
| Juego pendiente de medios finales | Pausa del desarrollo | SVG/CSS y guiones temporales por `asset_id`, interacciones completas |
| Sesiones 1–4 y 5–6 normalizadas de forma distinta | Rúbricas o campos perdidos | Adaptadores de lectura no destructivos, fuente intacta |
| Referente de tres sesiones previo | Copia de contenidos ajenos a las seis nuevas | Solo reutilizar el patrón técnico de print y biblioteca |

## Límite de esta auditoría
Se auditaron especificaciones suministradas, seis JSON y el código del **ejemplo anterior** en GitHub. **No se han ejecutado los tests de un nuevo OVA porque Codex aún debe construir/integrar esa app.** Las 36 vistas HTML aquí incluidas son plantillas funcionales de prueba imprimible, no evidencia de que la aplicación de juego final ya esté implementada. No son juicio de expertos ni validación psicométrica.

## Orden de intervención sugerido
P0: motor para 42 momentos, ramificación, 6 secuencias imprimibles, 6 cuadernos, 6 conjuntos de tarjetas con revelación diferida, DUA indispensable y acceso offline.
P1: refinamiento de seis fichas de laboratorio, rúbricas docentes, fichas individualizadas y modo impresión por momento, contrastes y pruebas PDF.
P2: multimedia final (voz, música y motion comic) cuando haya disponibilidad y revisión de calidad.

## Criterios de cierre verificable
Completar el juego y sus 36 vistas base, ejecutar tests de estructura y accesibilidad, comprobar impresión en carta real o en vista PDF, verificar cero spoilers del dilema inicial, probar sin internet y registrar evidencias de revisión interna. El proyecto final **no** equivale automáticamente a resultados de investigación.
