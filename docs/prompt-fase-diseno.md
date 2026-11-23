# INSTRUCCIÓN MAESTRA PARA CODEX
## Guardianes Digitales — Evolución multiplataforma, PWA, funcionamiento híbrido, Firebase y actividades importadas

### 1. Rol y objetivo general

Actúa como arquitecto principal de software, desarrollador senior de React y aplicaciones multiplataforma, especialista en Firebase, PWA, aplicaciones offline-first, pruebas de calidad y experiencia de usuario educativa.

Trabajarás directamente sobre el repositorio existente `ciudadania-digital-app`, que contiene el instrumento de investigación educativa y el OVA Guardianes Digitales.

**No debes reconstruir el proyecto desde cero.**

El sistema ya tiene numerosas funcionalidades desarrolladas y una investigación educativa en ejecución. Tu trabajo consiste en analizar la arquitectura existente, aprovechar los componentes actuales e incorporar nuevas capacidades de forma segura, progresiva, mantenible y técnicamente justificada.

Queremos conseguir una experiencia educativa multiplataforma de alta calidad, preservando el funcionamiento actual del instrumento de investigación.

Toda decisión debe fundamentarse en el código real del repositorio. No debes suponer cómo está organizado el proyecto sin inspeccionarlo.

### 2. Contexto pedagógico y funcional

Guardianes Digitales es un objeto virtual de aprendizaje orientado al fortalecimiento de la ética, la convivencia y la ciudadanía digital en estudiantes de quinto grado.

El OVA utiliza una narrativa gamificada ambientada en Ciudad Conecta, con seis misiones temáticas, personajes, escenas interactivas, decisiones, actividades, desafíos, apoyos pedagógicos y recursos multimedia.

Las seis misiones son:

| Sesión | Misión | Eje pedagógico |
|---|---|---|
| S01 | Antes de compartir pienso y pregunto | Consentimiento, imágenes, privacidad y dignidad |
| S02 | No soy solo espectador | Burlas digitales, roles, apoyo y convivencia |
| S03 | Detectives digitales | Verificación de información, fuentes y evidencias |
| S04 | Activa tu ALERTA digital | Seguridad, datos privados y desconocidos |
| S05 | Repara y reconstruye el puente digital | Conflictos, perspectivas y reparación |
| S06 | Consejo digital en acción | Integración de criterios y acuerdos de ciudadanía digital |

Estas denominaciones proceden del diseño pedagógico. Comprueba su correspondencia con los identificadores, títulos y contenidos realmente utilizados en la aplicación.

No alteres unilateralmente los objetivos pedagógicos, las secuencias, las decisiones narrativas ni las actividades ya desarrolladas.

El proyecto también dispone de un modo demostración para facilitar su revisión académica y de una modalidad de exploración libre que permite al docente navegar por misiones y actividades sin completar necesariamente todo el recorrido.

**Debes conservar y perfeccionar estas funcionalidades, no sustituirlas por un demo simplificado.**

### 3. Regla fundamental: proteger la investigación

La aplicación actual forma parte de una investigación educativa que ya está en funcionamiento.

Utiliza Firebase para conservar información relacionada con instrumentos, sesiones y el recorrido del OVA.

Esta investigación tiene prioridad absoluta en materia de integridad, estabilidad y conservación de información.

Reglas obligatorias:

- No eliminar, migrar ni sobrescribir registros de investigación.
- No modificar estructuras de colecciones existentes sin un análisis previo y autorización.
- No cambiar el funcionamiento actual de pretest, postest y sesiones reales.
- No alterar los mecanismos de identificación existentes de los estudiantes.
- No sustituir la autenticación de investigación por la autenticación anónima del modo demo.
- No mezclar resultados de investigación con resultados de demostración.
- No introducir cambios incompatibles con sesiones actualmente abiertas o guardadas.
- No realizar despliegues a producción sin autorización expresa.
- No modificar reglas de seguridad productivas sin validación previa.
- No ejecutar operaciones destructivas sobre Firebase.

Antes de cualquier implementación, identifica y documenta las dependencias entre el instrumento, Firebase y el OVA.

Trabaja en una rama aislada, pero solicita autorización antes de crearla en la fase de implementación. No modifiques la rama de producción directamente.

### 4. Resultado final esperado: dos aplicaciones instalables

Queremos mantener una única base de código, pero disponer de dos experiencias diferenciadas.

#### Aplicación A — Instrumento de investigación

Esta aplicación mantendrá la funcionalidad actual.

Requisitos:

1. Conservar su página principal, instrumentos, evaluaciones, sesiones y OVA integrado.
2. Mantener su conexión actual con Firebase.
3. Conservar las rutas y los flujos de investigación.
4. Incorporar una PWA propia, instalable desde la página principal del instrumento.
5. Disponer de un icono, nombre, manifiesto y ruta de inicio adecuados.
6. Evitar conflictos con la PWA independiente del OVA.

No necesitamos por ahora EXE ni APK para el instrumento.

Tampoco es obligatorio convertir toda la investigación en offline-first durante esta evolución.

La prioridad será mantener íntegramente el comportamiento actual y añadir una instalación PWA confiable.

#### Aplicación B — Guardianes Digitales, modo demostración

Esta será la prioridad principal del nuevo desarrollo.

Debe funcionar como aplicación independiente y abrir directamente el modo demostración del OVA, sin exigir navegar por el instrumento de investigación.

Distribuciones requeridas:

1. Versión web independiente.
2. PWA instalable.
3. Instalador Windows `.exe`.
4. Aplicación Android `.apk`.

La experiencia debe incluir las seis misiones, navegación, personajes, escenarios, audios, actividades, minijuegos, desafíos, sistema de ayuda, cierre del recorrido y exploración libre.

Los cuatro formatos deberán compartir la misma lógica educativa y de juego.

Evita duplicar innecesariamente componentes, contenidos o reglas de negocio.

Prioriza reutilización y separación de responsabilidades.

### 5. Funcionamiento híbrido automático del modo demo

El modo demostración deberá funcionar tanto con conexión como sin conexión.

**Nunca se preguntará al usuario si desea utilizar la aplicación online u offline.**

El comportamiento debe ser automático y transparente.

#### Con internet

- La aplicación funciona normalmente.
- Guarda los resultados y avances en almacenamiento local.
- Se autentica anónimamente con Firebase cuando corresponda.
- Sincroniza los registros pendientes con Firestore.
- Confirma las operaciones completadas.
- Continúa funcionando si Firebase presenta una interrupción temporal.

#### Sin internet

- El OVA puede abrirse y utilizarse.
- Funcionan las seis misiones y sus recursos esenciales.
- Funcionan las actividades y desafíos propios.
- Funcionan las ilustraciones, audios y narraciones incluidos.
- Se guardan localmente las decisiones, respuestas, puntuaciones y avances.
- El usuario puede cerrar y volver a abrir la aplicación.
- Puede exportar los resultados.
- No aparecen errores bloqueantes por ausencia de Firebase.

#### Recuperación de conexión

Cuando vuelve la conectividad:

1. Se comprueba la disponibilidad efectiva del servicio.
2. Se recupera o establece la autenticación anónima.
3. Se procesan los registros locales pendientes.
4. Se evitan duplicados.
5. Se confirma qué operaciones llegaron al servidor.
6. Se actualiza discretamente el estado de sincronización.

No consideres que estar conectado a una red Wi-Fi equivale a tener acceso efectivo a Firebase.

Diseña reintentos seguros, tolerancia a fallos y manejo de errores temporales.

No prometas sincronización cuando la aplicación esté completamente cerrada si la plataforma no la garantiza. El sistema deberá reintentar automáticamente al volver a abrirse.

### 6. Arquitectura de almacenamiento local

Audita primero el almacenamiento actualmente utilizado por el proyecto.

Después, propone e implementa la alternativa más adecuada para una arquitectura offline-first.

Evalúa IndexedDB, Dexie, los mecanismos de persistencia de Firestore y, cuando resulte necesario, alternativas específicas para aplicaciones nativas.

No introduzcas bibliotecas nuevas sin justificar su necesidad.

La solución debe permitir:

- Persistir el estado de las sesiones.
- Registrar avances de misiones.
- Guardar decisiones y respuestas.
- Conservar puntuaciones.
- Mantener estados de actividades.
- Reanudar recorridos.
- Registrar operaciones pendientes de sincronización.
- Manejar actualizaciones del esquema local.
- Evitar pérdidas de información durante actualizaciones o cierres inesperados.

Utiliza identificadores únicos estables para sesiones y registros.

Diseña operaciones idempotentes: reenviar una operación pendiente no debe producir registros duplicados.

Establece una estrategia explícita para conflictos, reintentos y confirmaciones.

La persistencia local será una parte esencial de la aplicación, no solamente un mecanismo secundario de emergencia.

### 7. Firebase y autenticación anónima invisible

Queremos utilizar el proyecto Firebase existente, pero con una separación estricta entre investigación y demostración.

#### Separación de datos

Audita las colecciones actuales y propone una estructura aislada para los registros del modo demo.

Como referencia, podría utilizarse una colección llamada:

`ova_demo_sessions`

No tomes este nombre como obligatorio si existe una alternativa más coherente con la estructura del repositorio.

Los registros deberán identificar, como mínimo:

- Identificador de sesión.
- Identificador anónimo correspondiente.
- Tipo de sesión: demostración.
- Modalidad de exploración cuando corresponda.
- Versión de aplicación.
- Plataforma de ejecución.
- Progreso del recorrido.
- Decisiones y resultados pertinentes.
- Fechas y metadatos necesarios.

No recolectes datos personales innecesarios.

#### Autenticación anónima

Implementa autenticación anónima de Firebase únicamente para la experiencia de demostración, sin mostrar formularios.

El usuario no debe introducir:

- Correo electrónico.
- Contraseña.
- Datos de registro.
- Nombre obligatorio.

Si el usuario tiene conexión, la autenticación debe gestionarse automáticamente.

Si abre la aplicación por primera vez sin internet, se iniciará una sesión local independiente y la autenticación con Firebase quedará pendiente.

Cuando se recupere la conexión, el sistema podrá vincular la identidad local con la identidad anónima de Firebase.

Evita crear usuarios anónimos nuevos cada vez que se abre el juego.

#### Seguridad

Implementa o propone reglas de seguridad que:

- Aíslen las colecciones del demo.
- Impidan acceder a los datos de investigación.
- Eviten leer registros de otros usuarios sin autorización.
- Limiten las escrituras a las operaciones permitidas.
- Validan las estructuras y tamaños de los registros.
- No concedan privilegios administrativos a usuarios anónimos.

Evalúa mecanismos complementarios contra escrituras abusivas cuando resulten necesarios, sin introducir complejidad desproporcionada.

Prueba las reglas de seguridad en un entorno controlado antes de cualquier modificación productiva.

La experiencia del demo debe seguir siendo funcional aunque Firebase, su autenticación o sus reglas rechacen temporalmente una operación.

### 8. Exportación completa de resultados

El modo demostración deberá permitir exportar sus datos localmente en tres formatos:

- Excel `.xlsx`.
- PDF `.pdf`.
- JSON `.json`.

Las tres opciones deben funcionar sin conexión.

#### Excel

Debe presentar datos estructurados para consulta y análisis:

- Sesiones.
- Misiones.
- Actividades.
- Decisiones.
- Respuestas.
- Puntuaciones, cuando corresponda.
- Fechas y metadatos pertinentes.

#### PDF

Debe generar un informe legible y bien presentado.

Incluye identificación de la sesión demo, resumen del recorrido, progreso, resultados disponibles y datos relevantes.

No inventes valoraciones pedagógicas ni conclusiones que el sistema no pueda fundamentar.

#### JSON

Debe conservar la información estructurada con suficiente fidelidad para respaldos, auditoría y posibles importaciones posteriores.

Incluye versión de esquema y metadatos técnicos necesarios.

#### Requisitos adicionales

- No depender de servicios externos para generar archivos.
- No requerir Firebase para exportar.
- Utilizar bibliotecas compatibles con navegador, Tauri y Capacitor, o adaptaciones justificadas.
- Verificar codificación, integridad, contenido y descarga en cada plataforma.
- No incluir credenciales, tokens ni información técnica sensible.
- Si es viable, incorporar importación segura de respaldos JSON sin sobrescribir sesiones existentes.

Las exportaciones son complementarias a Firebase: no sustituyen la sincronización automática.

### 9. PWA del instrumento y PWA del OVA

Necesitamos dos instalaciones diferenciadas.

#### PWA del instrumento

Debe instalarse desde la página principal y abrir directamente el instrumento de investigación.

No debe redirigir al modo demo.

Debe conservar sus flujos actuales y respetar las rutas existentes.

#### PWA del OVA

Debe instalarse desde una página dedicada a Guardianes Digitales.

Al abrirse desde el dispositivo, debe entrar directamente a la experiencia de demostración.

Debe incluir recursos esenciales para funcionamiento offline después de su descarga inicial.

#### Requisitos comunes

- Identidad gráfica apropiada.
- Iconos de instalación.
- Manifiestos válidos.
- `id`, `start_url` y `scope` correctamente configurados.
- Service Workers independientes cuando corresponda.
- Estrategia de actualización y versionado.
- Manejo de caché.
- Prevención de conflictos entre las dos PWA.
- Compatibilidad con las rutas y los despliegues existentes.

Preferimos mantener ambas experiencias dentro del mismo repositorio, idealmente con despliegues diferenciados.

Sin embargo, evalúa la estructura real antes de establecer la solución definitiva.

