# PROMPT MAESTRO PARA CODEX — GUARDIANES DIGITALES V7

## Consolidación de recursos existentes + evolución a videojuego/OVA + pantalla completa + continuidad local y entre dispositivos

### ROL Y ORDEN PRINCIPAL

Actúa como arquitecto principal de software, desarrollador full-stack, diseñador de videojuegos educativos 2D, especialista en experiencia de usuario infantil, Firebase, seguridad de datos de menores, accesibilidad y diseño universal para el aprendizaje (DUA).

**Trabaja directamente sobre el repositorio abierto en Codex. Inspecciona, programa, integra, prueba y documenta; no respondas únicamente con un plan.** El objetivo es mejorar sustancialmente el OVA ya construido, NO reiniciarlo ni sustituirlo por una maqueta.

Proyecto: **«Guardianes Digitales: cada decisión cuenta»**, una aventura educativa para quinto de primaria ambientada en **Ciudad Conecta**, vinculada a la intervención pedagógica de un proyecto de maestría sobre ética y ciudadanía digital. Debe sentirse como un **videojuego de aventuras 2D moderno, cuidado, interactivo y atractivo**, y al mismo tiempo mantener el rigor pedagógico, los dilemas éticos y la investigación. La inspiración en juegos educativos como Interland se limita a la calidad de interacción y fluidez; no copiar marcas, diseños, personajes ni assets ajenos.

## 1. Comienza auditando el estado REAL: no destruyas avances

1. Inspecciona la raíz del repositorio, `package.json`, scripts, framework, rutas, componentes, estilos, assets, tests, infraestructura y configuración de Firebase. Identifica el OVA funcional actual y sus flujos.
2. Recorre **`docs/guardianes-digitales/`** y, si existe, **`docs/GUARDIANES_DIGITALES_CODEX_JUEGO_OVA/`**. Lee recursivamente los README/LEEME, instrucciones Codex, JSON maestros, guiones, manifiestos, auditorías, estados de aprobación, ZIP y especificaciones de fases 00–06 y audios. Descubre los nombres reales: NO presupongas nombres de ZIP o rutas que no existan.
3. Contrasta inventario de documentos con recursos **ya integrados** en la aplicación. Las fases y los audios podrían estar integrados: verifica antes de extraer, copiar o sustituir. Haz una matriz `recurso -> versión/asset_id -> origen -> destino -> uso actual -> integridad -> pendiente`.
4. Conserva interfaces y funciones útiles, narrativa, progreso existente, rutas y esquemas válidos. Haz mejoras incrementales, compatibles y reversibles. No borres datos reales de Firebase, no restablezcas el proyecto y no ejecutes migraciones destructivas sin una estrategia explícita. No alteres otras aplicaciones del repositorio.
5. Comprueba `git status` y respeta cambios sin confirmar. Prepara un punto de recuperación apropiado sin descartar el trabajo del usuario. No guardes secretos en Git.
6. Publica un **diagnóstico corto y verificable** de hallazgos reales y comienza a implementar durante esta misma ejecución. Ante limitaciones, sigue con tareas independientes y deja pendientes concretos; no suplantes trabajo real con pseudocódigo.

**Precedencia:** (a) fuentes pedagógicas originales y decisiones explícitas del proyecto; (b) esta instrucción V7 para experiencia de juego, inicio, pantalla completa, reanudación y guardado; (c) manifiestos y auditorías definitivos de cada ZIP; (d) prompts anteriores V5/V6 y prompts por fase para detalles no contradichos. Si hay conflicto, documenta exactamente qué prevalece. En especial, esta V7 reemplaza reglas antiguas que impedían cambiar voz desde el inicio cuando hay una misión inconclusa y cambia la estrategia de sincronización pedagógica a **checkpoint al completar misión**, con autoguardado local durante la misión.

## 2. Canon innegociable de la aventura

**Mundo:** Ciudad Conecta. **Personajes principales:** Luna, Tomás, Samuel, Mariana, Iris y Zoe. **Guía:** Bit, mascota/robot flotante. Mantén su identidad visual, paleta, relaciones, vestimenta, expresiones, nombres y personalidad conforme a la biblia y assets aprobados; no cambies personajes por equivalentes improvisados. Los secundarios se toman del canon que conste en los materiales definitivos.

**Seis misiones, en orden:**

