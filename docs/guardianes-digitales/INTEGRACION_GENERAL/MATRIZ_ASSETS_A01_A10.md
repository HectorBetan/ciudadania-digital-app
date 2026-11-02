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
| A10 bienvenida | Entrada demo | Acompaña petición de nombre. Candidata pendiente de auditoría formal. |
| A10 reflexiona | Ayuda y escenarios | Invita a pausar; no revela respuestas. Candidata pendiente de auditoría formal. |

## Bit: revisión selectiva, no aprobación formal

Se compararon las ocho referencias recibidas y cuatro candidatas (bienvenida, guía flotante, reflexiona, escucha). Solo bienvenida y reflexiona se usan como acompañamiento adicional; los retratos oficiales permanecen. Se conservan rostro digital, paleta crema/azul/dorado, aletas, emblema triangular y núcleo circular. Las derivadas de 128/256 px preservan proporción y transparencia, revisadas sobre panel claro en navegador. La auditoría formal de identidad, bordes y consistencia del conjunto sigue pendiente.

| Pose | Uso | Estado |
|---|---|---|
| gd_bit_bienvenida | Complemento selectivo con fallback oficial | Candidata; auditoría formal pendiente |
| gd_bit_presenta_mision | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_guia_flotante | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_senala | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_escucha | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_reflexiona | Complemento selectivo con fallback oficial | Candidata; auditoría formal pendiente |
| gd_bit_apoyo | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_despedida | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_celebra | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_confirma | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_reintento | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_precaucion | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_espera | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_carga | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_progreso | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_propone_opciones | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_descubre_pistas | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_enfasis | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_empatia | Sin integrar | Candidata; auditoría formal pendiente |
| gd_bit_anima | Sin integrar | Candidata; auditoría formal pendiente |

## Rendimiento y trazabilidad

- 12 recursos seleccionados; 24 variantes nuevas que suman 1.933.340 bytes. Los WebP originales seleccionados suman 4.127.052 bytes y quedan en el paquete.
- Escenarios 640/1100 px, props 192/384 px y Bit 128/256 px. Las variantes pequeñas suman 580.992 bytes para todo el conjunto; no se cargan simultáneamente.
- Carga diferida, tamaños reservados, srcset y recuperación hacia arte canónico. A07 oculta hotspots si falla el arte y conserva la lista.
- Descripciones alternativas en OvaAdventureArt.tsx y presentation.ts. Texto, nombres y controles son DOM; no dependen de píxeles del fondo.
- `node scripts/import-guardianes-v14.cjs [raíz del paquete]` valida hashes PNG/WebP, dimensiones y rechaza sobrescribir variantes diferentes. Se ejecutó repetidamente con salida idéntica.
- No se generaron A11/A12 ni arte provisional. No hizo falta recurrir a servicios de pago.
