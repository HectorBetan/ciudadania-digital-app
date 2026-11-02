# GUARDIANES DIGITALES — PROMPT MAESTRO V9 PARA CODEX
## Expansión jugable sin nuevas misiones + retos optativos + puntos y ranking docente seguro + Firebase + recursos y MCP

**INSTRUCCIÓN CENTRAL: continúa programando en el repositorio abierto. No rehagas el juego. No agregues misiones, no reemplaces sus actividades ya implementadas y no te quedes en propuestas: inspecciona, implementa, prueba y documenta.** Esta V9 consolida y amplía las instrucciones V7/V8; prevalece específicamente en las reglas de puntos y ranking, que antes estaban restringidas. Mantén el resto de las decisiones previas compatibles.

Actúa como director técnico de videojuegos educativos 2D, desarrollador full-stack, diseñador UX infantil, diseñador narrativo, especialista en DUA/accesibilidad, seguridad Firebase y calidad. El OVA **«Guardianes Digitales: cada decisión cuenta»**, ubicado en **Ciudad Conecta**, está dirigido a estudiantes de quinto y forma parte de una intervención pedagógica de ética y ciudadanía digital. **Debe sentirse cada vez más como una aventura divertida de navegador y nunca como una lista de tareas con dibujos.** Mantén la coherencia científica y pedagógica del proyecto de grado.

## 1. Lo intocable y lo que sí puedes ampliar

- EXACTAMENTE **seis misiones originales**: 1) **Galería del Respeto — 4P**; 2) **Plaza de las Voces — CUIDA**; 3) **Observatorio de Pistas — PAUSA**; 4) **Fortaleza de los Datos — ALERTA**; 5) **Puente del Encuentro — PUENTE**; 6) **Consejo de la Ciudad — DECIDE**. No crear séptima misión, campañas obligatorias adicionales ni misiones disfrazadas.
- Mantén las **actividades, elecciones, escenas, objetivos, siete momentos y productos formativos existentes de cada misión (42 momentos base)**. No sustituir sus preguntas, dilemas o ejercicios por minijuegos ni reordenarlos arbitrariamente; arreglar fallas sin perder contenido.
- Conservar las seis fuentes pedagógicas y los 60 minutos de referencia por misión / 360 minutos originales. Los **extras opcionales pueden aumentar moderadamente el tiempo total de juego**, sin incorporarse al tiempo obligatorio de la intervención ni modificar instrumentos de investigación.
- Personajes y mundo aprobados: **Luna, Tomás, Samuel, Mariana, Iris, Zoe y Bit**; respetar la Fase 00 y los recursos audiovisuales definitivos de las fases 01–06. No cambiar identidad visual ni generar sustitutos inconsistentes.
- Los nuevos desafíos son **complementarios, voluntarios y rejugables**. Nunca impiden completar una misión, desbloquear la siguiente o alcanzar el cierre narrativo. Una invitación atractiva («¿Quieres conseguir estrellas extra?») debe ofrecer siempre «Seguir aventura».
- Está permitido un **sistema de puntos lúdicos por minijuegos complementarios**, recompensas e insignias, y un **ranking del grupo para sesiones REALES del docente**. **No convertir respuestas éticas, calidad moral, pretest/postest o datos personales en puntajes ni competición.** Esta autorización específica reemplaza la prohibición anterior de ranking; solo en la modalidad y condiciones de privacidad aquí previstas.

## 2. Auditoría obligatoria antes de modificar

Revisa raíz del repositorio, arquitectura, rutas, componentes, estados, lógica de desbloqueo, mapa, pantalla completa, guardado local, checkpoints Firebase, reglas, tests, panel docente y documentos en `docs/guardianes-digitales/` y cualquier otro directorio real. Lee instrucciones V7/V8, JSON fuente, manifiestos de Fase 00–06 y audios donde existan. No inventes rutas ni afirmes que algo funciona sin ejecutarlo.

Para CADA misión, identifica: actividades actuales, minijuegos que ya funcionan, recursos disponibles, huecos de jugabilidad, dónde encajar extras sin duplicación, riesgos DUA y tiempo adicional. Audita si hay puntuación, logros o base Firebase reutilizable. Conserva migraciones y datos existentes, realiza cambios incrementales, evita migraciones destructivas y respeta `git status`.

