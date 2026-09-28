# Master Platform Roadmap

## Evolución integral de la plataforma del proyecto de grado

Este documento define la visión general, principios técnicos y hoja de ruta para evolucionar los proyectos actuales hacia una **única plataforma web** que reúna los diferentes instrumentos, actividades y componentes digitales del proyecto de investigación.

Este archivo funciona como **documento maestro de contexto**.

No implica que todas las fases deban implementarse simultáneamente.

Cada fase será ejecutada de manera independiente mediante instrucciones específicas a Codex.

---
La segunda aplicación, que contiene actualmente la unidad didáctica “¿Qué harías tú? Decisiones que cambian la historia”, está dentro de este mismo repositorio en:
ciudadania-digital/

Los documentos Word originales de las encuestas están en:
docs/encuestas/

# 1. VISIÓN GENERAL

Actualmente existen dos proyectos principales:

## 1.1. Aplicación principal del proyecto de investigación

Aplicación desarrollada principalmente con:

- Next.js
- TypeScript
- pnpm
- Firebase
- Firestore
- Firebase Authentication

Actualmente contiene funcionalidades relacionadas con elementos como:

- administración;
- instituciones;
- usuarios;
- docentes;
- instrumentos;
- aplicación mediante códigos de sesión;
- pretest;
- postest;
- almacenamiento de respuestas;
- dashboards;
- resultados;
- administración general del proyecto.

Esta aplicación será la **base de la plataforma final**.

---

## 1.2. Aplicación de unidad didáctica

Existe un segundo proyecto independiente desarrollado inicialmente con:

- React;
- Vite;
- TypeScript.

Contiene actualmente la unidad didáctica:

**“¿Qué harías tú? Decisiones que cambian la historia”**

Esta aplicación incluye una experiencia educativa interactiva relacionada con ciudadanía digital, razonamiento ético, convivencia, perspectivas, decisiones y consecuencias.

Su identidad visual y experiencia general son una referencia importante para el rediseño visual de la plataforma principal.

Sin embargo, esta aplicación no debe mantenerse como una segunda web independiente.

La meta es migrarla e integrarla correctamente dentro del proyecto principal.

---

# 2. OBJETIVO FINAL

Construir una sola plataforma web que concentre todos los componentes digitales del proyecto de investigación.

Conceptualmente, el proceso investigativo puede representarse como:

**Caracterización → Pretest → Intervención educativa → Postest → Resultados**

Sin embargo, estos componentes no deben quedar técnicamente acoplados de manera innecesaria.

Cada módulo debe conservar su independencia funcional y metodológica.

---

# 3. COMPONENTES PRINCIPALES DE LA PLATAFORMA

La plataforma final debe contemplar al menos los siguientes módulos.

---

## 3.1. Encuesta inicial de caracterización de estudiantes

Debe incorporarse una encuesta inicial de caracterización dirigida a estudiantes.

Características principales:

- independiente del pretest;
- anónima;
- aplicada antes o al inicio del proceso investigativo;
- el docente crea una sesión;
- la sesión genera un código de acceso;
- el estudiante entra mediante el código;
- no requiere cuenta del estudiante;
- las respuestas se almacenan en Firebase/Firestore;
- el docente puede consultar resultados;
- debe existir exportación para análisis posterior.

La encuesta debe digitalizar fielmente el documento institucional disponible en el proyecto.

No se deben inventar preguntas ni cambiar el sentido metodológico del instrumento.

---

## 3.2. Encuesta de caracterización para familias

Debe existir también una encuesta independiente dirigida a:

- padres;
- madres;
- acudientes;
- familias.

Características:

- anónima;
- independiente de la encuesta estudiantil;
- independiente del pretest/postest;
- el docente crea una sesión;
- se genera un código y, cuando sea conveniente, un enlace directo;
- las familias pueden responder desde celular sin iniciar sesión;
- las respuestas se almacenan en Firestore;
- el docente puede consultar resultados;
- debe existir exportación.

La fuente de verdad será el documento de encuesta disponible en el proyecto.

---

## 3.3. Instrumento pretest/postest

La aplicación principal ya posee funcionalidad relacionada con el instrumento investigativo.

Debe mantenerse y mejorarse.

Debe continuar siendo conceptualmente independiente de las encuestas de caracterización.

El instrumento puede ser aplicado como:

- pretest;
- postest.

Debe conservar:

