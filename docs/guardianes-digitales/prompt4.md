# GUARDIANES DIGITALES — MEGAPROMPT MAESTRO V12 PARA CODEX
## Ciudad Conecta como centro del videojuego · navegación y tutoriales intuitivos · 12 retos extra completos · dirección artística premium · continuidad y QA integral

> **EJECUTAR DESPUÉS DE V9–V11, SOBRE EL MISMO REPOSITORIO EXISTENTE.** Esta V12 es una ampliación y una especificación de corrección de UX/UI, jugabilidad y calidad artística; **no es una orden de empezar de cero**. El usuario adjuntó capturas del estado actual y el prompt V11. Lee esos materiales y comprueba la aplicación real. Preserva los avances útiles.
>
> **Prioridad de esta versión:** V12 prevalece sobre V11 en la arquitectura de navegación (Inicio + Mapa fusionados), los destinos después de completar una misión/reto, los estados del mapa, los modales, la orientación tutorial de las actividades y el requisito firme de **exactamente DOS minijuegos EXTRAS por cada una de las SEIS misiones (12 extras)**. V11 sigue rigiendo para arte, identidad, seguridad y recuperación de partidas en todo lo que no contradiga V12.

---

## 0. MISIÓN DE CODEX: HACER QUE EL OVA SE SIENTA COMO UN VIDEOJUEGO

Actúa como **director creativo y de arte, diseñador experto en UX de videojuegos para niñas y niños de quinto grado, diseñador de niveles, ingeniero frontend senior, programador de juegos 2D para navegador, especialista DUA/accesibilidad, arquitecto de estado, Firebase y QA**.

Tu trabajo es **abrir, examinar, modificar, ejecutar, depurar, probar y documentar el código real** de «Guardianes Digitales: cada decisión cuenta». No entregues solamente una estrategia, wireframes sin implementación, listas de TODO o prompts de imágenes. Después de auditar, realiza cambios concretos en esta ejecución; continúa por bloques verificables, dejando un estado reproducible cuando el contexto o los recursos se agoten.

Queremos acercarnos a la **sensación de juego de Interland**: mundo central reconocible, territorios que llaman la atención, interacciones fáciles, tutoriales ligeros, movimiento cuando aporta, escenas vivas, transiciones, descubrimiento, recompensas y ganas de volver a jugar. **No copiar Interland** ni introducir 3D por obligación. El propio universo aprobado, **Ciudad Conecta**, debe ser el protagonista.

Referencias para estudiar si el entorno permite navegación, sin copiar contenido protegido:
- Estado público actual: `https://ciudadania-digital-app.vercel.app/ova`
- Interland: `https://beinternetawesome.withgoogle.com/es_es/interland`
- Otra referencia conceptual de juego web: `https://halloween.dev/`

**Tu primera fuente de verdad es el repositorio local abierto**, no lo que parezca inferirse de un sitio desplegado que puede estar desactualizado o de capturas aisladas. Usa ambos como evidencia contextual. No publiques cambios ni sobrescribas producción inadvertidamente.

## 1. REGLAS INNEGOCIABLES: PROTEGER LO QUE YA TENEMOS

1. Mantener **exactamente seis misiones** oficiales, con sus siete momentos pedagógicos cada una (42 momentos): **Galería del Respeto (4P), Plaza de las Voces (CUIDA), Observatorio de Pistas (PAUSA), Fortaleza de los Datos (ALERTA), Puente del Encuentro (PUENTE), Consejo de la Ciudad (DECIDE)**.
2. **No añadir misiones** ni sustituir/recortar las actividades, dilemas, respuestas, materiales, narraciones, decisiones, rúbricas y objetivos ya aprobados. No convertir los extras en parte obligatoria del trayecto pedagógico.
3. Mantener la planificación curricular de referencia de **60 minutos por misión / 360 minutos**, aceptando que los desafíos opcionales prolonguen voluntariamente el juego.
4. Mantener personajes, diseños y canon visual oficiales: **Luna, Tomás, Samuel, Mariana, Iris, Zoe y Bit**; fases multimedia 00–06 y audios definitivos. Se **permite mejorar la presentación visual** de lo aprobado sin alterar su contenido ni identidad; cambios materiales al dibujo aprobado requieren variante candidata no destructiva, no reemplazo silencioso.
5. Conservar voz masculina, voz femenina, solo texto, DUA, impresión, aplicación real `named`/`anonymous`, DEMO local, guardado, Firebase, insignias, puntos, ranking docente y recuperación entre dispositivos; **probar que no se rompan**.
6. Los puntos de retos extras **no califican elecciones morales ni determinan acceso a la misión siguiente**. El estudiante puede terminar la historia sin hacer extras.
7. Las doce propuestas jugables son **seis pares de extras** dentro de las seis misiones existentes; son diferentes de las actividades pedagógicas originales y no significan doce nuevas misiones.
8. Mantener la separación absoluta respecto a pretest/postest e instrumentos de investigación, datos sensibles de menores y otros proyectos del repositorio.
9. No borrar datos reales de alumnos, progresos, credenciales, historial o recursos definitivos. Preservar compatibilidad y preparar migraciones seguras, reversibles e idempotentes cuando corresponda.

## 2. AUDITORÍA ESPECÍFICA QUE DEBES HACER ANTES DE CAMBIAR CÓDIGO

Inspecciona `git status`, stack, router, rutas actuales, layout principal (`GameShell` o equivalente), estado y persistencia del jugador, pantallas Inicio/Mapa/Desafíos, los seis territorios, componentes de actividades, navegación por tarjetas, modales/ajustes/popovers, mapa, HUD, botones, trampas de foco, CSS responsive, puntos, ranking, servicios de identidad y Firebase. Lee el **V11 proporcionado por el usuario** y V7–V10 si están en el repositorio; extrae precedencia real. No inventes nombres de archivos.

