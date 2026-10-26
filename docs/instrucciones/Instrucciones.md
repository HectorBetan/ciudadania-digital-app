## Instrumento multimodal de investigación — Pretest, postest, análisis de tesis y plataforma de unidades didácticas OVA

> **Actualización metodológica del 26 de octubre de 2026:** esta instrucción recibida planteaba códigos estables y comparación individual pareada. Posteriormente, los investigadores decidieron comparar solo resultados agregados de grupo, con códigos aleatorios diferentes para cada sesión y sin vincular pretest y postest por estudiante. Cada código personal se genera automáticamente al comenzar; el docente comparte solo el código de sesión, enlace o QR. La implementación y guía vigentes están en [`../research-prepost-operations.md`](../research-prepost-operations.md). Se conservan los requisitos originales siguientes como antecedente; los apartados de código estable, pareado y exportación de pares han sido sustituidos por esa decisión. La matriz académica externa debe registrar el cambio.



Actúa como **arquitecto senior de software, desarrollador full-stack, especialista en Firebase/Firestore, UI/UX educativo y sistemas de investigación con métodos mixtos**.

Tu misión es continuar y culminar la aplicación web que ya hemos construido para nuestro proyecto de grado de maestría de la Universidad Libre, optimizando el código existente, aprovechando las funcionalidades ya implementadas y evitando reconstrucciones innecesarias.

**NO estás comenzando un proyecto nuevo.** Existe una aplicación avanzada, con sesiones para estudiantes, administración docente, instrumentos, almacenamiento, análisis, gráficas, reportes y una primera unidad didáctica multimedia interactiva.

Debes inspeccionar lo estrictamente necesario, utilizar el conocimiento ya documentado en el repositorio, implementar cambios reales y ejecutar comprobaciones.

Algo importante es que actualmente al general el código de sesión se generan números muy largos y es maluco para los estudiantes ingresar este código, podríamos optimizar los códigos de sesión para que sean mas cortos, no se si incluyendo caracteres alfabéticos en mayuscula, o que simplemente los números sean mas cortos, esto sin que se caigan las sesiones que ya existen actualmente, porque hay sesiones que ya tienen resultados y están cerradas y tienen resultados importantes y ya oficiales para nuestra investigación.

## 1. PRIORIDAD ABSOLUTA: PRETEST DEL 26 DE OCTUBRE DE 2026

**Mañana, lunes 26 de octubre de 2026, aplicaremos el pretest a estudiantes de quinto grado.**

Todo el trabajo debe organizarse para que esta funcionalidad sea operativa primero.

Orden obligatorio de prioridades:

- **P0 — Crítico:** dejar funcional, seguro, comprobado y listo para desplegar el pretest completo, con persistencia real de respuestas.
- **P1 — Alto:** implementar el postest reutilizando la misma arquitectura, manteniéndolo deshabilitado para los estudiantes hasta su aplicación.
- **P2 — Alto:** adaptar el análisis y los reportes docentes a las variables y metodología de la tesis.
- **P3 — Medio:** preparar la arquitectura de seis unidades didácticas OVA, conservando íntegra la unidad existente.
- **P4 — Posterior:** consolidar y reorganizar la documentación técnica obsoleta o dispersa.

**Regla fundamental:** no sacrifiques P0 por completar funcionalidades posteriores. Cuando P0 esté realmente comprobado, continúa automáticamente con P1 y P2, siempre que no comprometas la aplicación de mañana.

No te limites a planificar. Implementa y verifica.

## 2. CONTEXTO DE NUESTRA INVESTIGACIÓN

La investigación se desarrolla con estudiantes de quinto grado de una institución educativa oficial de Cali, Colombia.

Estudiamos los cambios observados en:

**Variable independiente:**
- Estrategia pedagógica multimodal de convivencia digital.

**Variables dependientes:**
- Ciudadanía digital (CD).
- Razonamiento ético-convivencial (REC).

El diseño contempla un enfoque mixto, con un componente preexperimental de grupo único:

**Pretest → intervención pedagógica → postest.**

La interpretación es descriptiva y explicativa en sentido contextual; no podemos atribuir causalidad demostrada a un diseño sin grupo de control.

Las dimensiones son:

**Ciudadanía digital:**
1. Privacidad y seguridad.
2. Respeto y convivencia.
3. Responsabilidad.
4. Pensamiento crítico.
5. Derechos y participación.

**Razonamiento ético-convivencial:**
1. Reconocimiento del daño.
2. Toma de perspectiva.
3. Consecuencias.
4. Derechos y responsabilidades.
5. Alternativas y justificación.
6. Ayuda y reparación.

Los instrumentos cuentan con 27 indicadores operativos propuestos. Sus identificadores y correspondencias exactas deben obtenerse del nuevo archivo JSON.

No inventes dimensiones, indicadores ni interpretaciones psicométricas.

## 3. NUEVOS ARCHIVOS: FUENTE DE VERDAD

Te proporcionaré dos archivos actualizados:

- `instrumentos.json`
- `GUIA_GENERAL.md`

Estos archivos representan la nueva estructura consolidada de nuestros instrumentos.

`instrumentos.json` reúne:

