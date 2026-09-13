# Changelog

## v1.17.0 - UI/UX de inicio, acceso por códigos y navegación por roles

### Inicio público
- `/` ahora muestra una pantalla institucional con acceso separado para estudiantes y para usuarios con Google.
- El acceso estudiante pide código de institución, código de sesión y contraseña, sin nombres ni datos personales.
- El login Google consulta `role_grants/{email}` y redirige por rol a `/admin` o `/expert`; usuarios teacher + expert tienen selector de entrada.

### Sesiones y sessionCode
- Las sesiones nuevas guardan `sessionCode` automático de 6 caracteres.
- El docente ve una tarjeta de entrega con enlace directo, institución, código de sesión, contraseña y botones para copiar/abrir vista estudiante.
- `/s/[instId]/[sid]` sigue funcionando sin cambios para enlaces actuales.

### UI/UX
- `/admin` se reorganizó con tarjetas de acciones principales y prioridad en crear sesión, compartir acceso, ver resultados y reportes.
- `/expert` muestra una experiencia guiada, avance personal y botón principal para continuar revisión.
- `/s/[instId]/[sid]` mejora la presentación para estudiantes con tarjetas amplias, progreso claro, textos amigables y dilemas como situaciones.
- Se agrega `docs/QA_CHECKLIST.md` con pruebas manuales por rol.
- Se agrega `pnpm qa:routes` para smoke test de rutas sin dependencias nuevas.

### Alcance y seguridad
- La web visible de tesis queda centrada en CDEC-P y dilemas ético-convivenciales.
- El módulo futuro de perfiles de consumo digital se conserva en código/base, pero no aparece en la navegación ni en las pantallas principales de tesis.
- El acceso desde `/` ya no guarda la contraseña de sesión en texto dentro de `sessionStorage`; usa una prueba hash y limpia la clave anterior si existía.
- No se modificaron reglas de Firestore.

### Verificación
- `pnpm build` compila correctamente.

## v1.16.0 — Sprint 14: control ético/documental institucional

### Control ético agregado por sesión
- Nueva ruta `/admin/ethics` para registrar el estado ético/documental de cada sesión.
- Permite registrar autorización institucional, conteos agregados de consentimientos de acudientes y conteos agregados de asentimientos de estudiantes.
- Incluye confirmaciones de mínima recolección de datos, uso académico/no sancionatorio, uso responsable de IA, casos hipotéticos, reporte agregado y ruta institucional ante situaciones sensibles.
- El registro se guarda dentro de `institutions/{instId}/sessions/{sid}.ethicsControl`, sin crear una colección nueva.
- No se registran nombres, correos, teléfonos, documentos, fotos ni datos identificables de estudiantes o acudientes.

### Habilitación ética antes de aplicar
- Se puede marcar una sesión con `requireBeforeStart` para exigir habilitación ética antes de iniciar.
- Si `requireBeforeStart` está activo y `applicationEnabled` está pendiente, el flujo de estudiante bloquea el ingreso y muestra un aviso pedagógico.
- El bloqueo es configurable por sesión para no romper sesiones de prueba o desarrollo.

### Exportaciones y textos modelo
- Exportación CSV del estado ético/documental de la sesión.
- Exportación de narrativa ética en TXT.
- Exportación de modelo orientador de consentimiento informado para acudientes.
- Exportación de modelo orientador de asentimiento para estudiantes.

### Integración metodológica
- `/admin/methodology-report` incluye una sección de control ético/documental y agrega este estado en la narrativa metodológica.
- `/admin/sessions/[sid]` muestra y exporta el control ético/documental junto al snapshot y el alistamiento.
- `/admin`, `/admin/dashboard` y `/admin/analysis` agregan accesos a la nueva ruta.

### Archivos agregados
- `src/lib/ethics.ts`
- `src/app/admin/ethics/page.tsx`

