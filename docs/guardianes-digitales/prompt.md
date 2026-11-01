# PROMPT MAESTRO PARA CODEX
## GUARDIANES DIGITALES: CADA DECISIÓN CUENTA
### Integración completa de las fases 00–06, recursos visuales, audios, mecánicas, Firebase y construcción integral del OVA/videojuego

Actúa como un **equipo especializado en desarrollo de videojuegos educativos, ingeniería de software, diseño UX/UI, pedagogía digital, gamificación, accesibilidad DUA, Firebase y evaluación formativa**.

Vas a continuar el desarrollo de una aplicación educativa que YA EXISTE en este repositorio.

Tu trabajo consiste en convertir todos los materiales que hemos preparado en un **OVA/videojuego moderno, interactivo, visualmente atractivo, funcional, accesible y pedagógicamente sólido**, destinado a estudiantes de grado quinto.

**No quiero que te limites a extraer archivos o mostrar imágenes. Quiero que avances realmente en la construcción del juego, sus interfaces, mecánicas, componentes, actividades, navegación, decisiones, consecuencias, persistencia de resultados, recursos docentes y experiencia completa.**

Trabaja sobre la arquitectura existente y aprovecha todo lo que ya se ha programado.

---

# 1. CONTEXTO GENERAL DEL PROYECTO

**Nombre del videojuego:**

Guardianes Digitales: cada decisión cuenta.

**Universo narrativo:**

Ciudad Conecta.

Es una ciudad ficticia, tecnológica, colorida y organizada en seis territorios conectados. El estudiante avanza por ellos, participa en historias, analiza situaciones digitales, toma decisiones, observa consecuencias, escucha perspectivas y construye aprendizajes sobre ética, convivencia y ciudadanía digital.

El proyecto está relacionado con una investigación de la Maestría en Pedagogía para la Era Digital de la Universidad Libre, titulada:

**Estrategias pedagógicas para fortalecer la ética y la ciudadanía digital en estudiantes de quinto grado.**

El OVA constituye la intervención educativa. No debe confundirse con los instrumentos de investigación.

Los propósitos principales son fortalecer:

- La ciudadanía digital responsable.
- El razonamiento ético-convivencial.
- El respeto y la empatía en entornos digitales.
- La privacidad y la protección de datos.
- La verificación de información.
- La toma de decisiones reflexivas.
- El autocontrol y la resolución de conflictos.
- La comprensión de las consecuencias de las acciones digitales.

No conviertas el juego en un examen tradicional ni en una secuencia de diapositivas.

Debe sentirse como una aventura interactiva auténtica, en la que las decisiones del estudiante tengan relevancia narrativa y pedagógica.

---

# 2. UBICACIÓN DE LOS PAQUETES

Todos los paquetes están en:

`docs/guardianes-digitales/`

En esa carpeta encontrarás ocho archivos ZIP, correspondientes a:

1. `Guardianes_Fase00_LISTO_PARA_CODEX.zip`
2. `Guardianes_Digitales_Fase01_CODEX_LIGERO.zip`
3. `Guardianes_Digitales_Fase02_CODEX_LIGERO.zip`
4. `Guardianes_Digitales_Fase03_CODEX_LIGERO.zip`
5. `Guardianes_Digitales_Fase04_CODEX_LIGERO.zip`
6. `Guardianes_Digitales_Fase05_CODEX_LIGERO.zip`
7. `Guardianes_Digitales_Fase06_CODEX_LIGERO.zip`
8. `GUARDIANES_DIGITALES_AUDIO_30_MP3_DEFINITIVOS_CODEX_V11.zip`

Localiza los nombres reales antes de trabajar. Algunos pueden presentar pequeñas diferencias en su nombre, mayúsculas o sufijos.

No supongas que los ZIP ya están descomprimidos.

Si alguna carpeta está sincronizada con OneDrive o almacenamiento similar, verifica que los archivos estén descargados y sean legibles antes de procesarlos.

**No borres, reemplaces ni modifiques los ZIP originales.**

---

# 3. FORMA DE TRABAJO OBLIGATORIA

Quiero que trabajes autónomamente, siguiendo este procedimiento para cada paquete:

1. Localizar el ZIP.
2. Comprobar que pueda abrirse.
3. Revisar su estructura interna y validar las rutas de extracción.
4. Descomprimirlo en un directorio temporal de integración.
5. Localizar y leer `LEEME_PRIMERO.md`.
6. Leer la instrucción específica para Codex que incluye el paquete.
7. Leer auditorías, manifiestos, guiones y reglas de continuidad.
8. Identificar todos los recursos disponibles.
9. Compararlos con el código y los recursos existentes.
10. Planificar su integración sin sobrescribir trabajo funcional innecesariamente.
11. Copiar únicamente los recursos apropiados a sus rutas de destino.
12. Implementar la interfaz, la narrativa, las interacciones y la lógica correspondientes.
13. Integrar Firebase y el progreso de la misión.
14. Verificar las rutas, identificadores, comportamiento y accesibilidad.
15. Ejecutar pruebas y corregir errores.
16. Documentar los cambios.
17. Continuar automáticamente con la siguiente fase.