- Variables, dimensiones e indicadores.
- Los 36 ítems de la escala Likert.
- Opciones y reglas de puntuación.
- Seis dilemas del pretest.
- Seis dilemas equivalentes del postest.
- Preguntas abiertas.
- Rúbrica analítica.
- Configuración de ambos formularios.
- Correspondencias y metadatos metodológicos.

`GUIA_GENERAL.md` contiene la explicación pedagógica, el protocolo de aplicación y las reglas de análisis.

**Estos archivos prevalecen sobre los bancos y formularios históricos del repositorio para la nueva aplicación pretest/postest.**

Debes:

1. Inspeccionar sus esquemas reales y comprobar su integridad.
2. Integrarlos con la arquitectura existente.
3. Evitar duplicar las preguntas o mantener múltiples fuentes de verdad.
4. Conservar IDs, textos, escalas, asociaciones y rúbricas.
5. Adaptar los servicios antiguos mediante funciones de compatibilidad o una migración controlada.
6. Preservar los resultados históricos y las funcionalidades no involucradas.

No reformules preguntas académicas ni modifiques las dimensiones por iniciativa propia.

Si encuentras una inconsistencia metodológica, documéntala y propón la corrección; no cambies silenciosamente el instrumento que vamos a aplicar mañana.

## 4. DECISIÓN DEFINITIVA: VALIDACIÓN INTERNA, SIN EXPERTOS EXTERNOS

Hemos decidido que los instrumentos tendrán **exclusivamente revisión y ajuste técnico-pedagógicos internos por parte de los dos docentes investigadores**.

No realizaremos:

- Juicio formal de expertos externos.
- Validación psicométrica independiente.
- Pruebas de comprensión con estudiantes.

Esta decisión es definitiva para el alcance actual de la tesis.

### Qué hacer con la funcionalidad antigua de validación por expertos

La aplicación ya contiene código, pantallas, permisos, métricas o procesos relacionados con expertos y validación.

**NO ELIMINES NI DESTRUYAS ESA FUNCIONALIDAD.**

Debes conservarla para una posible utilización futura, pero:

- Ocultarla de la navegación y de las pantallas visibles de la aplicación actual.
- Retirarla del recorrido habitual de docentes y estudiantes.
- Impedir que un estudiante o docente llegue casualmente a pantallas obsoletas mediante rutas directas, utilizando los controles adecuados.
- Mantener componentes, modelos y datos históricos.
- Quitar toda dependencia de aprobación, puntuación, porcentaje mínimo, umbral o revisión experta para habilitar preguntas, dilemas o sesiones del nuevo pretest/postest.
- No exigir revisiones externas para importar, publicar, activar o administrar los instrumentos.
- No generar reportes de validación externa como parte de la metodología vigente.

Si una configuración antigua establece un umbral de validación, debe quedar desacoplada del flujo actual.

La revisión interna académica seguirá documentándose por los investigadores, pero **no debe transformarse en un bloqueo automático del formulario**.

No marques falsamente los instrumentos como validados por expertos.

### Funcionalidades históricas de caracterización digital

Existen también apartados históricos de caracterización o perfil de consumo digital (PCDE).

**Consérvalos en el código y en los datos, pero mantenlos ocultos e inactivos dentro del flujo actual de la investigación.**

No elimines colecciones ni documentos históricos, no los mezcles con las nuevas respuestas y no los muestres en menús, pantallas, instrumentos o reportes actuales.

Ambos grupos de funcionalidades históricas deben quedar preservados, desacoplados y ocultos, preferiblemente mediante una configuración centralizada de funcionalidades.


## 5. PRETEST: IMPLEMENTACIÓN COMPLETA Y PRIORITARIA

Implementa el pretest definitivo de quinto grado usando `forms.pretest` y las colecciones correspondientes de `instrumentos.json`.

Debe incluir:

**Escala Likert**
- Exactamente 36 afirmaciones.
- Orden definido en el JSON.
- Opciones: Nunca, A veces, Casi siempre y Siempre.
- Respuesta contextual «No he vivido una situación así» únicamente cuando corresponda.
- Escala 0–3, con tratamiento correcto de datos no aplicables.
- IDs originales y asociación a variables, dimensiones e indicadores.

**Dilemas**
- Exactamente seis casos asignados al pretest.
- Tres preguntas abiertas por caso.
- Presentación clara y agradable para quinto grado.
- Áreas de escritura adecuadas para respuestas argumentadas.
- Conservar todos los textos originales.

**Experiencia del estudiante**
- Pantalla inicial sencilla y amigable.
- Instrucciones comprensibles.
- Navegación clara y consistente.
- Indicador de progreso.
- Distinción visual entre Likert y dilemas.
- Posibilidad de avanzar y retroceder sin perder respuestas.
- Verificación de respuestas incompletas antes del envío.
- Pantalla de revisión final.
- Confirmación verdadera del guardado.
- Experiencia responsive para computadores, tabletas y celulares.
- Accesibilidad básica: etiquetas, contraste, navegación por teclado y tamaños legibles.

No utilizar calificaciones, felicitaciones por una supuesta respuesta correcta ni mecanismos que sugieran cuáles son las decisiones moralmente esperadas.

### Sesiones y persistencia

Aprovecha el sistema de sesiones ya existente.

Necesitamos que el docente pueda:

1. Crear una sesión de pretest.
2. Seleccionar quinto grado y la versión vigente.
3. Compartir código o enlace de acceso.
4. Permitir que los estudiantes respondan.
5. Consultar en tiempo real el número de respuestas recibidas.
6. Identificar envíos completos, pendientes y errores.
7. Cerrar la recepción al finalizar.
8. Exportar resultados.

Cada envío debe guardar como mínimo los identificadores de participante, institución y sesión; fase, fecha, versión del instrumento, respuestas por ID de ítem/pregunta y estado del envío.

**El guardado debe ser real y verificable en Firestore.**

No consideres un envío exitoso solo porque fue almacenado temporalmente en el navegador.

Revisa y soluciona específicamente:

- Escrituras fallidas o rechazadas.
- Propiedades `undefined` en los envíos.
- Duplicados por reintentos.
- Pérdida de respuestas al actualizar.
- Envíos incompletos considerados completos.
- Fallos de permisos.
- Mensajes incorrectos de éxito.
- Conflictos con sesiones antiguas.
- Problemas con respuestas extensas de dilemas.

Prioriza fiabilidad sobre animaciones o mejoras visuales secundarias.

### Identificación y comparación posterior

No emparejes estudiantes únicamente por dispositivo, navegador o cuenta local.

Necesitamos un **código seudónimo estable por estudiante**, reutilizable en pretest, postest y, cuando corresponda, actividades de las unidades didácticas.

Debe evitarse mezclar estudiantes en computadores compartidos.

No guardes nombres completos en las respuestas investigativas. Si la institución necesita una correspondencia administrativa, deberá estar separada y protegida.

Preserva el anonimato frente a otros estudiantes y restringe la consulta individual al personal autorizado.

No incorpores servicios externos de IA para analizar textos de menores.

## 6. POSTEST: MISMA INFRAESTRUCTURA

Después de resolver P0, implementa también el postest.

No desarrolles una segunda aplicación ni copies toda la lógica del pretest.

Utiliza componentes y servicios compartidos, con una configuración distinta según la fase.

El postest debe:

- Usar exactamente los mismos 36 ítems Likert, con sus textos e IDs inalterados.
- Respetar el orden alternativo fijo definido en el JSON.
- Utilizar los seis dilemas del postest, diferentes pero conceptualmente equivalentes.
- Conservar las mismas instrucciones, escalas, criterios de puntuación y rúbricas.
- Permitir vincular respuestas al mismo estudiante mediante su código seudónimo.
- Tener sesiones independientes de las del pretest.
- Quedar preparado técnicamente, pero **no habilitado para estudiantes antes de que el docente lo active**.

Debe existir una fuente compartida de lógica entre pretest y postest y dos configuraciones explícitas.

No mezcles los resultados de fases diferentes ni compares posiciones de preguntas; compara siempre sus IDs.

## 7. ANÁLISIS DOCENTE VINCULADO DIRECTAMENTE A LA TESIS

Nuestra aplicación ya posee paneles docentes con gráficos, reportes, estadísticas y tabulación de sesiones.

**No reemplaces indiscriminadamente lo existente.**

Reutiliza y mejora la infraestructura actual. Añade un apartado específico denominado, por ejemplo, **«Análisis de investigación»**, integrado de manera natural al panel docente.

Debe permitir consultar:

### A. Panorama general

- Número de participantes.
- Sesiones creadas y completadas.
- Respuestas recibidas.
- Datos completos e incompletos.
- Disponibilidad de pretest y postest.
- Cantidad de participantes con ambas mediciones.
- Cobertura de variables, dimensiones e indicadores.

### B. Resultados de ciudadanía digital

Presentar las cinco dimensiones de CD utilizando los ítems correspondientes.

Incluir:

- Distribuciones de las cuatro opciones.
- Medias por ítem y dimensión cuando corresponda.
- Cantidad válida de respuestas.
- Respuestas no aplicables.
- Gráficos comparativos por dimensión.
- Tablas exportables.

La escala Likert es de 0 a 3. No presentar un promedio como porcentaje sin explicar expresamente la transformación.

### C. Resultados de razonamiento ético-convivencial

Distinguir dos fuentes de evidencia:

**Autoinforme Likert:** percepciones y comportamientos declarados.

**Dilemas abiertos:** razonamiento argumentado, valorado mediante la rúbrica.

Los criterios de la rúbrica son:

- Reconocimiento del daño.
- Toma de perspectiva.
- Consecuencias.
- Derechos y responsabilidades.
- Alternativas y justificación.
- Ayuda y reparación.

Cada criterio aplicable recibe una valoración de 0 a 2.

No asignar cero por omisión, ausencia de respuesta o por un criterio que no corresponde al dilema.

No sumar automáticamente las escalas Likert 0–3 y rúbrica 0–2 en una puntuación global sin fundamento.

### D. Codificación docente de dilemas

Facilita una interfaz para que los investigadores puedan:

- Leer respuestas completas.
- Seleccionar criterios correspondientes.
- Puntuar según los descriptores de la rúbrica.
- Añadir observaciones cualitativas.
- Guardar el codificador y la fecha.
- Diferenciar pendientes, incompletos y codificados.
- Filtrar por estudiante, sesión, caso y dimensión.

