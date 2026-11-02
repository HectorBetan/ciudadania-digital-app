# Estado de Guardianes Digitales · V12

Actualizado el 2 de noviembre de 2026. V12 implementa `prompt4.md` sobre V7/V9 (base `fd0d7bc`), conservando los contenidos y contratos de recuperación. Los cambios V12 están en el espacio local: sin commit, push, publicación de reglas ni despliegue en esta continuación.

La última fase terminada es el [pulido V12.2 de interfaz, arte y rendimiento](V12_PULIDO_VISUAL_Y_RENDIMIENTO.md). Conserva V12 y añade recursos responsivos, consola compacta, brújulas SVG, ayuda contextual y recuperación robusta de imágenes. Ver [auditoría](V12_AUDITORIA_UX_Y_MAPA.md), [flujos](V12_FLUJOS_Y_ESTADOS_UI.md), [doce desafíos](V12_12_DESAFIOS_ESTADO_Y_QA.md), [control visual](V12_CONTROL_VISUAL_Y_ASSETS.md) y [resultados ejecutados](V12_PRUEBAS_Y_REGRESIONES.md). Respaldo previo de 57 archivos: `.guardianes-staging/recovery-before-v12/`.

## Auditoría y punto de recuperación

Antes de V7 ya estaban integrados los ocho ZIP: paquetes 00–06 y audio V11, 132 IDs canónicos, 87 archivos públicos (59 WebP, 24 MP3 y cuatro Markdown). El commit base `730c3d2` estaba en `main` y `origin/main`; se conservaron los cambios locales posteriores. `scripts/audit-guardianes.py` comprobó 250 hashes de archivos originales, los 87 archivos públicos y los 132 IDs. No fue necesario reimportar arte ni audio.

Se creó un respaldo de 46 archivos del estado inicial, con manifiesto de hashes y parche de cambios, en `.guardianes-staging/recovery-before-v7/`, ignorado por Git. No contiene `.env.local` ni credenciales. Los ZIP y JSON pedagógicos de origen permanecen sin modificar. El mapa, nombres de producción, ramas, recursos opcionales sin archivo y procedencia continúan documentados en los manifiestos existentes.

## Implementación local actual

- Mapa-hub de Ciudad Conecta como entrada única, HUD contextual, seis territorios con cuatro estados, diálogos de entrada, escenas, transiciones, Bit y repaso sin edición.
- Mapa al abrir, recargar o volver; entrar o continuar requiere diálogo y clic. Pantalla completa se solicita desde el gesto del usuario, usa el mismo contenedor y tiene alternativa en ventana. Cambiar de pestaña conserva la escena.
- Narración masculina, femenina o texto, modificable desde el mapa durante una misión. Reproducción a demanda, pausa, reinicio, volumen, velocidad y lectura apoyada. No se muestran minutos al estudiante.
- Seis mecánicas diferentes: ruta ordenable, conexiones de cuidado, exploración de pistas, escudo de protección, puente de reparación y reparto de fichas del Consejo. Se mantienen los 42 momentos, rutas 4P/CUIDA/PAUSA/ALERTA/PUENTE/DECIDE y contenido formativo.
- Demo local versionada; partida real con avance local cifrado y checkpoints pedagógicos remotos al cerrar misiones. Recuperación segura por código privado, nueva admisión asignada por servidor, reintentos idempotentes, cola pendiente sin red, conflictos explícitos y limpieza del equipo compartido.
- Panel docente con nombre/anónimo fijo, filtro por misión, JSON y CSV, renovación de credenciales nominales, conservación configurable y borrado con confirmación. No se ejecutaron borrados sobre datos reales.
- Biblioteca docente en acordeones y ZIP reales de seis piezas por misión o 36 globales, en HTML independiente imprimible en carta/B/N; los PDF se generan desde el navegador.

## Ampliación V9 conservada

V9 incorporó seis extras opcionales (exploración, parejas, sopa y señales), con hasta 100 por reto y un máximo histórico de 600 por ciclo, ayudas equivalentes, mejores resultados idempotentes y cola de puntos independiente. Ranking privado docente, alias aleatorio y proyección separada desactivada por defecto; nuevo ciclo conserva historial. Detalles, auditoría por misión, reglas, costos y herramientas en [Retos, puntos y clasificación](RETOS_PUNTOS_Y_CLASIFICACION.md). Los extras no sustituyen talleres ni añaden misiones.

## Ampliación V12

Inicio y Mapa se fusionan; `/inicio` redirige a `/ova`. Hay doce extras (dos por misión), con seis mecánicas nuevas, máximo actual 1200 por ciclo y premios anteriores conservados. CUIDA y los laboratorios tienen un único avance, ayuda local y orientación general rotulada. El farol V12 se conserva como variante anterior; V12.2 utiliza una versión refinada en tres tamaños, junto con 19 derivados responsivos de nueve fuentes aprobadas. Los 87 recursos originales permanecen intactos; revisión artística humana pendiente. La credencial nominal se presenta como Usuario de juego privado, sin cambiar la llave ni pedir otra contraseña.

## Verificación y límites

La fase V12 pasó 111 unitarias, 49 pruebas de emuladores, 20 E2E, lint/tipado/build y 25 rutas de producción local. Sus 26 criterios y límites están en [Pruebas V12](V12_PRUEBAS_Y_REGRESIONES.md); [Pruebas y resultados](PRUEBAS_Y_RESULTADOS.md) conserva los resultados históricos. Las pruebas locales no certifican producción, aprobación pedagógica o artística ni conformidad WCAG. La historia conserva escenas y tableros; los extras V9 añaden movimiento de Bit por casillas con colisiones y controles alternativos. No hay instalación offline integral; el guardado local y la cola funcionan sobre recursos disponibles en el navegador.

No se alteraron instrumentos, rutas ni bases de pretest/postest en V7. El cambio previo de dos aserciones en `tests/e2e/survey.spec.ts` se conservó. La matriz académica sigue fuera de la app. No se tocaron `.env.local`, claves ni reglas publicadas. Continúan pendientes la revocación/sustitución de la clave Firebase Admin expuesta y de PARTICIPATION_SECRET, conforme a `AGENTS.md` y sección 9 del modelo de privacidad.

## Continuidad

[Arquitectura](ARQUITECTURA_OVA.md) · [Sesiones y recuperación](SESIONES_Y_RECUPERACION.md) · [Guía docente](GUIA_OPERACION_DOCENTE.md) · [Pendientes](PENDIENTES_Y_MEJORAS.md) · [Registro de fases](REGISTRO_DE_FASES.md). La matriz de recursos sigue en `MANIFIESTO_RECURSOS_INTEGRADOS.json`; sus rutas continúan válidas para la nueva interfaz.