Entrega un diagnóstico inicial breve y **comienza a implementar en la misma ejecución**. No uses la auditoría como excusa para no escribir código.

## 3. Referencias para inspirarse, no copiar

Estudia, si tienes acceso de navegación, `https://beinternetawesome.withgoogle.com/es_es/interland` y `https://halloween.dev/`.

De **Interland**, toma principios de movimiento sencillo, exploración, objetos, obstáculos, mundos con personalidad, decisiones integradas a acciones y refuerzo visual. De **halloween.dev / The Last Deploy**, la inmersión en el navegador, descubrimiento e interacción ambiental, no el terror ni un motor 3D complejo. Usa arte/código original y respeta licencias. Si no puedes recorrerlos, dilo y continúa.

## 4. Banco de DOCE ideas de minijuegos: inspiración flexible

**Son hasta dos ideas de referencia por misión, NO un encargo de implementar exactamente doce ni de repetir mecánicas ya existentes.** Debes evaluar el juego y elegir las mejores, fusionar, mejorar o proponer otras que integren narrativa, accesibilidad y diversión. Buscar al menos una ampliación jugable significativa por misión de forma progresiva, sin sacrificar calidad ni obligar a completar extras.

**Misión 1 — Galería del Respeto / 4P**
- *Exploradores de permisos*: controlar un personaje en una pequeña galería 2D, hablar con personajes y descubrir los alcances del consentimiento para tomar o publicar fotos.
- *Rompecabezas de publicaciones*: unir piezas/escenas en el orden de una decisión prudente, con consecuencias y derecho a revisar.

**Misión 2 — Plaza de las Voces / CUIDA**
- *Rescate de mensajes*: recorrer una plaza buscando mensajes que apoyan y reducen el daño, sin ampliar burlas.
- *Desafío de los Guardianes*: concurso por rondas tipo programa de preguntas con ayudas, pero arte y nombre propios; casos de comprensión y aplicación, no examinar memoria descontextualizada.

**Misión 3 — Observatorio de Pistas / PAUSA**
- *Detectives digitales*: explorar un pequeño observatorio e identificar pistas, fuentes y contradicciones en información ficticia.
- *Sopa de pistas*: encontrar conceptos vinculados a verificación; cada hallazgo abre una acción contextual para no ser simple sopa memorística.

**Misión 4 — Fortaleza de los Datos / ALERTA**
- *Laberinto de privacidad*: movimiento de personaje, obstáculos y mecanismos simbólicos de protección y de pedir ayuda.
- *El código de la fortaleza*: secuencias/puzles de señales de alerta; nunca solicitar contraseñas o datos auténticos del niño.

**Misión 5 — Puente del Encuentro / PUENTE**
- *Reconstruye el puente*: ensamblar piezas simbólicas mediante escucha, diálogo, respeto y reparación.
- *Rutas del diálogo*: explorar conversaciones con reacciones, perspectivas y alternativas revisables.

**Misión 6 — Consejo de la Ciudad / DECIDE**
- *La gran misión de Ciudad Conecta*: explorar el escenario de cierre y recuperar seis fragmentos simbólicos que requieren aplicar las rutas conocidas; **es un extra dentro de la misión 6, no una séptima misión**.
- *Desafío final*: concurso por etapas, comodines, microanimaciones y recapitulación de decisiones responsables; no convertirlo en examen oficial ni condición de graduación.

Organiza estos minijuegos en puntos de entrada narrativos dentro de las seis misiones y, si conviene, añade una discreta **Sala de Desafíos** desde el mapa como biblioteca para rejugar extras desbloqueados, sin crear otra misión ni nueva obligación curricular.

## 5. Requisitos para que cada reto SEA un videojuego

Cada extra debe tener objetivo y reglas claras, controles reales, estados `disponible -> jugando -> éxito/abandono/reintento`, acciones e interacciones verificables, feedback audiovisual moderado, final alcanzable, vuelta a la historia y alternativa accesible. No crear botones decorativos, preguntas interminables disfrazadas de juego ni imágenes estáticas que simulen mecánica.

