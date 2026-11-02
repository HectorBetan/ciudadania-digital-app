# V12 · Flujos y estados de interfaz

## Rutas y fuente de verdad

`/ova` abre la demo; `/ova/[code]` abre el mismo hub en modo aula, con admisión privada antes de jugar. `/inicio` es un alias de compatibilidad hacia `/ova`; no existía una ruta de Next con ese nombre en la base inspeccionada. Las rutas docentes, proyección, impresión y pre/post continúan independientes.

`OvaPlayer` coordina `hubMap`, `mission`, `celebration`, `journal`, `challenges` y `challenge`. El desafío seleccionado vive en el padre: abrirlo desde el mapa o desde el catálogo utiliza el mismo ID y borrador. Solo Mapa o Desafíos recibe `aria-current="page"` cuando corresponde; en actividad se muestra la ubicación contextual. Cargar/recargar comienza en el mapa sin borrar el avance. Pedir pantalla completa lleva al mapa; salir conserva la pantalla actual, con alternativa en ventana si el navegador rechaza la solicitud.

`missionStatus()` deriva cuatro estados del progreso pedagógico:

| Estado | Condición | Interacción |
| --- | --- | --- |
| locked | Falta completar la misión anterior | Candado, información breve; no entra ni abre diálogo de inicio |
| available | Anterior completada, sin entrada local | Diálogo Comenzar misión |
| inProgress | Entrada local incompleta | Diálogo Continuar misión y paso disponible |
| completed | Cierre pedagógico conservado | Check y Volver a explorar; repaso de solo lectura |

Solo completar misiones desbloquea la siguiente. Los extras no desbloquean ni bloquean contenidos. Completar misión o extra muestra un reconocimiento con **Volver al mapa** como CTA principal: el usuario decide cuándo salir y puede leer la sincronización; no hay temporizador que oculte información. La próxima misión se destaca en el mapa.

## Diálogos, foco y actividades

`OvaModal` usa `dialog.showModal()`, top layer, cierre por Escape o puntero fuera, bloqueo de scroll del fondo y restauración del disparador conectado. Un gesto iniciado dentro no cuenta como clic fuera. Es común a ingreso, recuperación, Bit, ajustes, confirmaciones y entrada de misión. El tooltip desaparece al salir, perder foco, desplazar o pulsar Escape; los controles táctiles abren el diálogo o mensaje correspondiente.

`OvaCoach` ofrece ayuda breve, descartable y reabrible; registra únicamente un indicador local `seen`. Hub/misión/extra usan ámbito demo o participante opaco; las ayudas del laboratorio son por dispositivo. Esto no contiene nombres, códigos ni respuestas. El laboratorio conserva ocho tarjetas en CUIDA: tres situaciones y cinco pasos, no ocho situaciones nuevas.

`OvaLab` mantiene cursor y respuestas. Anterior y revisión del taller conservan datos. Cada tarjeta tiene un único avance y error local enfocable. La última llama al avance de misión después de `nextMomentError()`, compartido con el contenedor. La retroalimentación original se rotula como orientación general. La finalización asíncrona está protegida frente a doble clic; la idempotencia remota sigue en las transacciones existentes.

## Compatibilidad y recuperación V11

Se conserva esquema local 7, cifrado AES-GCM de partidas reales, credencial privada aleatoria de 96 bits, revisiones y checkpoints por cierre. No se reinician partidas ni se migran respuestas. El código de aula identifica el aula, nunca al jugador.

- Anónimo: aula + **Código privado de recuperación**.
- Con nombre: aula + **Usuario de juego privado**, etiqueta actualizada para la misma llave aleatoria. No es el nombre ni el alias público.
- No se pide contraseña/PIN adicional. El campo oculta visualmente la llave; eso no introduce otra credencial.
- Mismo equipo: recupera el paso local protegido. Otro equipo: último cierre confirmado; los pasos intermedios todavía no sincronizados no se anuncian como remotos.
- Conflictos, limpieza del equipo compartido, renovación docente y cola offline mantienen el contrato de [sesiones](SESIONES_Y_RECUPERACION.md).

Los puntos tienen cola independiente. La recuperación espera la admisión y el progreso antes de permitir entrada a misiones. Las pruebas automatizadas de dos navegadores usan Firebase Auth/Firestore emulados; no certifican el entorno publicado.
