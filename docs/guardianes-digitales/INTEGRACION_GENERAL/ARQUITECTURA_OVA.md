# Arquitectura del juego OVA · V12

Actualización: 2 de noviembre de 2026. Implementación local hasta `prompt4.md`; no equivale a un despliegue aprobado.

## Contenido y recursos conservados

`catalog.ts` normaliza las seis misiones y 42 momentos oficiales V5. `legacy-v5.json` conserva el contrato previo; `canon.ts` aplica los nombres definitivos sin editar el JSON fuente. `media.generated.json`, `assets.ts`, `presentation.ts`, `audio.ts`, `transcripts.generated.json` y `reading.ts` relacionan los ocho paquetes con sus imágenes, ramas, 24 audios y alternativas de lectura. La matriz de 132 IDs y los manifiestos por paquete siguen siendo la fuente de trazabilidad. No se reimportaron archivos de arte.

## Pantallas y transiciones

`OvaGameShell.tsx` contiene el mismo juego en ventana y pantalla completa. `OvaPlayer.tsx` coordina estados tipados `hubMap → mission → celebration`, `challenges` abre el catálogo y `challenge` un extra opcional y `journal` permite consultar cierres sin editar. Toda carga comienza en `hubMap`; el progreso se abre únicamente después de confirmar Comenzar/Continuar misión. Volver al mapa no borra datos. Un cambio de visibilidad de pestaña no cambia de escena. Solicitar pantalla completa desde un clic vuelve al mapa antes de cualquier operación asíncrona; salir conserva la escena. Un rechazo permite seguir en ventana.

`OvaHome.tsx` ofrece ingreso, recuperación, elección de voz, continuación y cambio de jugador. La preferencia se puede cambiar desde el mapa incluso durante una misión, conforme a V7: queda supersedido el bloqueo de voz de V6. No hay reproducción automática. `OvaNarration.tsx` administra una sola reproducción, volumen, pausa, reinicio, velocidad y lectura equivalente. `OvaBit.tsx` ofrece dos niveles de ayuda opcional.

`OvaMoment.tsx` conserva relato, dilema, consecuencias, reflexión, producción y cierre. `OvaLab.tsx` guarda también el índice de actividad. `OvaWorkshop.tsx` presenta seis interacciones: ordenar ruta, conectar personas y apoyos, explorar pistas, clasificar en escudo, construir puente y distribuir fichas del consejo. Todas usan controles nativos de teclado; no exigen arrastre. Las fichas del consejo expresan prioridades, no notas morales. La insignia reconoce completar y reflexionar.

## Persistencia

`gameState.ts` define `GameSave` esquema 7 y la cola de checkpoints con revisión e ID de operación; migra la demo anterior y compara cierres por contenido canónico. `localStore.ts` separa demo en claro sin identidad de partidas reales cifradas con AES-GCM. El secreto de recuperación de 96 bits deriva la clave local y no se persiste junto al cifrado; cada escritura usa un IV aleatorio de 96 bits y datos autenticados. Las escrituras están serializadas y los payloads grandes se codifican por bloques.

`useOvaGame.ts` mantiene tokens y secreto solo en memoria, guarda localmente cada cambio y envía cierres pedagógicos consolidados; V9 añade entregas de puntos solo al completar extras. La cola sobrevive al cierre del navegador. La confirmación se retira solo tras respuesta válida del servidor y se conserva la misión siguiente que se está jugando. Un conflicto no sobrescribe: permite inspeccionar ambas versiones; elegir la nube crea antes una copia cifrada del estado local. Cambiar de jugador limpia la copia y credenciales de este equipo, sin eliminar lo remoto.

## Backend y compatibilidad

`/api/ova/play` expone resolve/begin/resume/checkpoint/challenge. `begin` asigna el participante en servidor y deduplica solicitudes. `checkpointOva` valida token, versión, orden, revisión, misión completa y cierres anteriores; crea `runs/{participantId}/mission_checkpoints/{missionId}` y actualiza el resumen y contador en una transacción. Repetir la misma operación devuelve la confirmación, incluso después del cierre docente. Los campos de identidad o propietario no se toman del progreso del cliente.

Las aplicaciones nuevas usan `mission-checkpoint-v7`. Los endpoints históricos start/save se conservan para aplicaciones antiguas; un recorrido migrado al primer checkpoint ya no admite escrituras antiguas por paso. No se cambian hashes de versiones ya aplicadas ni se reescriben datos reales. La renovación docente del código incrementa `credentialVersion`, invalidando también tokens ya emitidos.

`ovaRateLimit.ts` aplica límites compartidos en Firestore para recuperación; no guarda IP ni secretos en claro. `expiresAt` de los contadores permite configurar TTL, todavía no configurado en producción. Los permisos docentes continúan por rol e institución; `createdBy` se deriva de la cuenta autenticada. No hay consulta pública de participantes ni enlace con pretest/postest.

## Materiales y operación

`OvaPrint.tsx` sirve las 36 piezas desde contenido oficial; la biblioteca docente se organiza en acordeones. `zip.ts` crea archivos ZIP reales con CRC32 y directorio central: seis HTML independientes por misión y 36 en el global. Los HTML incluyen estilos carta/B/N de `printStyles.generated.ts`, generados a partir de `print.css`. Si se actualiza el CSS de impresión se debe regenerar esa constante. El diálogo del navegador produce PDF; los ZIP no se anuncian como PDF.

`OvaAdmin.tsx` filtra cierres, exporta JSON/CSV y muestra evidencia formativa; `OvaRetention.tsx` permite actualizar conservación y confirmar eliminaciones. La expiración bloquea el acceso, pero el borrado definitivo es explícito. No se ejecutó borrado de datos reales.

No hay service worker ni instalación offline completa: los recursos públicos ya cargados pueden seguir disponibles, pero abrir la aplicación por primera vez o cargar un recurso nuevo requiere conexión. La cola local protege el avance; no se promete un sitio enteramente offline.

## Extensión V9

`challenges.ts` centraliza catálogo y reproducción determinista; `OvaChallenges` presenta doce extras desde V12, `ovaChallenges.ts` valida y agrega resultados. `OvaLeaderboard` consulta la tabla privada y `OvaProjection` recibe únicamente una respuesta permitida para proyección. Ver [contrato de puntos y herramientas](RETOS_PUNTOS_Y_CLASIFICACION.md). La sincronización dedicada ocurre al terminar un extra; no modifica los checkpoints pedagógicos.

## Extensión V12

`missionStatus` deriva los cuatro estados sin persistir navegación; `OvaWorld` muestra el mapa, tooltip y diálogo contextual. `OvaModal` unifica cierre/foco; `OvaCoach` conserva preferencia local de tutorial. `OvaLab` usa la validación compartida y es dueño del único CTA del momento 4. `bonusChallenges.ts` y `OvaBonusBoard.tsx` agregan seis mecánicas; no cambian la puntuación de los IDs V9. Catálogo `ciudad-conecta-12`, esquema local 7 y puntuación `guardian-stars-1`. Ver [flujos V12](V12_FLUJOS_Y_ESTADOS_UI.md) y [matriz 6×2](V12_12_DESAFIOS_ESTADO_Y_QA.md).
