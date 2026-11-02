# Hoja de ruta vigente de la plataforma

Actualizado el 2 de noviembre de 2026. Este es el punto de entrada para continuar el repositorio. El [roadmap extenso original](historico/fases/master-platform-roadmap-original.md) y los [informes de fases](README.md#informes-de-implementación-y-auditoría) se conservan como historia, no como descripción de las pantallas actuales.

## Objetivo y fuentes

La plataforma Next.js reúne las encuestas de caracterización, pretest, intervención didáctica, postest y resultados docentes. Cada dominio conserva sus permisos, respuestas y versión aplicada. La interpretación del estudio de grupo único es descriptiva; las diferencias observadas no prueban causalidad.

- [Instrucciones de esta continuación](instrucciones/Instrucciones.md), [instrumento JSON](instrucciones/instrumentos.json) y [guía general](instrucciones/GUIA_GENERAL.md): contenido y reglas metodológicas del pretest/postest. No reformular ítems ni dilemas sin decisión académica.
- [Guía operativa vigente](research-prepost-operations.md): creación, aplicación, codificación, análisis, exportación y límites del flujo nuevo.
- [Modelo, privacidad y permisos](data-model-and-privacy.md): colecciones, control de acceso y pendientes de credenciales. La descripción de Fase 6 para pre/post es histórica; la guía operativa describe la comparación agregada vigente.
- [Índice de documentos](README.md): navegación por fuentes vigentes e informes archivados.

## Estado por prioridad

| Prioridad | Implementado localmente | Siguiente trabajo |
| --- | --- | --- |
| P0 · Pretest | Los 36 ítems y seis dilemas del JSON se aplican en una sesión versionada de quinto grado. Los nuevos códigos aleatorios se emiten para una sesión y fase; el acceso corto, guardado transaccional en Firestore, recibo, recuperación de confirmación tras cierre, contador docente en vivo, trazabilidad y exportaciones continúan. Los códigos antiguos sin alcance solo siguen válidos en sesiones pretest creadas antes del cambio. Las respuestas anteriores se conservan. El nuevo recorrido pasó 28 pruebas de emuladores y un recorrido completo de navegador; la matriz académica externa no bloquea la app. El commit `1531123` con el cambio está en `origin/main` y Vercel informó despliegue completado. | Comprobar acceso docente, creación de sesión y primer recibo real en el entorno final. El usuario publica manualmente `firestore.rules` con la cuenta propietaria. La rotación de credenciales sigue pendiente para después de la aplicación. |
| P1 · Postest | La misma infraestructura conserva los 36 ítems y los seis dilemas equivalentes. La sesión nace cerrada y recibe un lote nuevo de códigos que no sirven en pretest. | Habilitar únicamente cuando lo decidan los investigadores. |
| P2 · Análisis | Medias 0–3 con mínimos del instrumento, denominadores y «No aplica»; barras comparativas por dimensión; rúbrica 0–2 tras codificación docente; diferencias entre medias grupales sin pareado; exclusiones auditadas; CSV por ítem, indicador, dimensión, matriz de integración y casos abiertos con estado de codificación. Las encuestas y sus datos oficiales siguen independientes. | Documentar la nueva decisión en el protocolo y matriz externos del proyecto de grado; mejorar filtros de codificación y seguimiento de pendientes; revisión humana de extractos y matriz cualitativa. No mezclar escalas ni inferir causalidad o cambios individuales. |
| P3 · OVA Guardianes Digitales | V12 local de `prompt4.md` sobre V7/V9, con pulido V12.2 de consola, SVG y recursos responsivos: mapa-hub único, cuatro estados y diálogos de misión, escenas 2D, seis mecánicas, Bit, pantalla completa, voz modificable, demo local, progreso privado cifrado y checkpoints por misión con recuperación entre dispositivos. Conserva ocho paquetes, 132 IDs, seis misiones y 42 momentos. Panel con filtros/CSV, conservación y borrado confirmado; 36 piezas con ZIP reales. Conserva seis extras y agrega seis: doce voluntarios, puntos idempotentes hasta 1200, ranking privado y proyección con alias desactivada por defecto. Véase [estado V12](guardianes-digitales/INTEGRACION_GENERAL/ESTADO_GENERAL.md). | Ejecutar ensayo docente/estudiantil, revisión artística/acústica y accesibilidad ampliada; verificar el entorno remoto autorizado antes de desplegar. No se certifica Vercel/Firebase ni conformidad WCAG con pruebas locales. |
| P4 · Documentación | Hay un índice vigente, guía operativa y los informes de fases agrupados en `docs/historico/fases/`; se conservaron las fuentes originales de las encuestas y la primera unidad. | Mantener actualizadas estas fuentes compactas; registrar decisiones académicas nuevas sin duplicar informes por cada cambio. |

## Operación y límites

Las pruebas usan emuladores de Firebase y el proyecto demo. Ninguna prueba local certifica el estado publicado o las respuestas oficiales. No cargar datos ficticios en las colecciones reales. El JSON recibido conserva `pending_internal_researcher_approval` como metadato de origen, pero la revisión se documenta en la matriz externa del proyecto de grado: la app no muestra ni exige ese estado. No existe una validación experta externa y las rutas históricas de expertos y PCDE están fuera del recorrido vigente.

La clave de Firebase Admin y `PARTICIPATION_SECRET` expuestos históricamente siguen pendientes de revocación/sustitución donde se hayan usado. El usuario indicó el 26 de octubre que necesita aplicar hoy con las credenciales actuales y que las cambiará pronto. Este pendiente debe mantenerse visible; no modificar `.env.local`, reescribir el historial ni marcarlo como resuelto sin evidencia. El detalle está en [modelo y privacidad, sección 9](data-model-and-privacy.md#9-credenciales-acción-externa-inmediata-pendiente).

La siguiente fase de QA y preparación de producción debe revisar la reproducibilidad del análisis histórico, retención/supresión, índices reales, límites distribuidos, accesibilidad y pruebas en la infraestructura final. Las unidades 2–6 y la metodología de su integración siguen pendientes de los materiales que aportarán los investigadores.

## Continuidad Guardianes V14 · 2026-11-02

Fase local de integración V14 implementada y verificada: [informe y archivos](guardianes-digitales/INTEGRACION_GENERAL/IMPLEMENTACION_GUARDIANES_V14.md). Añade Misiones, ajustes DUA, nombre demo local, historial y escenarios A01–A09; uso selectivo de dos candidatas A10 sin aprobación formal. Conserva horizontal obligatorio por petición final del usuario. Pruebas: 114 unitarias, 49 de emuladores y 30 casos de navegador. No desplegado. Siguiente trabajo: auditoría A10, móviles físicos, lector de pantalla y ensayo pedagógico; credenciales históricas siguen pendientes.