**No te detengas después de descomprimir un paquete.**

**No me preguntes si debes continuar con la siguiente misión. Esta instrucción autoriza la integración de los ocho paquetes en el entorno de desarrollo.**

Las antiguas instrucciones que pedían esperar aprobación entre fases corresponden al proceso anterior de producción artística. Los paquetes ya fueron preparados y ahora te autorizo a integrarlos en el juego para revisión.

Esto no significa que debas declarar aprobada la versión final ni publicarla automáticamente. La aprobación definitiva será posterior a mi revisión del videojuego.

Si encuentras un bloqueo real, documenta el problema, preserva el código funcional y continúa con las tareas independientes que puedas completar.

---

# 4. PRIMERA ACCIÓN: AUDITAR EL REPOSITORIO

Antes de modificar archivos:

- Inspecciona la estructura completa del proyecto.
- Lee `README.md`, `package.json`, la configuración del framework, el sistema de rutas, las variables de entorno de ejemplo y la configuración de Firebase.
- Identifica los componentes existentes del OVA.
- Revisa cómo funciona la autenticación docente.
- Comprueba qué datos se guardan actualmente.
- Examina las interfaces y actividades existentes.
- Comprueba qué partes del videojuego funcionan y cuáles están incompletas.
- Ejecuta `git status` y conserva cualquier modificación no confirmada.
- Identifica los comandos de compilación, pruebas y lint.
- Localiza cualquier documentación previa relacionada con la investigación y la unidad didáctica.

**No crees una segunda aplicación dentro del repositorio.**

Si la aplicación ya utiliza React, Next.js, TypeScript, Firebase u otras tecnologías, continúa sobre ellas.

No migres de framework por preferencia personal.

No reemplaces integraciones existentes que ya funcionan.

Si necesitas modificar arquitectura, realiza refactorizaciones graduales y justificadas.

Crea un registro de integración en:

`docs/guardianes-digitales/INTEGRACION_GENERAL/`

Este registro debe permitir conocer qué se ha integrado, qué permanece pendiente, qué pruebas se ejecutaron y qué decisiones arquitectónicas adoptaste.

---

# 5. FASE 00 — CONSTRUCCIÓN DEL UNIVERSO Y LA BASE DEL JUEGO

Comienza obligatoriamente con:

`Guardianes_Fase00_LISTO_PARA_CODEX.zip`

Al extraerlo, localiza el directorio:

`GUARDIANES_DIGITALES_FASE_00_PREMISIONES_V2/`

Lee su instrucción:

`06_INSTRUCCIONES_CODEX/PROMPT_PARA_CODEX_FASE_00.md`

También lee:

- La guía inicial.
- La biblia visual y de personajes.
- Las reglas de continuidad y nombres.
- El mapa narrativo de los seis territorios.
- El contrato pedagógico V5.
- El manifiesto original de 132 recursos.
- El registro de 18 recursos globales.
- Las reglas DUA.
- Los seis guiones originales.

Respeta la distinción entre recursos finales, recursos de apoyo y referencias que no deben instalarse automáticamente.

### Construcción del mundo

Utiliza los recursos oficiales:

- `global_logo`
- `global_mapa`
- `global_mascota`
- `global_personajes`

Prepara sus rutas definitivas en la aplicación y configura el manifiesto de recursos.

El mapa debe funcionar como un centro de navegación interactivo de Ciudad Conecta, no simplemente como una imagen estática.

Implementa, según las capacidades y diseño del proyecto:

- Pantalla de bienvenida.
- Presentación de Ciudad Conecta.
- Selección de voz y accesibilidad.
- Inicio o continuación de partida.
- Mapa interactivo con seis territorios.
- Indicadores de progreso.
- Acceso a misiones disponibles.
- Estados de misión pendiente, en curso y completada.
- Transiciones visuales moderadas.
- Acceso a recursos docentes cuando corresponda.

Los cuatro elementos globales constituyen el arte maestro. No utilices infografías descartadas como pantallas del videojuego ni recortes de referencia como sprites definitivos.

### Personajes oficiales

Los seis protagonistas definitivos son:

- Luna.
- Tomás.
- Samuel.
- Mariana.
- Iris.
- Zoe.

El asistente es **Bit**, un robot amistoso con identidad visual propia.

Conserva los rasgos establecidos en el arte maestro.

