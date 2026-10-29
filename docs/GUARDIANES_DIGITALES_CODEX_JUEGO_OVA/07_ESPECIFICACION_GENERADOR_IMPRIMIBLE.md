> **ACTUALIZACIÓN PRIORITARIA V5 — DUA SIN SATURACIÓN:** Los apoyos existen, pero se muestran bajo demanda. En narraciones, usar **audio pausado + botón «Leer texto»**; no mostrar la transcripción completa al lado del reproductor. Cuando se elige leer, sustituir audio por transcripción; sin MP3, mostrar texto automáticamente. Las consecuencias solo después de elegir. Consultar `11_DUA_PRESENTACION_GRADUAL_V5.md` para Codex o `08_DUA_PRESENTACION_GRADUAL_PRODUCCION_V5.md` para recursos IA.

# ESPECIFICACIÓN TÉCNICA — Impresión completa de seis secuencias didácticas

## Hallazgo del repositorio de ejemplo realmente examinado
En `HectorBetan/convivencia-digital` (rama `main`) se inspeccionó `src/components/PrintableActivity.tsx`: opciones `story/student/teacher`, barra que llama `window.print()`, documentos HTML semánticos. `src/components/OfflineResources.tsx` expone biblioteca y `src/data/offlineResources.ts` define recursos por sesiones. `src/styles.css` define `@page size:letter`, impresión B/N y salto de página. `README.md` confirma «Guardar como PDF» por diálogo del navegador, sin convertir capturas. La implementación existente tiene TRES sesiones de aquella unidad, no los seis niveles nuevos.

## Alcance propuesto de la ampliación
- Seis misiones independientes de 60 min, pero pertenecientes al mismo mapa/juego.
- **36 documentos base** (6 por misión), organizados en biblioteca, más impresión opcional de momento, paquete por misión y compendio docente.
- En primer nivel de navegación cada ficha de misión ofrece «Jugar», «Recursos imprimibles», «Orientaciones docentes».
- Librería estática local; impresiones sin backend, cookies ni analítica personal.

## Modelo recomendado (pseudotipo)
```typescript
type PrintKind = 'secuencia_docente' | 'cuaderno_estudiante' | 'relato' | 'tarjetas_consecuencias' | 'fichas_laboratorio' | 'registro_docente';
type PrintAudience = 'teacher' | 'student' | 'student-supported';
type PrintRequest = { sessionId: 'S01'|'S02'|'S03'|'S04'|'S05'|'S06'; kind:PrintKind; audience:PrintAudience; moment?:1|2|3|4|5|6|7 };
function buildPrintableModel(master:Master, request:PrintRequest):PrintModel { /* toma mismos datos que MissionEngine */ }
```

## Orden de revelación en papel (muy importante)
1. Alumno lee caso y lista de alternativas originales (sin consecuencias).
2. Registra elección/razón inicial en cuaderno (no borra decisión).
3. Docente entrega **solo tarjeta correspondiente** a alternativa elegida o revela una consecuencia en voz alta; distinta alternativa puede dar distinta escena.
4. Alumno valora consecuencias, perspectivas, derechos, ayuda y ruta 4P/CUIDA/PAUSA/ALERTA/PUENTE/DECIDE.
5. Laboratorio específico con equivalencia de papel, creación y decisión revisada.
6. Salida, devolución docente y rúbrica formativa contextual. **No es el postest de investigación**.

## Documentos / contenido obligatorio
| Vista | Audiencia | Base de datos | Regla principal |
|---|---|---|---|
| Secuencia didáctica | Docente | propósito, `secuencia_original`, DUA, ruta, rúbrica | 7 momentos y 60 min, mediación y preparación |
| Cuaderno | Estudiante | dilema, opciones, momentos, actividades, laboratorio | 1ª decisión y consecuencias separadas |
| Relato | Cualquiera | dilema original íntegro | sin medios externos; transcripción opcional |
| Tarjetas de consecuencia | Docente | `arbol_decisiones_propuesto` | control de spoilers; recortables |
| Fichas del laboratorio | Cualquiera | ruta original, mecánica y equivalente papel | razonamiento equivalente al minijuego |
| Registro docente | Docente | rúbrica original, observables, fidelidad | sin nombres personales ni notas automáticas |

## Guía de impresión
- Documento por defecto carta vertical (`@page {size: letter portrait; margin: 0.6in}`), B/N bajo consumo, sin mapas a todo color.
- CSS de impresión aislado de CSS del juego; ocultar navegación, barra, canvas, modales y fondos intensos.
- Tipografía legible 10.5–12pt alumno, títulos claros, espacios de escritura amplios.
- `break-before: page` solo al iniciar capítulos largos. NO marcar todos los contenedores altos `break-inside:avoid`: produce hojas vacías.
- Las tablas con encabezados visibles; evitar renglones cortados; poner fondo blanco y bordes.
- Deben salir bien impresiones: modo ahorro de tinta, sin fondos, en blanco y negro, y la escala del navegador en 100%.
- Pantallas de vista previa accesibles, botones reales «Imprimir» y «Volver» y elección de Guardar como PDF desde navegador.
- Crear selección «Hoja de actividad», «Secuencia completa», «Guía del docente», «Todo el material del nivel».

## ¿Qué aporta en términos de DUA?
Representación: relato literal, transcripción, glosario, etiquetas visibles y soporte lector. Compromiso: modalidad impresa sin perder narrativa, elección personal o colaborativa segura, participación sin exponer experiencias. Acción/expresión: respuesta escrita, dibujo, oralidad mediada, fichas y tarjetas en vez de arrastrar. El criterio observable no cambia con el medio.

## Test de regresión requerido (implementarlo)
- En cada S01..S06 ver 6 documentos y activarlos individualmente.
- 42 momentos deben encontrarse entre secuencia y cuaderno; suma de duraciones exactamente 60 por sesión.
- Cada guía imprime ruta de razonamiento completa; cuaderno impreso NO presenta `consecuencia_posible_ficticia` antes de la primera decisión.
- Tarjetas docente sí contienen ramas diferenciadas y preguntas de justificación.
- Documentos salen del mismo modelo tipado que la app; modificar un dato aprobado actualiza ambos formatos.
- PDF guardado por navegador y prueba en impresora carta sin color, Chrome/Edge; no afirmar descargas nativas si no se implementaron.
- Los recursos imprimibles también funcionan offline, sin JavaScript que necesite backend.
- Una impresión parcial no oculta instrucciones o decisiones necesarias para aprender.
- Revisar visualmente S01 y S06, y cubrir todos con test de contenido y overflow.

## Ejemplos listos para consultar
`ejemplos_imprimibles/sesion-01` ... `sesion-06`: 6 HTML por misión + CSS compartido. Abren desde disco y muestran un prototipo **de referencia** con impresión mediante navegador. Codex debe integrarlos con contenido JSON, mejoras de maquetación y QA.