Cuando encaje, usa movimiento con teclado (WASD/flechas), clic y tacto; colisiones, interacción de proximidad, puertas/objetos, pequeñas rutas, secuencias, memoria, ensamblaje, pistas y animaciones. Tutorial muy breve de controles la primera vez. Evitar ejercicios que dependan de velocidad extrema, lectura excesiva, pulso fino o reflejos. Añadir alternativas equivalentes de teclado/clic/controles simplificados, sin pérdida de puntos por usar accesibilidad.

El jugador puede omitir y volver más tarde al extra sin romper la narrativa. Rejugar es libre, pero las recompensas oficiales **no se multiplican por repetición**.

## 6. NUEVO: economía de puntos lúdicos clara, justa y motivadora

Diseña una economía sencilla, visible y coherente, denominada por ejemplo **«Puntos Guardián»**; elige el nombre final según identidad del juego. Separar explícitamente:
- **Progreso pedagógico**: completar las actividades originales y misiones, independiente de puntos.
- **Puntos extra**: exclusivamente participación y logros comprobables de minijuegos adicionales, exploración o retos voluntarios, **NO opiniones ni valores morales**.
- **Insignias/coleccionables**: recompensas simbólicas por retos o descubrimientos. No determinan nota, evaluación ni posición moral.

Propuesta de balance orientativa (ajustar después de auditar): **hasta 100 puntos por cada reto optativo**, con recompensa base por completarlo, bonificaciones limitadas por explorar pistas/acciones justificadas dentro del propio juego, sin premios por contestar “la opción moral correcta” ni penalizaciones por cambiar de opinión; como máximo **dos retos con puntuación por misión** y **tope comparable por misión**. Si agregas más minijuegos, pueden otorgar insignias o ser de práctica para que no se vuelva obligatorio jugar todo para competir. La distribución exacta debe estar centralizada en una configuración versionada, NO dispersa en componentes.

**Reglas anti-frustración y equidad:** sin puntos negativos, sin pérdida por fallar/reintentar, sin límite temporal obligatorio, sin puntos extra por velocidad, sin rachas compulsivas, sin compra, sin trampas de atención, sin bonificaciones por revelar información personal, sin privilegios por tipo de dispositivo. Pistas, voz, solo texto y modalidad accesible no restan puntos. La dificultad crece moderadamente; usar retroalimentación útil y reintentos.

Para rejugar un reto, registrar **mejor resultado válido por `participantId + classroomId + challengeId + scoringVersion`** o política equivalente auditada; actualizar únicamente si mejora, **nunca sumar otra vez todo el reto**. No recalcular automáticamente puntos históricos ante actualizaciones: versionar reglas y documentar migraciones. Si un estudiante no hace extras, **completa igualmente las seis misiones y obtiene todo el reconocimiento pedagógico correspondiente**.

HUD discreto dentro de la aventura: contador animado moderadamente, insignias/fragmentos, progreso de misión y acceso a objetivos extra; evitar bombardear con puntuación durante dilemas serios. Tras un reto: mensaje de logro, puntos obtenidos/desglose y opción de seguir historia o explorar más. El total se muestra como una dimensión recreativa, nunca como nota escolar.

## 7. NUEVO: ranking de aula para sesiones reales del docente

**Habilitar un ranking por `classroomId` / aplicación de aula ÚNICAMENTE para sesiones reales conectadas a Firebase.** Cada aula tiene su propio ranking; jamás mezclar grupos, jornadas, pruebas ni otras aplicaciones. En **modo DEMO no hay ranking real ni comunicación con Firebase**: como máximo puede mostrar puntuación local de práctica claramente señalada «no oficial», sin clasificación ni escritura remota.

El docente autenticado y autorizado tendrá una sección **«Clasificación de Guardianes»** en su panel de aplicación real con:
- Tabla ordenada por puntos lúdicos validados; posición, nombre de presentación, total, desafíos completados, últimas actualizaciones y logros, con reglas de empate deterministas y justas (empate comparte posición; jamás usar rapidez como desempate automático).
- Filtros: ranking general del aula, por misión y por desafío; vista de participantes y panorama de participación. Mostrar también distribución/participación sin limitarse a los primeros puestos.
- Configuración para **activar/desactivar competición visible**, elegir si proyectar clasificación o mantenerla solo docente, y reiniciar ciclo de clasificación sin borrar el historial pedagógico ni puntos ganados, mediante nueva `leaderboardSeasonId` o concepto equivalente. El ranking **privado docente** queda disponible para seguimiento mientras la aplicación esté activa según la política autorizada.
- Actualización al confirmarse puntos en servidor; estado de sincronización correcto. No presentar resultados locales pendientes como puntuación oficial.