Para la PWA del OVA debe existir una comprobación verificable de que los recursos esenciales están disponibles offline.

No muestres «Disponible sin conexión» si la descarga de recursos todavía no ha concluido satisfactoriamente.

### 10. Instalador Windows

Estudia la incorporación de Tauri como alternativa principal para generar el instalador del modo demostración.

Debes verificar:

- Compatibilidad con el proyecto actual.
- Empaquetado de todos los recursos esenciales.
- Funcionamiento offline desde la primera ejecución.
- Persistencia local.
- Integración con Firebase.
- Exportación de archivos.
- Apertura segura de enlaces externos.
- Pantalla completa y comportamiento de ventanas.
- Identidad visual e iconografía.
- Instalación y desinstalación.

El instalador debe poder ejecutarse en un equipo Windows compatible sin conexión a internet.

Revisa específicamente la dependencia de Microsoft WebView2.

Si se utiliza Tauri, configura un método que no requiera descargar componentes durante la instalación, por ejemplo el instalador offline de WebView2, según la versión seleccionada.

No declares que el EXE es completamente instalable offline sin comprobar este requisito.

Si el entorno de compilación no permite generar o verificar el instalador, documenta exactamente qué falta y cómo completar la compilación.

### 11. Aplicación Android

Evalúa Capacitor como opción preferente para generar el APK.

Debe:

- Incluir localmente los recursos esenciales.
- Funcionar sin internet desde la primera ejecución.
- Mantener la experiencia del videojuego.
- Guardar y reanudar sesiones.
- Sincronizar con Firebase cuando exista conexión.
- Exportar resultados.
- Abrir actividades importadas mediante enlaces externos.
- Respetar la navegación de Android y la disposición responsive.
- Gestionar adecuadamente permisos y almacenamiento.

Evita permisos innecesarios.

Verifica la compatibilidad de las bibliotecas utilizadas con el WebView de Android.

Distingue los APK de prueba de los paquetes preparados para distribución, incluyendo firma y requisitos correspondientes.

No introduzcas credenciales privadas de firma en el repositorio.

### 12. Experiencia de usuario y calidad visual

Guardianes Digitales ya cuenta con identidad visual, personajes, escenarios y una experiencia gamificada desarrollada.

Debes conservar el estilo gráfico aprobado.

No rediseñes arbitrariamente las ilustraciones, personajes o identidad visual.

Revisa la experiencia del modo demostración, especialmente:

- Pantalla inicial.
- Mapa de misiones.
- Navegación entre pasos.
- Menú de Misiones.
- Menú de Desafíos.
- Ayuda y tutorial de Bit.
- Ajustes.
- Selector de narración.
- Pantalla completa.
- Sistema de puntuaciones.
- Estado de sesión.
- Botones para volver y continuar.
- Pantalla final del recorrido.
- Exploración libre para docentes.

La exploración libre debe permitir revisar misiones y pasos sin completar obligatoriamente las actividades anteriores.

Sin embargo, no debe alterar las reglas del modo normal de investigación.

Distingue claramente el progreso real de una sesión demo y las acciones realizadas en modo de exploración libre, para no producir estadísticas engañosas.

Cuando se habilite la exploración libre, debe mantenerse la función de tutorial específico con Bit.

Los controles y mensajes deben ser consistentes en computador, tableta y móvil.

Prioriza accesibilidad, legibilidad, rendimiento, navegación por teclado cuando corresponda y reducción de movimiento.

No elimines funcionalidades importantes por motivos de rendimiento sin justificarlo y solicitar autorización.

### 13. Recursos multimedia y disponibilidad offline

Audita todos los recursos del OVA:

- Ilustraciones.
- Escenarios.
- Personajes.
- Objetos interactivos.
- Animaciones.
- Audios y narraciones.
- Efectos de sonido.
- Fuentes tipográficas.
- Iconos.
- Minijuegos.
- Recursos descargables.
- Dependencias externas.

Verifica específicamente los audios previamente integrados y las modalidades de narración existentes.

Los recursos esenciales deberán empaquetarse o almacenarse localmente.

No deben depender de llamadas en tiempo real a servicios externos para funcionar.

Si existen recursos alojados en servidores externos, identifica cómo sustituir esa dependencia por recursos locales autorizados.

No vuelvas a generar audios, personajes o ilustraciones que ya estén aprobados, salvo que exista una necesidad demostrada y autorizada.

### 14. Actividades importadas

Existe un requisito académico adicional denominado **actividades importadas**.

Se trata de actividades educativas externas y complementarias, una por cada una de las seis misiones.

