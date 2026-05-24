# Prompt para continuar la app GV CDEC-Dilemas v1.16.0

Actúa como arquitecto/a y desarrollador/a senior full-stack (Next.js + Firebase) y como investigador/a educativo/a. Continúa esta app web escolar anónima para la Institución Educativa Guillermo Valencia, sede Presbítero Ángel Piedrahita, Cali.

## Stack
- Next.js App Router + TypeScript + Tailwind.
- Firebase Auth con Google para roles teacher, expert y superadmin.
- Firestore para sesiones, envíos, banco dinámico, revisiones expertas, CVI y codificación de dilemas.
- Recharts.
- PNPM preferido, compatible con npm.

## Alcance actual de tesis
La tesis actual NO incluye perfiles de consumo digital como componente visible.

El alcance visible debe ser:
- CDEC-P / ciudadanía digital.
- Dilemas ético-convivenciales.
- Validación de contenido por expertos.
- Análisis psicométrico exploratorio.
- Codificación manual de dilemas con rúbrica.
- Acuerdo entre codificadores de dilemas.
- Reportes agregados anónimos.
- Control ético/documental institucional por sesión.

PCDE NO debe eliminarse. Debe conservarse como módulo reservado/oculto para uso futuro:
- Banco `src/data/pcde.json` se conserva.
- Funciones PCDE se conservan.
- En Firestore puede existir como `reserved: true` e `includeInThesis: false`.
- Ruta `/admin/analysis/pcde-cdec` se conserva, pero debe permanecer oculta/desactivada mientras `RESEARCH_SCOPE.pcdeVisibleInThesis` sea `false`.
- Configuración en `src/lib/researchConfig.ts`.

## Requisitos éticos no negociables
- No pedir ni guardar nombres, teléfonos, emails, fotos ni datos identificables de estudiantes.
- Usar `anonId` automático.
- Guardar por institución/sesión.
- Multi-tenant.
- Autosave local + cola offline + reintento.
- Mantener trazabilidad: versiones, hashes, tiempos, banderas de calidad, umbral de validación e ítems administrados.

## Roles
`role_grants/{email}`:
- `superadmin`: gestiona instituciones, roles y ve todo.
- `teacher`: crea sesiones, analiza solo sus instituciones y puede registrar expertos para sus instituciones.
- `expert`: juicio de expertos sobre ítems activos CDEC y dilemas. También puede revisar PCDE si se reactiva en el futuro, pero PCDE queda oculto por defecto.

Los expertos son usuarios Firebase Auth/Google igual que docentes y superadmin. Se crean en `role_grants/{email}` con `roles: ["expert"]` e `institutionIds` permitidos. Un mismo usuario puede tener `roles: ["teacher", "expert"]` si además de crear sesiones debe revisar ítems como experto.

## Colecciones
- `institutions/{instId}`
- `institutions/{instId}/settings/instrument`
- `institutions/{instId}/instrument_items/{itemId}`
- `institutions/{instId}/sessions/{sid}`
- `institutions/{instId}/sessions/{sid}/instrument_snapshots/{snapshotId}`
- `institutions/{instId}/submissions/{autoId}`
- `institutions/{instId}/expert_reviews/{reviewId}`
- `institutions/{instId}/dilemma_codes/{codeId}`
- `role_grants/{email}`

## Banco dinámico y validación experta
- `src/lib/instruments.ts` centraliza funciones de banco dinámico, umbral y cálculo de validación.
- `/admin/instruments` permite sembrar banco base, crear/editar/archivar ítems y configurar el umbral.
- El umbral `validationThreshold` va de 0 a 100 y se guarda por institución.
- Valor inicial sugerido: 50%.
- Fórmula actual de validación: porcentaje de criterios aprobados con calificación 3 o 4 entre claridad, pertinencia y representatividad.
- Los estudiantes solo ven ítems activos con `validation.percent >= validationThreshold`.
- Los expertos ven todos los ítems activos aunque todavía no alcancen el umbral.
- Cada revisión experta recalcula el porcentaje de validación del ítem cuando ya está sembrado en Firestore.
- Si aún no se ha sembrado el banco dinámico, la app conserva fallback a bancos JSON internos para no romper el flujo de desarrollo.
- Desde v1.8.0, las sesiones nuevas no dependen del banco dinámico vigente al momento de responder: usan un snapshot congelado en `instrument_snapshots/applied`.