### Identidad y visibilidad: imprescindible

**Aula con nombre (`named`)**: el docente puede consultar ranking con el **nombre del estudiante** en su panel privado y autorizado. Al **proyectar** o abrir una vista dirigida a alumnos, sustituir todos los nombres por **alias públicos neutrales o nombres de guardián generados** que no revelen la identidad real; no proyectar por defecto la vista privada. Si el docente administra alias de juego, validarlos para evitar nombres reales, apellidos, insultos, contacto personal o datos identificables. El nombre educativo y el alias del ranking son campos distintos.

**Aula anónima (`anonymous`)**: no pedir ni guardar nombre real. Cada participante aparece en el ranking mediante un **alias aleatorio no identificable** (por ejemplo, `Guardián-7F4K`) generado sin datos personales. Su identidad técnica no debe permitir a otros estudiantes conocer sus decisiones o `participantId` interno. El alias de ranking no sustituye el secreto de recuperación.

**Vista pública/proyectable**: **desactivada por defecto**. Si el docente la habilita, mostrar únicamente alias seguros, puntos y logros permitidos; nunca nombre real, emails, códigos de recuperación, ID técnico, decisiones individuales, justificaciones, datos de investigación ni informes privados. Ofrecer opción de ocultar la clasificación por completo, limitarla a top 5/top 10 o mostrar equipos/logros colectivos, con enfoque motivador. El docente puede controlar qué aparece en una pantalla proyectada; un estudiante jamás podrá activar la exposición de nombres.

**Opcionalidad del ranking:** permitir al docente desactivar la competición individual o excluir a un participante de la vista proyectada sin quitarle sus puntos ni impedirle jugar. Mantener motivación para estudiantes con cero puntos mediante indicadores de objetivos personales y reconocimientos colectivos, sin mensajes humillantes («último», «peor», etc.). El ranking nunca condiciona el acceso pedagógico.

**Criterio de justicia:** comparar solo oportunidades equivalentes. Si alumnos tienen distintos retos desbloqueados o una versión distinta del juego, identificarlo y ofrecer una vista normalizada/comparable o un ranking por desafío/temporada; nunca mezclar puntos de reglas incompatibles sin advertirlo. No usar velocidad o dispositivo como medida de mérito.

## 8. Modelo de datos recomendado: separar progreso, puntuación y ranking

Adapta el modelo al código existente (no copiar estas rutas ciegamente). Ejemplo orientativo:

```text
ovaClassrooms/{classroomId}
  teacherUid, identityMode, status, leaderboardSettings,
  scoringVersion, leaderboardSeasonId, contentVersion
ovaClassrooms/{classroomId}/participants/{participantId}
  technicalAuthUid, displayName? (SOLO named), publicAlias,
  createdAt, participationSettings
ovaClassrooms/{classroomId}/missionCheckpoints/{checkpointId}
  participantId, missionId, completedAt, pedagogicalProgress, ...
ovaClassrooms/{classroomId}/challengeResults/{participantId}_{challengeId}_{scoringVersion}
  participantId, challengeId, missionId, scoringVersion,
  validatedBestScore, rewardIds, updatedAt, seasonId
ovaClassrooms/{classroomId}/leaderboard/{participantId}_{seasonId}
  participantId, seasonId, publicAlias, totalScore,
  completedChallenges, badges, updatedAt
SERVER-ONLY: recuperación y permisos privilegiados
```

Una **fuente de verdad única** para puntos (resultados validados + agregados servidor) evita inconsistencias. El ranking se calcula a partir de resultados autorizados; es derivado, nunca un documento que el estudiante pueda modificar libremente. No duplicar nombres reales en documentos públicos de clasificación. No filtrar listas completas a estudiantes mediante SDK de cliente.