Los resultados numéricos de los dilemas solo deben considerarse evaluados cuando exista codificación válida.

Si el sistema conserva heurísticas automáticas, deben identificarse como ayudas exploratorias, no como evaluación definitiva del razonamiento.

### E. Comparación pretest–postest

Preparar desde ahora el módulo de comparación, aunque mañana solo existan resultados del pretest.

Necesitamos:

- Comparación de las mismas 36 afirmaciones.
- Comparación por variable, dimensión e indicador cuando exista cobertura suficiente.
- Comparación de criterios de rúbrica.
- Gráficas de antes/después.
- Cambios absolutos y relativos correctamente identificados.
- Resultados individuales seudonimizados.
- Resultados agregados del grupo.
- Número exacto de participantes emparejados.
- Identificación de casos sin pareja o con datos insuficientes.
- Comparaciones de dilemas basadas en criterios equivalentes, nunca en identidad textual.

Mostrar ausencia de datos como «Aún no disponible», no como cero.

No inventar mejorías ni presentar el postest como aplicado antes de que existan respuestas reales.

### F. Integración de resultados cuantitativos y cualitativos

Este aspecto es fundamental para el trabajo de grado.

Diseña una vista o reporte que permita construir una **matriz de integración de resultados** por variable y dimensión.

Debe reunir, cuando estén disponibles:

- Hallazgos del Likert.
- Puntuaciones analíticas de dilemas.
- Extractos anonimizados de justificaciones.
- Evidencias de las unidades didácticas.
- Observaciones de los investigadores.
- Convergencias, complementariedades y divergencias entre fuentes.
- Interpretaciones y limitaciones metodológicas.

Las interpretaciones generadas automáticamente deben ser descriptivas, transparentes y sustentadas en cifras verificables.

No convertir correlaciones, diferencias de medias o progresos observados en afirmaciones causales.

### G. Exportaciones para el trabajo de grado

Aprovecha las exportaciones que ya existan y completa lo necesario para obtener:

- CSV o Excel por sesión.
- Respuestas Likert por ítem.
- Resultados por variable y dimensión.
- Textos de dilemas y codificaciones.
- Tabla de datos pareados pretest/postest.
- Resúmenes agregados.
- Conteos de respuestas válidas y faltantes.
- Gráficas o tablas reutilizables en el informe.

Preserva IDs, versión, fase, denominadores y criterios de cálculo.

No exportes identificadores personales innecesarios.

## 8. SEIS UNIDADES DIDÁCTICAS COMO OVA

Nuestra intervención contempla **seis unidades didácticas**, que funcionarán como objetos virtuales de aprendizaje interactivos, multimedia y pedagógicamente articulados.

Actualmente existe solamente la primera unidad, ya desarrollada.

La unidad actual tiene carácter de referencia para las otras cinco y **debe conservarse íntegra por ahora**.

No reescribas su narrativa, actividades, contenido ni decisiones pedagógicas.

Existe un proyecto educativo React/Vite separado dentro del repositorio que en una auditoría anterior se encontraba en `convivencia-digital/`. Verifica su ubicación actual; no asumas que ha sido migrado ni que sigue igual.

### Arquitectura propuesta

Prepara una sección de plataforma denominada **«Unidades didácticas»** o **«Experiencias de aprendizaje»**, integrada visualmente al sistema principal.

Debe contemplar:

- Un catálogo de seis unidades.
- Tarjetas de acceso atractivas.
- Título, descripción y propósito.
- Estado: disponible, próxima o completada.
- Acceso a la unidad correspondiente.
- Navegación coherente.
- Experiencia responsive.
- Integración futura de recursos multimedia.
- Posibilidad de registrar progreso y productos de aprendizaje.
- Asociación de sesiones, evidencias y actividades con los indicadores pedagógicos pertinentes.

La experiencia debe ser apropiada para estudiantes de quinto grado: visual, amigable, accesible, sin convertirse en un panel técnico de administración.

Los docentes tendrán una vista complementaria para consultar avance, participación, evidencias y resultados.

### Importante

**No construyas todavía las otras cinco unidades.**

Más adelante te proporcionaré sus materiales y definiciones pedagógicas.

Por ahora:

1. Identifica la unidad ya existente.
2. Conserva su comportamiento actual.
3. Diseña una arquitectura escalable para seis unidades.
4. Habilita, cuando sea viable y seguro, el acceso desde un catálogo común.
5. Evita migraciones grandes mientras no esté asegurado el pretest.

Las métricas de las unidades podrán servir para evaluar participación, progresión y resultados de aprendizaje, pero deberán diferenciarse de las mediciones principales pretest/postest de la tesis.

No conviertas automáticamente un registro de clics o decisiones narrativas en una puntuación de ciudadanía digital o de razonamiento ético-convivencial.