Podrán proceder de Wayground, Kahoot u otras plataformas educativas.

No constituyen actividades centrales del OVA.

Tampoco deben confundirse con los desafíos y minijuegos propios de Guardianes Digitales.

#### Implementación requerida

Prepara seis registros configurables, uno por misión.

Cada registro deberá contener:

- Identificador de misión.
- Nombre de la actividad.
- Plataforma.
- URL externa.

Por ahora, los nombres, las plataformas concretas y los enlaces están pendientes de definición.

No inventes actividades ni enlaces.

#### Presentación en la interfaz

Diseña un acceso pequeño, claro y coherente con la identidad del OVA.

La actividad importada podrá ofrecerse al finalizar cada misión.

También podrá incorporarse una subsección pequeña llamada «Actividades importadas» dentro de la pestaña Desafíos, claramente separada de los desafíos internos.

No debe ocupar un espacio excesivo ni complicar la navegación.

Las actividades importadas:

- Serán opcionales.
- No otorgarán puntos.
- No desbloquearán misiones.
- No alterarán el progreso obligatorio.
- No intervendrán en los instrumentos de investigación.
- No generarán resultados evaluativos internos.
- No requerirán integración con las API de plataformas externas.
- No exigirán guardar información adicional en Firebase.

Cuando no se haya configurado un enlace, el sistema debe presentar un estado pendiente adecuado, sin botones rotos.

Cuando el usuario esté offline, debe indicarse discretamente que la actividad externa requiere conexión.

Al abrirse, se utilizará un mecanismo seguro y compatible con la plataforma.

El OVA debe seguir funcionando normalmente independientemente de estas actividades.

#### Configuración futura

Debe ser sencillo agregar posteriormente los seis nombres, plataformas y URL modificando una configuración centralizada, sin tener que rediseñar componentes.

### 15. Pruebas obligatorias y criterios de calidad

No será suficiente con que una funcionalidad compile.

Debemos comprobar su funcionamiento real.

Diseña una estrategia de pruebas automáticas y manuales que incluya:

#### Compatibilidad

- Instrumento web actual.
- PWA del instrumento.
- Demo web.
- PWA del demo.
- Windows.
- Android.

#### Conectividad

- Primer inicio con internet.
- Primer inicio completamente offline en EXE y APK.
- PWA previamente instalada y preparada para uso offline.
- Pérdida de conexión durante una misión.
- Recuperación de conexión durante una sesión.
- Firebase temporalmente inaccesible.
- Reintentos posteriores.
- Reinicio de la aplicación con registros pendientes.

#### Almacenamiento

- Guardado de respuestas.
- Conservación de puntuaciones.
- Reanudación.
- Reinicio voluntario.
- Migración de versiones locales.
- Integridad de los datos.
- Prevención de duplicados.
- Exportación de Excel, PDF y JSON.

#### Seguridad e investigación

- Los datos del demo no se mezclan con investigación.
- Las colecciones existentes no se alteran.
- Las sesiones de investigación siguen funcionando.
- La autenticación anónima no concede permisos sobre información ajena.
- Las reglas Firebase rechazan accesos no autorizados.
- Los registros demo no contaminan reportes de investigación.

#### Experiencia educativa

- Funcionan las seis misiones.
- Funcionan los minijuegos.
- Funcionan los audios.
- Funcionan los controles de navegación.
- Se conserva el tutorial de Bit.
- Funciona la exploración libre.
- Se mantiene la experiencia visual.
- Los desafíos y actividades importadas no bloquean el recorrido.
- El cierre de la sexta misión funciona correctamente.

Documenta qué pruebas se ejecutaron, cuáles aprobaron, cuáles fallaron y cuáles quedaron pendientes por limitaciones del entorno.

No informes pruebas como aprobadas cuando solo exista una inspección estática del código.

### 16. Organización del trabajo por fases

Debes trabajar por fases independientes, con entregables verificables.

**La primera ejecución de esta instrucción será exclusivamente de auditoría y planificación. No avances a implementación sin mi autorización.**

#### Fase 0 — Auditoría técnica integral

Objetivo: comprender el sistema actual y diseñar la evolución sin modificar su funcionamiento.

Actividades:

1. Inspeccionar estructura, dependencias y configuración.
2. Identificar las rutas de investigación y demostración.
3. Revisar los componentes compartidos del OVA.
4. Analizar el sistema de sesiones y almacenamiento.
5. Revisar la conexión actual con Firebase.
6. Evaluar autenticación y reglas existentes en la medida en que estén disponibles.
7. Identificar recursos multimedia y dependencias externas.
8. Evaluar viabilidad de dos PWA.
9. Evaluar viabilidad de Tauri y Capacitor.
10. Identificar riesgos técnicos.
11. Diseñar la arquitectura recomendada.
12. Establecer el plan de implementación y pruebas.