Los cambios de nombres realizados durante la producción fueron:

- Valentina → Luna.
- Sofía → Iris.
- Valeria → Zoe.

Los nombres definitivos deben utilizarse en la experiencia jugable. Conserva intactos los documentos originales de investigación y las referencias históricas V5.

Samuel debe ser visualmente consistente entre las misiones 2 y 5.

Los personajes secundarios también deben conservar su identidad. No confundas a Daniel con Tomás ni a los personajes del Observatorio con los protagonistas.

Bit será un acompañante que orienta y ayuda a comprender instrucciones, pero no debe decidir por el estudiante.

---

# 6. SISTEMA GENERAL DE JUGABILIDAD

Antes de integrar las misiones, prepara o mejora el motor de juego existente.

Debe tener una arquitectura reutilizable para no programar seis juegos completamente separados.

Diseña componentes comunes para:

- Presentación de territorio.
- Narración contextual.
- Introducción del dilema.
- Diálogos y perspectivas.
- Decisión inicial.
- Consecuencias condicionales.
- Actividades y minijuegos.
- Pistas y ayudas.
- Reflexión.
- Nueva decisión cuando corresponda.
- Producto o resultado de la misión.
- Cierre, progreso y regreso al mapa.

Cada misión conserva los **siete momentos pedagógicos del guion V5**, con una duración de referencia de 60 minutos por sesión:

5 + 8 + 5 + 12 + 15 + 10 + 5 minutos.

Estos tiempos son orientativos, no límites rígidos que expulsen al estudiante.

El motor debe permitir al estudiante avanzar a su ritmo, guardar progreso, salir y continuar posteriormente.

Utiliza componentes reutilizables y configuraciones narrativas basadas en datos, siempre respetando los identificadores y las ramas originales.

No reduzcas las experiencias a preguntas de selección múltiple convencionales.

Las actividades deben incluir interacción significativa, exploración, comparación, organización de información y argumentación.

### Decisiones y consecuencias

- Mantén exactamente las opciones e identificadores del guion original de cada misión.
- No inventes nuevas consecuencias que modifiquen la historia.
- La consecuencia debe mostrarse únicamente después de la decisión correspondiente.
- No anticipes al estudiante cuál es la respuesta supuestamente correcta.
- No apliques una calificación moral automática.
- Las decisiones pueden revisarse cuando la actividad lo permita.
- Conserva la diferencia entre decisión inicial, reflexión y decisión final.

Los resultados deben fomentar el pensamiento crítico y la comprensión de consecuencias, no la obediencia mecánica.

---

# 7. INTEGRACIÓN DE LAS MISIONES 01 A 06

Trabaja secuencialmente: termina la integración funcional de una misión, ejecútale las pruebas posibles y luego continúa con la siguiente.

Cada ZIP contiene imágenes y documentos con rutas internas específicas. Lee sus instrucciones antes de copiar archivos.

No copies literalmente carpetas como `01_RECURSOS_PARA_CODEX` dentro de la carpeta pública: copia su contenido de `public/` al `public/` real de la aplicación.

Los recursos visuales deben quedar, si la arquitectura existente lo permite, bajo:

`public/ova/assets/s01/`

Y sucesivamente hasta `s06`.

Si el proyecto ya tiene otro sistema de recursos, adapta el mapeo sin romper identificadores.

## MISIÓN 01 — GALERÍA DEL RESPETO

ZIP:

`Guardianes_Digitales_Fase01_CODEX_LIGERO.zip`

Instrucción:

`04_INSTRUCCIONES_CODEX/PROMPT_CODEX_FASE01_INTEGRAL.md`

Ruta pedagógica:

**4P**

Integra la historia de Luna y Tomás, la fotografía tomada durante el ensayo y el problema del consentimiento para compartir una imagen.

Implementa el dilema, las cuatro opciones originales, sus consecuencias y la actividad de reflexión.

Presta especial atención a las imágenes de consecuencias: existen variantes que deben mostrarse según la rama correspondiente.

No sugieras una reconciliación que la decisión tomada no justifica.

Esta misión debe establecer el estándar visual, funcional y pedagógico para las siguientes.

## MISIÓN 02 — PLAZA DE LAS VOCES

ZIP:

`Guardianes_Digitales_Fase02_CODEX_LIGERO.zip`

Instrucción:

`04_INSTRUCCIONES_CODEX/PROMPT_CODEX_FASE02_INTEGRAL.md`

Ruta:

**CUIDA**

Integra la historia de Samuel, Daniel y Mariana.

Desarrolla las mecánicas relacionadas con el cuidado digital, la reacción ante las burlas, las personas observadoras, la solicitud de apoyo y la convivencia.

Mantén la integridad visual y narrativa de Samuel.