Algo importante aca es: Mirar bien como hacer lo de las sesiones del OVA de 6 unidades didácticas, porque creo que es mejor crear una sola sesión para todas las unidades didácticas, asi se aplique durante 1 mes o mas, en diferentes días, sin que cierre esta sesión, prefiero esto que tener sesiones independiente por cada unidad didáctica, porque podría confundir un poco al tener 6 sesiones diferentes de la misma investigación, entonces es mejor agruparlo por las 6, como una sesión con un OVA completo, que va guardando algunos resultados y progreso a medida que va avanzando, y que el estudiante puede volver a retomar la misma sesión en diferentes días, semanas, etc, no se cual es la mejor manera de hacer esto, si la idea es que sea anonimo y que el estudiante no sea identificado con un código, ni que me diga el código, ni que se acuerde de el, porque es anonimo, y para retomar la sesión, necesitaríamos un código, identificar al estudiante o algo asi, por lo que considero que por ahora en las unidades didácticas del OVA si podemos identificar al estudiante ya que estos datos no se relacionan directamente con los resultados de pretest y postest, o como las unidades didácticas si se harán en un mismo dia para un estudiante, podríamos crear una sesión general con el OVA, y subsecciones para cada una de las unidades didácticas y asi un estudiante puede tener una continuidad. Aunque creo que la mejor decisión es identificar a los estudiantes en el OVA, las unidades didácticas, ya que tenemos consentimiento. Pero quiero tener esta opción de no identificar a los estudiantes en el OVA, por si necesitamos esto anonimo también. Entonces debería funcionar de las 2 maneras. En cualquier caso, un estudiante haría 1 unidad didáctica en 1 días. El ova completo si puede tener varios días, semanas o hasta 1 mes en completarse. Porque algunos estudiantes harán hasta 2 unidades didácticas en 1 días, otros harán 2 en una semana, 1 un dia, otra otro dia, otros harán solo 1 unidad didáctica 1 dia de una semana, y asi. Entonces debe ser un poco flexible y debes tomar la mejor decisión posible para permitir todo esto. Y dejarlo muy bien explicado y optimizado para que sea fácil para el docente al momento de crear las sesiones, y fácil para el estudiante.

## 9. REUTILIZAR LA ARQUITECTURA Y AUDITORÍAS PREVIAS

En el repositorio ya existen documentos, decisiones, auditorías, reportes y hojas de ruta creados durante múltiples conversaciones anteriores con Codex.

Busca primero las fuentes técnicas principales, especialmente si están presentes:

- `docs/master-platform-roadmap.md`
- `docs/platform-audit-and-migration-plan.md`
- Documentación vigente de instrumentos, sesiones, Firebase y análisis.
- Código de los servicios de instrumentos y sesiones.
- Reglas de Firestore.
- Componentes del panel docente.
- Aplicación de la primera unidad didáctica.

El proyecto principal ha utilizado Next.js, TypeScript, Firebase Auth, Firestore y gráficos con Recharts. Confirma el estado actual en el repositorio antes de actuar.

**NO repitas una auditoría integral desde cero.**

La auditoría anterior es contexto, no un mandato de seguir decisiones obsoletas.

Solo realiza una inspección incremental enfocada en los archivos relacionados con esta implementación.

Revisa especialmente riesgos históricos asociados con:

- Reglas de Firestore y permisos de escritura.
- Fiabilidad del envío inicial de respuestas.
- Sesiones públicas y controles de acceso.
- Identificadores compartidos entre estudiantes.
- Instrumentos históricos calculados mediante bancos actualizados.
- Snapshots de instrumento que pudieran sobrescribirse.
- Configuración TypeScript que pudiera incluir accidentalmente el proyecto educativo independiente.

Estos hallazgos son históricos: debes comprobar cuáles siguen vigentes y corregir los que afecten la aplicación de mañana.

**Prioridad máxima a la integridad, seguridad y trazabilidad de datos de menores.**

## 10. ORGANIZACIÓN DE LA DOCUMENTACIÓN: EVITAR EL CAOS ACTUAL

Durante el desarrollo hemos acumulado demasiados documentos de auditoría, fases, prompts, avances, planes y reportes.

Muchos podrían estar obsoletos, duplicados o describir una arquitectura que ya cambió.

Me interesa conservar el conocimiento útil sin seguir creando documentación innecesaria.

Después de estabilizar el pretest y las funciones prioritarias:

1. Inventaría brevemente la documentación existente.
2. Identifica cuál contiene decisiones vigentes.
3. Marca como histórico lo sustituido.
4. Consolida documentos redundantes.
5. Conserva el historial en un archivo organizado si aporta trazabilidad.
6. No borres documentación importante ni evidencias académicas.
7. Corrige enlaces y referencias internas.
8. Evita crear un documento por cada pequeña fase o corrección.

Prefiero tener pocos documentos bien mantenidos, por ejemplo:

- Un índice general de documentación.
- Un documento de arquitectura y funcionamiento vigente.
- Una guía operativa para docentes y aplicación de instrumentos.
- Un roadmap actualizado y breve.
- Una carpeta de documentación histórica.

Adapta estos nombres al repositorio en lugar de duplicar documentos que ya cumplan su función.

**No conviertas esta reorganización en una condición para terminar P0.**

## 11. CONTROL DE VERSIONES Y PROTECCIÓN DE DATOS

La aplicación ya tiene funcionalidades y posiblemente datos de sesiones anteriores.

No debes:

- Eliminar colecciones de Firestore.
- Borrar respuestas históricas.
- Sobrescribir instrumentos efectivamente aplicados.
- Ejecutar migraciones destructivas sin autorización.
- Modificar preguntas del nuevo instrumento sin una decisión de los investigadores.
- Revelar secretos de configuración.
- Abrir permisos de lectura pública de respuestas individuales.
- Sustituir datos reales por datos de prueba.