1. **Galería del Respeto** — ruta **4P**.
2. **Plaza de las Voces** — ruta **CUIDA**.
3. **Observatorio de Pistas** — ruta **PAUSA**.
4. **Fortaleza de los Datos** — ruta **ALERTA**.
5. **Puente del Encuentro** — ruta **PUENTE**.
6. **Consejo de la Ciudad** — ruta **DECIDE**.

Las seis fuentes pedagógicas originales/JSON son la verdad de contenido: preservar propósitos, dilemas, orden, siete momentos por misión (42 en total), 60 minutos de referencia por misión (360 en total), rutas, alternativas, razonamiento, reflexión, rúbricas y DUA. **Estas duraciones sirven para planificación docente; no mostrar cronómetros, tiempos obligatorios ni expresiones administrativas al estudiante.** La evaluación interna del OVA es **formativa**: no confundirla ni vincularla automáticamente con pretest, postest ni instrumentos de investigación. Mantener las decisiones éticas abiertas y contextualizadas, sin calificar automáticamente al estudiante como “bueno” o “malo” por una respuesta.

## 3. Integra y sanea recursos solo cuando sea necesario

Si alguna fase todavía no está realmente integrada, procesar en este orden:

**Fase 00 -> Fase 01 -> Fase 02 -> Fase 03 -> Fase 04 -> Fase 05 -> Fase 06 -> paquete final de audios/guiones.**

Si ya están integradas, **no reimportar a ciegas**: verificar, corregir enlaces, eliminar referencias a provisionales únicamente cuando el definitivo sea válido y consolidar la integración existente.

Para cada ZIP: identificar manifiesto y `LEEME`/instrucción interna; validar que la fase esté completa, auditada y aprobada según su registro; verificar hashes/inventario si los hay; extraer en directorio temporal de forma segura evitando rutas maliciosas; mapear `asset_id` e ID lógico a archivos reales; copiar a la estructura de assets adecuada para el stack real; optimizar formatos sin degradar el original; conectar imágenes a escenas y verificar el render; conservar los ZIP originales como fuente sin duplicaciones innecesarias. No crear assets “definitivos” inventados ni declarar aprobada una fase incompleta. Si un recurso falta, conservar un fallback identificable, registrar el pendiente y continuar trabajando en lo posible.

La Fase 00 aporta identidad del mundo y personajes. Las fases de misión aportan escenas/decisiones/consecuencias; consultar IDs verdaderos del manifiesto (algunas especificaciones usan variantes como `s01_scene1` y otras nombres antiguos): preservar compatibilidad mediante adaptadores documentados, no renombrar indiscriminadamente. Mantener trazabilidad del recurso hasta su escena, pantalla, texto alternativo y guion. Evitar texto importante incrustado en una imagen si debe adaptarse al dispositivo.

**Audios:** identificar paquete final auditado y guiones definitivos; comprobar el inventario real (un plan anterior preveía 26 MP3, con dos locuciones para 13 narraciones; no asumir que una cuenta antigua es el contenido definitivo). Integrar locución masculina y femenina donde existan, transcripción equivalente y versión sin audio. No inventar voces de personaje ni utilizar audio de otra misión como relleno. Si una grabación extensa abarca varios pasos, segmentar/resolver puntos de reproducción conforme al guion, sin adelantar consecuencias antes de una decisión. Reportar archivos, duración y problemas comprobados.

## 4. Transformación visual: videojuego, NO formulario escolar

Diseña un lenguaje visual consistente, juvenil y agradable para quinto grado: pantallas amplias, escenas ilustradas protagonistas, mapa vivo de Ciudad Conecta, personajes con expresiones, Bit como compañero, tarjetas animadas, diálogos claros, interacción espacial, pequeños efectos visuales y sonoros opcionales, progresión e insignias. No saturar ni infantilizar excesivamente. Evita páginas largas con formularios, muchas cajas de texto y botones repetitivos.

Construye componentes reutilizables para: `GameShell`, portada/menú, mapa, escena, diálogos de personajes, elecciones, retroalimentación, actividad/minijuego, panel de pista, reproductor/narración, HUD de progreso, insignias, pausa/ajustes, transición y cierre. Adapta los nombres al proyecto existente; no crees carpetas o capas redundantes.