- anonimato;
- sesiones;
- códigos;
- versionado;
- persistencia;
- resultados;
- reproducibilidad de los datos históricos.

La implementación existente deberá ser auditada antes de refactorizarse.

---

# 4. UNIDADES DIDÁCTICAS DE INTERVENCIÓN

Después del pretest se desarrollan actividades de intervención educativa.

Actualmente existe una unidad:

**“¿Qué harías tú? Decisiones que cambian la historia”**

Sin embargo, la nueva arquitectura no debe asumir que esta será la única unidad.

Se debe desarrollar una estructura de:

# Banco de unidades didácticas

Inicialmente contendrá una sola unidad, pero deberá permitir incorporar otras posteriormente.

Conceptualmente podría existir una sección como:

- Banco de unidades didácticas
  - ¿Qué harías tú? Decisiones que cambian la historia
  - Unidad futura 2
  - Unidad futura 3
  - etc.

No se necesita construir todavía un CMS complejo si no resulta necesario.

La arquitectura sí debe permitir crecimiento sin requerir una nueva reestructuración importante.

---

# 5. UNA SOLA WEBAPP

La solución final debe ser una única aplicación.

No utilizar:

- iframe;
- redirecciones hacia una segunda aplicación;
- dos deploys unidos visualmente;
- una aplicación Next.js llamando externamente a la antigua aplicación Vite.

La unidad didáctica existente deberá migrarse correctamente a la arquitectura de la aplicación principal.

El proyecto final debe utilizar:

- Next.js;
- TypeScript;
- pnpm.

Las dependencias del proyecto Vite solo deben migrarse cuando sean realmente necesarias.

---

# 6. IDENTIDAD VISUAL

La identidad visual de la aplicación de la unidad didáctica servirá como referencia principal para la evolución visual de la plataforma.

Sin embargo, no se debe copiar indiscriminadamente cada pantalla.

Se debe extraer de ella un sistema de diseño coherente que pueda utilizarse en toda la plataforma.

La aplicación final debe sentirse:

- moderna;
- educativa;
- cercana;
- profesional;
- amigable;
- clara;
- accesible;
- visualmente coherente.

Debe evitarse una estética excesivamente infantil.

---

# 7. AUDITORÍA UI/UX

Uno de los principales objetivos del proyecto será simplificar profundamente la experiencia de uso.

Actualmente debe revisarse especialmente la complejidad para:

- administrador;
- docente;
- estudiante;
- familia.

Cada rol debe visualizar únicamente las acciones que necesita.

---

## 7.1. Administrador

Debe poder comprender fácilmente aspectos como:

- instituciones;
- usuarios;
- instrumentos;
- encuestas;
- unidades;
- sesiones;
- resultados;
- configuración.

Las funciones administrativas menos frecuentes no deben obstaculizar tareas cotidianas.

---

## 7.2. Docente

La experiencia del docente es prioritaria.

Un docente sin conocimientos técnicos debe poder comprender rápidamente:

- qué actividades puede aplicar;
- cómo crear una sesión;
- cómo obtener un código;
- cómo compartir el acceso;
- cuántas personas han respondido;
- cómo cerrar una sesión;
- cómo revisar resultados.

Debe evitarse exponer conceptos internos como:

- IDs de documentos;
- hashes;
- schemas;
- collections;
- snapshots;
- nombres técnicos internos de Firebase.

---

## 7.3. Estudiante

La experiencia debe ser extremadamente simple.

Conceptualmente:

1. entrar a la plataforma;
2. escribir un código;
3. la plataforma detecta qué actividad corresponde;
4. mostrar instrucciones;
5. realizar la actividad;
6. enviar/finalizar;
7. mostrar confirmación.

El estudiante no debería tener que elegir entre categorías técnicas como:

- pretest;
- session type;
- survey;
- module;
- instrument.

---

## 7.4. Familia

Debe ser incluso más simple.

Idealmente:

1. abrir enlace o introducir código;
2. leer instrucciones;
3. responder;
4. enviar;
5. recibir confirmación.

Debe funcionar especialmente bien en celulares.

---

# 8. SISTEMA UNIFICADO DE SESIONES

Actualmente existen sesiones relacionadas con el instrumento.

Se deberá analizar si conviene evolucionar este modelo hacia un concepto de sesión reutilizable para diferentes experiencias.

Conceptualmente pueden existir tipos equivalentes a:

- `student_characterization`
- `family_characterization`
- `pretest`
- `posttest`
- `didactic_unit`