Para las nuevas sesiones, conserva una referencia inmutable a la versión y contenido del instrumento utilizado.

Pruebas y datos ficticios deben estar claramente separados de la recolección oficial.

Aplica cambios de manera incremental, compatible y reversible.

Si una modificación de reglas o infraestructura requiere despliegue remoto o autorización adicional, prepara los cambios verificables y explícame exactamente qué acción falta, sin afirmar que ya fue publicada.

## 12. PRUEBAS OBLIGATORIAS ANTES DE CONSIDERAR LISTO EL PRETEST

Debes verificar el flujo completo, no solamente que TypeScript compile.

**Pruebas mínimas P0:**

1. Docente accede y crea sesión de pretest.
2. Sesión utiliza exactamente la nueva versión del instrumento.
3. Estudiante accede con el mecanismo autorizado.
4. Se presentan las 36 preguntas correctas.
5. Se presentan los seis dilemas correctos.
6. Se conservan respuestas al navegar.
7. Funciona el tratamiento de «No aplica».
8. Se envía una prueba con datos ficticios.
9. Firestore confirma persistencia real.
10. Se evita duplicación por reintento.
11. El panel docente visualiza el envío.
12. Las exportaciones corresponden a lo almacenado.
13. Las funcionalidades históricas ocultas no bloquean la aplicación.
14. No se revelan resultados ni rúbricas al estudiante.
15. El flujo responde correctamente en pantallas pequeñas.
16. El postest no está abierto prematuramente.

Ejecuta pruebas automáticas, de integración y de interfaz según las herramientas disponibles.

No uses las respuestas oficiales para probar cambios destructivos.

Si no tienes acceso a Firebase remoto o al despliegue, distingue expresamente lo comprobado localmente de lo que requiere verificación externa.

## 13. CÓMO DEBES TRABAJAR PARA AHORRAR TOKENS SIN SACRIFICAR CALIDAD

Estoy iniciando un nuevo chat de Codex, pero **el historial del proyecto está en el repositorio y sus documentos**.

Por tanto:

- Lee primero solo el roadmap vigente, la auditoría relevante, los dos archivos nuevos y los componentes afectados.
- No releas todo el repositorio indiscriminadamente.
- Usa búsquedas por símbolos, imports, rutas y nombres de funciones.
- Reutiliza código, tipos, servicios, gráficas y componentes existentes.
- No introduzcas nuevas dependencias si las actuales resuelven el problema.
- No refactorices módulos ajenos a la tarea.
- No produzcas explicaciones extensas durante la implementación.
- Evita generar múltiples documentos de avance redundantes.
- No repitas pruebas que ya pasaron salvo que el código afectado haya cambiado.
- Utiliza comprobaciones de integridad y pruebas focalizadas.
- Resuelve problemas consecutivamente sin pedirme autorización para cada detalle menor.
- No pauses el trabajo solo para entregarme planes si puedes implementar de forma segura.

Si encuentras una ambigüedad secundaria, toma la decisión conservadora que mejor preserve los instrumentos y los datos, y documéntala brevemente.

Si se necesita una decisión académica sobre contenido, una operación destructiva o acceso externo no disponible, no la inventes: deja ese punto señalado y continúa con las tareas independientes.

### Forma de reportar avances

Utiliza informes breves:

**P0:** implementado / verificado / bloqueo real.  
**P1:** implementado / pendiente.  
**P2:** implementado / pendiente.  
**P3:** preparado / pendiente.  
**P4:** organizado / pendiente.

Incluye únicamente los archivos importantes que cambiaste, las pruebas ejecutadas y los riesgos pendientes.

No necesito una nueva auditoría extensa ni una narración de cada paso.

## 14. CRITERIOS DE FINALIZACIÓN

### P0 — Debe quedar listo primero

El pretest puede considerarse preparado únicamente cuando:

- El instrumento correcto se presenta completo.
- Las respuestas funcionan.
- Los datos se guardan realmente.
- Las sesiones y permisos funcionan.
- Existe identificación seudónima compatible con la comparación posterior.
- El docente puede revisar los envíos.
- La versión aplicada es trazable.
- No existen bloqueos antiguos de expertos o formularios ocultos.
- Hay evidencia de pruebas satisfactorias.

Si alguna prueba esencial no puede realizarse, informa el bloqueo concreto. No declares el sistema listo sin evidencia suficiente.

### P1 — Postest

La misma infraestructura sirve para la segunda medición y se han incorporado los dilemas equivalentes, manteniendo el acceso deshabilitado hasta su habilitación docente.

### P2 — Análisis

Los reportes trabajan con variables, dimensiones e indicadores de la investigación, diferencian Likert y dilemas, permiten codificación docente y están preparados para comparación pareada y exportación.

### P3 — Unidades OVA

Existe una estructura escalable para seis unidades sin reescribir ni deteriorar la primera.

### P4 — Documentación

Queda un conjunto reducido de documentos actuales, un índice claro y respaldo histórico organizado.

## 15. INSTRUCCIÓN DE ARRANQUE

**Comienza inmediatamente con P0.**