Revisa con especial cuidado las capturas proporcionadas. Los problemas observables que debes verificar y corregir incluyen:
- La actividad «**Laboratorio CUIDA / Semáforo de apoyo**» muestra a la vez `Siguiente actividad`, un botón inferior global `Continuar` y `Revisar mi organización`. La jerarquía de acciones no resulta evidente.
- El mensaje «**Termina tu exploración y la ruta de pensamiento**» aparece muy arriba, separado del elemento que hay que completar; no enseña **qué falta ni dónde actuar**.
- Hay mucho espacio vacío alrededor de una tarjeta administrativa y algunas barras/controles quedan muy apartados o parcialmente cortados (incluido el acceso a Bit y opciones en un extremo de la cabecera). Revisa si esto se reproduce a distintos anchos y con zoom.
- La selección visible «**Apoyar en privado**» aparece junto a un texto general «**No reenviar corta la cadena de daño**». Comprueba que el feedback mostrado se relacione realmente con la opción seleccionada, el caso concreto y el estado de la actividad; no exhibas un comentario de otra respuesta como si fuera el de esa opción.
- El esquema «Actividad 1 de 8 · Tarjeta de exploración» debe distinguir correctamente si el niño está en la tarjeta 1 de 8, en un paso de misión o en una actividad completa; no mezclar numeraciones.

Inspecciona el comportamiento **real** de los controles, no solo el diseño estático. Define matriz de estado previo/propuesta/cambio implementado/test para Inicio-Mapa, Desafíos, tarjetas, modales, seis misiones y 12 extras.

## 3. NUEVA ARQUITECTURA: EL MAPA ES EL CENTRO DE TODA LA AVENTURA

**Decisión definitiva:** **fusionar Inicio y Mapa en una sola pantalla principal**: el **Mapa de Ciudad Conecta**, que también sirve como portada/juego central. No mantener dos pantallas similares ni obligar a pasar primero por una portada vacía para llegar al mapa.

Al abrir `/ova`, al cerrar y reabrir el navegador, al volver al inicio desde ajustes, al salir de una misión, al terminar cualquier reto extra, al recuperar una partida o al activar fullscreen desde el menú, el usuario llega **a esta pantalla central del mapa**, en el contexto correcto de demo o sesión real, **sin entrar automáticamente en una escena avanzada**. Los cambios de pestaña temporal o foco de la ventana NO deben expulsar al jugador de una misión activa.

### 3.1. Fusión de rutas y menú

- Eliminar la duplicidad visible entre `Inicio` y `Mapa`. Puede mantenerse internamente `/inicio` como redirección/alias compatible, pero en el menú del juego debe haber **una sola opción principal**, preferentemente `Ciudad Conecta` o `Mapa`, que indique el hub.
- Mantener `Desafíos` como sección independiente; conservar `Ajustes`, `Pantalla completa`, ayuda y otros controles necesarios, con jerarquía visual mejorada. Evitar menús eternos.
- El botón `Inicio` existente, si persiste en una subpantalla por compatibilidad, debe llevar al **mapa central**, nunca a una segunda portada.
- Mantener el router y enlaces profundos compatibles cuando sea posible; si hay URL antigua, redirigir sin borrar estado ni recrear participantes.
- En modo real, `Entrar con código`, recuperación o contexto de sesión deben conservar su función segura y no estar escondidos detrás de interfaces ambiguas.

### 3.2. Mapa + identidad + configuración sin competir por espacio

Diseña el hub como composición de videojuego, con este orden de importancia:
1. **Mapa ilustrado interactivo de Ciudad Conecta**: protagonista visual, visible y amplio; los seis territorios reconocibles y clicables, rutas/puentes/estados legibles.
2. **Identidad del juego**: logo y título «Guardianes Digitales: cada decisión cuenta», bien integrados en una cabecera o panel atractivo, **sin ocupar la mayor parte del viewport ni tapar el mapa**.
3. **Estado de partida**: DEMO o sesión real, puntos, misiones completadas, insignias y siguiente destino, sin llenar la vista de datos administrativos.
4. **Narración/ajustes**: selector compacto de voz masculina, femenina o solo texto, accesible y visible desde el hub; puede vivir en un panel desplegable elegante sin competir con el mapa. Se conserva la preferencia al reanudar y se permite cambiar desde aquí incluso con misión inconclusa.
5. **Ayuda de Bit contextual**, accesible, sin estar recortada, fija sobre botones ni tapar el mapa.

En escritorio aprovechar el formato panorámico sin dejar gigantescos márgenes vacíos; en tablet/móvil optimizar la composición, permitir desplazamiento intencional y puntos táctiles claros. Las zonas de mapa deben conservar su posición sobre la imagen al cambiar de tamaño.

## 4. ESTADO ACTIVO EN EL MENÚ: SABER DÓNDE ESTOY

Actualmente el menú no distingue suficientemente cuál sección está activa. Implementa un sistema global de navegación consistente:
- `Mapa/Ciudad Conecta` activo cuando el jugador está en el hub.
- `Desafíos` activo cuando está en la biblioteca/sala de retos.
- `Ajustes`, si se abre como panel o modal, debe tener estado de apertura inequívoco; al cerrarse se restaura la sección previa.
- Durante una misión o minijuego, la cabecera puede indicar **`Misión 2 · Plaza de las Voces`** o **`Desafío de misión 2`**, con retorno claro al mapa, en lugar de marcar falsamente `Inicio`.

Distingue con **estilo visual + icono/texto + indicador accesible** (ej. subrayado, pastilla, iluminación o marca). No depender solo del color. Usa `aria-current="page"` cuando proceda. Asegura una fuente de verdad única de navegación vinculada al router/estado real, no a un estado local que pueda quedar desactualizado. Evita que un menú marque dos pestañas al mismo tiempo. En móvil usa menú compacto claro y mantén el estado activo visible.

## 5. MAPA: HOVER/FOCUS CON INFORMACIÓN; CLICK ABRE UN DIÁLOGO, NO LA MISIÓN DIRECTA

Para cada territorio debe haber información breve y significativa **sin saturar permanentemente el mapa**. Diseña y prueba cuatro estados:

**Bloqueada:** icono de candado, estilo distinguible, título y descripción corta; mostrar información en `hover` o `focus`. Explicar de forma no punitiva qué hay que hacer para desbloquear («Completa la misión anterior»). Un clic/tap NO inicia ni abre cuadro de comienzo: solo muestra la información del territorio. En móviles, un toque puede abrir la información al no existir hover.

**Disponible y aún no comenzada:** territorio con apariencia accesible, breve sinopsis al pasar el cursor o enfocar; clic/tap abre **un pequeño cuadro contextual** con título, imagen/miniatura si existe, qué descubrirá y CTA principal `Comenzar misión` + `Cancelar / Volver al mapa`.