### Archivos modificados
- `src/lib/types.ts`
- `src/lib/methodologyReport.ts`
- `src/app/admin/page.tsx`
- `src/app/s/[instId]/[sid]/page.tsx`
- `src/app/admin/sessions/[sid]/page.tsx`
- `src/app/admin/methodology-report/page.tsx`
- `src/app/admin/dashboard/page.tsx`
- `src/app/admin/analysis/page.tsx`
- `README.md`
- `CHANGELOG.md`
- `CONTINUATION_PROMPT.md`
- `package.json`

## v1.14.0 — Sprint 12: acuerdo entre codificadores de dilemas

### Análisis cualitativo
- Nueva ruta `/admin/analysis/dilemmas/agreement`.
- Calcula acuerdo entre codificadores sobre las codificaciones manuales de dilemas.
- Incluye acuerdo exacto, acuerdo ponderado y kappa exploratorio por dimensión de la rúbrica.
- Incluye análisis para el nivel global de razonamiento ético-convivencial.
- Muestra resumen de codificaciones, codificadores, casos codificados y casos con doble codificación.
- Agrega tabla de acuerdo por pares de codificadores.
- Agrega tabla de desacuerdos para reconciliación metodológica, sin mostrar nombres de estudiantes.
- Exporta CSV de resumen por dimensión, pares de codificadores y desacuerdos.

### Reporte de tesis
- `/admin/thesis-report` incorpora resumen de doble codificación, kappa promedio exploratorio y desacuerdos de dilemas.
- La narrativa metodológica ahora advierte si no hay doble codificación suficiente y recomienda codificar una muestra común.

### Navegación
- Se agregaron accesos a acuerdo de codificadores desde `/admin`, `/admin/dashboard`, `/admin/analysis` y `/admin/analysis/dilemmas/coding`.

### Alcance de tesis
- PCDE permanece oculto como módulo reservado.
- El análisis se centra en CDEC-P y dilemas ético-convivenciales.

### Archivos agregados
- `src/lib/dilemmaAgreement.ts`
- `src/app/admin/analysis/dilemmas/agreement/page.tsx`

### Archivos modificados
- `src/app/admin/page.tsx`
- `src/app/admin/dashboard/page.tsx`
- `src/app/admin/analysis/page.tsx`
- `src/app/admin/analysis/dilemmas/coding/page.tsx`
- `src/app/admin/thesis-report/page.tsx`
- `README.md`
- `CHANGELOG.md`
- `CONTINUATION_PROMPT.md`
- `package.json`

## v1.13.0 — Sprint 11: alistamiento integrado antes de crear sesión

### Panel docente
- `/admin` ahora muestra alistamiento en tiempo real antes de crear una sesión.
- El docente ve si la sesión está lista, lista con alertas o no recomendada antes de generar el enlace.
- Muestra conteos de CDEC, dilemas y PCDE reservado según ciclo, versión, forma y módulos seleccionados.
- Muestra el umbral de validación usado para filtrar ítems visibles.
- Muestra la fuente del instrumento: banco dinámico, banco base local o módulo reservado.
- Agrega botón para recalcular alistamiento y enlace a calidad completa del instrumento.

### Control de aplicación
- La creación de sesión se bloquea si el alistamiento tiene alertas críticas.
- Antes de crear, se recalcula con el estado más reciente de Firestore para evitar congelar una sesión con ítems inválidos.
- Cada sesión nueva guarda `readinessSnapshot` con estado, conteos, umbral, fuente, número de alertas y fecha de verificación.
- Las tarjetas de sesiones muestran estado de alistamiento y alertas registradas.
- `/admin/sessions/[sid]` muestra y exporta el `readinessSnapshot` de la sesión.

### Mejora metodológica
- El alistamiento reconoce el fallback a bancos JSON internos cuando todavía no hay banco dinámico sembrado, pero lo presenta como alerta metodológica.
- PCDE sigue oculto/reservado y aparece como advertencia si se activa explícitamente.

### Archivos modificados
- `src/app/admin/page.tsx`
- `src/app/admin/sessions/[sid]/page.tsx`
- `src/lib/instrumentQuality.ts`
- `src/lib/types.ts`
- `README.md`
- `CHANGELOG.md`
- `CONTINUATION_PROMPT.md`
- `package.json`

