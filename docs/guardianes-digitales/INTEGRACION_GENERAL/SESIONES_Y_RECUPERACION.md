# Sesiones, guardado y recuperación V7

> V12 conserva estos contratos. La entrada es el mapa; en aulas nominales la llave se etiqueta **Usuario de juego privado**, y en anónimas **Código privado de recuperación**. No se autentica con nombre/alias ni se pide contraseña adicional. Ver [flujos V12](V12_FLUJOS_Y_ESTADOS_UI.md).

## Demo

`/ova` no llama a la API OVA ni autentica participantes. Usa `ova-demo-v7` en localStorage y migra `ova-demo-v2`/`ova-demo-v1`. Continúa el paso y actividad exactos del mismo navegador/perfil después de pasar por el menú. Nueva demo requiere confirmación. No aparece en resultados docentes ni se recupera en otro dispositivo.

## Aula real

El docente crea `/admin/ova` con modalidad anónima o con nombre; esta no se cambia después. En modo con nombre se requiere autorización institucional previa: el checkbox registra una confirmación, no sustituye esa autorización. Solo se pide nombre; no apellidos, correo, documento ni fotos. En anónimo no se pide ni persiste nombre. En V7 no se habilitó alias opcional: ambos modos usan código privado aleatorio independiente del código de aula.

El código del aula abre `/ova/{code}`. Al comenzar, el navegador genera una solicitud aleatoria y un código privado de 96 bits; el backend asigna participantId y conserva únicamente el hash del código. La misma solicitud se puede reintentar sin crear dos participantes. Se muestra el código privado una sola vez con opción de copiar/anotar; no aparece en URL, exportaciones ni listados. La recuperación verifica el secreto en backend y emite un token limitado a la partida y versión. La sesión del docente no es la sesión del estudiante.

## Qué se recupera

| Situación | Resultado |
| --- | --- |
| Mismo equipo y mismo código privado | Copia local cifrada: última escena, respuestas y actividad, incluidas misiones aún no sincronizadas. |
| Otro equipo | último cierre confirmado en nube; tras cerrar S01–S03 se abre S04. Una respuesta intermedia de otro equipo no está en nube. |
| Cae la red al cerrar misión | Cola local duradera; estado pendiente. Reintenta al volver la conexión o con el botón de sincronización. |
| Respuesta del servidor perdida | Misma operación se confirma de nuevo sin duplicar misión, insignia o contador. |
| Dos equipos con cierres distintos | Conflicto explícito, comparación de respuestas y copia protegida antes de elegir la nube. No se mezclan automáticamente decisiones incompatibles. |
| Almacenamiento bloqueado o lleno | Aviso de que no se pudo guardar, reintento y protección beforeunload cuando el navegador la permite. No cerrar hasta resolverlo. |
| Cambio de jugador | Limpia la copia cifrada y la sesión privada de ese equipo. Avisa antes de perder cierres que todavía están pendientes. |

El secreto permite descifrar la copia local pero no se almacena junto a ella; tras recargar se pide otra vez. La cifración protege frente a una lectura casual del almacenamiento de un computador compartido; no protege contra un dispositivo comprometido mientras una partida está abierta. No se usa caché persistente de Firestore para datos de estudiantes.

## Controles y conservación

El backend valida pertenencia, orden, versión y token. Cambiar el código desde el seguimiento nominal revoca tanto el anterior como los tokens existentes. Una partida anónima sin código no se atribuye a alguien por su nombre ni por un ID adivinado: no se promete recuperar ese código perdido. La eliminación docente revoca el acceso y borra checkpoints.

Las aplicaciones nuevas vencen en 180 días por defecto; el docente puede elegir 30–730 días. Al actualizar se cuenta desde hoy. Las aplicaciones históricas sin fecha siguen sin vencimiento hasta configurarlo. Vencimiento no significa borrado: la aplicación vencida ofrece una purga explícita. No se ejecutaron rotaciones, cambios de reglas ni borrados en producción.

`ova_recovery_limits` contiene solo claves HMAC, conteos y vencimiento: 8 intentos por combinación de aula/dirección/credencial y 60 por aula/dirección en un minuto. Funciona entre instancias porque la transacción está en Firestore. Configurar TTL sobre expiresAt para limpieza física de esos registros es un pendiente de operación, no una condición para que el límite expire lógicamente. El proxy de producción debe proporcionar una dirección confiable.

Producción requiere Firebase Admin y PARTICIPATION_SECRET válidos, permisos publicados por la cuenta propietaria y autorización institucional. Las pruebas usan únicamente el proyecto demo y emuladores. No está verificada esta versión en Vercel. Siguen pendientes la revocación de la clave Firebase Admin expuesta históricamente y la sustitución de PARTICIPATION_SECRET: ver `docs/data-model-and-privacy.md`, sección 9. No modificar `.env.local` ni dar la rotación por hecha.

## Puntos y alias V9

El código privado sigue siendo la credencial. El alias aleatorio no permite recuperar ni consultar una partida. La misma bóveda local conserva intentos y cola de puntos; en otro dispositivo se recuperan únicamente confirmados. Se vacían primero los cierres pedagógicos y luego los puntos. Al recuperar tras un nuevo ciclo, las marcas anteriores quedan como práctica, sin trasladar pendientes a la nueva clasificación. Ver [contrato V9](RETOS_PUNTOS_Y_CLASIFICACION.md).
