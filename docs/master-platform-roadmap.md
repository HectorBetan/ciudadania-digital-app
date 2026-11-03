# Hoja de ruta vigente de la plataforma

Actualizado el 3 de noviembre de 2026. Este es el punto de entrada para continuar el repositorio. El [roadmap extenso original](historico/fases/master-platform-roadmap-original.md) y los [informes de fases](README.md#informes-de-implementación-y-auditoría) se conservan como historia, no como descripción de las pantallas actuales.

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
| P3 · OVA Guardianes Digitales | V14 local con correctivo UI/UX de 20 capturas: mapa-hub, seis territorios y 42 momentos, doce desafíos opcionales, Bit, tres modos DUA, horizontal táctil, voces, demo solo local, progreso privado y recuperación segura; puntuación idempotente, ranking docente privado, ZIP e impresión. Se conservaron 132 IDs originales y se auditaron ocho poses A10 para uso acotado. Véanse [integración V14](guardianes-digitales/INTEGRACION_GENERAL/IMPLEMENTACION_GUARDIANES_V14.md) y [QA de 20 capturas](guardianes-digitales/QA_UIUX_20_CAPTURAS.md). | Ensayo docente/estudiantil, revisión artística/acústica y accesibilidad con lector de pantalla y dispositivos físicos; verificar entorno remoto autorizado antes de desplegar. Sin certificación del entorno publicado ni conformidad WCAG mediante pruebas locales. |
| P4 · Documentación | Hay un índice vigente, guía operativa y los informes de fases agrupados en `docs/historico/fases/`; se conservaron las fuentes originales de las encuestas y la primera unidad. | Mantener actualizadas estas fuentes compactas; registrar decisiones académicas nuevas sin duplicar informes por cada cambio. |

## Operación y límites

Las pruebas usan emuladores de Firebase y el proyecto demo. Ninguna prueba local certifica el estado publicado o las respuestas oficiales. No cargar datos ficticios en las colecciones reales. El JSON recibido conserva `pending_internal_researcher_approval` como metadato de origen, pero la revisión se documenta en la matriz externa del proyecto de grado: la app no muestra ni exige ese estado. No existe una validación experta externa y las rutas históricas de expertos y PCDE están fuera del recorrido vigente.

La clave de Firebase Admin y `PARTICIPATION_SECRET` expuestos históricamente siguen pendientes de revocación/sustitución donde se hayan usado. El usuario indicó el 26 de octubre que necesita aplicar hoy con las credenciales actuales y que las cambiará pronto. Este pendiente debe mantenerse visible; no modificar `.env.local`, reescribir el historial ni marcarlo como resuelto sin evidencia. El detalle está en [modelo y privacidad, sección 9](data-model-and-privacy.md#9-credenciales-acción-externa-inmediata-pendiente).

La siguiente fase de QA y preparación de producción debe revisar la reproducibilidad del análisis histórico, retención/supresión, índices reales, límites distribuidos, accesibilidad y pruebas en la infraestructura final. El OVA reemplaza el banco de unidades didácticas para las nuevas aplicaciones; las unidades anteriores y sus datos se conservan como legado.

## Continuidad Guardianes V14 · 2026-11-02

Fase local de integración V14 implementada y verificada: [informe y archivos](guardianes-digitales/INTEGRACION_GENERAL/IMPLEMENTACION_GUARDIANES_V14.md). Añade Misiones, ajustes DUA, nombre demo local, historial y escenarios A01–A09; uso selectivo de dos candidatas A10 sin aprobación formal. Conserva horizontal obligatorio por petición final del usuario. Pruebas: 114 unitarias, 49 de emuladores y 30 casos de navegador. No desplegado. Siguiente trabajo: auditoría A10, móviles físicos, lector de pantalla y ensayo pedagógico; credenciales históricas siguen pendientes.

## Continuidad Guardianes · UI/UX y correctivo V14 · 2026-11-03

Estado local más reciente: [auditoría comparativa de las 20 capturas y cierre correctivo](guardianes-digitales/QA_UIUX_20_CAPTURAS.md). Se conservaron seis misiones, 42 momentos, doce extras, contenidos, voces, Firebase y recuperación. Se corrigieron pantalla completa (preserva vista activa), historial de Atrás, reentrada repetida a pines bloqueados, lectura larga y ayuda gradual de los seis talleres. El mapa, la consola de narración, el menú, el pie, las identidades de territorio, los cierres y la bitácora tienen una composición común. Se auditaron 20 poses A10 y se seleccionaron ocho para uso acotado; la aprobación editorial general sigue abierta. Tres modos DUA, horizontal obligatorio en táctiles de hasta 1024 px. Pruebas locales: 116 unitarias, tipado/lint/build, hashes de recursos y recorridos de navegador; ver detalles y límites en el informe. Sin despliegue. Siguiente trabajo: dispositivos físicos, NVDA/VoiceOver, ensayo con estudiantes y revisión docente; credenciales históricas todavía pendientes.

### Pulido posterior de Desafíos

La [Sala de Desafíos](guardianes-digitales/QA_CATALOGO_DESAFIOS_UIUX.md) resume los territorios bloqueados en filas consultables, distingue visualmente las mecánicas y adapta el texto final a demo o aula real. Las doce actividades permanecen accesibles según su desbloqueo; la regresión completó las doce con ratón y con tacto. Continúan pendientes las comprobaciones humanas y en dispositivos físicos descritas arriba.

### Exploración en horizontal

El [pulido de minijuegos en horizontal](guardianes-digitales/QA_MINIJUEGOS_HORIZONTAL.md) reúne tablero y cruceta visible durante el desplazamiento en teléfonos horizontales de 844 y 667 px. La cabecera del desafío ocupa menos alto sin ocultar el objetivo; dos pruebas táctiles comprobaron movimiento, posición y contraste. Los mapas y la puntuación no cambiaron.

### Alistamiento de aplicación OVA

El [informe de alistamiento](guardianes-digitales/ALISTAMIENTO_OVA_2026-11-03.md) confirma localmente el acceso anónimo por código privado y el acceso con nombre de juego, sin apellidos ni contraseña creada por el estudiante. La recuperación segura conserva el código privado en ambas modalidades. Pasaron 116 unitarias, 49 pruebas con emuladores, 7 recorridos OVA y 6 de desafíos en navegador, build y escaneo de secretos. Vercel muestra un despliegue de producción anterior en estado Ready y las variables esperadas por nombre; la versión local y los valores reales de configuración no están certificados allí. El usuario publicará las reglas con la cuenta propietaria; continúan pendientes las credenciales históricas y la prueba final docente/estudiantil en el entorno autorizado.

### Gestión de aplicaciones y sesiones · 2026-11-03

Las nuevas aplicaciones OVA y sesiones de encuestas reciben un código de acceso de seis caracteres; los códigos anteriores de catorce caracteres siguen válidos. El código privado de recuperación del estudiante OVA no cambia. El banco de unidades didácticas sale del panel docente y se impide crear nuevas sesiones de unidad; los enlaces y datos históricos permanecen. OVA, encuestas estudiantiles y familiares, y pretest/postest ofrecen eliminación definitiva solo tras cerrar la sesión y escribir su código. La eliminación retira el acceso y los datos asociados; en pretest/postest también retira los códigos de estudiante asignados a esa sesión. El despliegue en Vercel de esta modificación no se ha verificado. La rotación de credenciales históricas continúa pendiente.
