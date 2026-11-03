# GUARDIANES DIGITALES — MEGAINSTRUCCIÓN PARA CODEX
## Auditoría y perfeccionamiento minucioso de UI/UX, navegación, menús, ayudas y presentación del OVA — basada en 20 capturas

> **INSTRUCCIÓN EJECUTABLE.** Esta entrega se centra **exclusivamente** en las observaciones minuciosas de las veinte capturas y en la mejora de interacción y presentación de las seis misiones ya existentes. No es una orden de reiniciar el proyecto, recrear contenidos, producir nuevo arte, reconstruir minijuegos, cambiar el sistema de puntuación ni abordar de nuevo tareas ya resueltas. **SI ALGO YA ESTÁ BIEN IMPLEMENTADO, REVÍSALO, COMPRUÉBALO Y CONSÉRVALO; modifica solamente lo que falle o no satisfaga estos criterios.**

## 0. Tu misión y estándares de trabajo

Actúa como ingeniero principal de producto web interactivo, diseñador senior UI/UX de videojuegos educativos para estudiantes colombianos de quinto grado, diseñador de interacción, especialista en accesibilidad y DUA, ingeniero frontend React/TypeScript, responsable de pruebas visuales y auditoría de regresiones.

Trabaja directamente sobre el repositorio actualmente abierto de **«Guardianes Digitales: cada decisión cuenta»**, universo Ciudad Conecta. **Inspecciona el código y el resultado de la interfaz ANTES de decidir qué cambiar**. El proyecto ha recibido ya varias iteraciones de Codex; parte de las peticiones que siguen pueden estar implementadas. Tu deber es identificar el delta real, mejorar la calidad donde hace falta y no duplicar ni deshacer lo que funciona.

### Principios no negociables

1. **Exactamente seis misiones, 42 momentos pedagógicos y las actividades originales intactas.** No borrar, cambiar, acortar ni suplantar dilemas, preguntas, respuestas, justificaciones, rutas pedagógicas, secuencias, contenidos, transcripciones, impresiones ni resultados guardados. Mejorar cómo se muestran y cómo interactúa el estudiante; no reescribir lo que aprende.
2. Mantener los seis nombres/rutas: **Galería del Respeto (4P), Plaza de las Voces (CUIDA), Observatorio de Pistas (PAUSA), Fortaleza de los Datos (ALERTA), Puente del Encuentro (PUENTE), Consejo de la Ciudad (DECIDE)**.
3. **No crear nuevas misiones ni repetir tareas ya resueltas.** La pestaña **Misiones** es una vista de acceso a las seis existentes, no otra misión ni un currículo adicional. Los desafíos complementarios ya existentes siguen siendo opcionales y no bloquean el recorrido. No iniciar una campaña para crear desafíos nuevos en esta tarea.
4. Respetar personajes oficiales, mascota Bit, ilustraciones, tipografías e identidad visual aprobadas tal como aparecen en el repositorio. Está permitido mejorar composición, tamaños, espaciados, capas de interfaz, iconografía profesional y transiciones; no reemplazar recursos aprobados ni inventar versiones artísticas.
5. Mantener el juego **DEMO local** y las sesiones reales de docente, progreso, guardado, voces, Firebase, puntos, ranking y recuperación de la versión existente. Si un cambio de UI toca alguno de esos flujos, verificar que NO lo rompa. No usar ni exponer credenciales privadas de recuperación en componentes públicos.
6. Privacidad y rigor: las opiniones y decisiones éticas no se vuelven calificaciones morales; no vincular datos del OVA con pretest/postest; no mostrar nombres o respuestas privadas en una proyección pública.
7. **No sacrificar la lectura ni el DUA para parecer un videojuego.** Buscamos una interfaz más atractiva, dinámica, clara y reconocible, NO decoración excesiva. Las acciones escolares deben seguir siendo realizables y las respuestas permanecer editables cuando estaba previsto.
8. No instalar ni mezclar librerías de UI sin necesidad. Evalúa primero las dependencias actuales y reutiliza controles existentes donde sean sólidos. Si conviene una librería profesional de iconos, selecciona una consistente y documenta la decisión. Las capturas 05 y 20 son **referencias**, nunca assets para copiar, especialmente si hay marcas de agua.
9. No inventar pruebas ni afirmar perfección estética absoluta. Exige **revisión visual real, interacción manual o automatizada, pruebas en escritorio/tablet/móvil y reporte preciso** de lo completado y lo pendiente.

### Lo primero que debes hacer

- Localiza dentro de este ZIP `02_CAPTURAS/01.png` a `20.png`, el índice y la matriz de pruebas en `03_REFERENCIA_Y_QA/`. **Abre las imágenes**, no te quedes en nombres de archivos ni en descripciones.
- Inspecciona la app actual y los componentes/rutas del OVA (incluyendo `GameShell`, mapa, navegación, accesibilidad, ayuda Bit, pantallas de los siete momentos, laboratorios, `Mi recorrido`, Desafíos, impresiones, demo y estado de sesión, usando los nombres reales que encuentres).
- Audita el estado de cada requisito como **YA CUMPLE / CUMPLE PARCIALMENTE / FALTA / DEFECTO / NO COMPROBADO**. Anota qué captura lo justifica. **No modifiques componentes que ya cumplen.**
- Ejecuta una línea base de las pruebas que existan, revisa `git status` y conserva cambios existentes sin destruirlos. Haz modificaciones pequeñas, probables y testeables; después vuelve a verificar.
- Empieza a programar inmediatamente después de un diagnóstico conciso. No termines con un plan sin implementación.

---

## 1. Reordenar y optimizar el menú global (capturas 01, 07, 13, 20)

El **orden exacto** del menú será:

**Mapa → Misiones → Desafíos → Ajustes → [icono de pantalla completa]**.