No modificar código, configuraciones, reglas Firebase ni despliegues.

La única modificación autorizada en esta fase es crear el documento técnico solicitado en la sección 17.

Al finalizar, detenerte y solicitar aprobación para comenzar la Fase 1.

#### Fase 1 — Preparación y separación arquitectónica

Con autorización previa:

- Crear una rama de trabajo segura.
- Preparar puntos de entrada diferenciados para instrumento y demo.
- Aislar configuraciones y servicios cuando sea necesario.
- Conservar el código compartido del OVA.
- Preparar la separación de datos y autenticación.
- Establecer pruebas básicas de regresión.

No modificar funcionalidades innecesariamente.

#### Fase 2 — Persistencia local y sincronización Firebase

- Implementar almacenamiento local.
- Crear identidad y sesiones locales.
- Incorporar autenticación anónima invisible.
- Preparar colecciones y reglas del demo en entorno de pruebas.
- Implementar sincronización automática.
- Gestionar errores, reintentos y confirmaciones.
- Probar integridad y ausencia de duplicados.
- Comprobar que la investigación sigue intacta.

#### Fase 3 — Funcionamiento offline y exportaciones

- Eliminar dependencias externas esenciales durante el uso del juego.
- Preparar recursos multimedia offline.
- Verificar las seis misiones sin conexión.
- Garantizar guardado y reanudación.
- Implementar exportaciones Excel, PDF y JSON.
- Ejecutar pruebas de funcionamiento y regresión.

#### Fase 4 — PWA del instrumento y PWA del OVA

- Implementar manifiestos e identidades.
- Configurar rutas independientes.
- Incorporar Service Workers y estrategias de caché.
- Implementar verificación de recursos offline en el demo.
- Comprobar instalación y apertura de cada PWA.
- Verificar que no existen conflictos entre instalaciones.

#### Fase 5 — Instalador Windows

- Integrar y configurar Tauri, si la auditoría confirma su conveniencia.
- Empaquetar recursos.
- Generar instalador EXE.
- Garantizar instalación offline.
- Verificar almacenamiento, Firebase y exportaciones.
- Documentar requisitos de compilación y distribución.

#### Fase 6 — Aplicación Android

- Integrar Capacitor, si resulta técnicamente adecuado.
- Configurar recursos y permisos.
- Generar APK.
- Verificar funcionamiento offline.
- Probar almacenamiento, sincronización y exportaciones.
- Resolver diferencias de navegación y comportamiento móvil.

#### Fase 7 — Actividades importadas y perfeccionamiento UX

- Preparar los seis registros configurables.
- Integrar accesos en las misiones.
- Crear la subsección complementaria si se considera conveniente.
- Manejar conectividad y enlaces ausentes.
- Revisar consistencia visual y navegación.
- Corregir problemas de experiencia de usuario detectados durante las fases anteriores.

Esta fase podrá adelantarse parcialmente si la arquitectura lo permite, siempre que no introduzca riesgos.

#### Fase 8 — Auditoría final y consolidación

- Ejecutar pruebas funcionales integrales.
- Revisar regresiones en investigación.
- Validar funcionamiento online y offline.
- Verificar autenticación y seguridad.
- Revisar instaladores.
- Verificar las dos PWA.
- Revisar exportaciones.
- Comprobar integración visual.
- Actualizar documentación.
- Preparar la entrega técnica final.

Ninguna fase se considerará terminada si presenta fallos críticos sin resolver.

En cada fase, informa las modificaciones realizadas y los resultados de las pruebas.

Si una fase necesita una decisión importante o un cambio de alcance, detente y solicita autorización.

### 17. DOCUMENTO TÉCNICO OBLIGATORIO EN MARKDOWN

Este es uno de los requisitos principales de la instrucción.

Debes crear y mantener actualizado un documento Markdown en la siguiente ruta:

`docs/guardianes-digitales/PLAN_TECNICO_OVA_MULTIPLATAFORMA.md`

Si la carpeta correspondiente no existe, créala sin reorganizar innecesariamente el resto de la documentación.

Este archivo será nuestro documento maestro de seguimiento técnico.

Debe quedar guardado dentro del repositorio para poder descargarlo y compartirlo posteriormente con ChatGPT.

#### Estructura obligatoria del documento

**1. Resumen ejecutivo**

Explica brevemente el objetivo de la evolución y las dos aplicaciones previstas.

**2. Estado real del proyecto**