Usa **microtransiciones** entre momentos: aparición de escena, acercamiento suave a personaje, cambio de territorio, indicación de nueva pista, reacción a decisión, desenlace desbloqueado, resumen y celebración de misión completada. Ritmo ágil, sin esperas artificiales; permitir omitir animaciones y respetar `prefers-reduced-motion`. Las animaciones no deben ocultar información ni bloquear el teclado. Si hay audio, nunca activar reproducción automática por sorpresa.

La interfaz debe parecer una aventura auténtica: más decisiones visuales, clasificar tarjetas, ordenar secuencias, reconocer señales, conectar perspectivas, construir alternativas y explorar escenarios; cada minijuego responde a la pedagogía original y no se convierte en repetición de cuestionarios de selección múltiple. Cada misión requiere mecánica propia y alternativa operable sin arrastrar mediante teclado/clic.

## 5. Portada y pantalla principal — centro de TODA la navegación

Construye una **pantalla principal de videojuego** completa, memorable y muy cuidada: logo/título, ilustración de Ciudad Conecta, Bit, botón principal contextual, acceso discreto a ajustes/accesibilidad, indicador de progreso guardado y opciones pertinentes según modo. Usar menús cortos, no un panel administrativo escolar.

**Regla crítica de navegación:** al **abrir la app**, volver de otra sección, salir de una misión, volver a abrir el juego después de cerrar o recargar, seleccionar volver al juego, pulsar “inicio”, intentar entrar en pantalla completa o reanudar tras reiniciar el navegador, mostrar **primero la pantalla principal de la aventura**. Un simple cambio temporal a otra pestaña mientras una misión está activa no debe sacar al jugador de esa misión; conservar su estado.

Desde allí el jugador elige comenzar o **Continuar aventura**. No introducirlo abruptamente en el paso anterior ni dejarlo en una pantalla vacía. Al detectar una partida local existente, mostrar su progreso sin entrar automáticamente. Después de pulsar Continuar, ir a la misión/paso correspondiente conforme al tipo de almacenamiento. No confundir “volver al inicio” con “borrar partida”.

Distinguir estados y botones claramente:

- Sin partida: **Comenzar aventura**.
- Partida recuperable: **Continuar aventura** como acción principal; nueva partida/reinicio en menú secundario y con confirmación si sobrescribe algo.
- Demo: menú simple para **iniciar demo**, **continuar demo local** si existe, **reiniciar demo** o **nueva demo**, con confirmaciones en acciones destructivas.
- En actividad/misión: un botón principal **Continuar** para pasar al siguiente paso después de cumplirlo; **NO** mostrar botones redundantes “Guardar” y “Continuar”, pues el guardado local es implícito.

El mapa de la ciudad muestra las seis misiones, estado bloqueada/disponible/en curso/completada, insignias y progreso. Desbloquear con la lógica curricular aprobada; reabrir una misión completada para consulta/repaso sin sobrescribir respuestas ni progreso previo accidentalmente. No mostrar al estudiante porcentajes punitivos ni reportes de investigación.

## 6. Pantalla completa: tentativa desde gesto real, con fallback impecable

Implementa una utilidad robusta para **Fullscreen API** (`requestFullscreen`, `fullscreenchange`, `fullscreenerror`, `exitFullscreen`). Los navegadores normalmente requieren un **clic/toque/gesto del usuario**, por lo que NO prometas forzar fullscreen en la carga inicial ni simules F11.

Al pulsar el botón de entrada/comienzo/reanudación apropiado, solicita pantalla completa **directamente desde ese gesto, antes de operaciones asíncronas que puedan perder la activación**; si se concede, mantener la **portada/menú principal** como puerta de entrada a la aventura.

Si falla, continuar con el mismo diseño en modo ventana, sin errores ni pantallas bloqueadas, y permitir un botón claro **Pantalla completa**.

Las rutas/pantallas del juego deben vivir dentro del contenedor fullscreen correcto. Manejar salida con Esc, cambios de pestaña, resize, orientación, navegación y remount sin perder progreso. Al volver a solicitar fullscreen desde cualquier lugar, llevar a la portada principal conservando partida; al salir de fullscreen no reiniciar ni borrar nada.

Diseño responsive en computador, tablet y móvil, con safe areas y una experiencia horizontal preferida cuando haya espacio, pero sin obligar a rotar dispositivo. No dar por compatible fullscreen en todos los navegadores.

## 7. Bit, diálogos, ayuda y pistas

