# Continuidad para Codex

Al retomar este repositorio, lee `docs/master-platform-roadmap.md` y el informe de la última fase terminada. Continúa por fases y conserva los cambios existentes del espacio de trabajo.

## Recordatorio pendiente para el otro PC

El usuario pidió el 29 de septiembre de 2026 posponer la rotación de credenciales mientras continúa el desarrollo local. **Al retomar desde el otro PC, recuérdale brevemente este pendiente antes de publicar:**

- Revocar la clave de cuenta de servicio de Firebase Admin que estuvo expuesta en `.env.example` y sustituirla donde se haya utilizado.
- Generar un nuevo `PARTICIPATION_SECRET` y reemplazarlo en los entornos que hayan usado el valor expuesto.

El ejemplo actual está saneado; la exposición histórica no queda resuelta por esa limpieza. La revocación y sustitución siguen pendientes. El detalle está en `docs/data-model-and-privacy.md`, sección 9.

Este recordatorio no bloquea el trabajo local del roadmap ni autoriza una rotación, reescritura del historial o despliegue automático. No modifiques `.env.local`, no copies secretos a documentación y no marques el pendiente como resuelto sin evidencia. Las pruebas usan los emuladores locales y el proyecto demo.
