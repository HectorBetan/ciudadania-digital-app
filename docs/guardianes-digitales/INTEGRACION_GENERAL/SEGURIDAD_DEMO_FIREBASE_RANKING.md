# V14 · Demo, sesiones y seguridad

## Demo

Cada entrada a `/ova` solicita confirmar un nombre de juego, también al recargar una partida antigua. Permite apodo de 2–32 caracteres; normaliza espacios y Unicode, elimina controles y delimitadores HTML. React presenta el nombre como texto. La nueva demo elimina el nombre y solicita otro. La confirmación nunca borra por sí sola el progreso existente.

El nombre reside exclusivamente en `ova-demo-player-v14`. No forma parte del esquema 7 de GameSave, checkpoints, URL, historial, ranking, tokens ni códigos privados. El hook rechaza `enter` de aula cuando se trata de demo. `sync` ya omite la demo; los premios se guardan localmente. Reiniciar espera las escrituras en cola antes de limpiar para impedir que reaparezca una partida borrada. Si el almacenamiento falla, se avisa y se mantiene el avance en memoria.

## Aula real

Se conservan nombre/anónimo según configuración docente, llave aleatoria de recuperación, copia local cifrada y checkpoints por misión. No se cambiaron contrato de API, reglas Firestore, esquema de progreso, cálculo de puntos, catálogo ni autoridad del servidor. El nombre del perfil demo no se muestra ni envía al entrar a un aula real. El ranking y la proyección siguen separados de respuestas pedagógicas y del nombre público de la demo.

El historial contiene solo vista e ID de misión/desafío. Al recuperar una entrada se comprueba admisión y desbloqueo. Recargar vuelve al hub, conservando el paso guardado. Los secretos nunca se escriben en el historial.

Los seis cuadernos públicos incluyen contenidos del estudiante. El ZIP no recibe progreso ni nombres y no incluye consecuencias anticipadas, registros o rúbricas docentes. La biblioteca docente de 36 piezas conserva su acceso autorizado.

## Límites de esta ejecución

Pruebas con proyecto `demo-ciudadania-phase2a`, Auth y Firestore locales. No se publicaron reglas, no se accedió a respuestas productivas, no se desplegó Vercel ni se activaron servicios de pago. `.env.local` permanece intacto.

**Pendiente externo vigente:** revocar/sustituir la clave histórica de Firebase Admin y generar/sustituir PARTICIPATION_SECRET donde se utilizaron los valores expuestos. Limpiar el ejemplo no resuelve la exposición histórica. Ver `docs/data-model-and-privacy.md`, sección 9. No se ejecutó ni se da por resuelta esta rotación.
