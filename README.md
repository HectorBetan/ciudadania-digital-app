# GV CDEC-P + Dilemas - App Next.js + Firebase

Aplicación web para aplicar instrumentos anónimos en contexto escolar y apoyar una investigación sobre ciudadanía digital y razonamiento ético-convivencial en primaria.

## Versión

`1.17.0` - UI/UX de inicio, acceso por códigos y navegación por roles.

## Alcance de tesis

El flujo visible de tesis se centra en:

- CDEC-P / escala tipo Likert sobre ciudadanía digital.
- Dilemas ético-convivenciales con respuestas abiertas.
- Validación por expertos y CVI.
- Pretest/postest, dashboard y reportes metodológicos.
- Control ético/documental por sesión.

El desarrollo de perfiles de consumo digital se conserva en código/base para una fase futura, pero no se muestra en la navegación ni en las pantallas visibles de tesis.

## Instalación local

```bash
pnpm install
pnpm dev
```

También funciona con npm:

```bash
npm install
npm run dev
```

El ZIP de entrega no incluye `node_modules`.

## QA antes de entregar

Checklist manual y smoke test de rutas:

- `docs/QA_CHECKLIST.md`
- `pnpm qa:routes`

Con una sesión real, definir `QA_INST_ID` y `QA_SID` para incluir `/s/[instId]/[sid]` y `/admin/sessions/[sid]` en la verificación.

## Variables de entorno

Crear `.env.local` a partir de `.env.example` con la configuración del proyecto Firebase.

## Acceso desde inicio

Ruta pública:

- `/`

Desde la pantalla inicial:

- Estudiantes ingresan sin Google usando código de institución, código de sesión y contraseña.
- Docentes, expertos y superadmin ingresan con Google.
- Después del login se consulta `role_grants/{email}` y se redirige por rol:
  - `superadmin` o `teacher`: `/admin`
  - `expert` solamente: `/expert`
  - `teacher + expert`: selector para entrar como docente o experto

Si el correo no tiene permisos, la app muestra un mensaje amable y permite cerrar sesión.

## Acceso estudiante

Los enlaces directos siguen funcionando:

```txt
/s/[instId]/[sid]
```

Además, desde `/` el estudiante puede usar:

```txt
Institución: GV_PAP
Código de sesión: 483921 o S_ABC123
Contraseña: la entregada por el docente
```

La app resuelve `código de institución + sessionCode` hacia el `sid` real cuando existe. Si no hay `sessionCode`, también acepta el `sid` actual para mantener compatibilidad.

Después de validar la contraseña desde `/`, el navegador guarda solo una prueba hash temporal en `sessionStorage` para entrar a la ruta real. No se guarda la contraseña en texto.

El flujo estudiante no pide nombres, correos, teléfonos, documentos, fotos ni curso. Se mantiene `anonId`, autosave local, cola offline, bloqueo por dispositivo, token de reinicio, snapshot aplicado, hash y metadatos de trazabilidad.

## sessionCode

Desde v1.17.0, cada sesión nueva guarda `sessionCode` en:

```txt
institutions/{instId}/sessions/{sid}.sessionCode
```

El código se genera automáticamente con 6 caracteres fáciles de dictar y se muestra al docente al crear la sesión. La pantalla inicial consulta ese campo dentro de la institución para redirigir al enlace real:

```txt
/s/[instId]/[sid]
```

No se modificaron reglas de Firestore para esto: las sesiones ya tienen lectura pública no identificable para permitir el acceso estudiante.

## Rutas principales

### Estudiante

- `/`
- `/s`
- `/s/[instId]/[sid]`

### Docente / superadmin

- `/admin`
- `/admin/institutions`
- `/admin/instruments`
- `/admin/instruments/quality`
- `/admin/instruments/import`
- `/admin/dashboard`
- `/admin/cvi`
- `/admin/ethics`
- `/admin/thesis-report`
- `/admin/methodology-report`
- `/admin/analysis`
- `/admin/analysis/dilemmas`
- `/admin/analysis/dilemmas/coding`
- `/admin/analysis/dilemmas/agreement`
- `/admin/operations`
- `/admin/reports`
- `/admin/expert-progress`

### Expertos

- `/expert`
- `/expert/review`

## Firestore

Colecciones principales:

```txt
role_grants/{email}
institutions/{instId}
institutions/{instId}/sessions/{sid}
institutions/{instId}/sessions/{sid}/instrument_snapshots/applied
institutions/{instId}/submissions/{autoId}
institutions/{instId}/expert_reviews/{reviewId}
institutions/{instId}/instrument_items/{itemId}
institutions/{instId}/dilemma_codes/{codeId}
institutions/{instId}/settings/instrument
```

`sessionCode` es un campo opcional de `sessions/{sid}` para acceso corto. Los enlaces directos por `sid` no cambian.

## Privacidad y seguridad

- No recolectar nombres de estudiantes.
- No recolectar teléfonos.
- No recolectar correos de estudiantes.
- No recolectar fotos.
- No recolectar documentos de identidad.
- Los estudiantes no inician sesión con Google.
- Los estudiantes acceden de forma anónima.
- Las respuestas se guardan por institución y sesión.
- No permitir lectura pública de `submissions`, `expert_reviews` ni `role_grants`.

## No tocar sin revisión metodológica

- Anonimato del estudiante.
- Multi-tenant por institución.
- Enlace directo `/s/[instId]/[sid]`.
- Snapshot aplicado y hash.
- Cola offline/autosave.
- Control ético/documental.
- Módulo futuro de perfiles de consumo digital: conservar en código/base, pero no mostrar en la web de tesis.