Utiliza las expresiones y retratos auxiliares previstos.

Las actividades deben permitir analizar diversas formas de intervenir de manera segura.

## MISIÓN 03 — OBSERVATORIO DE PISTAS

ZIP:

`Guardianes_Digitales_Fase03_CODEX_LIGERO.zip`

Instrucción:

`04_INSTRUCCIONES_CODEX/PROMPT_CODEX_FASE03_INTEGRAL.md`

Ruta:

**PAUSA**

Integra la historia del mensaje aparentemente urgente y las dudas sobre su autenticidad.

Desarrolla las actividades de verificación de información según el guion.

Implementa elementos interactivos para observar pistas, examinar fuentes y contrastar información.

Incluye la posibilidad de identificar señales de manipulación y reflexionar sobre contenidos generados o modificados mediante inteligencia artificial.

No conviertas una imagen aparentemente oficial en prueba suficiente de autenticidad.

## MISIÓN 04 — FORTALEZA DE LOS DATOS

ZIP:

`Guardianes_Digitales_Fase04_CODEX_LIGERO.zip`

Instrucción:

`04_INSTRUCCIONES_CODEX/PROMPT_CODEX_FASE04_INTEGRAL.md`

Ruta:

**ALERTA**

Integra la historia de Iris y la cuenta ficticia JugadorExperto.

Construye las interacciones sobre privacidad, desconocidos en línea, solicitudes de información personal y búsqueda de apoyo seguro.

No presentes una identidad real o una apariencia física como si se conociera al responsable de la cuenta.

La actividad debe enseñar a reconocer señales de riesgo sin culpabilizar al estudiante.

No solicites información privada real durante el juego.

## MISIÓN 05 — PUENTE DEL ENCUENTRO

ZIP:

`Guardianes_Digitales_Fase05_CODEX_LIGERO.zip`

Instrucción:

`04_INSTRUCCIONES_CODEX/PROMPT_CODEX_FASE05_INTEGRAL.md`

Ruta:

**PUENTE**

Integra la historia del conflicto entre Zoe y Samuel.

Desarrolla una experiencia de análisis de emociones, convivencia, reparación, diálogo, límites personales y mediación.

Las consecuencias deben corresponder exactamente a las decisiones del guion.

No fuerces el perdón ni la reconciliación.

La reflexión debe permitir comprender el daño y explorar respuestas responsables, sin imponer una solución única.

## MISIÓN 06 — CONSEJO DE LA CIUDAD

ZIP:

`Guardianes_Digitales_Fase06_CODEX_LIGERO.zip`

Instrucción:

`04_INSTRUCCIONES_CODEX/PROMPT_CODEX_FASE06_INTEGRAL.md`

Ruta:

**DECIDE**

Es el cierre de toda la aventura.

Integra el festival de Ciudad Conecta, la participación de los protagonistas y el Consejo Digital.

Presenta los cinco problemas originales:

- Fotografía compartida sin permiso.
- Burla digital.
- Enlace sospechoso.
- Rumor no verificado.
- Conflicto entre integrantes del equipo.

El estudiante debe analizar prioridades, escuchar perspectivas y construir acuerdos.

**Importante: el guion contiene cinco situaciones y cuatro opciones principales de decisión. No inventes una quinta opción ni cinco ramas independientes.**

Desarrolla un tablero de priorización atractivo, funcional y accesible.

El producto final debe ser una **carta de convivencia digital construida por el estudiante**, editable, revisable y preparada para guardarse o imprimirse según lo permita la aplicación.

No pongas acuerdos predeterminados como si fueran las respuestas del estudiante.

Conserva la identidad de los seis protagonistas y Bit.

La composición artística de la asamblea tiene una observación de revisión visual: intégrala como recurso del paquete sin declararla artísticamente perfecta. Registra la observación para la revisión docente posterior.

---

# 8. EXPERIENCIA VISUAL Y DISEÑO UX/UI

Quiero un videojuego educativo con una apariencia moderna, profesional y atractiva para estudiantes de aproximadamente 10 a 12 años.

Debe parecer un juego de aventura e interacción, no una página administrativa o presentación de PowerPoint.

### Dirección visual

Utiliza la identidad ya establecida:

- Ilustración tipo cómic y videojuego moderno.
- Escenarios coloridos y tecnológicamente sugerentes.
- Ciudad Conecta como un mundo visual coherente.
- Personajes expresivos y consistentes.
- Interfaces limpias y legibles.
- Controles claros y atractivos.
- Animaciones moderadas y significativas.
- Excelente presentación en escritorio, tabletas y móviles.

No añadas decoración excesiva, barras de información innecesarias ni efectos que distraigan del dilema.

Respeta las ilustraciones originales y evita deformarlas.