- **Mapa**: pantalla central del OVA, punto principal desde el que se abre la aventura.
- **Misiones**: pestaña NUEVA con seis tarjetas, entrada a misión e imprimibles; se especifica más adelante.
- **Desafíos**: conserva su función actual y todos los desafíos ya presentes. No duplicar su listado dentro de Mapa.
- **Ajustes**: conservar las opciones actuales y garantizar cierre correctamente.
- **Pantalla completa**: último control. Eliminar la etiqueta larga de la barra y usar un **icono profesional e inequívoco de expandir/contraer pantalla**, con `aria-label` descriptivo, `title`/tooltip y foco visible. Usar un icono accesible de biblioteca profesional; no copiar imagen de referencias. En estado fullscreen mostrar icono/etiqueta accesible de salir de fullscreen.

### Pestaña activa

- Debe distinguirse mediante **superficie/pastilla/fondo y, si conviene, un indicador complementario**, pero **SIN subrayar el texto** como en la captura 01. El estado activo es suficiente, sin duplicar un subrayado de enlace.
- Una sola sección activa. Cuando el usuario está en una misión mostrar contexto «Misión N» de forma discreta, sin falsificar que está en Desafíos. Mantener `aria-current="page"` o semántica equivalente, foco visible independiente del estado activo.
- Incorporar **iconos de un único lenguaje visual**, acompañados de texto en Mapa/Misiones/Desafíos/Ajustes; el fullscreen solo icono visual con nombre accesible. Tamaños, trazos, espaciado y comportamiento hover/pressed/disabled/focus consistentes; no mezclar iconografías no relacionadas.
- En tablet/móvil el menú se adapta: evitar texto truncado, controles fuera de pantalla, menú montado sobre contenidos y scroll horizontal involuntario. Puede optar por navegación compacta apropiada, pero mantener acceso a los cinco controles.
- No mostrar controles docentes privilegiados en vistas estudiantiles. No romper el menú al activar fullscreen o cambiar tamaño.

## 2. Crear/comprobar la pestaña «Misiones» (captura 02 como referencia estructural)

La pestaña **Misiones** debe tener una estructura de galería semejante en claridad a la pestaña **Desafíos** de la captura 02, no una copia exacta de su contenido. Debe mostrar **seis tarjetas, una por misión oficial**, con número, nombre, ruta, portada oficial disponible, breve sinopsis, progreso y estado.

### Controles de cada tarjeta

- **Disponible sin empezar**: acción `Comenzar misión`.
- **En curso**: acción `Continuar misión` que respeta progreso local/sincronizado conforme al modo.
- **Completada**: acción `Volver a explorar` (puede reentrar y repasar sin borrar la finalización ni sobrescribir decisiones consolidadas por accidente).
- **Bloqueada**: botón de entrada deshabilitado/semánticamente inactivo; etiqueta + candado y explicación clara de qué misión previa debe completarse. No permitir saltar estados mediante URL/manipulación de cliente.
- **Imprimir**: botón separado del botón de entrada, con **icono de impresora y texto «Imprimir»** en cada una de las seis tarjetas. Debe abrir/ver/imprimir los materiales realmente disponibles de ESA misión, o permitir seleccionar la pieza apropiada sin emitir spoiler al alumno. Si existen varias variantes docente/estudiante, aplicar permisos en vez de publicar materiales restringidos.

### Descarga general

- **Antes de las seis tarjetas**, incluir un botón visible `Descargar todos los imprimibles (ZIP)` o texto equivalente claro. El ZIP debe contener efectivamente los materiales disponibles y autorizados de las **seis misiones**, organizados por carpeta/nombre comprensible.
- Validar que **no descargue vacío**, no mezcle recursos de otra app, no filtre material exclusivo de docente a estudiantes; gestionar peso, feedback de generación/carga y errores.
- Si una pieza aún no está implementada, mostrar estado fiel y continuar con materiales disponibles; **no crear enlaces decorativos ni declarar 36 piezas completas cuando no lo son**.
- Hacer accesible la impresión individual también de misiones bloqueadas si la política pedagógica lo permite, **sin revelar desenlaces o respuestas antes de tiempo**.
- Los botones de tarjeta deben tener superficie tocable, foco visible, descripción y funcionamiento independiente; no encerrar toda la tarjeta en un enlace que impida pulsar Imprimir.
- **Misma lógica que en mapa** al intentar acceder a misión: abrir diálogo contextual de confirmación/continuación si ese es el patrón ya adoptado, no entrar abruptamente sin informar.

## 3. Navegación interna y botón Atrás del navegador (capturas 01, 07–19)

**Problema reportado**: el estudiante pulsa Atrás del navegador desde el OVA y termina inesperadamente en `https://ciudadania-digital-app.vercel.app/`, el portal de instrumentos, en lugar del mapa del juego.

Implementa o corrige navegación interna real y estados del historial:

1. Desde una pantalla interna de misión/actividad, Atrás debe retroceder dentro del OVA cuando hay historial útil, o llevar al **Mapa de Ciudad Conecta**, conservando avance. Desde Desafíos/Misiones/Ajustes la vuelta debe conducirse al mapa o historial interno consistente.
2. **No hacer loops de `history.pushState` que secuestren permanentemente el botón Atrás**. El usuario debe poder abandonar el sitio deliberadamente y el control explícito `Volver al portal` debe seguir funcionando.
3. Si el usuario entró directamente por `/ova` sin estados anteriores, resolver de manera sensata: establecer navegación interna mediante router/history correcto o ofrecer salida consciente, pero sin impedir abandonar la página. Si no existe un historial interno anterior, no inventar una navegación hacia una escena que nunca visitó.
4. Probar `Back`, `Forward`, recarga en misión, entrada por deep link, cambio entre pestañas, retorno desde informe/recorrido y fullscreen. Preservar progreso demo y real.
5. Integrar con el enrutador REAL del repositorio (no crear dos routers, ni depender de hacks globales sin limpieza de listeners).
6. Capturar cambios de ruta y asociarlos con la pestaña activa correcta. Nunca mostrar los datos del estudiante anterior al volver desde el historial en un equipo compartido.