**En curso:** info emergente con el avance real y distintivo de actividad en curso; clic/tap abre diálogo `Continuar misión` (o `Retomar misión`) indicando el último paso local disponible; si viene de otro dispositivo, indicar con naturalidad desde dónde se retoma según el último checkpoint confirmado. No inventar pasos recuperables.

**Completada:** señal **check verde** con texto equivalente y decoración de misión superada, sin tapar ilustración; info breve `Completada · Puedes volver a explorar`. Clic/tap abre diálogo `Volver a explorar` / `Rejugar misión` y, si aporta, `Ver desafíos de esta misión`. **Reentrar en una misión ya terminada es válido**, pero el repaso no debe borrar resultados, decisiones oficiales o checkpoints confirmados de la primera partida. La puntuación sigue usando mejor marca por desafío.

**Popover/tooltip del mapa:** aparece solo mientras el puntero esté encima, o mientras exista foco de teclado; debe cerrarse al salir o perder foco, al desplazarse/escapar o al abrir el cuadro de acción. NO quedará abierto persistentemente al pasar sobre otra misión. Breve: nombre, ruta, frase de sinopsis y estado (`Bloqueada`, `Disponible`, `En curso`, `Completada`). Evitar popover que tapa otros territorios; reposicionar automáticamente junto al objetivo y dentro del viewport. Para pantalla táctil sin hover, ofrecer la misma información mediante toque/foco accesible. Gestionar `aria-describedby`, roles, foco y Escape sin trampas.

**Clic en misión habilitada:** abrir **diálogo contextual de acción**, NO navegar a la misión inmediatamente. Debe cerrarse con `Cerrar`, `Cancelar`, `Escape` y **clic fuera**; no cerrar por clic dentro, ni producir apertura+cierre por propagación del mismo evento. Foco inicial claro y retorno del foco al territorio al cerrar. Si elige comenzar/retomar, entonces realizar transición a la misión. Una misión bloqueada solo informa.

## 6. MODALES, DESPLEGABLES Y AJUSTES: REGLA GENERAL DE CIERRE

Inspecciona todos los modales, popovers, menús de voz, ayuda de Bit, selector de ajustes, detalles de misión y paneles secundarios.
- **Clic/tap fuera cierra** paneles y menús no destructivos; también Escape y botón de cierre cuando corresponda.
- Controles dentro de un modal no lo deben cerrar accidentalmente. Tratar bien `pointerdown`/`click`, portal/overlay, eventos burbujeantes y elementos anidados.
- Modal accesible: foco atrapado mientras está abierto, `aria-modal`, título, foco restaurado, control de scroll y prioridad sobre el fondo. No permitir que el teclado opere la misión que está debajo.
- Confirmaciones destructivas (reiniciar partida, cerrar sesión, perder progreso local) requieren confirmación explícita; clic exterior cancela **sin ejecutar la acción destructiva**.
- Si se abre otro panel, cerrar el anterior o manejar la pila con coherencia; no permitir overlays superpuestos que bloqueen juego ni pantallas en blanco.
- Evitar diálogos gigantes de estética administrativa; preferir cuadros compactos, ilustrados y bien contrastados como videojuego.

## 7. DESTINO DE FINALIZACIÓN: SIEMPRE EL MAPA, NUNCA INICIO INDEPENDIENTE

Al **finalizar una misión completa** o **completar un minijuego extra**:
1. Confirmar localmente el estado/resultado y, si es sesión real, ejecutar la sincronización que corresponda sin falsificar éxito remoto.
2. Mostrar una **celebración breve y saltable**: insignia, puntos obtenidos si aplica, reacción contextual de Bit, información de nuevo territorio disponible si corresponde.
3. Acción principal **`Volver al mapa`**. Al confirmar el cierre/retorno (o mediante avance automático breve si existe una opción configurada y no rompe accesibilidad), ir al **hub-mapa**, no a una portada separada, a Inicio duplicado ni al siguiente nivel automáticamente.
4. Mantener visualmente misión superada y recién desbloqueada; la nueva misión puede destacar discretamente o sugerirse, pero el alumno debe elegirla desde su marcador.
5. Si se abandona un extra **sin completarlo**, mostrar una salida segura `Volver al mapa` o `Volver a Desafíos` de acuerdo con origen y sin adjudicar puntos no ganados; NO confundir abandono con victoria.
6. Volver a jugar un extra superado puede mejorar **solo la mejor marca**, sin duplicar puntos ni volver a bloquear la misión.
7. Si regresa de un minijuego desde una misión, no destruir el progreso de la misión; preferir conservar punto local y permitir volver desde el mapa.

Si alguna regla anterior lleva de «terminar» a una portada aislada o salta directamente a otra misión, esta V12 **la reemplaza**. La primera pantalla central al entrar y al volver es **el mapa-hub**.

## 8. SECCIÓN DESAFÍOS: ÚNICO CATÁLOGO DE EXTRAS, SIN DUPLICACIONES EN EL MAPA

En la pantalla Mapa, **quitar la lista/sección redundante de desafíos que aparece debajo** de los territorios. Los desafíos tendrán:
- Su catálogo ordenado en la pestaña **`Desafíos`**, agrupados por las seis misiones: 2 extras cada una, estados (no desbloqueado, disponible, completado, mejor puntuación), progreso y opción de rejugar.
- Posibilidad de acceder a los **mismos retos** contextualizados desde la tarjeta/diálogo de una misión del mapa y, si procede, desde la propia misión, sin duplicar código ni registros.
- Una única fuente de datos y misma identidad/`challengeId`, resultados, puntos y estados desde cualquier acceso.
- Si el desafío está bloqueado por el estado narrativo y pudiese revelar información futura, mostrarlo bloqueado en catálogo y explicar su condición sin spoilers.
- Al completar uno, **volver al mapa** según la regla de la sección 7; el acceso a la biblioteca sigue disponible después.

No crear una séptima misión ni pantallas duplicadas que confundan dónde se encuentra cada reto.

## 9. LA CONFUSIÓN MÁS URGENTE: ACTIVIDADES QUE TIENEN «SIGUIENTE ACTIVIDAD» Y «CONTINUAR»

Refactoriza la navegación de actividades originales para que un niño pueda avanzar **sin adivinar qué botón usar**. Conservar todas las actividades originales y sus datos; cambiar su presentación/navegación y no el sentido pedagógico.

### 9.1. Un CTA principal a la vez

