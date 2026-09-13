# Continuación - v1.17.0

Proyecto: `ciudadania-digital-app`

Stack:
- Next.js App Router
- TypeScript
- Tailwind CSS
- Firebase Auth con Google
- Firestore
- Recharts
- PNPM preferido, npm compatible

## Estado actual

Versión del paquete: `1.17.0`.

`pnpm build` compila correctamente.

## Cambios principales v1.17.0

- Nueva pantalla pública `/` con dos accesos:
  - Estudiantes: código de institución, código de sesión y contraseña.
  - Docentes/expertos/superadmin: Google.
- Login Google desde `/` consulta `role_grants/{email}`:
  - `superadmin` o `teacher` -> `/admin`
  - `expert` solamente -> `/expert`
  - `teacher + expert` -> selector de rol
- Sesiones nuevas guardan `sessionCode` automático de 6 caracteres.
- El acceso desde `/` guarda una prueba hash temporal, no la contraseña en texto, para desbloquear `/s/[instId]/[sid]` tras la redirección.
- El docente recibe tarjeta con:
  - enlace completo `/s/[instId]/[sid]`
  - código de institución
  - código de sesión
  - contraseña de sesión
  - botones de copiar y abrir vista estudiante
- `/s/[instId]/[sid]` sigue siendo la ruta canónica y compatible.
- `/s` se mantiene como redirección por query string con `Suspense`.
- `/admin` se reorganizó con tarjetas de acción.
- `/expert` se simplificó y guía al experto hacia pendientes.
- El flujo estudiante tiene UI más amigable: progreso, tarjetas amplias, opciones grandes y dilemas como situaciones.
- Se agregó `docs/QA_CHECKLIST.md` para pruebas manuales por rol.
- Se agregó `pnpm qa:routes` como smoke test ligero de rutas.

## sessionCode

Campo nuevo en sesiones:

```txt
institutions/{instId}/sessions/{sid}.sessionCode
```

Funciones relevantes:

- `src/lib/sessionAccess.ts`
  - `resolveStudentSession`
  - `generateUniqueSessionCode`
  - `studentAccessProofKey`
  - `legacyStudentPasswordKey`

El acceso por código intenta resolver:

1. `sid` directo.
2. `sessionCode` dentro de la institución.

La ruta final siempre es:

```txt
/s/[instId]/[sid]
```

## No modificar sin revisión

- No pedir nombres, correos, teléfonos, fotos, documentos ni curso a estudiantes.
- Estudiantes sin Google.
- Mantener `anonId`, `deviceId`, autosave, cola offline, bloqueo por dispositivo y token de reinicio.
- Mantener snapshot aplicado, hash, versión y metadatos de trazabilidad.
- Mantener multi-tenant por institución.
- Mantener compatibilidad con `/s/[instId]/[sid]`.
- Mantener el desarrollo futuro de perfiles de consumo digital en código/base, pero no mostrarlo en la web visible de tesis.

## Firestore

No se modificaron reglas en v1.17.0.

Modelo principal:

```txt
role_grants/{email}
institutions/{instId}
institutions/{instId}/sessions/{sid}
institutions/{instId}/sessions/{sid}/instrument_snapshots/applied
institutions/{instId}/submissions/{autoId}
institutions/{instId}/expert_reviews/{reviewId}
institutions/{instId}/instrument_items/{itemId}
institutions/{instId}/dilemma_codes/{codeId}
```

## Rutas que deben seguir funcionando

- `/`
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
- `/expert`
- `/expert/review`
- `/s/[instId]/[sid]`