**Compatibilidad con V7:** durante la misión sigue existiendo **autoguardado local**; Firebase recibe **checkpoint pedagógico al cerrar misión**. Los puntos oficiales de retos pueden sincronizarse al cierre de misión con un lote idempotente, o mediante una operación dedicada mínima autorizada al completar el reto si se necesita ranking más inmediato. **Esta excepción SOLO para puntajes, no para enviar cada clic/decisión a Firestore**, debe estar justificada y probada. Aclarar qué se actualiza al instante y qué al cerrar misión. En desconexión, mostrar «puntos pendientes de sincronizar» y contabilizarlos como oficiales solo tras validación servidor. En otro dispositivo se recuperan los logros confirmados de la nube; en el mismo dispositivo la partida puede continuar desde el paso local.

## 9. Seguridad: no confiar en puntuaciones enviadas por el navegador

El navegador es un cliente manipulable. No permitir que un estudiante escriba arbitrariamente `totalScore`, `validatedBestScore`, `teacherUid`, `participantId`, `identityMode` o filas de leaderboard. Implementar autorización de docente, validación de propiedad de sesión y aula, verificación del estado/desbloqueo del desafío, idempotencia por resultado y límites de puntaje. Preferir operaciones privilegiadas del lado servidor, transacciones y reglas **deny-by-default** probadas con emulador.

Validar eventos puntuables y topes deterministas que el backend pueda comprobar; cuando una mecánica no permita demostrar íntegramente el resultado en servidor, **documentar esa limitación de anti-trampas**, establecer límites y no afirmar seguridad infalible. No puntuar respuestas libres de dilemas con un supuesto detector automático de «bondad». Evitar multiplicación de puntos al recargar, reconectar, modificar almacenamiento local, enviar dos veces o jugar en dos dispositivos. Tests de concurrencia, replay, cambios de `challengeId`, scoringVersion, ataques de lectura de otras aulas y suplantación de docente.

El código del aula NO es credencial privada de recuperación; el alias NO autentica. Mantener la recuperación entre dispositivos según V7 mediante código secreto privado/flujo seguro; modo con nombre y anónimo se mantienen separados. Configuración privada docente, roles servidor y autorización institucional para uso de datos de menores. No exponer nombres/alias en logs públicos.

## 10. Experiencia social positiva: motivación, no presión

Se permiten ranking y competencia amistosa, **pero el juego debe reconocer también mejoras personales, curiosidad, trabajo en equipo y avances**, sin convertir el ranking en evaluación académica o moral.

Diseña felicitaciones no comparativas y un **resumen personal**: «Completaste 2 desafíos», «Descubriste 4 pistas», «Mejoraste tu marca», «Ayudaste a Ciudad Conecta». Para el docente, ofrecer vista agregada del grupo y la posibilidad de destacar metas colectivas (por ejemplo, retos opcionales completados por la clase) sin publicar las respuestas privadas.

No mostrar automáticamente el puesto global a todos los niños en cada pantalla ni insistir con mensajes de derrota. El docente controla exposición y ritmo. Evita premios de tiempo de pantalla o mecánicas que incentiven jugar compulsivamente. La participación en extras es voluntaria. Si el docente desactiva ranking, los puntos personales e insignias pueden seguir visibles como progreso recreativo, sin tabla comparativa.

## 11. Conserva los flujos del videojuego V7

- **Portada principal como centro del juego** al abrir, volver al juego, reanudar o entrar de nuevo a fullscreen. Navegación «Comenzar/Continuar aventura», mapa, ajustes y salida, sin perder progreso.
- **Pantalla completa**: solicitar desde gesto real cuando sea posible; fallback perfecto en ventana, sin bloquear si navegador no lo permite.
- **DEMO**: enteramente local, sin autenticación ni Firebase para el juego; iniciar, continuar paso local, reiniciar, nueva demo, sin clasificación real.
- **REAL**: docente crea una aplicación con modo `named` o `anonymous`; nombre de estudiante solo cuando corresponda y con garantías institucionales; alias independiente, código de aula independiente y secreto de recuperación seguro.
- **Mismo dispositivo**: paso local exacto. **Dispositivo diferente**: misión posterior al último checkpoint confirmado. No prometer recuperación de pasos no sincronizados.
- **Voz**: masculina, femenina o solo texto, con transcripción; cambiar desde menú inicial sin borrar misión inconclusa; no autoplay.
- **Bit** como personaje guía; bombilla de pistas, ayudas a demanda, microtransiciones, mapa de Ciudad Conecta, logros y estética juvenil original.
- **Imprimibles**: conservar biblioteca de seis piezas por cada misión (36 previstas), acordeón y ZIP por misión si ya se especificó; no incorporar ranking nominal en materiales públicos.