Bit debe acompañar la aventura como personaje real, no como bloque fijo de instrucciones. Introducirlo con globos de diálogo contextuales breves que pueden **abrirse, cerrarse y volver a abrirse**; no tapar el área de interacción.

Incorporar una **bombilla llamativa** para pistas opcionales, visible cuando sea útil y con diseño accesible. Mostrar una pista progresiva y respetuosa con la autonomía: orientar el pensamiento, no revelar automáticamente la opción “correcta”.

Mantener ayudas, glosario, lectura sencilla y explicación de controles bajo demanda. Las respuestas de los demás personajes deben sentirse como escenas y conversaciones, no como retroalimentaciones de examen. Nunca inventar contenido pedagógico que contradiga el guion oficial.

## 8. Narración, texto y selección de voz

En la bienvenida, colocar un aviso discreto y comprensible sobre narración disponible (sin reproducción automática).

Antes de iniciar la aventura, permitir **Narración masculina**, **Narración femenina** o **Solo texto / sin audio**.

El reproductor debe tener reproducir/pausar, estado legible, velocidad si la implementación existente lo permite sin distorsionar y control de volumen prudente. Mantener transcripciones equivalentes.

Preferir por defecto **una modalidad principal a la vez**: audio compacto con botón “Leer texto” o texto con botón “Escuchar”, sin duplicar enormes bloques de contenido. Detener sonido al salir de pantalla, al cambiar de misión o al optar por texto.

**Decisión V7 que prevalece sobre una regla anterior:** desde la **pantalla principal** el estudiante podrá **cambiar la voz o pasar a solo texto incluso si tiene una misión inconclusa**, sin borrar respuestas ni progreso.

Una vez modificada, usar la preferencia para las próximas reproducciones de audio; si hay audio reproduciéndose, detenerlo antes del cambio. En el mismo dispositivo se guarda localmente; al sincronizar un checkpoint se conserva también la preferencia activa. No crear conflicto entre elección de voz y reanudación. Accesibilidad y reproducción sin audio siempre deben funcionar incluso ante MP3 faltantes.

## 9. Actividades, decisiones, consecuencias y motivación

Conservar el hilo narrativo de cada misión: bienvenida, dilema ficticio, **primera decisión**, consecuencias solo después de registrarla, otras perspectivas, práctica/minijuego, nuevas alternativas, decisión revisada, justificación y cierre.

Las elecciones deben provocar respuestas visuales o cambios de escena documentados. El jugador debe poder reconsiderar y aprender sin vergüenza ni castigo moral.

Mantener productos de expresión diversos conforme a los JSON originales y apoyos DUA.

Implementar puntos de progreso, insignias por misión, animaciones de logro y un resumen final de Ciudad Conecta, **sin convertir la ética en ranking público, nota o competencia entre niños**.

Si hay puntos, que recompensen exploración, finalización, reflexión o uso de estrategias, no que asignen valor moral a una respuesta. Reconocer el esfuerzo de revisar una decisión. No usar rachas compulsivas, comparaciones públicas ni premios que presionen a dar una única respuesta. La retroalimentación debe explicar consecuencias y alternativas de forma clara.

## 10. Dos modalidades estrictamente separadas: DEMO y aplicación REAL

**A. DEMO (sin Firebase):** funcionamiento totalmente local, sin crear documentos remotos, sin consultar progreso real ni autenticar en Firebase para la partida demo.

Guardar estado, misión, paso, elecciones de prueba, preferencias y logros en IndexedDB/localStorage según lo apropiado, con esquema/versiones/migración.

Permitir continuar exactamente donde quedó en **ese mismo navegador/perfil**, volver al inicio, reiniciar con confirmación y crear nueva demo.

Una demo no debe aparecer en el panel de resultados reales, ni hacerse pasar por una sesión guardada entre dispositivos. Mostrar indicación sutil «Demostración — progreso en este dispositivo». Probar que el flujo demo no efectúe escrituras en Firebase.

**B. REAL (con Firebase):** el docente autorizado crea una **aplicación de aula** y configura `identityMode = named` o `anonymous` ANTES de la primera participación.

El modo se fija al existir participantes, salvo que se cree una nueva aplicación. El código de ingreso al aula es distinto del código secreto para recuperar una partida.

En modo **con nombre**, pedir el **nombre del estudiante** al iniciar el OVA para el seguimiento pedagógico institucional autorizado; no exigir apellidos, correo, documento, foto ni contraseña personal.