### Experiencia interactiva

Mejora especialmente:

- La pantalla inicial.
- El mapa de misiones.
- Las transiciones entre etapas.
- El diseño de las tarjetas de decisión.
- Los diálogos y las perspectivas.
- El sistema de pistas.
- Las actividades manipulativas.
- Los minijuegos.
- El progreso.
- Los cierres de misión.
- La presentación de la carta final.

Incorpora indicadores visuales y animaciones de respuesta cuando aporten claridad.

No muestres varias pantallas narrativas, ayudas y opciones simultáneamente.

Cada escena debe dirigir la atención hacia una actividad concreta.

### Gamificación

Aprovecha los recursos de insignias, rutas, logros y avance previstos en el contrato, cuando corresponda.

Las recompensas pueden reconocer participación, exploración y finalización.

No premies ciegamente la selección de una respuesta moral determinada.

No introduzcas rankings públicos de estudiantes ni mecanismos competitivos que expongan decisiones personales.

---

# 9. ACCESIBILIDAD Y DISEÑO UNIVERSAL PARA EL APRENDIZAJE

Implementa realmente las reglas DUA del paquete V5.

Como mínimo:

- Navegación completa por teclado.
- Foco visible.
- Etiquetas accesibles.
- Textos alternativos para imágenes significativas.
- Transcripciones.
- Lectura apoyada.
- Contraste suficiente.
- Diseño responsive.
- Respeto por movimiento reducido.
- Actividades alternativas al arrastre.
- Botones suficientemente grandes.
- Instrucciones comprensibles.
- Ayudas opcionales bajo demanda.
- Modo individual y grupal según los guiones.
- Materiales equivalentes imprimibles.

Las decisiones deben seguir siendo posibles aun cuando un estudiante no quiera escuchar narraciones.

Si falla una imagen, un sonido o la conexión, no debe bloquearse toda la misión.

Las actividades imprimibles deben ser realmente utilizables, no botones que simulen descargar documentos inexistentes.

---

# 10. FIREBASE, PROGRESO Y CONFIGURACIÓN DOCENTE

Inspecciona primero la implementación actual de Firebase.

Aprovecha sus servicios, configuración, reglas y colecciones existentes.

No crees un segundo proyecto Firebase ni una estructura paralela de persistencia sin justificación.

### Configuración de identidad

El docente autenticado debe poder decidir cómo se identifica el alumnado al iniciar una partida:

**Modalidad CON NOMBRE**

El estudiante introduce su nombre al comenzar el OVA. El juego puede asociarlo a su progreso educativo conforme a la configuración del docente.

**Modalidad ANÓNIMA**

El estudiante participa sin escribir un nombre. Utiliza un identificador aleatorio para conservar el progreso según las reglas establecidas.

Las modalidades deben ser excluyentes para la sesión, conforme a la configuración docente.

El identificador interno del participante no debe depender de su nombre.

No muestres nombres de estudiantes en clasificaciones públicas, errores, registros de consola, enlaces compartidos o impresiones que no los requieran.

Respeta los controles de seguridad y el acceso limitado del docente a los resultados.

### Información del juego

Cuando sea pertinente, guarda:

- Identificador de participante.
- Identificador de sesión o partida.
- Configuración de identidad.
- Misión actual.
- Momento actual.
- Estado de progreso.
- Decisiones iniciales.
- Consecuencias consultadas.
- Decisiones finales.
- Justificaciones.
- Respuestas formativas.
- Ayudas utilizadas.
- Actividades completadas.
- Productos construidos.
- Fecha y hora.
- Versión de guion y recursos.

No guardes datos personales innecesarios.

No recopiles fotografías, chats reales ni información privada de los estudiantes.

### Panel docente

Conserva o desarrolla progresivamente un panel de seguimiento que permita observar el avance de la unidad.

Debe mostrar información pedagógicamente útil: misiones completadas, participación, dificultades y productos.

Diferencia los indicadores formativos de las calificaciones académicas.

No presentes las decisiones éticas como diagnósticos psicológicos ni como juicios definitivos sobre el estudiante.

### Separación de investigación

Este videojuego se relaciona con una investigación que utiliza pretest y postest, pero **los registros del OVA deben mantenerse separados de los instrumentos de investigación**.

No modifiques ni incorpores automáticamente los instrumentos pretest/postest dentro del juego.

No crees cruces automáticos de identidad entre las bases del videojuego y las evaluaciones de investigación.

No alteres las dimensiones, indicadores, objetivos o metodología de la tesis.

---

# 11. PAQUETE FINAL — INTEGRACIÓN DE LOS AUDIOS

Solamente después de completar las fases 00–06, procesa el ZIP de audio:

`GUARDIANES_DIGITALES_AUDIO_30_MP3_DEFINITIVOS_CODEX_V11.zip`

Descomprímelo y lee:

`LEEME_PRIMERO.md`

Después consulta:

`06_INSTRUCCIONES_CODEX/PROMPT_CODEX_INTEGRACION_AUDIO_30_MP3_V11.md`

También revisa el manifiesto de audio, el informe técnico, las transcripciones y los guiones originales.

Este paquete contiene **30 MP3 reales**:

- 24 clips individuales.
- 6 narraciones largas de respaldo.

### Integración física

Ubica los 24 clips individuales en los directorios definitivos correspondientes, preferiblemente:

`public/ova/assets/s01/`

hasta:

`public/ova/assets/s06/`

No coloques en la carpeta pública de producción las seis narraciones largas que mezclan varias misiones.

Conserva esos originales como respaldo documental.

Valida los archivos antes de copiarlos y verifica sus hashes cuando sea posible.

No vuelvas a generar voces con ElevenLabs.

No recodifiques ni modifiques los MP3 sin una necesidad técnica comprobada.

### Voces

Tenemos dos narraciones:

**Masculina:** Jhonatan.

**Femenina:** Pilar Durán.

Los archivos usan el patrón:

`s01_intro_audio_masculina.mp3`

`s01_intro_audio_femenina.mp3`

Y así sucesivamente para los relatos y las demás misiones.

### Elección al comenzar

Antes de iniciar la primera misión, el estudiante debe elegir:

- Voz masculina.
- Voz femenina.
- Lectura sin audio.

La elección no depende del género del estudiante.

Explica que podrá cambiar la voz al terminar una misión y regresar al mapa.

### Bloqueo durante la misión

Cuando inicia un nivel, guarda una copia persistente de su preferencia de voz.

Durante la misión activa no podrá cambiarla.

Este bloqueo debe mantenerse incluso si:

- Recarga la página.
- Cierra el navegador.
- Regresa más tarde.
- Navega directamente a una ruta interna.

Cuando complete la misión y regrese al mapa, podrá conservar o modificar su voz para la siguiente.

La preferencia y el bloqueo deben persistir de forma coherente con Firebase y la arquitectura existente.

### Reproductor

Desarrolla o mejora un reproductor de narración que ofrezca:

- Reproducir.
- Pausar.
- Reiniciar.
- Control de volumen.
- Visualización del texto o transcripción.
- Indicadores accesibles de reproducción.
- Gestión de errores y archivos ausentes.

No reproduzcas audios automáticamente al cargar la pantalla.

Detén la reproducción cuando el estudiante abandone el momento narrativo.

Evita reproducciones simultáneas o duplicadas después de restaurar el estado.

La narración `sXX_intro_audio` debe utilizarse en la apertura; `sXX_case_audio` debe acompañar el dilema correspondiente.

No mezcles audios de distintas misiones.

La opción de lectura sin audio debe ofrecer toda la experiencia pedagógica.

La bienvenida general todavía no dispone de dos archivos MP3 definitivos; presenta una bienvenida textual accesible y deja preparado un espacio para integrar sus voces posteriormente, sin inventar archivos.

---

# 12. ACTIVIDADES, MINIJUEGOS Y RECURSOS PENDIENTES

El manifiesto original contempla **132 recursos**:

18 globales y 19 por cada una de las seis misiones.

No todos corresponden a imágenes o audios físicos. Muchos deben construirse como componentes, actividades, fichas, ayudas, recursos docentes o sistemas interactivos.

Debes comprender esta distinción.

Revisa el manifiesto y clasifica cada identificador como:

- Recurso proporcionado e integrado.
- Recurso existente y reutilizado.
- Recurso que debe implementarse.
- Recurso pendiente de contenido o revisión.
- Recurso que no corresponde integrar todavía.

Construye los recursos de software que correspondan a Codex y que no estén presentes, siguiendo los guiones V5.

No inventes archivos vacíos ni marques un identificador como completado por el solo hecho de existir en un JSON.

Quiero actividades verdaderas y funcionales.

Por ejemplo, cuando el guion establezca clasificación, priorización, comparación, interpretación o construcción de acuerdos, desarrolla la interacción necesaria para que el estudiante pueda realizarla realmente.

Evita que los botones sean meramente decorativos.

---

# 13. RECURSOS DOCENTES E IMPRIMIBLES

Los guiones contemplan apoyos para el docente, materiales imprimibles y alternativas no digitales.

Construye o integra los recursos correspondientes según su contrato.

Como mínimo, revisa:

- Fichas de trabajo.
- Tarjetas.
- Transcripciones.
- Lecturas apoyadas.
- Orientaciones docentes.
- Actividades equivalentes sin interacción digital.
- Rúbricas formativas originales.
- Productos finales de las misiones.