## 4. Mejoras de la cabecera y HUD de Mapa (capturas 01, 03, 04)

El **mapa es el centro del juego**. Optimiza el área superior sin saturar:

- **Logo, título y subtítulo**: aumentar razonablemente presencia y legibilidad, integrarlos mejor como encabezado de videojuego; no hacerlos tan grandes que desplacen el mapa completamente fuera de pantalla en 1366×768, tablet o móvil. Mejorar proporciones, alineaciones y jerarquía.
- **Selector de narración**: trasladarlo desde debajo del mapa para ubicarlo **justo debajo de la zona logo/título y ANTES del mapa**. Controles compactos y claros: `Narración masculina`, `Narración femenina`, `Solo texto / sin audio`. Respetar selección previa, accesibilidad y reproducción sin autoplay. En teléfono usar uno o dos renglones ordenados, no cortar radios.
- **Estado superior minimalista**: a la izquierda exclusivamente `✦ N Puntos de desafío` (sin `de práctica`, `no oficiales` ni duplicados). A la derecha, en demo, **`Demo — Guardado local`**. En sesión real, adaptar texto a estado verificado: sesión activa, guardando, sincronización pendiente o guardado confirmado, sin afirmar confirmación falsa. No exponer nombre/credenciales de acceso en HUD público.
- Evitar dos o tres cintas administrativas acumuladas. El HUD debe ser un único sistema compacto, coherente y legible; puede mantenerse visible o estar integrado en la cabecera si no roba espacio.
- Consolidar espaciados y tamaños. Revisar que logo, título, narración y mapa estén equilibrados en diversos anchos.

## 5. Misiones y popovers en el mapa: comportamiento correcto en mouse, touch y teclado (capturas 01, 06)

### Estados por misión

- **Disponible**: número/icono y etiqueta inequívoca; permite entrar a un diálogo contextual.
- **En curso**: estado visual distinguible, muestra qué se puede retomar.
- **Completada**: **check verde acompañado de texto/estado**; admite volver a visitar.
- **Bloqueada**: **candado + estado legible**, no se puede iniciar; muestra información breve y el requisito de desbloqueo.
- No depender del color únicamente. No tapar injustificadamente áreas interactivas con etiquetas que se superponen.

### Vista de información

- En PC **hover** sobre pin da popover con sinopsis corta, ruta y estado; desaparece al salir según interacción. **Foco de teclado** debe ofrecer contenido equivalente.
- En tablet/móvil el primer **tap** abre información; al cerrar y tocar el MISMO pin por segunda, tercera y cuarta vez, **debe abrir siempre de nuevo**. Esto es un bug confirmado por el usuario y también puede afectar clic de escritorio. Investiga estado seleccionado que no se restablece, lógica de hover, blur, pointer/`touch`, click-away, `preventDefault`, event propagation o componente desmontado; **no solucionarlo exigiendo tocar otra misión**.
- En misión **habilitada**, un clic/tap abre un **diálogo pequeño contextual** con estado y opción `Comenzar`, `Continuar` o `Volver a explorar`, más `Cancelar/Volver al mapa`; no navegar automáticamente. Evita abrir popover y diálogo que compitan a la vez.
- En misión **bloqueada**, el clic/tap **solo informa**; no muestra acción de entrar ni deja el botón en estado seleccionado que bloquee aperturas posteriores.
- Popovers y diálogos: cerrar con clic/tap exterior cuando proceda, Escape, botón Cerrar, sin cerrar al interactuar dentro, restaurar foco al pin que los abrió; evitar scroll lock permanente o duplicar overlays en touch.
- Ajustar posición del popover para que quepa en viewport móvil, sin salir de pantalla ni cubrir puntos críticos. Añadir soporte a `pointerdown` y eventos compatibles con ratón/touch de manera adecuada.

### Aviso de misión bloqueada

- El aviso grande de la captura 06 **debe desaparecer del lugar inferior** y mostrarse **encima o en la zona superior inmediata del mapa**, sin tapar zonas interactivas más de lo necesario. Diseño de notificación de videojuego, distinguible y claro; icono + texto preciso + cierre.
- Un aviso no crítico puede autoocultarse alrededor de **5–10 segundos**, pero la información esencial debe poder consultarse otra vez mediante el pin y no desaparecer antes de poder leerla. Al abrir otro aviso reemplazar el anterior, no apilarlos.
- Evitar que se queden avisos obsoletos tras cambiar de página. Respetar `aria-live` apropiado y preferencias de movimiento reducido.

## 6. Ayudas de Bit: tutorial de interfaz frente a pistas pedagógicas (capturas 03, 04, 08, 13)

Actualmente **«Bit te acompaña»** se muestra como aviso. Al pulsar **Entendido**, pasa a un enlace subrayado `¿Cómo se juega aquí?` que ya no parece parte del videojuego. Además existe un botón aparte `💡 Hablar con Bit`. El estudiante debe distinguirlos intuitivamente.

### Nuevo sistema