Estos nombres son únicamente orientativos.

Codex deberá estudiar el modelo existente antes de decidir la implementación final.

No se debe reescribir una arquitectura que ya funciona si puede extenderse de manera limpia.

---

# 9. PORTAL ÚNICO POR CÓDIGO

Se desea simplificar la entrada de participantes.

Idealmente debe existir un único punto donde el usuario introduzca un código.

La aplicación:

1. valida el código;
2. identifica el tipo de sesión;
3. carga la experiencia correspondiente.

Por ejemplo:

- encuesta de estudiante;
- encuesta de familia;
- pretest;
- postest;
- unidad didáctica.

El participante no debería conocer la arquitectura interna del sistema.

---

# 10. PRIVACIDAD Y SEPARACIÓN DE DATOS

Este aspecto es crítico.

La plataforma manejará datos con diferentes niveles de identificación.

---

## 10.1. Datos anónimos

Deben considerarse anónimos:

- encuesta de caracterización de estudiantes;
- encuesta de familias;
- pretest;
- postest.

Las respuestas anónimas no deben almacenar:

- nombre;
- correo electrónico;
- Firebase UID;
- documento de identidad;
- referencia a un estudiante;
- perfil del usuario;
- identificadores indirectos innecesarios.

Se puede utilizar un identificador técnico aleatorio para el documento de respuesta, siempre que no permita identificar a la persona.

---

## 10.2. Datos de intervención

Las unidades didácticas sí pueden requerir asociación con estudiantes.

Esto permitirá analizar:

- progreso;
- participación;
- respuestas;
- decisiones;
- resultados;
- desarrollo durante la intervención.

Estos datos pueden ser identificables o pseudonimizables según lo que determine posteriormente la metodología.

---

## 10.3. Separación estructural

Los datos identificados de la intervención no deben permitir relacionar automáticamente las respuestas anónimas con un estudiante.

No se debe crear un identificador común oculto que permita posteriormente cruzar:

- pretest;
- postest;
- encuestas;

con un estudiante específico, salvo que la metodología del proyecto determine explícitamente otra cosa en el futuro.

Por defecto deben permanecer independientes.

---

# 11. FIREBASE Y FIRESTORE

Firebase seguirá siendo la base principal de persistencia.

Se deberá auditar:

- Firebase Authentication;
- Firestore;
- colecciones;
- subcolecciones;
- security rules;
- índices;
- consultas;
- aislamiento por institución;
- permisos;
- roles;
- sesiones;
- respuestas;
- agregaciones;
- exportaciones.

La arquitectura deberá evitar:

- colecciones difíciles de mantener;
- duplicación innecesaria;
- arrays ilimitados;
- documentos excesivamente grandes;
- consultas costosas;
- lecturas innecesarias;
- escrituras inseguras desde cliente;
- filtraciones entre instituciones.

---

# 12. VERSIONADO Y REPRODUCIBILIDAD

Para investigación es importante preservar qué versión exacta se aplicó.

Debe poder determinarse qué versión de:

- una encuesta;
- el instrumento;
- una unidad didáctica;

fue utilizada en una sesión histórica.

Editar posteriormente una definición no debe alterar retroactivamente el significado de los datos previamente recolectados.

Cuando sea adecuado deberán utilizarse mecanismos como:

- versiones;
- snapshots;
- hashes;
- immutable definitions;
- referencias históricas.

La implementación deberá aprovechar mecanismos existentes cuando ya estén correctamente resueltos.

---

# 13. RESULTADOS

Debe existir una experiencia de resultados coherente.

Desde UI puede existir una sección global:

**Resultados**

pero internamente se debe mantener una separación conceptual entre:

- caracterización de estudiantes;
- caracterización de familias;
- pretest;
- postest;
- comparación pre/post;
- intervención;
- progreso en unidades didácticas.

No mezclar métricas que metodológicamente representan cosas diferentes.

---

# 14. EXPORTACIÓN

Los datos deberán poder exportarse para análisis posterior.

Las exportaciones deben preservar:

- sesión;
- versión del instrumento;
- respuestas;
- timestamps relevantes;
- identificadores técnicos necesarios;
- metadatos metodológicos pertinentes.

Las exportaciones de datos anónimos no deben contener información personal.

---

# 15. BANCO DE UNIDADES DIDÁCTICAS

La arquitectura de unidades debe ser extensible.

Conceptualmente cada unidad podría poseer:

- id;
- slug;
- título;
- descripción;
- grado;
- área;
- duración;
- objetivos;
- portada;
- versión;
- estado;
- actividades;
- configuración;
- tipo de resultados;
- metadatos.

La implementación definitiva dependerá de la auditoría técnica.

Se debe evitar sobreingeniería prematura.

---

# 16. MIGRACIÓN DE LA UNIDAD EXISTENTE

La unidad:

**“¿Qué harías tú? Decisiones que cambian la historia”**

debe migrarse desde el proyecto React/Vite hacia Next.js.

Antes de migrar se debe inventariar:

- componentes;
- páginas;
- assets;
- imágenes;
- estilos;
- lógica;
- estados;
- audios;
- fuentes;
- animaciones;
- dependencias;
- navegación;
- almacenamiento;
- resultados.

Cada elemento debe clasificarse como:

- migrar;
- adaptar;
- reemplazar;
- eliminar.

La experiencia educativa no debe degradarse durante la migración.

---

# 17. PERSISTENCIA EN LAS UNIDADES DIDÁCTICAS

La intervención debe persistir información pedagógicamente relevante.

Dependiendo de la unidad, puede incluir:

- fecha de inicio;
- finalización;
- progreso;
- decisiones tomadas;
- cambios de decisión;
- reflexiones;
- respuestas;
- resultados;
- versión de la unidad.

No se debe recolectar telemetría innecesaria solamente porque técnicamente sea posible hacerlo.

---

# 18. ACCESIBILIDAD

Todas las nuevas funcionalidades deberán revisar:

- contraste;
- navegación mediante teclado;
- foco visible;
- semántica HTML;
- labels;
- mensajes de error;
- tamaños táctiles;
- ARIA cuando sea pertinente;
- legibilidad;
- reduced motion cuando sea necesario.

---

# 19. RESPONSIVE

La aplicación debe funcionar correctamente, como mínimo, en:

- celulares;
- tablets;
- Chromebooks;
- computadores portátiles;
- computadores de escritorio.

Las experiencias de estudiante y familia deben priorizar dispositivos pequeños.

---

# 20. ESTADOS DE INTERFAZ

El sistema visual deberá definir correctamente estados como:

- loading;
- skeleton;
- empty state;
- success;
- warning;
- error;
- disabled;
- session closed;
- session expired;
- invalid code;
- already completed;
- network failure;
- permission denied.

No deben quedar pantallas ambiguas o silenciosas ante errores.

---

# 21. PRINCIPIOS DE DESARROLLO

Durante toda la migración:

- utilizar pnpm;
- mantener TypeScript;
- favorecer TypeScript estricto;
- evitar `any`;
- evitar duplicación;
- crear componentes reutilizables;
- evitar componentes gigantes;
- separar lógica de presentación cuando sea apropiado;
- respetar boundaries cliente/servidor;
- mantener la arquitectura Next.js;
- no introducir nuevas dependencias sin justificación;
- no eliminar funcionalidades existentes sin motivo;
- no cambiar contenido científico de instrumentos;
- no agregar datos ficticios a producción.

---

# 22. VALIDACIÓN TÉCNICA

Después de cada fase relevante deben ejecutarse los comandos disponibles equivalentes a:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Si alguno de estos scripts no existe, debe documentarse.

Todo error causado por los cambios realizados debe corregirse antes de cerrar la fase.

---

# 23. DOCUMENTACIÓN

La documentación debe mantenerse dentro del repositorio.

Como mínimo se espera producir progresivamente archivos equivalentes a:

```text
docs/
├── master-platform-roadmap.md
├── platform-audit-and-migration-plan.md
├── data-model-and-privacy.md
├── ux-audit-final.md
└── next-development-roadmap.md
```

La documentación debe evolucionar con la implementación real.

---

# 24. FASES DEL PROYECTO

La implementación se realizará aproximadamente en estas fases.

---

## Fase 1 — Auditoría técnica, funcional y UX

Objetivo:

Comprender exhaustivamente ambos proyectos y los documentos antes de realizar modificaciones importantes.

Entregable principal:

`docs/platform-audit-and-migration-plan.md`

No realizar todavía la gran migración.

---

## Fase 2 — Fundaciones de plataforma y nuevo sistema UI/UX

Objetivo:

Crear la base visual y de navegación de la plataforma unificada.

Incluye:

- sistema de diseño;
- navegación;
- layouts;
- dashboards;
- simplificación por roles;
- portal de acceso;
- responsive;
- accesibilidad.