Primero localiza los archivos nuevos, verifica el esquema real de `instrumentos.json` y encuentra los componentes existentes de sesiones, instrumentos, respuestas y persistencia.

Después implementa la integración mínima segura para que el pretest esté operativo mañana.

Cuando P0 supere las comprobaciones, continúa con el postest y los análisis priorizados.

No te detengas después de proponer un plan. Quiero resultados en código y pruebas.

No hagas una segunda auditoría general. No crees una nueva aplicación. No elimines trabajo existente.

**Objetivo final: transformar nuestra aplicación ya desarrollada en una plataforma de investigación y aprendizaje sólida, capaz de aplicar pretest y postest, analizar resultados de la tesis y posteriormente integrar seis unidades didácticas multimedia como objetos virtuales de aprendizaje.**

Pero recuerda durante toda la ejecución:

**PRIMERO DEJAR EL PRETEST REALMENTE FUNCIONAL PARA EL 26 DE OCTUBRE DE 2026.**

# ADENDA PRIORITARIA — AUDITABILIDAD Y TRAZABILIDAD DE LA INVESTIGACIÓN

Añade a las prioridades P0 y P2 del proyecto una funcionalidad fundamental: **garantizar la trazabilidad, integridad y auditabilidad académica de las respuestas del pretest y postest, sin identificar directamente a los estudiantes**. Esto también aplicarlo a las encuestas de padres y estudiantes, que aunque ya las hayamos aplicado, sirve para futuras investigaciones, y en encuestas, hazlo si que se caiga la app o que perdamos los resultados que ya tenemos, porque los resultados que ya tenemos de encuesta de los estudiantes son ya los oficiales de la investigación, entonces quiero que la app siga funcionando con estos datos, asi hagamos pequeños cambios. El pretest, postest y unidades didácticas si no se han aplicado.

Nuestra investigación requiere resultados reales, verificables y reproducibles. Los participantes son menores de edad y utilizarán computadores y tabletas compartidos dentro de una misma institución y red.

La aplicación debe permitir comprobar cómo, cuándo y bajo qué condiciones se registraron las respuestas, sin recopilar información personal innecesaria.

## 1. Identificación mediante códigos de investigación (Ya lo teníamos aplicado de alguna manera, si ya esta bien dejarlo asi)

Implementa un sistema de códigos aleatorios, únicos, no secuenciales y estables por participante.

El mismo estudiante deberá poder reutilizar su código para el pretest y el postest, aunque cambie de computador, navegador o tableta.

**Propuesta prioritaria:** generar códigos aleatorios imprimibles, distribuirlos sin registrar su correspondencia con nombres y permitir que los estudiantes conserven su código para la segunda aplicación.

No generar automáticamente una relación entre códigos y nombres.

No utilizar cookies, direcciones IP, huellas del navegador ni identificadores físicos para reconocer estudiantes.

El sistema debe comprobar duplicados, prevenir colisiones y definir cómo gestionar códigos extraviados sin inventar emparejamientos.

Un código estable permite seguimiento longitudinal seudónimo, pero no debe describirse como garantía absoluta de anonimato.

## 2. Registro de metadatos de auditoría

Cada envío confirmado debe contener, según corresponda:

- `submissionId`: identificador único del envío.
- `participantCode`: código seudónimo estable.
- `institutionId`: institución correspondiente.
- `sessionId`: sesión de aplicación.
- `phase`: pretest o postest.
- `instrumentVersion`: versión utilizada.
- `instrumentHash`: huella de integridad del instrumento aplicado.
- `serverSubmittedAt`: fecha y hora confiables del servidor.
- `status`: estado real del envío.
- `attemptId`: identificador idempotente del intento.
- `responseCount`: cantidad de respuestas registradas.
- `missingCount`: respuestas faltantes.
- `applicationContext`: referencia a la modalidad y contexto de aplicación.

Guardar fechas con una referencia temporal normalizada y presentarlas al docente en horario de Colombia.

No confiar únicamente en la hora del navegador.

No registrar coordenadas GPS ni geolocalizar automáticamente a los estudiantes.

El lugar aproximado debe proceder de la configuración general de la sesión, por ejemplo institución, sede, ciudad y modalidad presencial, no de la localización individual del dispositivo.

## 3. Integridad y conservación de evidencia

Implementa medidas para:

1. Confirmar que una respuesta fue persistida realmente en Firestore.
2. Evitar duplicados por doble clic o reintentos.
3. Conservar la versión exacta del instrumento administrado.
4. Impedir modificaciones silenciosas de respuestas ya enviadas.
5. Registrar las operaciones administrativas relevantes con fecha, usuario autorizado, acción y justificación.
6. Mantener trazabilidad de correcciones, anulaciones y codificaciones docentes.
7. Distinguir respuestas reales, pruebas técnicas, datos incompletos y registros anulados.
8. Permitir exportar evidencia de sesión y reproducir cálculos históricos con la versión original.
9. Proteger los registros mediante reglas verificables de acceso y escritura.

Los snapshots de instrumentos aplicados deben ser inmutables. Las rectificaciones autorizadas deben generar versiones o eventos de auditoría, no sobrescrituras sin historial.

Los hashes ayudan a verificar integridad, pero no deben presentarse como prueba absoluta de autoría o veracidad.