- **Tutorial de controles / ¿Cómo se juega aquí?**: icono de **control/gamepad** junto con Bit o una tarjeta tecnológica, tonos azules/cian coherentes, texto corto con pasos y botón `Entendido`. Al cerrarse queda **un botón compacto, reconocible y siempre reabrible**, con icono gamepad y texto `¿Cómo se juega aquí?` o `Ayuda para jugar`. No volver a enlace de texto subrayado.
- **Pista pedagógica / Hablar con Bit**: conservar botón diferenciado (bombilla) que orienta reflexión o una tarea sin revelar decisiones. No debe parecer el mismo control ni competir visualmente con la ayuda de interfaz.
- En el **Mapa**, el panel/activador del tutorial estará **debajo del mapa**, donde antes se colocaba la alerta bloqueada. Así el mapa queda despejado.
- En **pantallas de actividad**, ubicar el tutorial cerca del texto/objetivo o del control relevante, NO como franja permanente que añade altura y separa el contenido. Puede vivir debajo del texto o dentro de un panel plegable.
- Las ayudas deben ser **reabribles desde cualquier estado**, se cierran correctamente y **no aparecen cada vez que se navega** si el jugador ya entendió, salvo información específica nueva.
- Mantener ayuda de Bit no intrusiva: un único popover o panel a la vez cuando corresponda, sin overlays acumulados, sin bloquear la actividad.
- `¿Cómo se juega aquí?` explica navegación/operación; `Hablar con Bit` ofrece apoyo reflexivo. Nombres, iconos y estilos diferenciados y accesibles.

## 7. Pie compacto bajo Mapa (capturas 03, 04)

Los controles inferiores ahora aparecen dispersos como enlaces y un select: **Forma de juego**, `Nueva demo / reiniciar`, `Volver al portal`.

Pide un **mini-menú en una sola fila** donde quepa, con orden exacto:

**1. Forma de juego → 2. Reiniciar partida → 3. Volver al portal**.

- `Forma de juego`: selector estilo videojuego con la misma familia visual de botones. Mantener opciones y función existentes, sin cambiar reglas didácticas.
- `Reiniciar partida`: reemplazar denominación poco clara `Nueva demo / reiniciar`; botón compacto con icono, confirmación clara sobre pérdida de avance (si aplica). **Solo reiniciar la partida actual**, no datos de otros usuarios, no borrar registros docentes o misiones remotas accidentalmente. Diferenciar demo/real si se precisa; si el reinicio real no está permitido, deshabilitar con explicación.
- `Volver al portal`: botón compacto estilizado con icono, acción explícita y salida consciente del OVA.
- Tres controles de menor jerarquía que `Comenzar/Continuar`, pero no enlaces planos ni texto minúsculo. Alineación, separación y tamaño táctil razonables; reflujo en móvil a dos filas o columna si hace falta, sin scroll horizontal.
- No duplicar controles de voz aquí: selector ya está arriba de Mapa.

## 8. Revisión del patrón repetitivo en los siete momentos de las SEIS misiones (capturas 07–19)

**Problema estructural**: los siete momentos se sienten como la misma página web repetida: imagen izquierda, tarjeta de texto con radios o textarea derecha, mucho vacío alrededor y un botón aislado al final. Aunque las tareas educativas funcionan, esto se parece a una encuesta y cansa.

**Objetivo**: convertir la presentación en **stages de videojuego educativo con variación controlada**, sin sustituir contenidos ni crear un nuevo motor o misiones. **No rediseñar pantallas que ya estén correctamente logradas solo por la novedad.**

### Diseñar variantes reutilizables de presentación

A. **Entrada de misión:** jerarquía protagonista de imagen y propósito, mensaje contextual corto, `Continuar` claro; aprovecha contenido existente. Evita gran caja vacía sobre ilustración o márgenes desproporcionados (capturas 07, 13).

B. **Dilema narrativo/ramificado:** texto, decisiones y consecuencias por etapas legibles; imagen y contenido adaptan su altura sin espacios muertos (capturas 09, 14, 19). Cuando el estudiante elige, revelar consecuencias SOLO entonces. No anticipar lo que no corresponde.

C. **Perspectiva/decisión individual:** incorporar controles de personaje y diálogo con una presentación más narrativa; conservar campos abiertos y razonamiento (capturas 10, 15). No convertirlo todo en selección múltiple. Evitar paneles altísimos cuando texto es corto o desbalance de columnas.

D. **Laboratorio/momento 4:** convertirlo en área de juego guiado con pasos explícitos, piezas manipulables, éxito/validación y guía de Bit (capturas 11, 16, 17); sin cambiar tareas originales.

E. **Creación/reflexión:** mostrar objetivo, entradas y producto como una estación de actividad diferenciada, con texto legible y una tarea principal; conservar toda escritura y rutas originales.

F. **Cierre de misión:** pequeña celebración, progreso y `Volver al mapa`, con posible impresión/descarga accesible; mantener resultados/insignias existentes (captura 18).

G. **Mi recorrido:** bitácora organizada y atractiva con todas las respuestas, sin parecer resumen de encuesta (captura 12).

**Diversidad controlada:** las seis misiones deben mostrar rasgos específicos (Galería/4P, Plaza/CUIDA, Observatorio/PAUSA, Fortaleza/ALERTA, Puente/PUENTE, Consejo/DECIDE) a través de color, señalética de UI, marcos, iconos e interacciones, pero con una navegación común para no confundir a estudiantes. No cambiar el orden de los 42 momentos, ni añadir pasos obligatorios.

### Reglas de composición y responsive

- **No fijar alturas iguales a columnas con contenido radicalmente diferente**. Al expandir una explicación/consecuencia, rediseñar contenedor de modo fluido, con la imagen manteniendo escala razonable y el contenido creciendo naturalmente. Si se necesita, cambiar de dos columnas a una composición apilada en ese estado. **Sin áreas gigantes vacías bajo la imagen**.
- Usar `aspect-ratio`, `object-fit`, límites de anchura, max-width, `minmax`, `grid-auto-flow`, contenedores flexibles y reglas por breakpoint cuando aporte. No deformar ilustraciones ni recortar elementos relevantes.
- Pantalla desktop amplia: usar el área disponible sin hacer que leer una línea requiera recorrer todo el monitor; anchura cómoda de párrafo. Evitar dejar enormes espacios sin función al costado o debajo y no colocar botones aislados a kilómetros de la tarea.
- Para contenido largo: considerar etapas progresivas, tarjetas colapsables sin esconder información obligatoria y pistas a demanda. No hacer salto de scroll sorprendente al abrir un desplegable; conservar posición o enfocar lo nuevo y anunciarlo con accesibilidad.
- Tablet/móvil: evitar columnas diminutas, fuentes muy pequeñas, tarjetas cortadas, ilustraciones que ocupen todo el alto, footers tapando botones, teclados en pantalla que ocultan `Confirmar` y dependencia de hover.
- No usar una misma maqueta rígida para todas las actividades; elegir el patrón que más facilite **esa tarea**.
- Aplicar transiciones breves entre estados/etapas cuando aporten claridad, no efectos excesivos. Respetar `prefers-reduced-motion` y reducción de estimulación. No introducir espera artificial para avanzar.