En modo **anónimo**, no pedir ni guardar el nombre del estudiante; usar un identificador aleatorio y datos no nominales.

**Regla fundamental:** no confundir tres conceptos:

1. **Nombre del estudiante**, visible solo cuando el docente permite modo con nombre y usado en el seguimiento pedagógico.
2. **Usuario/alias de juego** opcional, distinto e independiente del nombre del estudiante, usado solo como parte de un mecanismo de recuperación si el docente lo habilita (validar que no copie el nombre del estudiante ni contenga datos identificables).
3. **Código privado de recuperación de partida**, secreto, diferente del código general de aula.

No rellenar ni derivar automáticamente alias a partir del nombre real. Un alias o el nombre por sí solos JAMÁS deben permitir entrar a una partida.

## 11. Recuperación REAL entre computadores/dispositivos

El estudiante que complete tres misiones un día debe poder abrir el juego en otro dispositivo otro día, ingresar al aula/autenticar su recuperación de forma sencilla y **continuar desde la misión 4**, conservando logros, decisiones y preferencias que hayan sido sincronizados.

Diseñar una pantalla **«¿Quieres continuar una aventura?»** accesible desde el menú principal, con alternativas según configuración docente:

- **Aula anónima:** recuperación mediante **código privado aleatorio de alta entropía** generado para ese participante. No pedir nombre ni usar identificadores personales.
- **Aula con nombre, cuando el docente habilita alias:** recuperación mediante **usuario de juego + secreto/PIN suficientemente protegido** o mediante código privado de recuperación; el alias por sí solo NO autentica. El nombre de estudiante continúa siendo un campo separado.
- **Aula con nombre sin alias habilitado:** usar código privado de recuperación, sin exigir alias.

Entregar el código de recuperación al iniciar la partida real o en un punto claro, con opción fácil de copiar o anotar (y advertencia de no compartirlo). En equipos compartidos no volver a mostrarlo inadvertidamente.

Permitir regenerarlo/revocarlo con mecanismo docente autorizado, sin exponer nombres ni códigos en pantallas públicas. Evitar frases que prometan que un código perdido siempre puede recuperarse sin verificación.

**Arquitectura de seguridad:** Firebase Auth puede representar sesiones técnicas temporales, pero **una autenticación anónima de un navegador no sirve por sí sola para restaurar identidad en otro dispositivo**.

Implementar un procedimiento confiable en backend (por ejemplo, funciones/endpoint protegido con Firebase Admin) para crear, verificar y canjear credenciales de recuperación y emitir una sesión técnica autorizada para **el mismo `participantId`**, sin permitir al cliente elegir arbitrariamente el participante ni consultar colecciones ajenas.

Guardar secretos mediante hash/derivación segura en servidor; no guardarlos en claro en Firestore ni en registros de consola; limitar intentos y caducidad según política escolar; rotar credenciales cuando sea pertinente. No colocar tokens secretos en la URL. Usar reglas de Firestore con mínimo privilegio y prueba de ataques.

Si la infraestructura necesaria exige un servicio o facturación no disponibles, implementar el frontend y los emuladores, dejar bloqueo seguro y documentar el requisito real; **nunca simular que la recuperación en producción ya funciona**.

## 12. Estrategia de guardado: LOCAL continuo; FIREBASE al cerrar misión

Esta es una **decisión de producto prioritaria**: durante cada misión, el estudiante avanza con **autoguardado local implícito** al cambiar escena, responder o pulsar Continuar; no pedir “Guardar”.

Al **completar una misión real** se escribe un **checkpoint consolidado a Firebase** con número de misión completada, progreso desbloqueado, elecciones y justificaciones pertinentes, logros, preferencia de voz, versión de contenido, fechas necesarias y referencia de participante/aplicación autorizados.

No enviar cada clic, transición o respuesta intermedia a Firebase. No guardar datos de una demo en nube.

Mostrar estados exactos y no engañosos: `guardado en este dispositivo`, `sincronizando misión`, `misión guardada en la nube`, `sin conexión / sincronización pendiente`.

Usar operación idempotente, validación de orden, versión, deduplicación y control de reintentos: no duplicar puntos, insignias, intentos o datos al recargar.