En un bloque que contiene varias tarjetas o microactividades (ejemplo real: `Semáforo de apoyo`, **8 tarjetas**):
- Mostrar visualmente `Tarjeta 1 de 8`, progreso de tarjetas y objetivo inmediato `Lee la situación y elige qué harías`.
- Después de responder/realizar una tarjeta, activar el CTA principal **`Siguiente tarjeta`** o **`Siguiente actividad`** (según el nombre que sea más coherente en la lógica real). Evitar que la cabecera diga «Actividad 1 de 8» si en verdad son tarjetas.
- Mostrar `Anterior` cuando sea seguro revisar, sin borrar respuestas accidentalmente; indicar si ya fue respondida.
- Cuando se finaliza la última, cambiar el CTA principal a **`Terminar actividad y continuar`** o **`Continuar aventura`** para cerrar el bloque pedagógico.
- Si existe un botón global/fijo `Continuar` del GameShell, **ocultarlo o deshabilitar su función durante las microtarjetas** y no presentarlo como segundo CTA competidor. Reaparecer solo cuando corresponde avanzar al siguiente momento de misión. Centraliza la regla en un controlador de pasos para evitar divergencia.
- Acciones secundarias `Revisar mis respuestas`, `Escuchar/Leer`, `Pista de Bit` pueden permanecer, pero claramente subordinadas, con lenguaje entendible. Quitar duplicaciones semánticas tipo `Revisar mi organización` si su función es poco clara; conservar su capacidad real con una etiqueta mejor.

### 9.2. Progreso claro: misión, momento y microtarjeta son niveles distintos

No mezclar `Misión 2 de 6`, `Paso 4 de 7` y `Tarjeta 1 de 8`. Mostrar una jerarquía clara, por ejemplo:
- Encabezado de juego: `Misión 2 · Plaza de las Voces`.
- Subtítulo: `Paso 4 de 7 · Mapa de roles`.
- Dentro del minijuego/actividad: `Tarjeta 1 de 8` y barra de progreso de ocho unidades.

Mantener accesibilidad (texto real además de barras) y no encerrar al estudiante en una cadena larguísima de botones idénticos.

### 9.3. Validaciones y explicaciones donde ocurre la dificultad

**NO** mostrar una alerta genérica en una banda arriba mientras el botón que la originó está abajo y fuera de la vista. Si se intenta continuar incompleto:
1. Identificar **exactamente qué falta** a partir de validadores reales (no de un mensaje fijo).
2. Mostrar **mensaje contextual junto a la tarjeta / botón / apartado pendiente**: «Antes de seguir, elige una acción para esta tarjeta» o «Te faltan dos tarjetas. Completa la tarjeta 7 y después pulsa Siguiente tarjeta».
3. **Guiar físicamente** hacia la acción (resaltar borde suave, icono/indicador, enfocar el campo o botón correcto, scroll controlado respetando reducción de movimiento). Si el estudiante necesita pulsar `Siguiente tarjeta` para validar, enseñárselo en el mismo bloque, no solo decir que responda.
4. Ofrecer ayuda breve de Bit o tutorial de 1–2 indicaciones: `1. Elige una opción`, `2. Pulsa Siguiente tarjeta`, `3. Cuando termines las ocho, continúa la misión`. No abrir tutorial gigante.
5. Mantener mensaje visible hasta resolverse o descartarse correctamente; no hacerlo desaparecer antes de leerlo ni interrumpir el juego con errores que culpen al niño.

Ejemplos de microcopys naturales y concretos (adaptar al estado real):
- `Selecciona una respuesta para seguir.`
- `¡Bien! Ahora pulsa «Siguiente tarjeta».`
- `Vas en la tarjeta 5 de 8. Termina las que faltan antes de continuar el paso.`
- `¡Completaste las 8 tarjetas! Pulsa «Continuar aventura».`
- `Esta misión tiene una actividad pendiente. Te llevamos al punto exacto.`
- `Puedes revisar tu elección antes de avanzar.`

No mostrar «Error del usuario». No llamar fallo ético a una opción abierta. Las indicaciones deben ser amables, específicas y orientadas a la acción.

### 9.4. Feedback coherente con la opción seleccionada

La UI de las capturas muestra `Apoyar en privado` seleccionada y un feedback cuyo foco es `No reenviar corta la cadena de daño`. Verifica si esa nota es contexto transversal o retroalimentación de otra elección. Si es transversal, etiquétala como `Pista para pensar` o `Una idea importante`, y si es feedback individual, redacta desde la opción escogida (p. ej. apoyar en privado puede dar acompañamiento, además de no compartir contenido dañino). No atribuir al estudiante una opción distinta de la que marcó.

Conservar la retroalimentación oficial cuando exista; si encuentras contradicción real, **no cambies el contenido pedagógico aprobado unilateralmente**: señala el conflicto y haz una presentación no engañosa. No puntuar decisiones morales.

## 10. TUTORIALES INVISIBLES HASTA QUE SE NECESITAN: UX DE QUINTO GRADO

Diseña una guía progresiva de videojuego que enseñe **solo lo indispensable en el momento oportuno**:
- Primera visita al mapa: llamada breve de Bit `Esta es Ciudad Conecta. Toca una misión para ver de qué trata`; permitir cerrar y no repetir compulsivamente.
- Primer ingreso a una misión: indicar controles/navegación básicos en una escena corta, sin tapar contenido; ofrecer `No volver a mostrar` cuando corresponda.
- Primer uso de un tipo de minijuego: mostrar interacción concreta (`Mueve con flechas o toca el destino`; `Toca una pieza para girarla`; `Busca palabras`), con alternativa accesible.
- Bloqueo por requisito incompleto: orientación contextual puntual y accesible; no una alerta distante ni un error genérico.
- Al completar un reto: guía visual clara hacia **Volver al mapa** y recompensa.
- Si no se mueve o no comprende una interacción, ofrecer pista opcional sin activar ayudas automáticamente ni penalizar puntos.
- Asegurar que las instrucciones no reaparezcan siempre tras refresh/cambio de dispositivo sin motivo. Persistir el estado de onboarding por modalidad de manera discreta.
- Todos los tutoriales deben ser saltables, reproducibles desde ayuda y usables con teclado/tacto. Respeta idioma español, comprensión lectora de estudiantes de quinto, textos breves, iconos relevantes y narración opcional.