## Rutas existentes importantes
- `/s/[instId]/[sid]`: estudiante.
- `/admin`: panel docente.
- `/admin/institutions`: instituciones, roles y registro de expertos.
- `/admin/instruments`: banco dinámico, CRUD de ítems y umbral de validación.
- `/admin/instruments/quality`: calidad del instrumento y alistamiento antes de aplicar sesiones.
- `/admin/instruments/import`: importación/exportación del banco de ítems en CSV/JSON.
- `/admin/expert-progress`: seguimiento docente del avance de expertos por institución.
- `/admin/dashboard`: dashboard agregado.
- `/admin/operations`: seguimiento operativo.
- `/admin/analysis`: centro de análisis.
- `/admin/analysis/items`: análisis por ítems CDEC.
- `/admin/analysis/dilemmas`: análisis exploratorio de dilemas.
- `/admin/analysis/dilemmas/coding`: codificación manual con rúbrica.
- `/admin/analysis/dilemmas/agreement`: acuerdo entre codificadores de dilemas.
- `/admin/thesis-report`: reporte integrado final de tesis con CDEC pre/post, dilemas codificados, CVI, alfa, alertas de ítems y narrativa exportable.
- `/admin/reports`: reporte imprimible.
- `/admin/ethics`: control ético/documental por sesión, autorización institucional, consentimientos/asentimientos agregados y textos modelo.
- `/admin/cvi`: CVI.
- `/expert`: portal de expertos con avance personal.
- `/expert/review`: revisión experta con filtros, progreso, lista lateral y guardado guiado.

## Estado v1.16.0
- PCDE oculto como módulo reservado.
- Banco dinámico en Firestore.
- Umbral de validación configurable por institución.
- CRUD de ítems CDEC, Dilemas y PCDE reservado.
- Expertos como usuarios Firebase/Google gestionados por superadmin o docente admin.
- Filtrado automático para estudiantes según validación experta.
- Snapshot inmutable del instrumento aplicado al crear sesión.
- Cada sesión nueva guarda `instrumentSnapshotId`, `instrumentSnapshotHash`, `instrumentSnapshotItemCounts` y `validationThresholdSnapshot`.
- Cada envío guarda si usó snapshot congelado, hash, conteos, umbral e ítems administrados.
- `/admin/sessions/[sid]` muestra y exporta el snapshot aplicado.
- `/admin/instruments/import` exporta el banco completo o el banco de tesis, descarga plantilla CSV e importa nuevos ítems con previsualización y detección de duplicados.
- `/admin/instruments/quality` simula sesiones antes de aplicarlas y revisa alistamiento del instrumento.
- `/expert` muestra avance personal por institución, pendientes, puntajes bajos y comentarios.
- `/expert/review` permite filtrar pendientes, revisados, puntajes bajos y todos; incluye lista lateral y “Guardar y continuar”.
- `/admin/expert-progress` permite al docente/superadmin monitorear avance de expertos por institución.
- `/admin` muestra alistamiento en tiempo real antes de crear sesión, con conteos CDEC/dilemas, fuente del banco, umbral, alertas y bloqueo si hay alertas críticas.
- Las sesiones nuevas guardan `readinessSnapshot` para trazabilidad del estado del instrumento al momento de crear la sesión.
- `/admin/sessions/[sid]` muestra y exporta el `readinessSnapshot` junto al snapshot aplicado.

- `/admin/analysis/dilemmas/agreement` calcula acuerdo exacto, acuerdo ponderado y kappa exploratorio por dimensión de la rúbrica y nivel global.
- El reporte integrado `/admin/thesis-report` incorpora doble codificación, kappa promedio exploratorio y recomendaciones si no hay suficiente acuerdo entre codificadores.
- Se pueden exportar CSV de acuerdo por dimensión, pares de codificadores y desacuerdos para reconciliación metodológica.
- `/admin/methodology-report` documenta snapshot, hash, umbral, CVI, ítems incluidos/excluidos, alistamiento, datos anónimos y control ético/documental.
- `/admin/ethics` permite registrar control ético/documental de cada sesión con conteos agregados de consentimientos/asentimientos y textos modelo.
- El flujo estudiante puede bloquear el inicio si una sesión exige habilitación ética y aún no está marcada como habilitada.

## Próximas mejoras recomendadas
1. Gestión fina de asignaciones expertas:
   - Asignar módulos/ciclos específicos a cada experto sin cambiar su rol global.
   - Esto podría hacerse en una colección futura `expert_assignments`.
3. Registro metodológico por sesión:
   - Convertir el `readinessSnapshot` + snapshot aplicado en un informe metodológico imprimible con narrativa lista para anexos.

### Estado v1.15.0

La app incluye ahora un informe metodológico por sesión en `/admin/methodology-report`. Este informe documenta la trazabilidad del instrumento aplicado: snapshot, hash, umbral de validación, ítems incluidos/excluidos, CVI, alistamiento, envíos anónimos, codificación de dilemas y narrativa exportable. Mantener PCDE oculto como módulo reservado para el alcance actual de tesis.

Próximo sprint recomendado: consentimiento/asentimiento y control documental institucional sin recolectar datos identificables de estudiantes; por ejemplo, registrar solo estado agregado de autorización por sesión y anexar textos modelo para acudientes/estudiantes.
