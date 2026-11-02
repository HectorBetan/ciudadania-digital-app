# Registro técnico de integración A01–A10

## Obligaciones comunes
- No cambiar personajes, arte original ni contenido académico. Nuevo arte con IDs `gd_*`; reserva PNG maestro fuera del bundle de producción, WEBP optimizado en `public` solo si la ruta existe y es apropiada.
- No acoplar botones, textos o respuestas a píxeles de imagen. Capas HTML/CSS con interacción real en DOM: clic/teclado/touch; hover únicamente enriquecimiento. Cambiar `object-position`/safe area por dispositivo.
- Usar ancho/alto nativos reales y `aspect-ratio`/`object-fit:contain`/`cover` conscientes, no estirar a fill. Móvil recortar elementos ambientales, mantener siempre visibles controles y alternativa lista de hotspots.
- Modal/popover: accessible name, foco, Escape, cierre, restaurar foco, reabrir mismos objetos; hotspot por coordenadas relativas al rectángulo de imagen, no a viewport.
- Normal/alto contraste/baja estimulación: mismo arte + controles con CSS variables; panel opaco en alto contraste, reduce motion/partículas/audio en baja estimulación. Nunca opacar tipografía por modo.
- En tamaño 1920×1080, 1366×768, 1024×768, 820×1180, 390×844, 360×800, landscape móvil: probar sin solapes y con zoom 200%, touch, teclado, sin audio, sin imágenes, tres modos. No afirmar probado sin hacerlo.
- Bit A10: por cada pose verificar silueta completa con aletas altas, triángulo frontal, núcleo circular; símbolos no anticipan respuestas. 20 candidatas no son un conjunto previamente auditado.

## Assets A01–A09 aprobados (de manifiesto real)

| ID | Estado | Dimensiones nativas | Misión | Ruta WEBP del ZIP |
|---|---|---|---|---|
| `gd_s01_stage_laboratorio_4p` | approved_art | 1672×941 | 01 | `02_ARTE_NUEVO_APROBADO_A01_A09/A01_gd_s01_stage_laboratorio_4p/gd_s01_stage_laboratorio_4p.webp` |
| `gd_s02_stage_plaza_apoyo` | approved_art | 1672×941 | 02 | `02_ARTE_NUEVO_APROBADO_A01_A09/A02_gd_s02_stage_plaza_apoyo/gd_s02_stage_plaza_apoyo.webp` |
| `gd_s03_stage_mesa_pistas` | approved_art | 1672×941 | 03 | `02_ARTE_NUEVO_APROBADO_A01_A09/A03_gd_s03_stage_mesa_pistas/gd_s03_stage_mesa_pistas.webp` |
| `gd_s04_stage_sala_seguridad` | approved_art | 1672×941 | 04 | `02_ARTE_NUEVO_APROBADO_A01_A09/A04_gd_s04_stage_sala_seguridad/gd_s04_stage_sala_seguridad.webp` |
| `gd_s05_stage_taller_puente` | approved_art | 1672×941 | 05 | `02_ARTE_NUEVO_APROBADO_A01_A09/A05_gd_s05_stage_taller_puente/gd_s05_stage_taller_puente.webp` |
| `gd_s06_stage_sala_consejo` | approved_art | 1672×941 | 06 | `02_ARTE_NUEVO_APROBADO_A01_A09/A06_gd_s06_stage_sala_consejo/gd_s06_stage_sala_consejo.webp` |
| `gd_s06_escena_grupal_candidata` | approved_art | 1672×941 | 06 | `02_ARTE_NUEVO_APROBADO_A01_A09/A07_gd_s06_escena_grupal_candidata/gd_s06_escena_grupal_candidata.webp` |
| `gd_s02_prop_dialogo_apoyo` | approved_art | 1141×814 | 02 | `02_ARTE_NUEVO_APROBADO_A01_A09/A08_gd_props_s01_s03/gd_s02_prop_dialogo_apoyo.webp` |
| `gd_s03_prop_carpeta_pistas` | approved_art | 1050×1146 | 03 | `02_ARTE_NUEVO_APROBADO_A01_A09/A08_gd_props_s01_s03/gd_s03_prop_carpeta_pistas.webp` |
| `gd_s05_prop_pieza_puente` | approved_conditional_usage | 1536×1024 | 05 | `02_ARTE_NUEVO_APROBADO_A01_A09/A09_gd_s05_prop_pieza_puente/gd_s05_prop_pieza_puente.webp` |