Debe existir una relación clara entre cada recurso, la misión y el momento pedagógico al que pertenece.

Los imprimibles deben permitir trabajar la misma experiencia sin depender de conexión o reproducción multimedia.

No modifiques los criterios de evaluación originales ni presentes como validado un material provisional.

---

# 14. RENDIMIENTO, CALIDAD Y FUNCIONAMIENTO

Optimiza el juego sin sacrificar calidad visual.

Considera:

- Carga diferida de ilustraciones y misiones.
- Formatos WEBP disponibles.
- Precarga prudente de recursos críticos.
- Audio bajo demanda.
- Evitar descargas innecesarias.
- Reducción de saltos de interfaz.
- Estados claros de carga y error.
- Compatibilidad móvil.
- Persistencia robusta.
- Prevención de pérdida de progreso.
- Recuperación después de cortes de conexión.

Cuando el proyecto permita funcionamiento offline, respétalo y mejóralo siguiendo su arquitectura.

No dependas de CDNs externos innecesarios para imágenes, tipografías o recursos críticos.

Las decisiones que requieran sincronización deben indicar claramente su estado y evitar sobrescribir datos por error.

---

# 15. PRUEBAS AUTOMÁTICAS Y MANUALES

No declares terminado el juego simplemente porque compile.

Implementa o amplía las pruebas existentes.

Comprueba, como mínimo:

**Integración de recursos**

- Los ocho ZIP se pudieron leer.
- Todos los recursos instalados tienen rutas válidas.
- Los identificadores coinciden con los manifiestos.
- No hay imágenes ni MP3 rotos.
- Los 24 audios individuales tienen sus destinos correctos.
- Los originales largos no se utilizan dentro del juego.

**Narrativa**

- Seis misiones disponibles.
- Siete momentos por misión según V5.
- Todas las opciones originales.
- Todas las ramas y consecuencias correspondientes.
- Consecuencias ocultas antes de decidir.
- Ausencia de revelaciones anticipadas.
- Producto final de cada misión.

**Funcionamiento**

- Crear partida.
- Continuar partida.
- Guardar y restaurar progreso.
- Volver al mapa.
- Completar misión.
- Desbloquear la siguiente misión según las reglas existentes.
- Reiniciar de forma controlada cuando corresponda.
- Manejar errores de red.

**Audio**

- Voz masculina y femenina.
- Modo sin audio.
- Selección inicial.
- Bloqueo durante nivel.
- Cambio únicamente después de completarlo y volver al mapa.
- Persistencia al recargar.
- Detención al cambiar de escena.
- Transcripciones accesibles.
- Ausencia de reproducción simultánea.

**Firebase**

- Configuración docente.
- Modalidad con nombre.
- Modalidad anónima.
- Acceso autorizado.
- Reglas de seguridad.
- Persistencia de decisiones.
- Ausencia de exposición de datos personales.
- Separación de registros de investigación.

**Accesibilidad y diseño**

- Navegación por teclado.
- Foco visible.
- Lectura sin audio.
- Móvil y escritorio.
- Movimiento reducido.
- Contraste.
- Actividades alternativas.
- Impresión.

Ejecuta build, typecheck, lint y tests disponibles.

Cuando sea posible, utiliza un navegador de prueba y captura pantallas de la bienvenida, el mapa, las misiones, decisiones, actividades y cierre.

Utiliza datos de prueba y emuladores cuando correspondan; evita escribir registros ficticios de estudiantes en producción.

Si una prueba no puede ejecutarse, indícalo expresamente.

---

# 16. ORGANIZACIÓN Y DOCUMENTACIÓN DE LA INTEGRACIÓN

Crea documentación de seguimiento en:

`docs/guardianes-digitales/INTEGRACION_GENERAL/`

Incluye como mínimo:

- `ESTADO_GENERAL.md`
- `REGISTRO_DE_FASES.md`
- `MANIFIESTO_RECURSOS_INTEGRADOS.json`
- `PRUEBAS_Y_RESULTADOS.md`
- `ARQUITECTURA_OVA.md`
- `PENDIENTES_Y_MEJORAS.md`

Actualiza estos archivos conforme avances.

No dupliques innecesariamente documentos V5 que ya existan.

Mantén una trazabilidad clara entre:

`ZIP original → archivo extraído → identificador → destino → componente que lo utiliza → prueba realizada`.

No registres secretos, credenciales ni datos personales en estos informes.

Puedes utilizar confirmaciones de cambios de Git por hitos cuando sea apropiado, pero no elimines ni sobrescribas modificaciones existentes del usuario.

---

# 17. AUTONOMÍA Y CRITERIO DE AVANCE