**No es necesario implementar una arquitectura compleja de blockchain, firmas digitales avanzadas ni servicios adicionales si puede resolverse mediante Firestore y controles adecuados.**

## 4. Qué NO debemos recopilar

No recoger para el pretest y postest:

- Nombre completo del estudiante.
- Documento de identidad.
- Fotografía, imagen facial o grabación.
- Localización GPS.
- Dirección IP como variable de investigación.
- Identificadores permanentes del dispositivo.
- Huellas digitales del navegador.
- Identificadores personales de familiares.

Los consentimientos físicos contienen datos personales y permanecerán separados de las respuestas de investigación.

No crear ninguna tabla o proceso que permita relacionar automáticamente esos documentos con los códigos de respuestas.

Si la infraestructura técnica genera registros de red inevitables, aplicar controles de acceso, minimización y conservación, y no utilizarlos para identificar participantes.

## 5. Panel docente de auditoría

Añade dentro del panel docente, preferiblemente reutilizando la interfaz existente, una sección denominada **«Trazabilidad de la investigación»**.

Debe permitir consultar:

- Sesiones aplicadas.
- Fecha, hora y contexto general.
- Cantidad de participantes y envíos.
- Versiones de instrumentos.
- Estado de los registros.
- Duplicados detectados.
- Intentos fallidos y reintentos.
- Respuestas incompletas.
- Datos excluidos y motivos.
- Historial de codificación o corrección.
- Cobertura de emparejamiento pretest-postest.
- Exportación de un reporte técnico de auditoría.

No mostrar identificadores técnicos sensibles innecesarios ni datos individuales en vistas públicas.

El acceso debe limitarse a docentes investigadores autorizados.

Los reportes públicos o destinados a presentación académica deben utilizar resultados agregados y minimizar metadatos que permitan identificar indirectamente a un menor.

## 6. Separación de las unidades didácticas OVA

Existe una decisión todavía abierta sobre la identificación nominal en las seis unidades didácticas.

Es posible que posteriormente los estudiantes deban utilizar nombres para actividades, seguimiento académico o evaluación escolar.

Por ahora:

- Mantén completamente separados los datos identificables de las unidades y las respuestas de pretest/postest.
- Diseña modelos y permisos independientes.
- No relaciones automáticamente los nombres con códigos de investigación.
- No cruces resultados nominales de unidades con respuestas de investigación.
- No asumas que una autorización para investigación permite cualquier tratamiento adicional de datos.
- Conserva la posibilidad de trabajar con códigos anónimos o seudónimos en las unidades.
- No implementes todavía identificación nominal obligatoria.
- Incluye un campo de nombre para las unidades didácticas, que se pueda activar o desactivar al momento de crear la sesión, pasarle el ova a los estudiantes y eso, que lo pueda definir el docente por si decide permitir el ingreso de nombre de los estudiantes o no.

Cuando tomemos esa decisión pedagógica, adaptaremos el módulo específico sin modificar la integridad de los registros investigativos.

## 7. Auditoría metodológica, no vigilancia

La trazabilidad busca verificar que los datos se registraron mediante una sesión autorizada, con el instrumento correcto y sin alteraciones no documentadas.

No pretende demostrar que un estudiante respondió sinceramente, ni identificar quién utilizó físicamente cada equipo.

Diferencia claramente:

- **Integridad técnica:** el sistema almacenó los datos y puede reproducirlos.
- **Trazabilidad:** existen evidencias documentadas de las operaciones.
- **Calidad de los datos:** hay registros completos, consistentes y evaluables.
- **Validez de las respuestas:** no puede garantizarse únicamente mediante metadatos.

No agregues análisis de comportamiento invasivos, reconocimiento facial, capturas de pantalla ni medidas de vigilancia sobre los estudiantes.

## 8. Cumplimiento, seguridad y comprobaciones

Aplicar minimización de datos, finalidad específica, control de acceso y tratamiento especialmente cuidadoso de datos de menores, conforme a los requisitos aplicables en Colombia.

Documenta brevemente qué información se conserva, quién puede acceder, durante cuánto tiempo y cómo se gestionan solicitudes pertinentes de corrección o supresión. No inventes un plazo de retención si aún no ha sido definido.

El mecanismo de códigos también debe contemplar una vía de consulta o retiro usando el propio código, sin exigir crear una base nominal de correspondencias.

Verifica mediante pruebas técnicas:

- Que cambiar de dispositivo no impide usar el mismo código.
- Que compartir un dispositivo no mezcla participantes.
- Que un envío duplicado no genera dos respuestas oficiales.
- Que los registros tienen marca temporal confiable.
- Que los instrumentos aplicados conservan su versión.
- Que la exportación reproduce los registros guardados.
- Que estudiantes no pueden consultar respuestas ajenas.
- Que las correcciones administrativas dejan trazabilidad.

**Prioridad de implementación:** construye inmediatamente la trazabilidad mínima indispensable para el pretest de mañana. Las vistas avanzadas de auditoría pueden completarse después, sin retrasar la aplicación.

No reconstruyas sistemas existentes si pueden adaptarse. Integra estas necesidades con el trabajo P0/P2 ya solicitado, minimizando dependencias, documentación y consumo de tokens.

**El objetivo es contar con evidencia académica verificable, no con identificación o vigilancia de menores.**