## 9. Actividades, errores y tutoriales: «el estudiante siempre entiende qué hacer» (capturas 11, 16, 17 y anteriores)

Aquí hay prioridad funcional alta. El estudiante debe comprender: **qué está haciendo, qué le falta, cuál es la siguiente acción y por qué un botón aún no le deja continuar**. Los mensajes de error deben mostrarse JUNTO a los controles relacionados, no en una franja aislada arriba de la página.

### 9.1 Acciones principales y secundarias por estado

- En cada etapa, **una acción primaria claramente identificable**, cuyo texto representa la acción real: `Confirmar mi exploración`, `Siguiente tarjeta`, `Terminar actividad`, `Continuar misión` o `Volver al mapa` según el caso.
- Si una actividad tiene **tarjetas 1–8**, la navegación interna `Siguiente tarjeta` debe guiar hasta la 8. Después de completar las ocho, mostrar `Finalizar actividad` o `Continuar misión` según lo que corresponda; **no competir simultáneamente con otro botón global `Continuar`** que no sirve hasta terminar.
- Los botones secundarios (`Anterior`, `Revisar mi organización`, etc.) permanecen disponibles con aspecto y jerarquía menores. **No eliminar una función que el estudiante necesite** solo para simplificar visualmente.
- Si el botón primario está bloqueado por campos pendientes, explicar qué falta **al lado del botón y/o campo** y ofrecer `Ir a la parte pendiente`. Evitar interfaces donde no hace nada al pulsar.
- Texto de estado local como `Respuesta guardada. Puedes seguir` junto al control; no introducir confirmación en nube en demo.

### 9.2 Errores de campo y notificaciones

- Error por campo vacío: mensaje concreto como `Escribe una idea para continuar` y contorno/foco accesible en campo correspondiente, no alerta genérica arriba.
- Error por orden o conexiones pendientes: `Te faltan 2 conexiones` o `Ordena todas las piezas antes de confirmar`; si es posible, resaltar las pendientes sin colorear «bien/mal» respuestas éticas.
- Toast de aviso efímero, **~5–10 s**, solo para mensajes informativos/no críticos. Los errores que bloquean continuidad **persisten hasta que se resuelven** o pueden consultarse, con `role="alert"`/`aria-live` apropiados. Nunca depender de un mensaje que desaparece antes de ser leído.
- Los tutoriales y errores usan lenguaje breve, respetuoso y no moralizante; no decir `¡Incorrecto!` ante un juicio ético abierto.

### 9.3 Ayuda progresiva estilo videojuego

- Nivel 0: instrucción clara desde el inicio con verbo concreto y ejemplo de **uso del control**, sin dar solución.
- Nivel 1: ayuda sutil tras intento fallido o botón `¿Necesitas ayuda?`: indicar primer paso operacional.
- Nivel 2: si se repiten intentos fallidos, mostrar una **señalización contextual** (resalte de un control, flecha, pequeño globo de Bit) con guía de operación.
- Nivel 3: si el estudiante sigue atascado, ofrecer un **modo guiado opcional** paso a paso, que muestra dónde pulsar y qué falta completar, sin resolver el dilema por él. Permitir omitir ayuda, cerrarla y volverla a abrir. No exigir respuestas «correctas» para avanzar si las originales no lo hacían.
- Aplicar el patrón con **estado local de interacción**, sin métricas invasivas sobre el estudiante, sin penalizar puntuación por pedir ayuda y sin reproducir audio automáticamente.
- Ayuda de interfaz con **icono gamepad**; ayuda reflexiva de Bit con **bombilla** (funciones distintas).

### 9.4 Laboratorio 4P de Misión 1 — corregir orden horizontal (captura 11)

- Las piezas usan botones `Subir` y `Bajar`: la presentación actual **horizontal** hace confuso qué significa subir/bajar, aun con números.
- Cambiar a **lista VERTICAL numerada** con cada pieza en fila clara, flechas arriba/abajo vinculadas directamente a su pieza, estados habilitado/deshabilitado en extremos, interacción por teclado/tacto y anuncio del nuevo orden a lector de pantalla.
- Conservar intactas las cuatro palabras/conceptos originales y cualquier campo donde el estudiante explica cómo usa la ruta. No imponer orden único si el criterio pedagógico original permite analizar propuestas.
- Mantener `Confirmar mi exploración` y validación de completitud original; informar cuál paso falta antes de pasar al siguiente momento.

### 9.5 Laboratorio CUIDA de Misión 2 — mapa de roles y apoyos (captura 16)

- Hacer visible un flujo secuencial: `1. Elige un personaje o rol`, `2. Selecciona una acción de apoyo`, `3. Comprueba la conexión`, `4. Explica tu idea`.
- Elegido un rol, resaltarlo y mantener una indicación de selección; al elegir apoyo, mostrar un vínculo o estado `Conexión creada`, con posibilidad de editar. Mostrar contador tipo `3 de 5 conexiones` si ese es el esquema actual; conservar reglas reales.
- Si una acción puede aplicarse a más de un rol, **no introducir exclusividad falsa**. No asignar automáticamente juicio moral a asociaciones abiertas.
- Reforzar affordance y accesibilidad: las tarjetas deben PARECER pulsables, botones de confirmación claros, foco visible, compatibilidad tacto y teclado. Tutorial contextual de Bit cuando el alumno se atasca.

