# Estado de Guardianes Digitales · V9

Actualizado el 1 de noviembre de 2026, a partir de `prompt2.md` y `prompt3.md`. Los cambios están en el espacio de trabajo local; no se hizo commit, push, publicación de reglas ni despliegue remoto en esta continuación.

## Auditoría y punto de recuperación

Antes de V7 ya estaban integrados los ocho ZIP: paquetes 00–06 y audio V11, 132 IDs canónicos, 87 archivos públicos (59 WebP, 24 MP3 y cuatro Markdown). El commit base `730c3d2` estaba en `main` y `origin/main`; se conservaron los cambios locales posteriores. `scripts/audit-guardianes.py` comprobó 250 hashes de archivos originales, los 87 archivos públicos y los 132 IDs. No fue necesario reimportar arte ni audio.

Se creó un respaldo de 46 archivos del estado inicial, con manifiesto de hashes y parche de cambios, en `.guardianes-staging/recovery-before-v7/`, ignorado por Git. No contiene `.env.local` ni credenciales. Los ZIP y JSON pedagógicos de origen permanecen sin modificar. El mapa, nombres de producción, ramas, recursos opcionales sin archivo y procedencia continúan documentados en los manifiestos existentes.

## Implementación local actual

- Menú ilustrado de Ciudad Conecta, HUD, mapa de seis territorios, escenas, transiciones, Bit con pistas opcionales y repaso de misiones completadas sin edición.
- Inicio obligatorio al abrir, recargar o volver; continuar requiere clic. Pantalla completa se solicita desde el gesto del usuario, usa el mismo contenedor y tiene alternativa en ventana. Cambiar de pestaña conserva la escena.
- Narración masculina, femenina o texto, modificable desde Inicio durante una misión. Reproducción a demanda, pausa, reinicio, volumen, velocidad y lectura apoyada. No se muestran minutos al estudiante.
- Seis mecánicas diferentes: ruta ordenable, conexiones de cuidado, exploración de pistas, escudo de protección, puente de reparación y reparto de fichas del Consejo. Se mantienen los 42 momentos, rutas 4P/CUIDA/PAUSA/ALERTA/PUENTE/DECIDE y contenido formativo.
- Demo local versionada; partida real con avance local cifrado y checkpoints pedagógicos remotos al cerrar misiones. Recuperación segura por código privado, nueva admisión asignada por servidor, reintentos idempotentes, cola pendiente sin red, conflictos explícitos y limpieza del equipo compartido.
- Panel docente con nombre/anónimo fijo, filtro por misión, JSON y CSV, renovación de credenciales nominales, conservación configurable y borrado con confirmación. No se ejecutaron borrados sobre datos reales.
- Biblioteca docente en acordeones y ZIP reales de seis piezas por misión o 36 globales, en HTML independiente imprimible en carta/B/N; los PDF se generan desde el navegador.

## Ampliación V9

Seis extras opcionales (exploración, parejas, sopa y señales), puntos personales hasta 100 por reto y 600 por ciclo, ayudas equivalentes, mejores resultados idempotentes y cola de puntos independiente. Ranking privado docente, alias aleatorio y proyección separada desactivada por defecto; nuevo ciclo conserva historial. Detalles, auditoría por misión, reglas, costos y herramientas en [Retos, puntos y clasificación](RETOS_PUNTOS_Y_CLASIFICACION.md). Los extras no sustituyen talleres ni añaden misiones.

## Verificación y límites

Los resultados ejecutados, defectos corregidos y los 22 criterios de aceptación están en [Pruebas y resultados](PRUEBAS_Y_RESULTADOS.md). Las pruebas locales no certifican producción, aprobación pedagógica o artística ni conformidad WCAG. La historia conserva escenas y tableros; los extras V9 añaden movimiento de Bit por casillas con colisiones y controles alternativos. No hay instalación offline integral; el guardado local y la cola funcionan sobre recursos disponibles en el navegador.

No se alteraron instrumentos, rutas ni bases de pretest/postest en V7. El cambio previo de dos aserciones en `tests/e2e/survey.spec.ts` se conservó. La matriz académica sigue fuera de la app. No se tocaron `.env.local`, claves ni reglas publicadas. Continúan pendientes la revocación/sustitución de la clave Firebase Admin expuesta y de PARTICIPATION_SECRET, conforme a `AGENTS.md` y sección 9 del modelo de privacidad.

## Continuidad

[Arquitectura](ARQUITECTURA_OVA.md) · [Sesiones y recuperación](SESIONES_Y_RECUPERACION.md) · [Guía docente](GUIA_OPERACION_DOCENTE.md) · [Pendientes](PENDIENTES_Y_MEJORAS.md) · [Registro de fases](REGISTRO_DE_FASES.md). La matriz de recursos sigue en `MANIFIESTO_RECURSOS_INTEGRADOS.json`; sus rutas continúan válidas para la nueva interfaz.