Aplicar una revisión de **todos los errores y estados vacíos**: sin datos, recurso faltante, carga lenta, imagen que no aparece, audio no disponible, internet caído, sesión expirada, intento de recuperación inválido, misión bloqueada, reto ya completado, salida accidental, checkpoint pendiente. Cada estado debe explicar qué pasa y qué acción concreta puede realizar el niño, evitando códigos técnicos o pantallas en blanco.

## 11. EXACTAMENTE DOS MINIJUEGOS EXTRAS POR MISIÓN: REVISAR LOS SEIS ACTUALES + CREAR OTROS SEIS

**Nueva exigencia clara:** actualmente Codex creó aproximadamente **UN reto adicional por misión**. **Audita los que realmente existen**; corrige sus fallos y termina **DOS minijuegos EXTRAS, distintos y funcionales, por CADA una de las seis misiones: total 12**. No contabilizar una actividad pedagógica original como uno de esos dos extras. No limitarte a doce tarjetas/quiz repetidos con distinta portada.

### Banco de inspiración (modificable si otra mecánica es mejor)

| Misión | Extra A: explorar/revisar el existente | Extra B: implementar el que falte |
|---|---|---|
| **1 Galería del Respeto — 4P** | Explorar una galería y descubrir quién autorizó qué uso de una foto | Puzle de publicación con piezas/orden de permiso, audiencia y consecuencias |
| **2 Plaza de las Voces — CUIDA** | Rescate de mensajes: moverse por una plaza y encontrar acciones de apoyo sin amplificar burlas | Concurso de Guardianes por rondas con ayudas, situaciones y respuestas razonadas |
| **3 Observatorio de Pistas — PAUSA** | Detective de mensajes: buscar fuentes, pistas y contradicciones | Sopa de pistas que desbloquea interpretación de conceptos, NO mero ejercicio de vocabulario |
| **4 Fortaleza de los Datos — ALERTA** | Laberinto sencillo de privacidad con pistas, movimientos accesibles y objetos | Código de la fortaleza con mecanismos de protección y acertijos contextuales |
| **5 Puente del Encuentro — PUENTE** | Reparar un puente mediante piezas de escucha, diálogo y reparación | Rutas de conversación con alternativas, consecuencias y personajes |
| **6 Consejo de la Ciudad — DECIDE** | Explorar un escenario final y reunir símbolos de los seis aprendizajes | Gran desafío final de aplicación con rondas, comodines y celebración |

**Estos son ejemplos de MECÁNICAS, no órdenes de cambiar contenidos aprobados.** Si el extra A existente tiene otra mecánica válida, **mejórala** y diseña un B complementario. Si ya hay dos, audita ambos; si no hay ninguno en una misión, crea dos sin tocar las actividades originales. Documenta los IDs reales y estado, sin fingir que se construyeron.

### Criterios mínimos de calidad de cada uno de los 12

- Reglas y objetivo claros en 10–20 segundos de lectura o ayuda a demanda, no instrucciones de una página.
- Interacción **real**: clic/tacto/teclado, manipulación visual, descubrimiento, movimiento cuando procede, colisiones/resolución si corresponde, estado de éxito y fallo **no punitivo**.
- Interfaz de videojuego con arte coherente y microanimaciones; no simple formulario de radio buttons bajo título «minijuego».
- Reintento, salir/reanudar según naturaleza del reto, mejor puntuación, logros y feedback inmediato sin explotar repeticiones.
- Alternativa DUA equivalente para quienes no puedan arrastrar, usar reflejos, sonido o visión de color; sin bajar puntos por usarla.
- No hacer obligatorio el extra ni revelar decisiones o consecuencias pedagógicas antes de tiempo.
- Contador/objetivos legibles, HUD compacto, mini-tutorial y retorno al mapa al terminar.
- Mismo `challengeId` y progresos desde el mapa, el acceso en misión y la pestaña Desafíos; sin duplicados en Firebase.

### QA de los seis retos que ya creó Codex

No los des por buenos solo porque existan. Recorre **uno por uno**, buscando: fallos de lógica, colisiones, interacción táctil, tamaño de sprites, cierre/retorno, instrucciones confusas, secuencia de victoria, colores, dificultad, rendimiento, adaptación a tablet/móvil, textos cortados, puntos duplicados, pistas que bloquean, assets provisionales, animaciones flojas, ayuda ausente y repetitividad. **Corrige antes de expandir**; usa un reto como referencia de calidad para los demás. La **revisión humana manual vendrá después**; no declaren aprobados por el docente recursos no revisados.

## 12. PUNTOS, RECOMPENSAS Y RANKING: SIN REGRESIONES

Conservar V9–V11: puntos lúdicos por desafíos complementarios, mejor puntuación por desafío para impedir acumulación infinita, recompensas que no penalizan accesibilidad ni la opinión ética, insignias y economía centralizada/versionada. Si hay nuevos retos, revisar que el máximo de puntos y rankings sea comparable y justo.

Ranking oficial **solo sesiones reales** creadas por docente, en Firebase y aisladas por aplicación:
- `named`: nombres reales solo en panel docente privado autorizado.
- `anonymous`: alias públicos no identificables; nunca nombres reales.
- Proyección opcional con alias que **NO son credenciales de recuperación**, sin mostrar secretos ni alumnos que no desean exposición.
- DEMO: solo práctica local, sin ranking oficial y sin escrituras Firebase.

Al repetir extras de misión completada, no reescribir resultados pedagógicos, no duplicar insignias/puntos ni desbloquear contenido de forma fraudulenta. Verificar seguridad de cómputo de puntos, validación de resultados, idempotencia y condiciones de carrera al guardar.

## 13. RECUPERACIÓN SIMPLE ENTRE DISPOSITIVOS: CONSERVAR EXACTAMENTE V11

La V12 **NO elimina** esta regla de seguridad y experiencia, aunque el mapa sea el nuevo hub:
- Sesión real **anónima**: solo `código de sesión + código anónimo privado`.
- Sesión real **con nombre**: solo `código de sesión + usuario de juego privado`.
- **Sin contraseña, PIN adicional, correo, documento ni nombre real como tercer dato** al recuperar.
- El nombre real solo se solicita al crear por primera vez una partida en aplicación `named`, cuando esté institucionalmente autorizado.
- El usuario/código privado debe ser generado con aleatoriedad fuerte y ser **no adivinable**; no aceptar apodos públicos o nombres comunes como credencial única. Diferenciar `displayAlias` de ranking, `participantId`, código de aula y token privado.
- Verificar backend/credenciales con control de intentos, mínimo privilegio, no enumeración, sin secretos en URLs, logs ni Firestore público. No inventar funcionamiento en producción si falta la infraestructura.
- Tras recuperar, **mostrar el mapa-hub** con el progreso y permitir elegir `Continuar misión` mediante el diálogo del territorio; no saltar a una actividad automáticamente.
- Mismo equipo: progreso de microactividad local; otro equipo: último checkpoint confirmado en nube. Sin falsas promesas ni pérdida de progresos de otros estudiantes.