Identifica tecnologías, dependencias, rutas, componentes, recursos y funcionalidades existentes.

Distingue claramente:

- Comprobado en código.
- Comprobado mediante pruebas.
- Propuesto.
- Pendiente de verificar.

**3. Arquitectura actual**

Describe la relación entre instrumento, OVA, modo demo, almacenamiento y Firebase.

Incluye rutas y archivos relevantes del repositorio.

**4. Hallazgos de auditoría**

Presenta los principales hallazgos técnicos, indicando su importancia y las evidencias que los respaldan.

**5. Riesgos y medidas preventivas**

Incluye especialmente protección de investigación, pérdida de datos, conflictos de autenticación, funcionamiento offline y compatibilidad multiplataforma.

**6. Arquitectura objetivo recomendada**

Describe la separación entre aplicaciones, almacenamiento, sincronización, PWA y empaquetado nativo.

Justifica las tecnologías propuestas.

**7. Diseño del almacenamiento y Firebase**

Especifica:

- Modelo de sesión.
- Modelo de registros.
- Identificadores.
- Estados de sincronización.
- Autenticación anónima.
- Separación de colecciones.
- Reglas y seguridad.
- Resolución de conflictos.
- Estrategia de migraciones.

**8. Estrategia multiplataforma**

Describe la configuración prevista para web, las dos PWA, Windows y Android.

**9. Recursos y dependencias offline**

Presenta un inventario de recursos esenciales y cualquier dependencia externa que deba resolverse.

**10. Actividades importadas**

Incluye una tabla de seis registros pendientes:

| Misión | Nombre | Plataforma | URL | Estado |
|---|---|---|---|---|
| S01 | Pendiente | Pendiente | Pendiente | Sin configurar |
| S02 | Pendiente | Pendiente | Pendiente | Sin configurar |
| S03 | Pendiente | Pendiente | Pendiente | Sin configurar |
| S04 | Pendiente | Pendiente | Pendiente | Sin configurar |
| S05 | Pendiente | Pendiente | Pendiente | Sin configurar |
| S06 | Pendiente | Pendiente | Pendiente | Sin configurar |

**11. Plan de implementación**

Incluye las fases, dependencias, tareas, entregables y criterios de aceptación.

**12. Matriz de pruebas**

Incluye escenario, plataforma, resultado esperado, resultado observado, evidencia y estado.

**13. Registro de decisiones**

Documenta las decisiones relevantes y su justificación.

**14. Seguimiento por fases**

Mantén una tabla con:

- Fase.
- Estado.
- Funcionalidades abordadas.
- Archivos modificados.
- Pruebas.
- Riesgos.
- Pendientes.

**15. Información para actualizar la Fase de Diseño académica**

Este apartado es especialmente importante.

Prepara un resumen técnico-pedagógico que pueda compartirse posteriormente con ChatGPT para actualizar el documento académico existente.

Debe identificar:

- Las decisiones de diseño de la solución multiplataforma.
- El comportamiento híbrido online/offline.
- La propuesta de almacenamiento y sincronización.
- La separación entre investigación y demostración.
- La función de las PWA y de los instaladores.
- Las posibilidades de exportación.
- La incorporación de actividades importadas.
- Las implicaciones pedagógicas y de accesibilidad.

Relaciona estas decisiones con las secciones pertinentes del documento académico: storyboard, actividades de aprendizaje, experiencia de usuario, recursos tecnológicos y criterios de aceptación.

**IMPORTANTE:** el documento académico corresponde a la FASE DE DISEÑO.

Por lo tanto, la información preparada para trasladar a él debe estar redactada como propuesta, especificación o decisión de diseño, no como informe de implementación.

Utiliza formulaciones como:

- Se propone...
- Se contempla...
- Se diseñará...
- Se prevé incorporar...
- La aplicación permitirá...
- El sistema dispondrá de...

No presentes como resultados ejecutados funcionalidades que forman parte de la planificación.

Este principio aplica al contenido destinado al documento académico, aunque el informe técnico sí deba registrar qué desarrollos se han realizado realmente.

**16. Pendientes, decisiones y siguientes pasos**

Identifica información faltante, decisiones por aprobar y tareas pendientes.

#### Reglas de mantenimiento del Markdown

- Crear el archivo durante la Fase 0.
- Actualizarlo después de cada fase.
- No sustituirlo por múltiples documentos redundantes.
- No eliminar hallazgos históricos importantes.
- Registrar cambios y decisiones relevantes.
- Incluir referencias a rutas reales del código.
- No incluir credenciales, secretos ni datos personales de estudiantes.
- Mantenerlo legible y suficientemente detallado para permitir una revisión técnica externa.
- Evitar textos extensos sin información comprobable.
- Indicar siempre qué está terminado, qué está en desarrollo y qué está pendiente.