### 9.6 Semáforo de apoyo / ocho tarjetas CUIDA (captura 17; observar también indicaciones)

- Progreso `Tarjeta X de 8`, acción `Siguiente tarjeta` visible y correcta, indicación cerca del contenido, posibilidad `Anterior`/revisar en los estados permitidos.
- Si el usuario pulsa `Continuar` global antes de completar las ocho, **no lanzar aviso genérico lejos**: enfocar/mostrar primera tarjeta pendiente y explicar `Completa las tarjetas; usa Siguiente tarjeta después de cada respuesta. Luego podrás continuar la misión`.
- Revisar semántica de botones secundarios, estados seleccionados y feedback por elección. El sistema debe animar a reflexionar sin imponer como única respuesta moral a situaciones abiertas.

### 9.7 Repetir auditoría de laboratorio/momento 4 en las seis misiones

- No limitarse a M1 y M2: inspeccionar **los seis momentos 4**, detectar otras tareas de ordenar, vincular, clasificar o explorar que confundan, darles controles, feedback y progresión equivalentes.
- Registrar por misión: qué se completó, qué faltaba, cómo se informa, qué ayuda ofrece Bit, qué botón es el primario y qué alternativa accesible existe.
- Conservar las actividades realmente establecidas y evitar crear mecanismos nuevos que no correspondan al objetivo pedagógico.

## 10. Pantallas de finalización y «Mi recorrido» (capturas 12 y 18)

### Finalización de misión

- Conservar insignia, mensaje de logro, productos y acceso a descarga/impresión ya existente; convertir visualmente en un cierre de videojuego un poco más memorable sin saturar.
- Acción principal **`Volver al mapa`** (no volver al portal ni a una portada distinta); conservar lo guardado. Si hay transición de logro, debe poder omitirse o durar poco.

### «Mi recorrido»

- Actualmente conserva decisiones, razonamientos y productos; **no modificar textos ni borrar campos**.
- Mejorar jerarquía visual con una **bitácora de aventura**: tarjetas por momento/misión, rótulos legibles, separadores, secuencia visual, botones consistentes `Ver/imprimir` y `Descargar`. Respetar privacidad del contenido escrito.
- Evitar extensiones en vertical que parezcan un formulario administrativo o un PDF sin maquetar. Posibilidad de expandir secciones sin perder el contenido ni accesibilidad.
- No corregir automáticamente las respuestas reales del estudiante, aunque sean textos de prueba sin sentido; la forma en que se presentan es el objeto de esta tarea.

## 11. Cierre de secciones, retorno al mapa y confirmaciones

- **Al terminar una misión o un desafío extra**, ofrecer `Volver al mapa` como acción clara y retorno real al mapa. Si ya existe y funciona correctamente, **NO cambiarlo**.
- En Desafíos, conservar recorrido y reintentos. No insertar automáticamente actividades extra dentro del flujo pedagógico si todavía no estaban ahí.
- Pestañas y modales: cerrar panel de Ajustes, popovers, tutoriales y diálogos haciendo clic/tap fuera cuando corresponda, con Escape o botón de cierre. Al cerrarse, mantener la página y el progreso. No convertir salida involuntaria en borrado.
- Si una confirmación es necesaria para `Reiniciar partida`, ofrecer `Cancelar` como opción segura, mostrar qué se borrará, y no afectar otros participantes/sesiones.

## 12. Tres variantes visuales DUA + accesibilidad de interacción

Si los modos ya existen, inspeccionarlos, **NO implementarlos de nuevo**. Si faltan opciones previstas por el proyecto, implementar de manera compatible con la configuración actual:

- **Normal**: identidad visual original, acentos vibrantes, contraste y claridad suficientes.
- **Alto contraste**: textos, botones, campos, focos y separaciones reforzadas; contenedores sólidos cuando sea útil. No limitar a oscurecer toda la interfaz indiscriminadamente.
- **Baja estimulación / contraste suave**: moderar saturación, brillos y movimiento pero conservar contraste de texto, focos y acciones. **Suave NO es bajo contraste ilegible**.

Transversal: DUA de compromiso, representación y acción/expresión, lector de pantalla, foco y orden lógico, control por teclado/tacto, labels, alternativas a drag, tamaño táctil, zoom 200 %, textos alternativos, `prefers-reduced-motion`, ausencia de autoplay, transcripción de audio, contraste verificable y ayudas no punitivas.

No recargar la pantalla con todos los paneles DUA simultáneamente: las opciones se abren bajo demanda y se recuerdan apropiadamente.

## 13. Consistencia visual de videojuego sin saturar

El resultado debe sentirse como interfaz de videojuego: jerarquía clara, iconos coherentes, tarjetas y botones con buenos estados, texto legible, propósito visible y feedback inmediato.

- Paleta y estilo acordes al proyecto, acentos cian/azul y dorado cuando ayuden. No sustituir todas las superficies por degradados intensos, no usar brillos en cada control ni efectos que dificulten lectura.
- Utilizar iconos profesionales para navegación, ayuda gamepad, impresión, descarga, candado, completado, sonido, reinicio, mapa y ajustes; textos accesibles. Nada de iconos aleatorios o artísticos de distinto grosor en el mismo menú.
- Microtransiciones breves entre pestañas, aperturas de diálogos, paso completado y salida al mapa; no bloquear controles durante animaciones largas. Transiciones reducibles con `prefers-reduced-motion`.
- Evitar una pila de bloques administrativos y grandes espacios vacíos. Agrupar acciones relacionadas, proporcionar información en el lugar donde se necesita, usar escala tipográfica y espaciados sistemáticos.
- La variación entre misiones debe surgir de la **presentación, microinteracciones, paneles, iconos, secuencia de revelación y distribución** apropiadas a cada actividad; la estructura de navegación consistente reduce la carga cognitiva.

