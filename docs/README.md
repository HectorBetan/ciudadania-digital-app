# Documentación del proyecto

## Consultar primero

| Necesidad | Fuente vigente |
| --- | --- |
| Estado y fases de la plataforma | [Roadmap maestro](master-platform-roadmap.md) |
| Aplicación del pretest y postest consolidados | [Guía operativa](research-prepost-operations.md) |
| Contenido y protocolo académico del instrumento | [Guía general](instrucciones/GUIA_GENERAL.md) y [JSON original](instrucciones/instrumentos.json) |
| Requisitos recibidos para la continuación | [Instrucciones](instrucciones/Instrucciones.md) |
| Datos, permisos, privacidad y credenciales pendientes | [Modelo y privacidad](data-model-and-privacy.md) |
| Trabajo de maestría: fase de diseño del OVA | [Base académica, storyboard, evaluación y prompt para ChatGPT](fase-diseno-ova-guia-maestra-chatgpt.md) |
| Guardianes Digitales V12, mapa-hub, seis misiones y doce extras | [Estado de la integración local](guardianes-digitales/INTEGRACION_GENERAL/ESTADO_GENERAL.md), [guía docente](guardianes-digitales/INTEGRACION_GENERAL/GUIA_OPERACION_DOCENTE.md), [recuperación](guardianes-digitales/INTEGRACION_GENERAL/SESIONES_Y_RECUPERACION.md) e [implementación histórica](ova-implementation-report.md) |

El instrumento aplicado por el flujo nuevo se toma del JSON de `instrucciones`. Los bancos, formularios y análisis de las fases anteriores no sustituyen ese contenido. La matriz de revisión académica se lleva fuera de la app y no bloquea sesiones. El flujo completo se verificó con emuladores; las comprobaciones de producción y la publicación manual de reglas constan en la guía operativa.

La decisión posterior del 26 de octubre de 2026 sustituyó el pareado individual descrito en los documentos recibidos por comparación de medias de grupo con códigos distintos por sesión. El JSON del instrumento aplicado permanece intacto para conservar la huella de las versiones; consultar la guía operativa para el protocolo vigente.

## Informes de implementación y auditoría

Estos archivos conservan decisiones y resultados de sus fechas. Algunas descripciones de pantallas pre/post y revisión experta son históricas; para operar el instrumento nuevo usar la guía vigente anterior.

- [Roadmap extenso original](historico/fases/master-platform-roadmap-original.md), conservado antes de compactar la hoja de ruta vigente.
- [Plan inicial de auditoría y migración](historico/fases/platform-audit-and-migration-plan.md).
- [Fundamentos y encuesta de estudiantes de Fase 2A](historico/fases/phase-2a-foundations-and-student-survey.md) e [informe de implementación](historico/fases/phase-2a-implementation-report.md).
- [Informe de Fase 2B](historico/fases/phase-2b-implementation-report.md).
- [Sesiones y QR de Fase 4](historico/fases/phase-4-and-session-qr-report.md).
- [Primera unidad integrada, Fase 5](historico/fases/phase-5-implementation-report.md).
- [Auditoría UX de Fase 7](historico/fases/ux-audit-final.md).

Los documentos originales de las encuestas están en [`encuestas/`](encuestas/). Se conservan junto a las respuestas oficiales sin reescribirlas.

El [guion final de audio](historico/primera-unidad/guion-audio-original.md) y la [planificación de datos de la actividad](historico/primera-unidad/datos-actividad4-original.md) se conservaron como fuentes pedagógicas de la primera unidad. La experiencia vigente vive en `src/modules/units/decisions/v1/` y sus recursos en `public/units/decisions/v1/`; la antigua aplicación Vite ya no forma parte del proyecto activo.

- [Retos opcionales, puntos, clasificación y auditoría de herramientas V9](guardianes-digitales/INTEGRACION_GENERAL/RETOS_PUNTOS_Y_CLASIFICACION.md).

- [Pruebas, regresiones y límites V12](guardianes-digitales/INTEGRACION_GENERAL/V12_PRUEBAS_Y_REGRESIONES.md) y [control visual y recursos nuevos](guardianes-digitales/INTEGRACION_GENERAL/V12_CONTROL_VISUAL_Y_ASSETS.md).

- [Último pulido OVA V12.2: UI, SVG, arte responsivo y rendimiento](guardianes-digitales/INTEGRACION_GENERAL/V12_PULIDO_VISUAL_Y_RENDIMIENTO.md).
