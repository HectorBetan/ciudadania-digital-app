# V14 · Contratos y uso de A01–A10

El JSON adjunto registra fuentes, SHA-256, dimensiones, pesos, variantes, estados y fallback. No se sobrescribieron IDs canónicos ni maestros.

| Recurso | Momento | Función / límite |
|---|---|---|
| A01 | S01 M04 | Escenario 4P, ayuda contextual y acceso al orden vertical. Las plataformas no indican respuestas. |
| A02 | S02 M04 | Escenario CUIDA y acceso a roles y apoyos. Fuente y bancos no son botones. |
| A03 | S03 M04 | Mesa PAUSA, acceso a pistas y explicación de límites de evidencia. |
| A04 | S04 M04 | Sala ALERTA, organización de tarjetas ficticias. No solicita datos reales. |
| A05 | S05 M04 | Taller PUENTE y constructor original. Reparación voluntaria sin imponer perdón. |
| A06 | S06 M04 | Sala DECIDE y tres fichas de atención. El aro central queda libre. |
| A07 | S06 M03 | Escena complementaria, siete fichas HTML, retratos oficiales, nombres bajo rostros y lista alternativa. Conserva s06_scene_people. |
| A08 diálogo | S02 M04 | Estado de persona seleccionada y siguiente acción CUIDA, sin texto incrustado. |
| A08 carpeta | S03 M04 | Inventario de pistas ya abiertas; no revela evidencia nueva. |
| A09 | S05 M04 | Una ilustración de la pieza revisada; no se repite como bloque ni indica corrección. |
| A10 bienvenida | Entrada demo | Acompaña petición de nombre. Uso acotado auditado por Codex; véase actualización UIUX. |
| A10 reflexiona | Ayuda y escenarios | Invita a pausar; no revela respuestas. Uso acotado auditado por Codex; véase actualización UIUX. |

## Bit: revisión selectiva, no aprobación formal

Se compararon las ocho referencias recibidas y cuatro candidatas (bienvenida, guía flotante, reflexiona, escucha). Solo bienvenida y reflexiona se usan como acompañamiento adicional; los retratos oficiales permanecen. Se conservan rostro digital, paleta crema/azul/dorado, aletas, emblema triangular y núcleo circular. Las derivadas de 128/256 px preservan proporción y transparencia, revisadas sobre panel claro en navegador. Este registro corresponde a la fase V14 inicial. La auditoría delegada del conjunto se completó en la fase UIUX siguiente, descrita debajo; no se altera el manifiesto de origen.

| Pose | Uso | Estado |
|---|---|---|
| gd_bit_bienvenida | Entrada demo | Auditada y seleccionada para este uso por Codex |
| gd_bit_presenta_mision | Presentación de cada misión | Auditada y seleccionada para este uso por Codex |
| gd_bit_guia_flotante | Tutorial de controles | Auditada y seleccionada para este uso por Codex |
| gd_bit_senala | Sin integrar | Revisada; Legible; no integrado para evitar señalar una decisión como correcta. |
| gd_bit_escucha | Perspectivas y bitácora | Auditada y seleccionada para este uso por Codex |
| gd_bit_reflexiona | Pistas reflexivas | Auditada y seleccionada para este uso por Codex |
| gd_bit_apoyo | Guía operativa opcional | Auditada y seleccionada para este uso por Codex |
| gd_bit_despedida | Sin integrar | Revisada; Saludo y halo más intenso; reservado, no necesario en el flujo actual. |
| gd_bit_celebra | Cierre de misión, nunca calificación moral | Auditada y seleccionada para este uso por Codex |
| gd_bit_confirma | Sin integrar | Revisada; Gesto de aprobación; reservado para no calificar decisiones pedagógicas. |
| gd_bit_reintento | Sin integrar | Revisada; Gesto amable; reservado, la ayuda operativa utiliza apoyo. |
| gd_bit_precaucion | Sin integrar | Revisada; Expresión enfática; reservado para no asociarla a elecciones del estudiante. |
| gd_bit_espera | Sin integrar | Revisada; Apto visualmente; reservado, no añadir esperas simuladas. |
| gd_bit_carga | Sin integrar | Revisada; Efecto de carga integrado en arte; reservado, no fingir procesamiento. |
| gd_bit_progreso | Sin integrar | Revisada; Reservado; contador de progreso ya comunica el avance real. |
| gd_bit_propone_opciones | Sin integrar | Revisada; Reservado; no duplicar presentación/reflexión. |
| gd_bit_descubre_pistas | Carpeta del Observatorio | Auditada y seleccionada para este uso por Codex |
| gd_bit_enfasis | Sin integrar | Revisada; Halo de señalamiento; reservado, evita énfasis ambiguo sobre respuestas. |
| gd_bit_empatia | Sin integrar | Revisada; Corazón superpuesto al núcleo; reservado, identidad menos despejada a tamaño pequeño. |
| gd_bit_anima | Sin integrar | Revisada; Similar a celebra; reservado para evitar reiteración visual. |

## Rendimiento y trazabilidad

- 12 recursos seleccionados; 24 variantes nuevas que suman 1.933.340 bytes. Los WebP originales seleccionados suman 4.127.052 bytes y quedan en el paquete.
- Escenarios 640/1100 px, props 192/384 px y Bit 128/256 px. Las variantes pequeñas suman 580.992 bytes para todo el conjunto; no se cargan simultáneamente.
- Carga diferida, tamaños reservados, srcset y recuperación hacia arte canónico. A07 oculta hotspots si falla el arte y conserva la lista.
- Descripciones alternativas en OvaAdventureArt.tsx y presentation.ts. Texto, nombres y controles son DOM; no dependen de píxeles del fondo.
- `node scripts/import-guardianes-v14.cjs [raíz del paquete]` valida hashes PNG/WebP, dimensiones y rechaza sobrescribir variantes diferentes. Se ejecutó repetidamente con salida idéntica.
- No se generaron A11/A12 ni arte provisional. No hizo falta recurrir a servicios de pago.

## Actualización UIUX · 2026-11-02

El usuario delegó expresamente la auditoría y selección A10. Se revisaron las veinte poses una a una en cinco hojas de navegador (cuatro poses por hoja, cada una en fondo blanco y azul). Las ocho seleccionadas conservan silueta flotante sin piernas, aletas, pantalla azul, núcleo circular y emblema triangular; bordes legibles y transparencia correcta en los tamaños de interfaz. No se estiran, recortan ni animan con destellos. Celebra se reserva al cierre; descubre_pistas a la carpeta, sin certificar noticias.

Se añaden seis poses a bienvenida/reflexiona: presenta_mision, guia_flotante, escucha, apoyo, celebra y descubre_pistas. Las doce restantes se conservan en origen sin integrar por los motivos de la tabla. Esta aprobación técnica/visual es específica de los usos registrados; no supone una nueva identidad oficial ni aprobación global del paquete. Los retratos y escenas originales se conservan y sirven como fallback. Evidencias: `.guardianes-staging/qa-uiux/a10-1.png` a `a10-5.png`. Estado reproducible en `AUDITORIA_A10_UIUX.json`; importador actualiza la matriz JSON con el alcance.