## 14. Criterios específicos por cada una de las veinte capturas

Usa **ESTA lista como contrato de revisión**, en conjunto con `03_REFERENCIA_Y_QA/MATRIZ_20_CAPTURAS.csv`:

01. **Mapa central:** menú con estado activo sin subrayado, nuevo orden, logo/título mayores, HUD compacto y narración arriba.
02. **Desafíos:** usar su claridad como referencia para nueva pestaña Misiones, sin rehacer Desafíos si ya funciona.
03. **Inferior del mapa:** trasladar narración arriba; sustituir avisos y enlaces dispersos por ayuda de Bit + mini-menú compacto.
04. **Ayuda colapsada:** cambiar enlace `¿Cómo se juega aquí?` por botón gamepad reabrible.
05. **Pantalla completa:** usar icono profesional sin texto extenso; no reutilizar imagen de referencia con derechos/marca.
06. **Aviso bloqueada:** mostrar aviso sobre mapa, cierre y vida ~5–10 s cuando sea informativo; clic repetible.
07. **M1 entrada:** reequilibrar introducción, texto, ilustración y CTA.
08. **M1 tutorial:** ayuda de controles distinguible de pista de Bit, sin franja invasiva.
09. **M1 dilema extendido:** quitar gran espacio muerto vertical al expandir contenido.
10. **M1 decisión:** conservar lo que ya se equilibra; pulir coherencia y claridad sin cambio innecesario.
11. **M1 laboratorio:** tarjetas de la ruta 4P ordenadas en lista vertical real; subir/bajar claros.
12. **Mi recorrido:** bitácora visual, respuestas intactas, impresión y privacidad.
13. **M2 entrada:** diferenciar apertura de territorio, reequilibrar contenido.
14. **M2 dilema:** solucionar columna vacía al revelar consecuencia larga.
15. **M2 decisión:** conservar la estructura útil, mejorar controles visuales solo donde aporte.
16. **M2 laboratorio:** roles y apoyos con selección, conexión y progreso claros; tutorial contextual.
17. **M2 tarjetas:** navegación `Siguiente tarjeta`, ocho pasos, validación local y no competir con `Continuar`.
18. **M2 cierre:** conservar contenido y CTA al mapa, pulir celebración.
19. **M3 dilema:** probar sin desplegar y desplegado, corregir desequilibrio; extrapolar corrección a M4–M6.
20. **Iconos de menú:** seleccionar biblioteca profesional uniforme; no copiar gráfico ajeno.

Cada referencia se inspecciona en su número original; si el estado actual ya superó la captura, **se verifica y se marca como YA CUMPLE, sin rehacer**.

## 15. Estrategia de implementación SIN duplicaciones ni regresiones

### Bloque A — Línea base y matriz de cumplimiento

Revisar capturas, componentes y funcionamiento existente. Crear `docs/guardianes-digitales/QA_UIUX_20_CAPTURAS.md` (o actualizar documento equivalente) con estado por captura, componente/archivo real y acción necesaria. Mantener una lista breve de errores P0 y mejoras P1/P2.

### Bloque B — Navegación y Mapa

Corregir primero orden de menú, iconos, pestaña activa, fullscreen compacto, volver con navegador, ruta Misiones, mapa/estados/popovers repetibles, HUD, voz y ayudas de Bit, mini-menú y aviso de bloqueadas. No refactorizar componentes completos si basta corregir props/estilos/estado.

### Bloque C — Misiones e imprimibles

Nueva pestaña 6 tarjetas, CTA/estado/diálogo común con mapa, impresión por misión y ZIP general con control de acceso y pruebas de descargas reales.

### Bloque D — Experiencia de momentos y laboratorios

Diseño fluido y responsive de los siete momentos, revelar contenidos largos sin huecos, jerarquía CTA, tutorial progresivo y mensajes específicos. Laboratorio 4P vertical, CUIDA roles y tarjetas, auditoría de los seis momentos 4, revisión de pantallas equilibradas para conservarlas.

### Bloque E — Resultados, accesibilidad y pulido

`Mi recorrido`, cierre, tres variantes visuales DUA, foco, ratón, tacto, teclado, tipografía, iconografía y microtransiciones pertinentes. Conservar guardado, puntos/ranking, demo, sesiones reales y medios.

### Bloque F — QA de flujos completos y revisión visual

Probar los 42 momentos sin perder datos y las rutas principales. Verificar escritorio/tablet/móvil, temas DUA, expansión de narraciones, errores, cierre de popovers y botonera. Corregir regresiones y documentar qué no pudo verificarse.

**Prioridad ante límites de ejecución:** entregar mejoras funcionales y testadas por bloques, con estado reproducible; no responder con solo un roadmap ni prometer trabajos asíncronos. Si la ejecución es limitada, documentar exactamente qué falta en repositorio y continuar la próxima iteración desde el punto real.

## 16. Pruebas y escenarios obligatorios

Ejecuta como mínimo lo que sea viable en el entorno REAL y registra **PASÓ / FALLÓ / NO COMPROBADO**, con evidencia:

- [ ] Las seis misiones y sus siete momentos siguen íntegros y sin nuevos contenidos obligatorios.
- [ ] `Mapa > Misiones > Desafíos > Ajustes > fullscreen-icon` en ese orden; active tab se resalta sin subrayado.
- [ ] Nueva pestaña Misiones muestra seis estados correctos; botones abrir/continuar/volver a explorar nunca duplican participantes o borran progreso.
- [ ] Cada misión permite impresión real acorde a permisos; el ZIP de las seis sesiones descarga archivos válidos, no placeholders.
- [ ] Botón Atrás desde M1/M2/M3/etc. vuelve al historial OVA/mapa cuando corresponde; no salta inesperadamente al portal, sin atrapar al usuario.
- [ ] Popup misión bloqueada se reabre al hacer clic/tap **3 veces seguidas el mismo pin**, cerrándolo entre intentos, en PC y móvil.
- [ ] Diálogo de misión habilitada abre y cierra de forma repetible; click-outside, Escape, foco y tacto correctamente implementados.
- [ ] Estado completada se señala con check+texto; bloqueada con candado+texto; en curso y disponible visibles.
- [ ] Aviso de bloqueo aparece por arriba de mapa, cierra y autooculta en ~5–10 s; mensaje no crítico recuperable.
- [ ] HUD izquierda `✦ N Puntos de desafío`; derecha `Demo — Guardado local` en demo y estado real veraz en sesiones.
- [ ] Narración aparece debajo del título, arriba del mapa; no autoplay; selección se conserva.
- [ ] Ayuda `¿Cómo se juega aquí?` queda como botón gamepad reabrible, no enlace plano. Distinta del botón de pista de Bit.
- [ ] Pie del mapa en orden: Forma de juego, Reiniciar partida, Volver al portal, controles compactos y funcionales.
- [ ] Fullscreen pide gesto, muestra icono adecuado, sale correctamente con Esc y no rompe el mapa ni navegación.
- [ ] En intro/dilema expandido desktop y tablet NO aparece enorme columna vacía; contenido no se corta en móvil.
- [ ] M1 4P orden vertical con botones arriba/abajo operables, números correctos y razonamiento guardado.
- [ ] M2 roles/apoyos muestra acciones/conexiones de manera comprensible y permite corregir selección.
- [ ] M2 ocho tarjetas presentan progreso y una acción primaria contextual; errores asociados al control que falta.
- [ ] Laboratorio/momento 4 revisado en cada una de las seis misiones; ayudas progresivas sin respuestas adelantadas.
- [ ] Cierre de misión/extra vuelve al mapa; reapertura de misiones completadas sin perder respuestas.
- [ ] `Mi recorrido` conserva literalmente decisiones y textos, muestra mejor jerarquía y opciones de impresión reales.
- [ ] Contrastes de texto/control y foco verificados para normal, alto contraste y baja estimulación, sin sacrificar legibilidad.
- [ ] Pruebas de mouse/touch/teclado, tamaños **1440×900, 1366×768, 1024×768, 768×1024, 390×844**, y zoom 200 % o equivalentes razonables.
- [ ] Puntos, demo, ranking docente, guardados y recuperación no regresan por cambios de UI; no filtración de datos.
- [ ] `lint`, `typecheck`, `test`, `build` y pruebas E2E/screenshot si existen, con comandos y resultados reales.

### Casos especiales de error

- Tap repetido en mismo pin bloqueado con cierre/autoocultado.
- Click fuera de Ajustes luego de abrir un desplegable interno: no cierra accidentalmente durante una selección.
- Abrir muchas veces tutorial Bit, cerrar con Escape, devolver foco y no duplicar listeners.
- Responder tarjeta 7/8, cerrar pestaña, volver y que tarjeta 7 quede guardada localmente.
- Intentar avanzar sin completar campo: marca y mensaje junto al campo; foco o enlace a sección pendiente; no salto al portal.
- Abrir una consecuencia larga en móvil: scroll adecuado y CTA sin solaparse.
- Reabrir misión completada: no sobrescribir puntuación ni checkpoint de misión sin acción explícita.
- Usar `Back`/`Forward` mientras una transición está en curso: sin estado inconsistente.
- Entrar al juego por deep link: ruta estable, sin pantalla vacía.

## 17. Documentación de entrega en el repositorio

Crear o actualizar documentación existente (sin duplicar archivos por versión innecesariamente):

1. **Matriz de 20 capturas:** estado inicial, cambio realizado o razón para conservar, archivo del repo, evidencia y QA posterior.
2. **Mapa de flujo / navegación:** Mapa, Misiones, Desafíos, Ajustes, misión/momento, `Mi recorrido`, impresión, volver con browser y fullscreen.
3. **Cambios de laboratorio/momento 4 por misión:** antes/después de controles/ayudas, pedagogía intacta, DUA.
4. **Registro de diseño y accesibilidad:** iconos elegidos, tokens/patrones visuales, 3 modos, riesgos y mejoras en responsive.
5. **Informe de tests:** capturas comparativas y estados en los 5 tamaños, comandos reales, regresiones pendientes.

No hagas nuevos documentos extensos si ya hay un informe adecuado: actualízalo con lo requerido.

## 18. Formato de tu respuesta tras implementar

Responder **en español**, con:

- **Diagnóstico REAL**: qué indicaciones ya cumplía el OVA y cuáles no, por números de captura.
- **Cambios realmente efectuados**: rutas/archivos modificados, componentes existentes reutilizados y detalles técnicos relevantes.
- **Resultado por pantalla**: Mapa, Misiones, Desafíos, Ajustes, intro/dilemas/laboratorios, `Mi recorrido`, cierre.
- **Pruebas**: comandos ejecutados, dispositivos/tamaños probados, resultados textuales y capturas/comparaciones si existen.
- **Regresiones**: progreso, puntuación, modos, Firebase, privacidad, impresión, voces y estado de sesión.
- **Pendientes**: únicamente problemas verificables y pasos concretos para reproducirlos.

**REGLA FINAL:** no quiero una web que sólo *se parece* a un juego por tener colores: quiero que la experiencia sea **más clara, atractiva e intuitiva como videojuego**, especialmente para niños. Pero si una función ya está bien construida, no la rehagas. **Audita, conserva, corrige, mejora, prueba y documenta.**
