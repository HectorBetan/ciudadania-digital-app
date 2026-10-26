# Continuidad para Codex

Al retomar este repositorio, lee `docs/master-platform-roadmap.md` y el informe de la última fase terminada. Continúa por fases y conserva los cambios existentes del espacio de trabajo.

## Aplicación del pretest y credenciales pendientes

El usuario confirmó el 26 de octubre de 2026 que necesita aplicar el pretest hoy con las credenciales actuales y que hará la rotación pronto. La matriz de revisión académica pertenece al proyecto de grado y no debe bloquear ni aparecer en la app. **Mantén visible el pendiente de credenciales para después de esta aplicación:**

- Revocar la clave de cuenta de servicio de Firebase Admin que estuvo expuesta en `.env.example` y sustituirla donde se haya utilizado.
- Generar un nuevo `PARTICIPATION_SECRET` y reemplazarlo en los entornos que hayan usado el valor expuesto.

El ejemplo actual está saneado; la exposición histórica no queda resuelta por esa limpieza. La revocación y sustitución siguen pendientes. El detalle está en `docs/data-model-and-privacy.md`, sección 9.

Este recordatorio no autoriza una rotación ni reescritura del historial. El usuario publica manualmente las reglas de Firebase con la cuenta propietaria; no las publiques desde la sesión Firebase CLI de `selvapure.col@gmail.com`. No modifiques `.env.local`, no copies secretos a documentación y no marques el pendiente como resuelto sin evidencia. Las pruebas usan los emuladores locales y el proyecto demo. La app se publica en Vercel, proyecto `ciudadania-digital-app`.
