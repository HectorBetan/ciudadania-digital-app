# Alistamiento del OVA para aplicación · 3 de noviembre de 2026

## Contrato de acceso que no deben romper los cambios visuales

| Modalidad | Entrada inicial | Continuación de la misma partida | Dato personal en el OVA |
| --- | --- | --- | --- |
| Demo | Nombre de juego obligatorio | Copia local del mismo navegador | No usa Firebase ni ranking oficial. |
| Aula anónima | Solo enlace/código de aula; el sistema entrega un código privado aleatorio | Código privado de 24 caracteres, distinto del código de aula | No solicita ni almacena nombre. |
| Aula con nombre | Nombre o usuario de juego acordado con el docente | El mismo código privado de 24 caracteres | Guarda el nombre únicamente en el recorrido privado y el panel docente, con autorización institucional. No solicita apellidos, correo ni contraseña creada por el estudiante. |

El código privado funciona como llave de recuperación y cifrado local. Pedir solo el nombre para reabrir una partida permitiría acceder a la de otra persona con un nombre conocido. El docente puede emitir una llave nueva para un recorrido **con nombre**; la anterior deja de funcionar. En aula anónima el estudiante debe conservar su llave. Nunca se expone en el ranking público.

## Guardado y continuidad comprobados localmente

- Cada cambio de misión se guarda cifrado en el navegador real; al **completar** la misión se encola un checkpoint en Firebase. En otro equipo se recuperan los cierres confirmados, mientras que los pasos intermedios solo vuelven en el equipo original.
- La cola de checkpoints sobrevive a desconexión y reintenta al volver la red. El servidor exige revisiones consecutivas, reconoce reintentos y no duplica puntos de desafíos. Si hay dos versiones distintas, el juego ofrece comparación y conserva una copia protegida.
- Cambiar de jugador limpia la copia privada de ese equipo tras advertir si quedan avances sin sincronizar. La partida confirmada en la nube permanece. La demo nunca llama a las APIs OVA.
- Los doce desafíos siguen opcionales; se comprueban puntuación oficial, ranking docente y exclusión de nombres de la proyección.

## Verificación de esta fase

Se ejecutaron `pnpm typecheck` (correcto), `pnpm test` (116/116), `pnpm test:rules` (49/49 con Auth y Firestore del proyecto `demo-ciudadania-phase2a`), `pnpm test:e2e tests/e2e/ova.spec.ts` (7/7), `pnpm test:e2e tests/e2e/ova-challenges.spec.ts` (6/6 tras actualizar una etiqueta del test), `pnpm test:e2e tests/e2e/ova-challenge-guides.spec.ts` (2/2), `pnpm build` (49 rutas, repetido tras el ajuste móvil), `pnpm lint` (sin errores; avisos anteriores fuera del OVA), `pnpm security:check` y `git diff --check`. El JDK 25 ya instalado se seleccionó solo en los procesos de emulador porque el `java` predeterminado del equipo es Java 8.

Los recorridos de navegador incluyeron las seis misiones y 42 momentos en demo, aula anónima con desconexión, recuperación en otro navegador, aula con nombre, seguimiento docente, ZIP/impresión y los doce extras con ratón y tacto simulado. Los tests nuevos verifican que la entrada nominal muestra un solo campo de nombre, que la llave se puede mostrar u ocultar, y que Bit recupera el nombre del jugador al reabrir en otro equipo. No se modificaron los modelos, reglas, endpoints, preguntas, respuestas ni progreso de los estudiantes.

La revisión de capturas reales del formulario nominal a 1280 × 720 y 667 × 375 detectó que el botón principal quedaba bajo el borde visible en el teléfono horizontal. Se compactó el diálogo únicamente en pantallas bajas y una aserción de navegador confirmó que el botón completo queda dentro del viewport. Capturas: `.guardianes-staging/qa-uiux/named-admission-desktop.png` y `named-admission-phone.png`.

Una consulta **de solo lectura** con Vercel CLI confirmó que el proyecto `ciudadania-digital-app` tiene un despliegue de producción en estado `Ready` del 2 de noviembre de 2026, 20:25 (Colombia), y que existen en producción las variables de Firebase Admin, la configuración web Firebase y `PARTICIPATION_SECRET`. No se leyeron sus valores ni se verificó que apunten al proyecto correcto. El MCP de Vercel respondió 403 para ese equipo; la CLI local permitió consultar metadatos. Los cambios de este informe siguen sin publicar.

## Antes de la aplicación en el entorno publicado

1. Publicar el código revisado en el proyecto Vercel `ciudadania-digital-app` por el procedimiento autorizado. Estos cambios son locales hasta ese despliegue; el build local no certifica la versión actualmente publicada.
2. Con la cuenta propietaria de Firebase, comprobar/publicar manualmente las reglas que correspondan al commit aplicado. Esta sesión no publica reglas. Confirmar que Firebase Admin y la configuración web apuntan al proyecto autorizado; no usar el proyecto demo para estudiantes.
3. Una persona docente autorizada debe crear una aplicación OVA real de prueba, elegir la modalidad correcta, abrir el enlace de estudiante en otro dispositivo, completar una misión, verificar su checkpoint en seguimiento docente y recuperarla con la llave privada. Comprobar también que la demo no aparece en ese seguimiento. No cargar respuestas ficticias en las sesiones definitivas.
4. Probar en equipos y red que se usarán en clase, especialmente almacenamiento local permitido, conexión HTTPS, rotación horizontal, audio, tacto y volver tras cerrar el navegador. Entregar a cada estudiante su llave privada sin proyectarla ni mezclarla con el código de aula.

La clave histórica de cuenta de servicio Firebase Admin y el `PARTICIPATION_SECRET` expuestos siguen pendientes de revocación/sustitución en los entornos donde se hayan usado. El usuario indicó que hará la rotación después de la aplicación; limpiar el ejemplo no la resuelve. Véase `docs/data-model-and-privacy.md`, sección 9. No se tocó `.env.local` ni se hicieron escrituras productivas.

## Regresión mínima para próximos cambios estéticos o de desafíos

Antes de desplegar otra iteración, repetir `pnpm typecheck`, `pnpm test`, `pnpm test:rules`, `pnpm test:e2e tests/e2e/ova.spec.ts`, `pnpm test:e2e tests/e2e/ova-challenges.spec.ts` y `pnpm build` con emuladores locales. Si el cambio toca ayudas o disposición de extras, ejecutar también `tests/e2e/ova-challenge-guides.spec.ts` y `tests/e2e/ova-minigame-layout.spec.ts`. Una prueba local aprobada no sustituye el ensayo remoto autorizado ni la prueba en dispositivos físicos.