Si se cierra justo después de finalizar y antes de sincronizar, conservar checkpoint local pendiente y reintentarlo al reconectarse. **No afirmar sincronización exitosa hasta confirmación del servidor.**

**Expectativa de recuperación explícita:**

- Mismo dispositivo: reanudar desde el **último paso local** de la misión inconclusa.
- Otro dispositivo: reanudar desde la **siguiente misión después del último checkpoint confirmado en Firebase**. Si una misión quedó a medias en otro equipo y no se sincronizó, esa parte no será recuperable allí; indicarlo claramente sin prometer continuidad inexistente.
- Si existen avances locales y de nube distintos: no sobrescribir silenciosamente; aplicar resolución conservadora basada en checkpoint confirmado, versión y sesión, mostrar una opción simple cuando haga falta y evitar pérdida de logros.
- En computadores compartidos: cerrar/cambiar jugador debe limpiar sesión privada y datos identificables del jugador anterior, sin eliminar checkpoints remotos. Cualquier persistencia local debe estar segregada por partida y protegida frente a acceso casual; evitar caché persistente de Firestore con nombres en equipo escolar compartido.

## 13. Firebase, permisos, panel del docente y privacidad

Audita el Firebase actual del OVA; no reutilices proyectos ni claves de aplicaciones ajenas.

Crear/ajustar esquemas reales para `classrooms/aplicaciones`, `participants`, `missionCheckpoints`, credenciales de recuperación **servidor-only**, roles y reportes.

Preferir SDK modular y estructura existente. Docentes con Authentication y rol verificado por backend/reglas; participantes solo acceso a su propia partida, nunca lectura de otras. Firestore **deny-by-default**, reglas probadas con emulador, sin `allow read, write: if true`.

No confiar en `teacherId`, `identityMode`, estado de misión, puntos ni propietario declarados libremente por el cliente.

Panel privado docente: crear aplicación, seleccionar `named/anonymous`, opcionalmente permitir alias de recuperación solo para `named`, fijar modo al empezar, emitir código de aula, cerrar/reabrir según política, consultar progreso y resultados formativos, filtrar por misión, descargar exportaciones autorizadas y gestionar retención/borrado.

Solo modo con nombre permite ver nombres individuales; anónimo muestra identificadores no nominales.

No exponer listado de estudiantes ni credenciales de recuperación en la proyección pública ni en reportes accesibles por enlace.

**Separación estricta de investigación:** la base de datos de uso del OVA NO es la base de pretest/postest, y no debe cruzarse automáticamente con sus registros ni alterar instrumentos.

Mantener únicamente las métricas necesarias para el seguimiento pedagógico y la finalidad institucional. No recopilar documentos, teléfonos, ubicaciones, contactos, voz del estudiante, fotos, datos de navegación invasivos o historias personales.

Limitar textos abiertos y advertir que no compartan información sensible.

Implementar política de conservación y borrado configurable, documentación de autorización institucional y seguridad para menores, sin considerar un simple clic como sustituto de autorizaciones aplicables.

## 14. Accesibilidad real y DUA sin saturación

Cumplir opciones de **compromiso, representación y acción/expresión** en los 42 momentos: actividad principal clara y un apoyo opcional a la vez; narración o lectura a demanda; transcripciones; texto alternativo útil para ilustraciones significativas; glosario y lenguaje apoyado; pistas bajo demanda; teclado, foco visible, controles táctiles suficientemente grandes y contraste; no depender solo del color, sonido o arrastre; respuesta equivalente cuando no se puede usar un minijuego.

Respetar reducción de movimiento, pausa de animaciones, zoom y lector de pantalla. Objetivo WCAG 2.2 AA evaluado mediante pruebas, **no declarar conformidad sin comprobarla**.

Optimizar para aula: conexión irregular, móviles y computadores modestos, carga diferida de multimedia, imágenes comprimidas manteniendo calidad, caché prudente de recursos públicos, errores recuperables y reintentos; no depender de servicios/CDN externos para recursos esenciales.

El juego debe ser funcional incluso sin audio. No presentar al estudiante largas instrucciones docentes ni los minutos planificados.

## 15. Biblioteca de imprimibles verdaderamente útil

Conservar y completar las **seis variantes por misión, 36 en total** según especificación definitiva: secuencia/guía docente, cuaderno del estudiante, relato/transcripción, tarjetas de alternativas/consecuencias, fichas equivalentes al minijuego y rúbrica/registro docente (verificar denominaciones exactas en las fuentes).