## 12. Recursos: crear autónomamente y utilizar MCP cuando aporten

Antes de pedir recursos nuevos, reutiliza los activos oficiales aprobados. Puedes crear con código **SVG, sprites simples, tiles, colisiones, fondos modulares, partículas, interfaces, puzles y escenas 2D**. Si tienes generación/edición de imágenes, herramientas gráficas y MCP disponibles y autorizados, úsalos para recursos originales secundarios de calidad; no reemplaces identidades visuales principales sin revisión. Optimiza carga para dispositivos escolares modestos, evita motores 3D innecesarios, CDNs críticos y recursos con copyright sin licencia. No convertir un PNG estático en «minijuego».

**Haz una auditoría explícita de MCP/habilidades/herramientas en tu sesión real de Codex/VS Code.** Clasifica cada capacidad: `disponible y probado`, `disponible sin autorización`, `no instalado`, `innecesario`. Evalúa navegador y pruebas visuales, capturas, generación de imágenes, audio, Firebase/emuladores y pruebas, control de versiones, herramientas de sprites, optimización de assets.

**Si necesitas un MCP, dímelo claramente en una tabla**: nombre exacto verificado, finalidad concreta para este proyecto, por qué no basta con herramientas actuales, necesidad (obligatorio/opcional), cómo instalar/conectar en VS Code Codex, permisos, autenticación, costo conocido o no verificado, seguridad y alternativa si no lo instalo. No inventes servidores ni capacidades, no pidas claves en chat, no instales plugins ni actives servicios de pago sin aprobación. **Sigue desarrollando todo lo que no dependa de ese MCP.**

## 13. Accesibilidad, equidad y privacidad

Aplicar DUA en los 42 momentos originales y nuevos retos: teclado, táctil, foco visible, tamaño de blancos, contraste, alt/transcripción, ayuda optativa, alternativa a arrastrar, alternativa a movimiento complejo, opción de leer sin audio, reducir movimiento y evitar saturación. **Un alumno que use ayudas o interfaz accesible debe tener oportunidad equivalente de ganar puntos.** No generar exclusión por lectura, velocidad o discapacidad.

No recopilar datos personales adicionales para puntuar; no fotos, voces, teléfonos, correos, direcciones ni ubicación de alumnos. Separar totalmente datos de OVA y pretest/postest: ni cruce automático de identidad/partida ni uso del ranking como resultado de investigación o evaluación ética. La autorización docente no sustituye requisitos institucionales para tratar información de menores. Emplear políticas de retención y borrado, vistas privadas, cuentas autorizadas y no exponer información en equipos compartidos.

## 14. Plan de ejecución: implementar, no solo proponer

**A. Auditar:** arquitectura, seis misiones, actividades intactas, doce ideas versus mecánicas actuales, scoring existente, Firebase/reglas/panel docente, recursos y MCP. Redactar tabla `mantener/ampliar/corregir`.

**B. Núcleo de puntuación:** configurar desafíos y `scoringVersion`, puntos personales, límites, actualización idempotente y pantallas de recompensa. Conectar con una primera mecánica real sin romper demo ni checkpoints.

**C. Circuito jugable completo:** terminar 1–2 retos adicionales de una misión existente, accesibles, divertidos, con narrativa y puntaje, salida/reintento/rejuego, puntos que no se duplican. Probarlo de principio a fin.

**D. Ranking real:** implementar backend autorizado/colecciones/reglas y panel de aula para docente en named y anonymous, aliased display seguro, filtros, configuración de privacidad, proyección opcional con alias y pruebas negativas. DEMO absolutamente aislada.

**E. Expandir a las seis misiones:** incorporar extras de calidad donde aporten, preferir variedad y acabado frente a cantidad; usar banco de doce como ideas, no como checklist rígida. Mantener actividades originales.