## v1.12.0 — Sprint 10: flujo avanzado de expertos y seguimiento de validación

### Portal de expertos
- `/expert` ahora funciona como tablero de avance personal por institución.
- Muestra avance global, pendientes, ítems con puntajes bajos y comentarios realizados.
- Muestra progreso por módulo y ciclo: CDEC-P 4º–5º, dilemas 4º–5º, CDEC-P 2º–3º y dilemas 2º–3º.
- PCDE continúa oculto por defecto; solo puede mostrarse como reservado si se activa explícitamente en el portal.

### Revisión experta
- `/expert/review` agrega filtros de trabajo: pendientes, revisados, con puntajes bajos y todos.
- Agrega barra de avance, conteo de pendientes, lista lateral de ítems, salto rápido entre ítems y exportación CSV/JSON de revisiones propias.
- Agrega botón “Guardar y continuar” para revisión más ágil.
- Muestra porcentaje de validación actual, número de expertos y si el ítem ya sería visible para estudiantes.
- Conserva la regla metodológica: los expertos ven todos los ítems activos, aunque todavía no superen el umbral de validación para estudiantes.

### Seguimiento docente de expertos
- Nueva ruta `/admin/expert-progress`.
- Permite al docente o superadmin monitorear avance por experto dentro de la institución.
- Exporta CSV con experto, avance, revisados, pendientes, puntajes bajos y comentarios.

### Archivos agregados
- `src/lib/expertProgress.ts`
- `src/app/admin/expert-progress/page.tsx`

### Archivos modificados
- `src/app/expert/page.tsx`
- `src/app/expert/review/page.tsx`
- `src/app/admin/page.tsx`
- `src/app/admin/analysis/page.tsx`
- `README.md`
- `CHANGELOG.md`
- `CONTINUATION_PROMPT.md`
- `package.json`

## v1.11.0 — Sprint 9: calidad del instrumento y alistamiento de sesiones

### Calidad del instrumento
- Nueva ruta `/admin/instruments/quality`.
- Panel de resumen para revisar si el instrumento está listo para aplicación escolar/investigativa.
- Diferencia ítems listos, pendientes de revisión experta, bajo umbral, archivados, reservados y listos con baja cobertura experta.
- Calcula conteos de CDEC-P 4º–5º completo/corto y dilemas Forma A/B visibles para estudiantes.
- Permite definir un mínimo recomendado de expertos solo como alerta metodológica, sin bloquear la aplicación.

### Alistamiento antes de aplicar
- Simulador de sesión antes de crearla: ciclo, versión CDEC, forma de dilemas y módulos activos.
- Muestra si la sesión está lista, lista con alertas o no recomendada.
- Advierte cuando CDEC o dilemas quedarían sin ítems visibles por el umbral de validación.
- Advierte cuando PCDE reservado se activa accidentalmente.
- Exporta el alistamiento de sesión a CSV para soporte metodológico o revisión interna.

### Exportaciones de control
- Exporta el detalle de calidad del banco en CSV: módulo, ciclo, itemId, estado, porcentaje, revisiones expertas y observaciones.
- Esta exportación es para auditoría/control del instrumento, no para mostrar respuestas de estudiantes.

### Alcance tesis
- PCDE continúa oculto y reservado.
- El panel se centra en CDEC-P y dilemas ético-convivenciales como instrumento visible de tesis.

### Archivos agregados
- `src/lib/instrumentQuality.ts`
- `src/app/admin/instruments/quality/page.tsx`

### Archivos modificados
- `src/app/admin/page.tsx`
- `src/app/admin/instruments/page.tsx`
- `src/app/admin/analysis/page.tsx`
- `README.md`
- `CHANGELOG.md`
- `CONTINUATION_PROMPT.md`
- `package.json`


## v1.10.0 — Sprint 8: reporte integrado final de tesis

