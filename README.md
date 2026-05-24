# GV CDEC-P + Dilemas — App Next.js + Firebase

Aplicación web para aplicar instrumentos anónimos en contexto escolar y apoyar una investigación sobre ciudadanía digital y razonamiento ético-convivencial en grado quinto.

## Versión

`1.16.0` — Sprint 14: control ético/documental institucional.

## Alcance actual de tesis

La app funciona como instrumento de aplicación, seguimiento y análisis. El flujo visible de tesis está centrado en:

- CDEC-P / escala tipo Likert sobre ciudadanía digital.
- Dilemas ético-convivenciales con respuestas abiertas.
- Validación por expertos.
- CVI.
- Codificación manual de dilemas.
- Acuerdo entre codificadores de dilemas.
- Análisis pretest/postest.
- Reporte integrado de tesis.
- Control ético/documental institucional por sesión.

PCDE se conserva como módulo reservado para uso futuro, pero permanece oculto por defecto y no aparece en el flujo principal de tesis.

## Instalación local

```bash
pnpm install
pnpm dev
```

También puede ejecutarse con npm:

```bash
npm install
npm run dev
```

El ZIP no incluye `node_modules`.

## Variables de entorno

Crear `.env.local` a partir de `.env.example` con la configuración del proyecto Firebase.

## Rutas principales

### Estudiante

- `/s/[instId]/[sid]`: aplicación anónima del instrumento.

### Docente / superadmin

- `/admin`: creación y gestión de sesiones.
- `/admin/operations`: seguimiento operativo de sesiones.
- `/admin/dashboard`: dashboard general.
- `/admin/thesis-report`: reporte integrado de tesis.
- `/admin/reports`: reportes imprimibles por sesión/institución.
- `/admin/institutions`: instituciones, docentes, expertos y roles.
- `/admin/expert-progress`: seguimiento de avance de expertos por institución.
- `/admin/ethics`: control ético/documental por sesión, consentimientos/asentimientos agregados y textos modelo.

### Instrumento

- `/admin/instruments`: banco dinámico, CRUD de ítems y umbral de validación.
- `/admin/instruments/quality`: calidad del instrumento y alistamiento antes de aplicar sesiones.
- `/admin/instruments/import`: importación/exportación del banco de ítems.

### Expertos

- `/expert`: portal de expertos con avance personal, pendientes y acceso guiado.
- `/expert/review`: revisión experta de ítems con filtros, lista lateral y guardado guiado.
- `/admin/cvi`: análisis CVI.

### Análisis

- `/admin/analysis`: centro de análisis.
- `/admin/analysis/items`: análisis psicométrico CDEC-P.
- `/admin/analysis/dilemmas`: análisis exploratorio de dilemas.
- `/admin/analysis/dilemmas/coding`: codificación manual de dilemas.
- `/admin/analysis/dilemmas/agreement`: acuerdo entre codificadores de dilemas.

## Firestore

Colecciones principales:

```txt
institutions/{instId}
institutions/{instId}/sessions/{sid}  # incluye ethicsControl agregado por sesión
institutions/{instId}/sessions/{sid}/instrument_snapshots/applied
institutions/{instId}/submissions/{autoId}
institutions/{instId}/expert_reviews/{reviewId}
institutions/{instId}/instrument_items/{itemId}
institutions/{instId}/dilemma_codes/{codeId}
institutions/{instId}/settings/instrument
role_grants/{email}
```

Después de subir esta versión, publicar el archivo `firestore.rules` en Firebase Console.

## Roles

Los roles se asignan en `role_grants/{email}`:

```json
{
  "roles": ["teacher", "expert"],
  "institutionIds": ["GV_PAP"]
}
```

- `superadmin`: gestiona instituciones, roles y análisis global.
- `teacher`: crea sesiones y analiza solo sus instituciones.
- `expert`: accede al módulo de expertos y valida ítems.

## Privacidad

La app no solicita nombres, teléfonos, correos, fotos ni documentos de estudiantes. Los envíos usan `anonId`, `deviceId`, metadatos técnicos y respuestas anónimas. Los reportes se producen de forma agregada.

## Novedad v1.16.0

Nueva ruta `/admin/ethics`:

- Registra control ético/documental por sesión.
- Maneja autorización institucional, consentimientos y asentimientos como conteos agregados.
- Permite exigir habilitación ética antes de que el estudiante inicie.
- Exporta narrativa ética y modelos orientadores de consentimiento/asentimiento.
- Integra el estado ético en `/admin/methodology-report` y `/admin/sessions/[sid]`.

## Novedad v1.14.0

Nueva ruta `/admin/analysis/dilemmas/agreement`:

- Calcula acuerdo entre codificadores de dilemas.
- Reporta acuerdo exacto y acuerdo ponderado por dimensión de la rúbrica.
- Estima kappa exploratorio por dimensión y para el nivel global.
- Muestra acuerdo por pares de codificadores.
- Lista desacuerdos para reconciliación metodológica sin identificar estudiantes.
- Exporta CSV de dimensiones, pares y desacuerdos.
- `/admin/thesis-report` ahora integra doble codificación y kappa exploratorio en el reporte final.

## Novedad v1.13.0

Alistamiento integrado antes de crear sesión:

- `/admin` muestra un panel de alistamiento en tiempo real mientras el docente selecciona ciclo, modo, forma, versión CDEC y módulos.
- El panel indica si la sesión está lista, lista con alertas o no recomendada.
- Muestra conteo de ítems CDEC, dilemas, umbral de validación y fuente del instrumento: banco dinámico, banco base local o módulo reservado.
- Bloquea la creación si la sesión quedaría con alertas críticas, por ejemplo sin módulos activos o sin ítems visibles.
- Guarda un `readinessSnapshot` dentro de cada sesión creada para trazabilidad metodológica.
- `/admin/sessions/[sid]` muestra y exporta el alistamiento registrado junto al snapshot del instrumento aplicado.
- El simulador reconoce fallback a bancos JSON internos si el banco dinámico aún no fue sembrado, pero lo marca como alerta metodológica.

## Novedad v1.12.0

Mejoras en el flujo de expertos:

- `/expert` ahora muestra avance personal por institución, módulo y ciclo.
- `/expert/review` permite filtrar pendientes, revisados, todos y puntajes bajos.
- La revisión muestra progreso, lista lateral, visibilidad actual del ítem y botones de guardado rápido.
- Nueva ruta `/admin/expert-progress` para seguimiento docente del avance de expertos por institución.

## Novedad v1.11.0

Nueva ruta `/admin/instruments/quality`:

- Revisa ítems listos para estudiantes.
- Muestra ítems pendientes de revisión experta.
- Muestra ítems bajo el umbral de validación.
- Detecta baja cobertura de expertos.
- Simula una sesión antes de crearla.
- Exporta el detalle de calidad y el alistamiento a CSV.

### v1.15.0 - Informe metodológico del instrumento aplicado

Nueva ruta: `/admin/methodology-report`.

Permite seleccionar institución y sesión para generar una ficha metodológica con:

- Snapshot inmutable del instrumento aplicado.
- Hash del instrumento.
- Umbral de validación experta usado.
- Conteo de CDEC-P y dilemas incluidos.
- Ítems excluidos o no visibles y motivo.
- Resumen CVI del instrumento aplicado.
- Envíos anónimos y banderas de calidad.
- Estado de codificación de dilemas.
- Narrativa metodológica exportable para anexos o capítulo metodológico.

PCDE continúa oculto como módulo reservado y no se integra al informe visible de tesis por defecto.