---

## Fase 3 — Encuesta de caracterización de estudiantes

Objetivo:

Digitalizar e integrar la encuesta anónima inicial para estudiantes.

Incluye:

- definición;
- sesiones;
- código;
- aplicación;
- persistencia;
- resultados;
- exportación;
- seguridad.

---

## Fase 4 — Encuesta para familias

Objetivo:

Digitalizar la encuesta anónima para padres/madres/acudientes.

Debe aprovechar la infraestructura construida para las encuestas sin duplicar innecesariamente lógica.

---

## Fase 5 — Banco de unidades didácticas y migración de la primera unidad

Objetivo:

Crear el sistema de unidades didácticas y migrar:

**“¿Qué harías tú? Decisiones que cambian la historia”**

a la aplicación principal Next.js.

---

## Fase 6 — Auditoría final de Firebase, datos y privacidad

Objetivo:

Revisar profundamente:

- modelo final;
- anonimato;
- seguridad;
- aislamiento;
- reglas;
- consultas;
- versionado;
- resultados;
- exportaciones.

Entregable:

`docs/data-model-and-privacy.md`

---

## Fase 7 — Auditoría UX integral

Objetivo:

Evaluar nuevamente la plataforma resultante desde la perspectiva de:

- administrador;
- docente;
- estudiante;
- familia.

Eliminar complejidad innecesaria.

Entregable:

`docs/ux-audit-final.md`

---

## Fase 8 — QA, refactor y preparación para producción

Objetivo:

Realizar una auditoría global final.

Incluye:

- tests;
- TypeScript;
- lint;
- build;
- Firebase;
- seguridad;
- responsive;
- performance;
- arquitectura;
- documentación.

Entregable adicional:

`docs/next-development-roadmap.md`

---

# 25. FORMA DE TRABAJO CON CODEX

Este documento es únicamente la **hoja de ruta general**.

Codex no debe ejecutar todas las fases automáticamente.

La dinámica de trabajo será:

```text
Roadmap general disponible
        ↓
Ejecutar una fase
        ↓
Revisar resultados
        ↓
Ajustar siguiente fase
        ↓
Ejecutar siguiente fase
```

Cada instrucción específica determinará claramente:

- qué fase está autorizada;
- qué puede modificar;
- qué no debe modificar;
- qué entregables producir;
- cuándo debe detenerse.

Si una fase descubre información que invalida parcialmente decisiones futuras de este roadmap, debe documentarse.

Las fases posteriores podrán actualizarse antes de ser ejecutadas.

---

# 26. PRINCIPIO FUNDAMENTAL

La prioridad no es desarrollar la mayor cantidad de funcionalidades posible en el menor número de cambios.

La prioridad es construir una plataforma:

- metodológicamente correcta;
- técnicamente sólida;
- segura;
- mantenible;
- usable;
- extensible;
- coherente.

Las decisiones estructurales deben tomarse después de inspeccionar el código real y no únicamente basándose en este documento.

---

# ESTADO ACTUAL

Actualización de seguimiento: 28 de septiembre de 2026. Las secciones anteriores conservan la visión general; el orden real de ejecución se ajustó mediante instrucciones específicas.

| Bloque | Estado y evidencia |
| --- | --- |
| Fase 1 | Auditoría realizada: `docs/platform-audit-and-migration-plan.md`. |
| Fase 2A | Fundaciones críticas y encuesta estudiantil implementadas localmente: `docs/phase-2a-implementation-report.md`. Adelantó el alcance funcional de la Fase 3. |
| Fase 2B | Continuación de las fundaciones UI/UX de la Fase 2, solicitada después del cierre de 2A. Navegación, paneles por roles y acceso: `docs/phase-2b-implementation-report.md`. |
| Fase 3 | Definición, sesiones, recepción en Firestore, resultados y exportación cubiertos en 2A y conservados en 2B. La publicación en producción sigue pendiente. |
| Fases 4–8 | Pendientes; no se ejecutan automáticamente al cerrar 2B. |

La segunda aplicación real está en **`convivencia-digital/`**, según la auditoría. Las referencias iniciales a `ciudadania-digital/` no describen la ubicación presente.

El siguiente bloque funcional del roadmap es la encuesta de familias (Fase 4), después de revisar la entrega actual y sus decisiones pendientes. No se ha iniciado su digitalización ni la migración de la segunda aplicación.