No modificar DEMO para pedir códigos; continúa 100 % local. Probar separación de caché entre alumnos en PC compartido.

## 14. DIRECCIÓN ARTÍSTICA DE GRAN CALIDAD: PRIORIDAD A ILUSTRACIÓN, NO SVG IMPROVISADOS

El usuario pide una apariencia **cada vez más cercana a un videojuego tipo Interland**, pero con universo propio y sin copiar. **Primero imágenes, escenas, sprites y arte originales de calidad** donde aporten valor. Reutiliza lo aprobado, crea nuevas variantes no destructivas para composición, paisajes, objetos, animaciones y fondos cuando haga falta. Para arte complejo, preferir PNG/WebP/AVIF u otros recursos gráficos adecuados si Codex dispone de generación de imágenes verificada o MCP autorizado.

**SVG sí, bien utilizado:** iconos, indicadores, controles, insignias, líneas, mapas esquemáticos o geometrías simples; también ilustración vectorial elaborada si su calidad encaja. **No llenar escenarios con rectángulos, círculos, muñecos de palitos, gradientes arbitrarios o gráficos improvisados** y declararlos terminados. No sustituir una escena aprobada por arte peor.

Audita y corrige con prioridad:
- Mapa: calidad, proporción, hotspots, popovers y estados visuales, mayor protagonismo.
- Cabecera: logo, tipografía, navegación y estado activo; no cortar ajustes ni indicadores.
- Layout del laboratorio: reducir aspecto de formulario plano/administrativo, reorganizar grandes espacios vacíos, acercar interacción y feedback, integrar fondos o personajes sin perjudicar legibilidad.
- Sprites y personajes: identidad estable, recortes correctos, anclajes, escala uniforme, animaciones `idle`/reacción/movimiento si tienen sentido.
- Botones/CTA: jerarquía inequívoca, microinteracciones, hover/focus/pressed, animaciones cortas coherentes.
- Recompensas: logros, transición de volver al mapa, territorios completados con check, desbloqueos discretos.

Crear **una biblia de arte** derivada de recursos aprobados, con paleta, líneas, luces, perspectiva, escala, texturas, iconos, estados y animaciones. Generar primero prueba de una escena y un minijuego, inspeccionar capturas comparativas; solo entonces extender el patrón por seis misiones. No modificar contenido escrito de guiones/decisiones en nombre del diseño.

## 15. TRANSICIONES Y SENSACIÓN DE JUEGO («GAME FEEL»)

Incorpora transiciones cortas, limpias y saltables en puntos relevantes:
- Entrada al mapa desde recuperación/inicio; mapa con pequeños movimientos ambientales.
- Clic en territorio -> diálogo -> transición a territorio.
- Inicio de misión con escena, personaje/Bit y objetivo breve.
- Cambio entre los siete momentos pedagógicos; cambio entre tarjetas con movimiento sutil que indique avance, sin bloquear lectura.
- Entrada/salida de retos; reacción de objetos, piezas, pistas y personajes.
- Final de reto/misión -> recompensa -> **mapa** con territorio señalado.

Efectos de partículas, parallax y animaciones solo si encajan con el arte, funcionan en dispositivos escolares y respetan `prefers-reduced-motion`; no convertir toda transición en espera artificial ni obligar al alumno a contemplar secuencias largas. Audio sin autoplay, volumen regulable, opción sin audio y transcripciones oficiales intactas. En pantallas de carga, comunicar actividad real o fallback, no dejar blanco indefinido.

## 16. FULLSCREEN, RESPONSIVE Y DISPOSITIVOS REALES

Conservar activación de pantalla completa desde **gesto de usuario** (`requestFullscreen`) con fallback claro al modo ventana. La entrada al juego en fullscreen debe presentar **el mapa principal**, no una portada duplicada. Esc/resize no reinician la misión ni borran progresos; volver al hub solo al ejecutar una acción de navegación explícita, no por perder foco un instante.

Probar al menos: escritorio de ancho amplio y mediano, tablet horizontal/vertical, móvil vertical, zoom 200 %, ratón, teclado y tacto. Corregir controles recortados en los extremos que se aprecian en capturas, Bit fuera de pantalla, encabezados con `overflow` no deseado, solapes de CTA fijo con contenido, popovers fuera de ventana, mapa con hotspots desplazados y modales que no caben. Usar `safe-area-inset-*` si aplica, mantener objetivos táctiles grandes y evitar scroll dentro de scroll innecesario.

La navegación debe ser intuitiva para alumnos de 10–12 años sin profesor explicando cada clic. Mantener alternativas cuando el dispositivo no admita fullscreen, audio o animación avanzada.

## 17. MCP, RECURSOS Y AUTONOMÍA: PRIMERO VERIFICAR, DESPUÉS PRODUCIR

Descubre las herramientas **realmente disponibles en esta sesión de Codex**: generación/edición de imágenes, referencia artística, creación de sprites, optimización de PNG/WebP, eliminación de fondo, audio, tests de navegador/Playwright/capturas, Firebase Emulator, repositorio. No afirmar que tienes un MCP por haberlo visto mencionado antes.

Si necesitas instalar alguno para mejorar recursos o QA, informa:
1. Nombre exacto y documentación de origen verificada.
2. Para qué recurso, escena o prueba lo usarías y valor concreto que aportaría.
3. Estado: instalado funcional / requiere autenticación / no instalado / no verificado.
4. Instalación real en Codex VS Code si la has comprobado.
5. Costos y permisos confirmados o desconocidos, y alternativa sin ese MCP.
6. Paso exacto que necesita realizar el usuario; **no activar facturación ni subir datos de menores a servicios externos sin permiso**.

**No detengas todo el trabajo por falta de un MCP opcional.** Genera con herramientas existentes lo que puede hacerse bien; si la ilustración requerida no se logra con suficiente calidad, conserva el asset aprobado o crea brief preciso para posterior producción en ChatGPT, no un SVG mediocre de relleno.