### Reporte integrado
- Nueva ruta `/admin/thesis-report`.
- Integra CDEC-P, comparación pretest/postest, dilemas codificados, CVI de expertos, alfa de Cronbach, alertas de ítems y narrativa metodológica.
- Permite seleccionar institución, ciclo, versión CDEC, sesión pretest y sesión postest.
- Calcula resumen CDEC pre/post, diferencia pareada por `anonId` y Cohen dz exploratorio.
- Calcula cambios pareados por dominio CDEC cuando existen pares pretest/postest.
- Integra codificación manual de dilemas con promedios por dimensión de rúbrica y nivel global.
- Integra validación de expertos con S-CVI/Ave por criterio e ítems recomendados para revisión.
- Integra alertas psicométricas CDEC: baja correlación ítem-total o porcentaje alto de faltantes.
- Exporta resumen CSV, matriz pareada CSV y narrativa TXT lista para adaptar al capítulo de resultados.
- Permite imprimir o guardar como PDF desde el navegador.

### Alcance de tesis
- PCDE continúa oculto y reservado.
- El reporte integrado no presenta perfiles de consumo digital ni cruces PCDE × CDEC.
- El texto del reporte refuerza que la tesis visible se centra en CDEC-P y dilemas ético-convivenciales.

### Navegación
- Se agregaron accesos a `/admin/thesis-report` desde `/admin`, `/admin/dashboard` y `/admin/analysis`.

### Archivos agregados
- `src/app/admin/thesis-report/page.tsx`

### Archivos modificados
- `src/app/admin/page.tsx`
- `src/app/admin/dashboard/page.tsx`
- `src/app/admin/analysis/page.tsx`
- `README.md`
- `CHANGELOG.md`
- `CONTINUATION_PROMPT.md`
- `package.json`

## v1.9.0 — Sprint 7: importación/exportación del banco de ítems

### Banco de ítems
- Nueva ruta `/admin/instruments/import`.
- Exportación del banco completo a CSV y JSON.
- Exportación separada del banco visible de tesis: CDEC-P + dilemas, sin PCDE.
- Descarga de plantilla CSV con ejemplos para ítems Likert y dilemas.
- Importación desde CSV o JSON con previsualización antes de guardar.
- Detección de duplicados por `module + cycle + itemId`.
- Opción segura para omitir duplicados por defecto.
- Opción avanzada para sobrescribir duplicados y dejarlos nuevamente pendientes de validación experta.
- Los ítems importados quedan con `source: "imported"` y validación inicial en 0%, de modo que no pasan a estudiantes hasta que los expertos los revisen, salvo que el umbral institucional sea 0%.
- PCDE se conserva importable/exportable como módulo reservado, pero fuera del flujo visible de tesis.
- Endurecimiento de privacidad: los documentos públicos del instrumento/snapshot ya no guardan correos de docentes o administradores en nuevos cambios; se usan marcas de rol autenticado.

### Navegación
- Se agregó acceso a importación/exportación desde `/admin`, `/admin/instruments` y `/admin/analysis`.

### Archivos agregados
- `src/lib/instrumentImportExport.ts`
- `src/app/admin/instruments/import/page.tsx`

### Archivos modificados
- `src/app/admin/page.tsx`
- `src/app/admin/instruments/page.tsx`
- `src/app/admin/analysis/page.tsx`
- `README.md`
- `CONTINUATION_PROMPT.md`
- `package.json`

## v1.8.0 — Sprint 6: snapshots inmutables del instrumento aplicado

### Versionado formal del instrumento
- Nueva utilidad `src/lib/instrumentSnapshots.ts`.
- Al crear una sesión desde `/admin`, la app congela un snapshot exacto de los ítems visibles para estudiantes.
- El snapshot queda en `institutions/{instId}/sessions/{sid}/instrument_snapshots/applied`.
- La sesión guarda `instrumentSnapshotId`, `instrumentSnapshotHash`, `instrumentSnapshotItemCounts` y `validationThresholdSnapshot`.
- El flujo estudiante `/s/[instId]/[sid]` usa el snapshot congelado cuando existe, no el banco dinámico vigente.
- Si una sesión antigua no tiene snapshot, la app conserva compatibilidad y usa el banco dinámico filtrado por umbral.