### 18. Relación con la documentación académica

Existe un documento académico denominado:

**Diseño del OVA Guardianes Digitales**

Corresponde a la Fase de Diseño del proyecto, elaborada para la Maestría en Pedagogía para la Era Digital de la Universidad Libre.

No debes modificar directamente ese documento durante esta tarea.

Tu responsabilidad es preparar información técnica verificada y decisiones de arquitectura que permitan actualizarlo posteriormente.

Si el documento académico está disponible en el repositorio, puedes consultarlo como referencia, pero no debes asumir que sus especificaciones representan necesariamente funcionalidades ya implementadas.

No confundas:

- Diseño pedagógico.
- Arquitectura técnica.
- Estado de implementación.
- Evaluación educativa.
- Resultados de investigación.

El objetivo es mantener coherencia entre estas dimensiones, sin alterar el propósito académico del documento.

### 19. Restricciones adicionales

- No reconstruir el repositorio.
- No generar aplicaciones separadas con lógica duplicada.
- No reemplazar Firebase.
- No romper rutas existentes.
- No modificar datos reales de investigación.
- No borrar documentos o recursos antiguos sin autorización.
- No realizar limpieza masiva del repositorio.
- No introducir dependencias innecesarias.
- No sustituir recursos gráficos o audios aprobados.
- No modificar automáticamente las seis misiones.
- No incorporar servicios de pago sin autorización.
- No agregar pantallas de registro visibles al demo.
- No exigir internet para iniciar el EXE o APK.
- No mezclar actividades importadas con evaluaciones internas.
- No afirmar que una prueba fue exitosa sin haberla realizado.
- No publicar cambios automáticamente.
- No exponer secretos ni información sensible en documentación o registros.

Preferir soluciones gratuitas, abiertas y mantenibles, compatibles con los recursos disponibles del proyecto.

### 20. Forma de trabajar y comunicar resultados

Trabaja con rigor técnico y autonomía en tareas previamente autorizadas.

No solicites confirmación para decisiones menores y reversibles que estén claramente dentro del alcance.

Sí debes detenerte cuando una decisión implique:

- Riesgo para la investigación.
- Modificación de datos o colecciones existentes.
- Cambios en autenticación o permisos productivos.
- Despliegues.
- Migraciones.
- Dependencias costosas o servicios de pago.
- Modificaciones significativas de arquitectura.
- Alteraciones de la experiencia pedagógica.
- Operaciones destructivas.
- Finalización de una fase que requiere aprobación para continuar.

Después de cada fase, entrega en el chat:

1. Resumen de lo realizado.
2. Principales hallazgos o cambios.
3. Pruebas ejecutadas y resultados.
4. Riesgos o problemas pendientes.
5. Ruta del documento Markdown actualizado.
6. Recomendación concreta para la fase siguiente.

No entregues únicamente mensajes genéricos de que el trabajo está terminado.

Prioriza resultados comprobables y explicaciones precisas.

### 21. INSTRUCCIÓN DE EJECUCIÓN INMEDIATA

Ahora debes comenzar exclusivamente por la **FASE 0 — AUDITORÍA TÉCNICA INTEGRAL**.

Tienes autorización para inspeccionar el repositorio y crear:

`docs/guardianes-digitales/PLAN_TECNICO_OVA_MULTIPLATAFORMA.md`

No tienes autorización todavía para modificar el código de la aplicación, alterar Firebase, crear despliegues ni comenzar la implementación.

Analiza el proyecto real, identifica sus capacidades actuales y prepara un plan detallado, fundamentado y seguro para implementar las fases restantes.

No es necesario que el Markdown tenga información definitiva de fases futuras que todavía no puedan verificarse. Registra las propuestas, hipótesis y pendientes con claridad.

Al terminar la Fase 0:

- Guarda el Markdown en la ruta solicitada.
- Comprueba que el archivo existe y contiene el diagnóstico y el plan.
- Presenta un resumen de los hallazgos más importantes.
- Identifica los riesgos prioritarios.
- Explica si recomiendas algún ajuste al plan original.
- Indica qué necesitamos aprobar antes de iniciar la Fase 1.

**DETENTE después de completar la auditoría. No continúes automáticamente con la implementación.**

El propósito es diseñar y ejecutar una evolución multiplataforma técnicamente sólida y pedagógicamente coherente, preservando íntegramente la investigación en funcionamiento y aprovechando el trabajo que ya existe en Guardianes Digitales.