**F. Pulido e integración:** movimiento, transiciones, mapa, Bit, voz, efectos, escenas, pantallas de resultado, puntuaciones, proyección, recursos, optimización y DUA.

**G. QA y documentación:** ejecutar tests/lint/typecheck/build; probar escenarios de alumnado y docente, seguridad, dispositivos compartidos, fallos de conexión, recuperación, ranking por aula y sesgo de puntuación. Informar limitaciones verdaderas y pendientes.

Si el límite de ejecución impide acabar todo, deja el repositorio funcional, documentación de estado, cambios autocontenidos y próximos pasos reproducibles; **no detengas la ejecución sin haber implementado nada cuando existan tareas realizables**.

## 15. Pruebas mínimas obligatorias

1. Seis misiones exactas y 42 momentos base; ninguna actividad actual desaparece.
2. Extra opcional se ofrece, puede omitirse y no bloquea historia ni desbloqueo de siguiente misión.
3. Movimiento/puzles/concurso/sopa según lo implementado son verdaderamente jugables y accesibles.
4. Puntuar un reto, fallar, reintentar, salir, recargar y rejugar no duplica puntos; mejor resultado solo mejora hasta el tope.
5. Con ayudas, solo texto o ruta accesible, se pueden conseguir puntos equivalentes.
6. Ninguna respuesta de dilema ético aporta puntos morales ni se utiliza pretest/postest.
7. Demo funciona sin Firebase, sin ranking oficial y sin filas remotas aun si se juegan extras.
8. REAL named: docente ve ranking con nombres solo en panel privado de su aula; proyección muestra alias, no nombres.
9. REAL anonymous: no existe nombre real; ranking muestra alias aleatorio, no ID interno ni secreto de recuperación.
10. Aulas distintas tienen clasificaciones totalmente separadas; rol no autorizado no consulta ninguna.
11. Un estudiante no puede escribir su propio `totalScore`, falsificar aula o alterar puntuaciones ajenas.
12. Checkpoints y puntos pendientes recuperan correctamente de fallos de red y no se duplican con doble envío/concurrencia.
13. Al cambiar de dispositivo solo se recupera puntuación confirmada y progreso remoto; al seguir local se recupera paso exacto si corresponde.
14. Proyección desactivada por defecto; el docente puede activar/desactivar, elegir vista segura, ocultar participación y reiniciar temporada sin borrar progreso pedagógico.
15. Empates y oportunidades desiguales se tratan con reglas explícitas; nunca desempatar por rapidez.
16. Voz, Bit, pantalla completa, mapa, imprimibles, partidas existentes y assets aprobados permanecen funcionales.
17. Ejecutar pruebas de reglas con emulador, lint, tipos, build, pruebas de UI y rendimiento cuando herramientas lo permitan; documentar lo no probado.

## 16. Entregables y reporte de Codex

Actualiza documentación real (sin generar duplicados absurdos) sobre inventario de minijuegos, reglas de puntos, política de reintentos/empates, identidad pública vs privada, ranking y colecciones/reglas Firebase, pruebas de seguridad y costos, assets integrados y herramientas MCP. Registra versión del modelo de puntuación y procedimiento de migración.

Al finalizar cada iteración informa **EN ESPAÑOL**:
1. Qué encontraste y qué conservaste sin cambios por misión.
2. Qué nuevos retos/escenas y puntos implementaste realmente; dónde se prueban.
3. Cómo funciona el ranking real en named/anonymous, vista privada/proyectable y por qué la demo está aislada.
4. Qué archivos, reglas, tests y recursos cambiaste.
5. Resultados literales de las pruebas que ejecutaste, fallos y aspectos no verificados.
6. **Qué MCP me recomiendas instalar (si alguno), nombre verificado, motivo, instrucciones y costos/permisos**; qué resolviste sin MCP.
7. Próximo bloque prioritario para seguir construyendo el videojuego.

**EMPIEZA AHORA. Conserva y mejora lo que ya existe; incorpora desafíos optativos con puntos motivadores, ranking de aula real protegido y una aventura más jugable. SEIS MISIONES, NO MÁS.**