### Cautelas por asset
- A01 labor 4P: 4 estaciones vacías; tarjetas verticales y controles reales por encima/adyacentes, SIN dibujar respuestas.
- A02 y A08 S02: burbuja decorativa/gatillo, textos dinámicos no dibujados.
- A03 y A08 S03: pistas se desbloquean según lógica existente, nunca renderizar conclusiones en carpeta.
- A04: no poner datos personales en escenario.
- A05 y A09: pieza opcional como **ficha**, no módulo de geometría que se ensambla.
- A06: no bloquear arquitectura del anillo central con un panel opaco gigante.
- A07: Luna/Tomás/Samuel/Mariana/Iris/Zoe/Bit con etiquetas y popovers accesibles; conservar s06 escena original, no sobrescribir.

## A10 — candidatos individuales, evaluar ANTES de activar

| ID | Gesto / uso sugerido | Tamaño | PNG maestro | WebP |
|---|---|---|---|---|
| `gd_bit_bienvenida` | bienvenida — Inicio, introduccion de partida | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_bienvenida.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_bienvenida.webp` |
| `gd_bit_presenta_mision` | presentacion_mision — Portada/introduccion narrativa | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_presenta_mision.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_presenta_mision.webp` |
| `gd_bit_guia_flotante` | orientacion_general — Ayuda de interfaces | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_guia_flotante.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_guia_flotante.webp` |
| `gd_bit_senala` | orienta — Señalar objetivo interactivo | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_senala.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_senala.webp` |
| `gd_bit_escucha` | escucha — Mensajes de escucha | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_escucha.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_escucha.webp` |
| `gd_bit_reflexiona` | reflexion — Pausa de reflexion, SIN respuestas | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_reflexiona.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_reflexiona.webp` |
| `gd_bit_apoyo` | apoyo — Ayuda contextual discreta | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_apoyo.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_apoyo.webp` |
| `gd_bit_despedida` | despedida — Salida/fin de experiencia | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_despedida.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_despedida.webp` |
| `gd_bit_celebra` | celebra_avance — Retroalimentacion ludica no moral | 1086×1448 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_celebra.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_celebra.webp` |
| `gd_bit_confirma` | confirmacion_suave — Confirmar accion mecanica, no respuesta etica | 1086×1448 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_confirma.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_confirma.webp` |
| `gd_bit_reintento` | reintento — Volver a intentar interaccion | 1086×1448 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_reintento.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_reintento.webp` |
| `gd_bit_precaucion` | precaucion — Aviso antes de accion | 1086×1448 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_precaucion.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_precaucion.webp` |
| `gd_bit_espera` | espera — Carga prolongada con status accesible | 1086×1448 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_espera.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_espera.webp` |
| `gd_bit_carga` | transicion — Transicion opcional | 1086×1448 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_carga.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_carga.webp` |
| `gd_bit_progreso` | progreso — Estado lúdico del recorrido | 1086×1448 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_progreso.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_progreso.webp` |
| `gd_bit_propone_opciones` | propone_opciones — Introduccion neutral a opciones | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_propone_opciones.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_propone_opciones.webp` |
| `gd_bit_descubre_pistas` | descubre_pista — Exploracion sin conclusiones predibujadas | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_descubre_pistas.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_descubre_pistas.webp` |
| `gd_bit_enfasis` | enfasis — Enfatizar instruccion clave | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_enfasis.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_enfasis.webp` |
| `gd_bit_empatia` | acompanamiento — Apoyo socioemocional | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_empatia.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_empatia.webp` |
| `gd_bit_anima` | anima — Motivacion no evaluativa | 1254×1254 | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/PNG/gd_bit_anima.png` | `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/WEBP/gd_bit_anima.webp` |

**Contrato del componente `BitGuide`:** sprite separado de `BitDialog`, `BitTutorial` y `BitHint`; el texto se personaliza con nombre validado de jugador en puntos selectos. Estado de gesto no implica veredicto ético. El HTML contiene texto accesible, botón cerrar y repetir, narración / solo texto; los sprites pueden moverse sutilmente pero respetan reduced-motion. Reemplazar por `global_mascota` cuando candidatura no sea adecuada.

## Ajustes tipo videojuego
Iconos profesionales, opciones de visualización, narración masculina/femenina/solo texto, volumen, movimiento/reduced-motion, controles, pantalla. Estado persistido demo/real según permisos, sin botones falsos, zoom y teclado.

## Pruebas específicas de datos
DEMO: nombre obligatorio, solo local, no Firebase, no ranking oficial. REAL: con/sin nombre según docente, credenciales privadas no adivinables, reglas Firebase seguras, aislamiento, ranking solo de extras y reintentos idempotentes.