Esta instrucción constituye una autorización explícita para **trabajar secuencialmente sobre las ocho fases en el entorno de desarrollo**.

No necesito aprobar cada descompresión ni cada copia de archivo.

Avanza con criterio profesional y conserva reversibilidad.

No te detengas en una fase solo para informarme que ya copiaste sus imágenes.

Después de integrarlas, continúa construyendo los componentes y las actividades del juego.

Si encuentras archivos existentes con el mismo nombre, compara su contenido, su propósito y su versión antes de reemplazarlos.

Si hay instrucciones aparentemente contradictorias:

1. Conserva la seguridad, la privacidad y la integridad de los datos.
2. Respeta la arquitectura existente.
3. Usa el contrato V5 como fuente de verdad narrativa y pedagógica.
4. Usa la Fase 00 como fuente de verdad visual global.
5. Aplica las instrucciones específicas de cada paquete para sus recursos y variantes.
6. Para narraciones, usa los MP3 definitivos del paquete V11.
7. Esta instrucción maestra actualiza las restricciones antiguas que impedían comenzar la integración antes de recibir el siguiente paquete.

No alteres las historias, las decisiones ni las ramas para resolver conflictos técnicos.

Si aparece una contradicción material de contenido, documenta el caso y adopta una solución conservadora que no destruya el trabajo anterior.

Puedes crear nuevos componentes, servicios, interfaces, pruebas y utilidades necesarias para hacer funcionar el OVA.

No inventes personajes, territorios, dilemas ni resultados curriculares distintos de los originales.

---

# 18. QUÉ ESPERO AL FINALIZAR

Quiero poder abrir la aplicación y encontrar una experiencia suficientemente completa para iniciar mi revisión docente.

Debe existir:

1. Una presentación atractiva de Guardianes Digitales.
2. Configuración inicial de identidad y voz.
3. Una Ciudad Conecta visualmente coherente.
4. Un mapa interactivo.
5. Las seis misiones realmente navegables.
6. Historias y personajes consistentes.
7. Las decisiones y consecuencias originales.
8. Minijuegos y actividades funcionales.
9. Productos pedagógicos de cada misión.
10. Recursos accesibles e imprimibles.
11. Narración masculina y femenina integrada.
12. Modo de lectura sin audio.
13. Progreso persistente en Firebase.
14. Configuración y seguimiento docente.
15. Un cierre educativo con la carta de convivencia digital.
16. Pruebas e informes que documenten el estado verdadero de la aplicación.

El objetivo no es cerrar toda posibilidad de mejora, sino entregar una **versión integrada, coherente y jugable** que después revisaremos y perfeccionaremos.

No publiques una versión definitiva para estudiantes reales ni realices despliegues irreversibles sin mi autorización. Puedes ejecutar localmente, probar y utilizar los entornos de desarrollo disponibles.

---

# 19. INFORME FINAL DE CODEX

Cuando completes el trabajo, entrégame un resumen estructurado que incluya:

- Estado general del OVA.
- Los ocho paquetes procesados.
- Las seis misiones y sus funcionalidades.
- Recursos integrados y sus rutas.
- Componentes nuevos.
- Componentes reutilizados.
- Cambios de Firebase.
- Estado de los 24 MP3.
- Resultados de accesibilidad.
- Pruebas ejecutadas y sus resultados.
- Problemas técnicos encontrados.
- Aspectos pendientes de aprobación artística o acústica.
- Mejoras recomendadas para nuestra siguiente revisión docente.

Diferencia claramente lo que está terminado, lo que funciona parcialmente y lo que todavía falta.

**IMPORTANTE:**

No interpretes esta instrucción como una solicitud de crear solo documentación, un prototipo visual o un plan de desarrollo.

**QUIERO QUE EJECUTES LA INTEGRACIÓN, PROGRAMACIÓN, DISEÑO, CONFIGURACIÓN, REFACTORIZACIÓN NECESARIA Y PRUEBAS DIRECTAMENTE SOBRE EL REPOSITORIO.**

Empieza ahora mismo por:

1. Auditar el repositorio.
2. Localizar los ocho ZIP.
3. Descomprimir y leer íntegramente la Fase 00.
4. Integrar su identidad visual y construir o mejorar la base de Ciudad Conecta.
5. Continuar con las misiones 01 a 06, en orden.
6. Integrar después los 24 audios definitivos.
7. Ejecutar una auditoría funcional transversal.
8. Entregar la primera versión integral del OVA para mi revisión.

**La meta es transformar todo el trabajo pedagógico, narrativo, artístico y técnico que hemos preparado en un videojuego educativo completo, moderno, accesible y de excelente calidad, fiel a los objetivos del proyecto de grado.**

Comienza la ejecución sin pedirme confirmación entre fases.