## 18. ARQUITECTURA Y MODELO DE ESTADOS PARA QUE NO SE ROMPA EL JUEGO

Refactoriza con prudencia, preservando el stack actual. Establece una **fuente única de verdad** para:
- `route/view`: `hubMap`, `challenges`, `mission`, `challenge`, `settings`/modal, panel docente por separado.
- `missionStatus`: `locked | available | inProgress | completed` (o equivalentes), derivado de progreso confirmado/local con reglas claras.
- `missionModal`: abierto/cerrado + misión seleccionada + CTA contextual.
- `hoveredMission`/`focusedMission`: tooltip efímero; no guardar en Firebase.
- `activityStep`, `cardIndex`, `answerState`, `isStepComplete`, `canAdvance`, `completionOrigin` con reglas centralizadas.
- `challengeResult`/`bestScore`/`syncStatus` segregados del progreso pedagógico.
- `audioPreference`, `reducedMotion`, onboarding completado y persistencia apropiada.
- `sessionMode`: DEMO local vs REAL, `identityMode` y recuperaciones autorizadas.

No mezclar el `Continuar` global con el CTA interno de una tarjeta. Una misma función `canAdvance()` o modelo equivalente debe decidir si se puede cerrar el paso, y proporcionar **motivo legible + objetivo visual enfocable** cuando no. No usar `alert()` nativo ni mensajes globales ambiguos.

Manejar estados y eventos **idempotentes**: doble clic, refresh durante transición, dos pestañas, reintento, conexión intermitente, misión completada revisitada, cambio de voz durante misión y vuelta desde desafío; sin loop de navegación, checkpoint perdido ni duplicar puntuaciones. Preservar rutas de docentes y partes de la app ajenas al OVA.

## 19. PLAN OBLIGATORIO DE IMPLEMENTACIÓN: PRIORIZAR IMPACTO Y PRUEBAS

**A. Auditoría corta con evidencia.** Inspeccionar repositorio, capturas, ruta desplegada, V11 y funcionalidades existentes. Crear inventario 6×(misión actual + extras A/B), bugs y rutas críticas.

**B. Arreglar navegación central.** Fusionar Inicio/Mapa, layout de mapa-hub, logo/voz/mapa, estado activo de pestañas, mapa como landing, rutas antiguas compatibles. Probar DEMO/REAL, navegación y fullscreen.

**C. Mapa con estados y entrada contextual.** Hover/focus informativo, candado/check, diálogos de comenzar/continuar/volver a explorar; bloqueo sin navegación, acceso táctil, modales fuera/Escape.

**D. Finalización y retorno.** Completar misión o extra -> reconocimiento breve -> mapa, con estado actual y siguiente territorio destacado, sin duplicar puntos o alterar checkpoint.

**E. UX pedagógica de actividades.** Corregir de inmediato `Semáforo de apoyo` de la captura como **caso piloto**: un CTA principal, tarjeta 1/8, feedback de opción coherente, explicación contextual de requisitos, Bit tutorial y sin alerta lejana. Generalizar el componente a todas las actividades que presentan el mismo problema, preservando su contenido.

**F. Auditar/pulir los seis extras actuales.** Reparar errores, mejorar arte y mecánicas, comprobar puntos y estados de victoria; no dar por terminado por solo compilar.

**G. Crear los seis extras faltantes.** Llegar a **2 por misión (12 en total)**, diferentes y realmente jugables, con arte, controles, ayuda, pruebas y puntos; sin nuevas misiones ni cambios pedagógicos originales.

**H. Dirección artística y pulido transversal.** Imágenes, fondos, sprites, HUD, transiciones, Bit, microanimaciones, responsive y reducción de movimiento. Revisar comparativas antes/después y consistencia global.

**I. QA integral y documentación.** E2E, Firestore/seguridad, accesibilidad, pruebas de aulas compartidas y lista de pendientes; no declarar visualmente aprobado lo que requiere revisión del docente.

Trabaja por **vertical slices** terminados dentro de la app existente, no por diez proyectos parciales ni un rediseño total sin pruebas. Cuando una etapa esté razonablemente terminada, continuar a la siguiente si las herramientas/contexto lo permiten. No inventar avances ni prometer que realizarás trabajo en segundo plano.

## 20. MATRIZ DE PRUEBAS DE ACEPTACIÓN EXIGIDA (EJECUTAR, NO SOLO ENUMERAR)

Debes registrar `PASÓ / FALLÓ / NO COMPROBADO`, comando, escenario, evidencia y defecto si existe.

### Navegación mapa-hub
1. Abrir `/ova` con demo nueva -> se muestra **mapa central** con título/logo/voz integrados; no dos portadas.
2. Entrar a `/inicio` antiguo o usar `Inicio` heredado -> converge al hub sin perder progreso.
3. Nav del hub marca mapa; sección Desafíos marca desafíos; dentro de misión indica misión contextual; nunca dos opciones activas.
4. Misión bloqueada hover/focus/tap -> info corta + candado; click **no abre misión ni modal de inicio**.
5. Misión disponible hover -> tooltip efímero; salir -> desaparece; click -> diálogo `Comenzar misión`; cancelar fuera/Escape -> cierra.
6. Misión en curso -> click -> `Continuar misión`; se retoma paso real en mismo equipo; modal cierra al click fuera.
7. Misión completada -> check + `Volver a explorar`; entrar otra vez no borra respuestas/checkpoints; extras siguen rejugables.
8. Todos los menús/ajustes/voz/ayuda se cierran al click fuera o Escape cuando corresponde; modales restauran foco y no disparan acciones bajo ellos.
9. No existe lista redundante de desafíos debajo del mapa; Desafíos tiene catálogo agrupado y links contextuales usan los mismos IDs.

### Pasos y tutoriales
10. `Semáforo de apoyo` 1/8: al seleccionar respuesta se muestra **un único CTA principal** (`Siguiente tarjeta`); no compite con `Continuar` global.
11. Pulsar continuar con tarjeta incompleta -> ayuda **en la tarjeta/botón que falta**, sin banner lejano y con foco/scroll y texto específico.
12. Tarjetas 1–8 -> indicador correcto, anteriores/revisión sin borrar datos, última cambia CTA a finalizar/continuar; paso de misión avanza una sola vez.
13. Feedback corresponde a opción seleccionada o queda claramente rotulado como orientación general; ningún cambio de respuesta atribuido incorrectamente.
14. Tutorial breve de primera visita, ayudas y error accesibles en teclado/tacto y puede cerrarse/reabrirse; no bloquea por animaciones.