### Trazabilidad para tesis
- Cada envío guarda en `meta` si usó snapshot congelado, el hash del snapshot, el umbral aplicado y los IDs administrados.
- El panel de envíos `/admin/sessions/[sid]` muestra el snapshot aplicado y permite exportarlo como JSON.
- En `/admin`, las sesiones muestran hash abreviado y conteos de ítems congelados.
- Se agregó botón “Congelar instrumento” para sesiones antiguas sin snapshot.

### Alcance investigativo
- PCDE continúa reservado/oculto por defecto.
- El snapshot puede guardar PCDE solo si el docente lo activa explícitamente como módulo reservado.
- El alcance visible de tesis sigue centrado en CDEC-P + dilemas ético-convivenciales.

### Reglas Firestore
- Se agregaron reglas para `sessions/{sid}/instrument_snapshots/{snapshotId}` con lectura pública del contenido no identificable y escritura solo para docentes/superadmin.

### Archivos agregados
- `src/lib/instrumentSnapshots.ts`

### Archivos modificados
- `src/app/admin/page.tsx`
- `src/app/s/[instId]/[sid]/page.tsx`
- `src/app/admin/sessions/[sid]/page.tsx`
- `src/lib/types.ts`
- `firestore.rules`
- `README.md`
- `CONTINUATION_PROMPT.md`
- `package.json`

## v1.7.0 — Sprint 5: banco dinámico + validación experta como puerta de entrada

### Banco dinámico
- Nueva ruta `/admin/instruments`.
- Nueva colección `institutions/{instId}/instrument_items/{itemId}`.
- Función para sembrar el banco base desde los JSON internos hacia Firestore.
- CRUD seguro: crear, editar, archivar/restaurar ítems sin borrado físico.
- CDEC-P y Dilemas quedan como módulos visibles de tesis.
- PCDE se conserva como módulo reservado y oculto por defecto.

### Umbral de validación
- Nueva configuración `institutions/{instId}/settings/instrument`.
- Campo `validationThreshold` configurable de 0 a 100.
- Valor sugerido inicial: 50%.
- Los estudiantes solo ven ítems activos cuyo porcentaje de validación sea mayor o igual al umbral.
- Los expertos siguen viendo todos los ítems activos, incluso si aún no superan el umbral.

### Expertos como usuarios
- Los expertos siguen autenticándose por Firebase Auth/Google mediante `role_grants/{email}`.
- `/admin/institutions` ahora permite que docentes admin registren expertos para sus instituciones.
- Superadmin mantiene la gestión total de instituciones, docentes, expertos y superadmins.

### Trazabilidad
- Los envíos guardan `meta.validationThreshold`, `meta.usingDynamicBank` y `meta.administeredItemIds`.
- Las sesiones guardan `validationThresholdSnapshot` al crearse.
- Al guardar una revisión experta se recalcula el porcentaje de validación del ítem cuando existe en el banco dinámico.

### Reglas Firestore
- Se agregaron reglas para `settings` e `instrument_items`.
- Se permite lectura pública de `settings` e `instrument_items` porque no deben contener datos personales ni correos de expertos.
- Se evita exponer `expert_reviews` al estudiante; el estudiante solo ve el resultado agregado de validación en cada ítem.
- Docentes pueden crear grants de rol `expert` únicamente para instituciones que ya tienen asociadas.

### Archivos agregados
- `src/lib/instruments.ts`
- `src/app/admin/instruments/page.tsx`

### Archivos modificados
- `src/app/s/[instId]/[sid]/page.tsx`
- `src/app/expert/review/page.tsx`
- `src/app/expert/page.tsx`
- `src/app/admin/page.tsx`
- `src/app/admin/analysis/page.tsx`
- `src/app/admin/institutions/page.tsx`
- `src/lib/types.ts`
- `firestore.rules`
- `README.md`
- `CONTINUATION_PROMPT.md`
- `package.json`