Formato carta, blanco y negro, legible, con saltos de página correctos y **sin spoilers antes de la decisión inicial** en materiales entregados al estudiante.

Ofrecer biblioteca organizada en **acordeón por misión**, con descarga/impresión individual y **un ZIP por misión** que reúna sus seis piezas, más ZIP global si el código permite generarlo de forma segura.

No dejar botones de descarga simulados ni ZIP vacíos.

Separar claramente biblioteca docente de la interfaz normal de juego para niños. Producir a partir de contenido oficial, no PDFs sin relación con la versión actual.

## 16. Calidad de implementación y arquitectura

Usar la arquitectura existente si es razonable; priorizar componentes cohesionados, estado de juego tipado, máquina de estados o patrón equivalente para evitar saltos ilegales entre misión/escena/decisión, servicios separados `demo/local`, `real/checkpoint`, `recovery/auth`, `assets/audio`, `teacher/exports`; esquema de versiones de progreso y migraciones.

Evitar rutas absolutas frágiles, dependencias innecesarias y componentes monolíticos.

Validar serialización de progreso, protección de datos, errores de JSON, assets faltantes, actualización de versión de una misión y cambios de tamaño de pantalla.

Asegurar que el código tenga pruebas unitarias de estado, integración de escenarios y Firebase Emulator, y pruebas end-to-end cuando haya infraestructura.

Ejecutar `lint`, `typecheck`, `test`, `build` o los scripts reales del repositorio; arreglar errores introducidos.

No reportar comandos como aprobados si no se ejecutaron. Utilizar capturas o evidencia visual cuando exista navegador de pruebas; contrastar accesibilidad en modo normal/fullscreen y pantallas pequeñas.

## 17. Matriz mínima de pruebas de aceptación

Verifica explícitamente y deja resultado **aprobado/fallido/no probado** con evidencia para:

01. Arranque nuevo -> pantalla principal; identidad visual y mapa correctos.

02. Intento de fullscreen tras clic -> menú principal en fullscreen si navegador permite; rechazo -> juego funcional en ventana.

03. Esc/salir de fullscreen/volver a activar -> sin pérdida de progreso, retorno al menú al reingresar.

04. Continuar partida -> menú primero, después misión correcta, sin salto involuntario.

05. Demo local: nueva partida, 1–3 pasos, cerrar/abrir, continuar paso exacto, reiniciar, nueva demo; **cero escrituras Firebase**.

06. Real `named`: docente autoriza nombre, alumno ingresa nombre y alias de recuperación independiente cuando esté habilitado.

07. Real `anonymous`: jamás pedir o guardar nombre/alias identificable; recuperar con código aleatorio seguro.

08. Código de aula, código de recuperación y nombre de estudiante completamente independientes.

09. Un usuario ajeno no puede recuperar partida con alias solo, código de aula solo, IDs adivinados ni credenciales equivocadas; límites de intentos efectivos.

10. Completar misiones 1, 2 y 3 en PC A -> checkpoints confirmados -> PC B recupera mismo participante y desbloquea misión 4.

11. Cerrar a mitad de misión en PC A -> reanudar paso local en PC A; PC B muestra únicamente último checkpoint remoto sin falsa promesa.

12. Caída de red al completar misión -> estado pendiente local -> reintento idempotente -> un solo checkpoint.

13. Dos usuarios en computador compartido -> sin filtración de nombre, progreso, secreto o reportes.

14. Seleccionar voz masculina/femenina/solo texto y cambiarla desde inicio incluso con misión incompleta.

15. Audios pausables, sin autoplay, texto equivalente, sin solapes, sin spoilers y fallbacks ante MP3 ausente.

16. Bit abre/cierra diálogo y pistas; la tarea sigue disponible sin usar ayuda.

17. 42 momentos navegables, seis mecánicas de minijuego diferenciadas, consecuencias reveladas después de la decisión.

18. Puntos/insignias y progreso sin juicio moral ni ranking público.

19. 36 imprimibles completos, acordeón y ZIP realmente descargables, carta B/N.

20. Firebase Emulator: reglas negativas, roles, owner, aislamiento por aplicación y bloqueo de `identityMode` después de participación.

21. Build, enlaces, imágenes, accesibilidad básica, teclado, responsive y reducción de movimiento.