### Retorno y retos
15. Completar cualquiera de las seis misiones -> celebración/sincronización honesta -> **mapa**, territorio completado y siguiente disponibilidad correcta.
16. Completar cualquiera de los 12 extras -> sumar solo puntos válidos -> **mapa**, no portada aparte; salir sin completar no suma.
17. Catálogo muestra exactamente **dos extras jugables por misión** (12 únicos) aparte de actividades pedagógicas existentes; accesos desde mapa/Desafíos/misión comparten estado.
18. Los seis extras previamente creados funcionan y fueron auditados/mejorados; los seis nuevos tienen objetivos, inputs, victoria, reintento, salida y artes reales.
19. Rejugar extra -> mejor marca sin puntos infinitos; completar extras no desbloquea ni bloquea misión pedagógica.

### Multimodal, datos, seguridad y visual
20. Todas las actividades pedagógicas originales, seis misiones y 42 momentos siguen presentes y accesibles.
21. Voz masculina/femenina/solo texto; Bit; pantalla completa; reducción de movimiento; imágenes y audio fallbacks funcionales.
22. DEMO local sin escrituras en Firestore ni ranking oficial; sesión REAL con puntos/ranking segregados por aula, reglas seguras y sin filtración.
23. Recuperación V11: otro PC con `código sesión + código anónimo privado` o `código sesión + usuario de juego privado`; no contraseña adicional; mismo participante/último checkpoint confirmado, nueva entrada al mapa.
24. Móvil, tablet, escritorio, 200 % zoom: no hay controles truncados, solapamientos ni hotspots corridos; popovers y modales dentro del viewport, Bit visible.
25. Capturas reales antes/después en al menos hub, actividad CUIDA, misión completada, catálogo y dos extras de mecánicas diferentes; revisar consistencia. Si no se puede capturar, **NO COMPROBADO**, solicitar MCP apropiado.
26. Linter, tipado, tests, build, navegación E2E, Firebase Emulator/reglas y pruebas negativas en lo que realmente esté disponible; sin declarar ejecución ficticia.

## 21. DOCUMENTACIÓN Y REGISTRO HONESTO

Actualizar documentos existentes dentro de `docs/guardianes-digitales/` o ruta canónica; evitar duplicar manuales innecesariamente. Como mínimo documentar:
- `V12_AUDITORIA_UX_Y_MAPA.md`: observaciones de capturas vs código y correcciones.
- `V12_FLUJOS_Y_ESTADOS_UI.md`: rutas, estados, popovers, modales, actividades y cierre.
- `V12_12_DESAFIOS_ESTADO_Y_QA.md`: matriz 6×2 con challenge IDs, mecánica, puntos, accesibilidad y pruebas.
- `V12_CONTROL_VISUAL_Y_ASSETS.md`: referencia, nuevos assets, sprites, variantes, evidencia visual, defectos y permisos.
- `V12_PRUEBAS_Y_REGRESIONES.md`: comandos y PASÓ/FALLÓ/NO COMPROBADO.
- `V12_MCP_RECOMENDADOS.md` solo si faltan herramientas importantes, con nombres confirmados y opciones.

Si ya existe documentación equivalente, actualizarla y apuntar a ella. Mantener información sobre compatibilidad de V11 y migración de la pantalla principal sin perder datos.

## 22. FORMATO DE RESPUESTA QUE ESPERO DE CODEX

Responde **en español** y solo después de trabajar efectivamente en el repositorio:
1. **Estado real encontrado:** qué existe en Inicio, Mapa, Desafíos, actividades, seis extras y V11, y problemas verificados en capturas/ejecución.
2. **Cambios implementados:** navegación hub, estados activos, tooltip, diálogos, retorno, tutoriales, CTA, modales, recursos, animaciones, assets.
3. **Matriz por misión:** extra A existente auditado, extra B nuevo, qué funciona, QA y pendientes; distinguir código escrito de reto jugable probado.
4. **Puntos/ranking/DEMO/REAL/reanudación:** funcionamiento preservado y pruebas concretas, sin afirmar seguridad o nube no verificadas.
5. **Pruebas ejecutadas** y evidencias visuales (rutas de capturas), tests, errores, limitaciones.
6. **Calidad artística** y puntos que aún necesitan revisión humana.
7. **MCP necesarios**, solo si aportan algo y explicando cómo conectarlos, costo/permisos; indicar cuáles realmente usaste.
8. **Siguiente bloque verificable**, no una respuesta genérica que solicite al usuario repetir todo.

---

## ORDEN EJECUTIVA FINAL

**COMIENZA AHORA**. Audita el código y las capturas, **fusiona Inicio y Mapa**, convierte el **Mapa de Ciudad Conecta** en el corazón del videojuego y conserva las seis misiones y 42 momentos pedagógicos. Marca siempre la sección activa. Añade popovers efímeros y estados con candado/check; al clicar una misión disponible/en curso/completada abre un diálogo para **Comenzar / Continuar / Volver a explorar**, no entrar directamente. Todo modal no destructivo se cierra al pulsar fuera y por Escape. Al completar una misión o extra, **regresa al mapa**, conservando progresos y puntos. Elimina la lista redundante de extras debajo del mapa y centraliza catálogo en `Desafíos`.

**Arregla especialmente la UX del Semáforo de apoyo mostrada en las capturas**: nada de dos `Continuar` compitiendo ni alertas lejanas; guiar como videojuego, tarjeta por tarjeta, con mensajes concretos, progreso claro, foco y tutorial de Bit. Extiende el patrón a toda la aventura.

**Revisa, repara y eleva visualmente el minijuego extra existente de cada misión, y crea otro distinto por misión** hasta entregar **DOS extras verdaderamente jugables por misión, 12 en total**, optativos, con puntuación, sin reemplazar actividades originales ni crear nuevas misiones. Genera ilustraciones, sprites, escenarios y transiciones de calidad que respeten el arte aprobado; no usar SVG pobres para sustituir fondos. Mantén seguridad, recuperación sin contraseña adicional de V11, accesibilidad, audio, checkpoints, demo y ranking. **Implementa, ejecuta, mira el resultado, corrige y documenta. Queremos una experiencia cada vez más cercana a la sensación jugable de Interland, con identidad propia y calidad real, no una web escolar maquillada.**