## v1.6.0 — Sprint 4: alcance de tesis + rúbrica de dilemas

### Cambios de alcance investigativo
- PCDE se conserva en el código, bancos y modelo de datos, pero queda oculto por defecto para la tesis actual.
- Se agregó `src/lib/researchConfig.ts` para centralizar el alcance actual: CDEC-P + dilemas ético-convivenciales.
- El panel docente crea sesiones con PCDE desactivado por defecto.
- PCDE se movió a una sección de “módulo reservado” en `/admin`.
- El centro de análisis ya no muestra PCDE × CDEC como opción principal.
- `/admin/analysis/pcde-cdec` queda conservada, pero muestra aviso de módulo reservado mientras PCDE no sea visible en tesis.
- `/admin/reports`, `/admin/cvi` y `/expert` ocultan PCDE del flujo principal de tesis.

### Nueva codificación manual de dilemas
- Nueva ruta: `/admin/analysis/dilemmas/coding`.
- Codificación por participante anónimo y dilema.
- Rúbrica dimensional 0–2:
  - Empatía.
  - Privacidad y consentimiento.
  - No difusión / detener daño.
  - Búsqueda de ayuda.
  - Reparación.
  - Autocontrol.
  - Diálogo y solución pacífica.
- Nivel global de razonamiento 1–4.
- Notas metodológicas sin datos personales.
- Exportación CSV de casos anónimos y codificaciones.
- Nueva colección Firestore: `institutions/{instId}/dilemma_codes/{codeId}`.

### Seguridad y reglas
- `firestore.rules` permite leer/escribir `dilemma_codes` solo a teacher/superadmin de la institución o superadmin global.
- Se bloquean campos sensibles comunes en la escritura de codificaciones.

### Archivos agregados
- `src/lib/researchConfig.ts`
- `src/lib/dilemmaRubric.ts`
- `src/app/admin/analysis/dilemmas/coding/page.tsx`

### Archivos modificados
- `src/lib/types.ts`
- `src/lib/analytics.ts`
- `src/app/admin/page.tsx`
- `src/app/admin/analysis/page.tsx`
- `src/app/admin/analysis/dilemmas/page.tsx`
- `src/app/admin/analysis/pcde-cdec/page.tsx`
- `src/app/admin/reports/page.tsx`
- `src/app/admin/cvi/page.tsx`
- `src/app/expert/page.tsx`
- `src/app/admin/dashboard/page.tsx`
- `src/app/admin/sessions/[sid]/page.tsx`
- `firestore.rules`
- `README.md`
- `CONTINUATION_PROMPT.md`
- `package.json`

## v1.5.0 — Sprint 3
- Análisis de dilemas en `/admin/analysis/dilemmas`.
- Seguimiento operativo en `/admin/operations`.
- CVI ampliado con avance por experto, observaciones y acuerdo exploratorio.

## v1.4.0 — Sprint 2
- Centro de análisis `/admin/analysis`.
- Análisis por ítems CDEC.
- Cruces PCDE × CDEC.
- Reportes imprimibles.

## v1.3.0 — Sprint 1
- Modo kiosko/sala.
- Cola offline con recepción tardía controlada.
- Mejora superadmin multi-institución.

## v1.15.0 - Sprint 13: Informe metodológico del instrumento aplicado

- Agregada ruta `/admin/methodology-report` para generar una ficha metodológica por sesión.
- El informe integra sesión, snapshot inmutable, hash del instrumento, umbral de validación, conteo de ítems, CVI, envíos anónimos, banderas de calidad y codificación de dilemas.
- Agregado listado de ítems incluidos en el snapshot y de ítems excluidos/no visibles por umbral, archivo, versión/forma o reserva metodológica.
- Agregadas exportaciones: narrativa metodológica TXT, anexo de ítems CSV, ítems excluidos CSV e informe JSON completo.
- Agregados accesos desde `/admin`, `/admin/analysis` y `/admin/dashboard`.
- PCDE se mantiene reservado/oculto en el alcance visible de tesis.