22. Ninguna modificación a pretest/postest, otros proyectos o bases ajenas.

## 18. Orden de trabajo y ejecución efectiva

**Bloque A — Inventario y diagnóstico:** leer repositorio y documentos, medir qué existe y qué falla, establecer prioridades y compatibilidad. Registrar diferencias entre recursos integrados y ZIP de origen.

**Bloque B — Núcleo de videojuego:** pantalla principal, GameShell, mapa, HUD, escenas/transiciones, Bit/pistas, voz/texto, estilos modernos, navegación de inicio y pantalla completa. Priorizar un **circuito vertical jugable de la misión 1** que ejemplifique todo y después generalizar a las demás.

**Bloque C — Verificación y conexión de assets:** aplicar Fase 00–06 en orden **solo en lo que falte**, y audios al final; verificar cada misión, diálogos, imágenes, pistas y secuencias.

**Bloque D — Demo y persistencia local:** reanudar paso preciso, nueva partida, continuar, reiniciar, aislamiento de estado y visualización correcta de menú.

**Bloque E — Real/Firebase y recuperación:** auditar autorización docente, modo de identificación, checkpoint al cierre, credenciales de restauración, nuevo dispositivo, panel docente, pruebas de reglas y fallos de red. Si falta infraestructura externa, dejar bloqueado de forma segura lo no validable y continuar el resto.

**Bloque F — Seis misiones y materiales:** terminar las seis experiencias con minijuegos diferenciados, accesibilidad, gamificación prudente y 36 imprimibles con ZIP reales.

**Bloque G — Control de calidad:** corregir errores, probar flujos completos, optimizar rendimiento, documentar y entregar informe de estado.

Si el límite de ejecución impide finalizarlo todo de una vez, **deja commits/cambios coherentes, un registro de progreso preciso y próximos pasos reproducibles**; no abandones la implementación para solicitar una explicación de lo que ya está en archivos.

## 19. Archivos y entregables de desarrollo

Actualiza documentación dentro de `docs/guardianes-digitales/` (o el destino documental canónico ya usado por el proyecto) con nombres equivalentes a:

- `AUDITORIA_ESTADO_ACTUAL.md`: qué existía, rutas reales, recursos integrados y pendientes.
- `MATRIZ_ASSETS_Y_AUDIOS.md` o JSON/CSV: trazabilidad por ID, fase, pantalla y estado de verificación.
- `ARQUITECTURA_JUEGO_Y_ESTADOS.md`: menú, mapa, misiones, pantallas, transiciones y modelo de datos.
- `SESIONES_DEMO_REAL_Y_RECUPERACION.md`: diferencias exactas entre modo demo y real, seguridad y continuidad entre dispositivos.
- `QA_VIDEOJUEGO_OVA.md`: resultados reales de la matriz de pruebas, comandos ejecutados y defectos pendientes.
- `GUIA_OPERACION_DOCENTE.md`: alta de aula, named/anónimo, recuperación, privacidad, consulta de resultados, impresión y manejo de equipos compartidos.

No dupliques manuales que ya cumplen esos fines: **actualiza los existentes** si resulta más limpio. Mantén un registro de decisiones de compatibilidad con documentos anteriores.

## 20. Formato obligatorio de cada respuesta de Codex

Después de actuar, entrega en español:

1. **Qué encontraste realmente** y qué recursos/fases ya estaban integrados.
2. **Qué implementaste o mejoraste** en código, mencionando rutas/archivos.
3. **Qué flujos funcionan** (demo/real/fullscreen/voz/mapa/Firebase/recuperación) y cuáles están pendientes.
4. **Qué pruebas ejecutaste** y sus resultados literales; qué no pudiste probar.
5. **Bloqueadores verificables**, por ejemplo credenciales/configuración de Firebase no presentes, sin fingir éxito.
6. **Siguiente bloque de implementación** preparado para continuar, sin pedir que vuelva a redactar las mismas instrucciones.

**CRITERIO FINAL:** el producto debe sentirse como **una aventura digital con historia, decisiones, escenas y consecuencias**, no como una plataforma de formularios. Debe estar fundamentado pedagógicamente, ser accesible, tener continuidad real entre sesiones, un menú principal consistente, integración cuidadosa de TODOS los recursos aprobados y seguridad verificable para estudiantes.

**Empieza ahora por la auditoría y continúa escribiendo código real en el proyecto existente.**