# QA checklist por rol

Usa este checklist antes de entregar un ZIP o desplegar cambios. No reemplaza pruebas con datos reales, pero cubre las rutas y decisiones críticas del instrumento.

## Smoke test de rutas

Con el servidor local activo:

```bash
pnpm dev
pnpm qa:routes
```

Para incluir una sesión real en el smoke test:

```bash
QA_BASE_URL=http://localhost:3000 QA_INST_ID=GV_PAP QA_SID=S_ABC123 pnpm qa:routes
```

En PowerShell:

```powershell
$env:QA_BASE_URL="http://localhost:3000"
$env:QA_INST_ID="GV_PAP"
$env:QA_SID="S_ABC123"
pnpm qa:routes
```

Resultado esperado: todas las rutas reportan `OK` y ninguna devuelve error 500.

## Estudiante

- Abrir `/`.
- Verificar que el bloque estudiante no pide nombre, correo, teléfono, documento, foto ni curso.
- Ingresar institución, código de sesión y contraseña entregados por el docente.
- Confirmar que redirige a `/s/[instId]/[sid]`.
- Confirmar que el enlace directo `/s/[instId]/[sid]` sigue funcionando.
- Verificar que la contraseña incorrecta muestra un mensaje amable, sin error técnico.
- Completar una pregunta CDEC y confirmar que la opción seleccionada queda resaltada.
- Completar una situación/dilema y confirmar que hay ayuda para no escribir nombres reales.
- Recargar la página antes de enviar y confirmar que el progreso local se conserva.
- Enviar y confirmar que el dispositivo queda bloqueado si la sesión no permite múltiples intentos.

## Docente

- Abrir `/` e iniciar sesión con Google.
- Confirmar redirección a `/admin` para rol `teacher`.
- Seleccionar institución.
- Crear una sesión con CDEC-P y dilemas activos.
- Confirmar que se genera `sessionCode`.
- Confirmar que la tarjeta de entrega muestra enlace, institución, código de sesión y contraseña.
- Copiar enlace y datos de acceso.
- Abrir vista estudiante desde el botón.
- Cerrar y reabrir una sesión desde la lista.
- Entrar a envíos de sesión y verificar snapshot, hash y alistamiento.

## Experto

- Abrir `/` e iniciar sesión con Google.
- Confirmar redirección a `/expert` si el usuario solo tiene rol `expert`.
- Confirmar que se ve avance de revisión.
- Entrar por “Continuar revisión”.
- Revisar un ítem CDEC-P o dilema.
- Guardar revisión y confirmar que el avance cambia.
- Confirmar que el portal visible solo muestra CDEC-P y dilemas.

## Usuario con rol docente + experto

- Abrir `/` e iniciar sesión con Google.
- Confirmar que aparece selector:
  - Entrar como docente
  - Entrar como experto
- Confirmar que cada botón lleva a la ruta correcta.

## Superadmin

- Abrir `/` e iniciar sesión con Google.
- Confirmar redirección a `/admin`.
- Confirmar que puede seleccionar instituciones.
- Revisar `/admin/institutions` para roles e instituciones.
- Revisar que dashboard, CVI, reportes y análisis abren sin error.

## Reportes y metodología

- `/admin/dashboard`: carga sin errores.
- `/admin/cvi`: permite seleccionar institución, módulo CDEC-P o dilemas y ciclo.
- `/admin/thesis-report`: genera reporte sin datos personales.
- `/admin/methodology-report`: muestra snapshot, hash, umbral, alistamiento y control ético.
- `/admin/ethics`: guarda solo conteos y estados agregados.

## Privacidad

Antes de cerrar la entrega, confirmar:

- No se piden datos personales a estudiantes.
- No se muestran correos de estudiantes porque no existen en el flujo.
- `submissions` no tiene lectura pública.
- `expert_reviews` no tiene lectura pública.
- `role_grants` no expone permisos públicamente.
- El ZIP no incluye `node_modules`, `.next`, `.git`, `.env.local` ni logs.

## Comandos de cierre

```bash
pnpm build
pnpm qa:routes
```

Si se genera ZIP, validar su contenido antes de entregar.
