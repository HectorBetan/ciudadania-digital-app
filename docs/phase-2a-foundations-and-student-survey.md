# Fase 2A — Fundaciones críticas + Encuesta estudiantil prioritaria

## Propósito de esta fase

La auditoría inicial de la plataforma ya fue completada.

Antes de comenzar, leer completamente:

- `docs/master-platform-roadmap.md`
- `docs/platform-audit-and-migration-plan.md`

El segundo documento representa el estado técnico real encontrado durante la Fase 1 y debe utilizarse como referencia principal.

La aplicación de unidad didáctica se encuentra realmente en:

`convivencia-digital/`

La prioridad inmediata del proyecto ha cambiado ligeramente.

Necesitamos continuar resolviendo las fundaciones críticas detectadas en la auditoría, pero al mismo tiempo necesitamos disponer **lo antes posible de una versión estable y utilizable de la encuesta inicial de caracterización de estudiantes**.

Por lo tanto, esta fase combina:

1. saneamiento técnico y de seguridad imprescindible;
2. infraestructura mínima común para nuevas actividades;
3. implementación completa de una primera versión estable de la encuesta de estudiantes.

---

# OBJETIVO DE SALIDA

Al terminar esta fase debe ser posible, en un entorno preparado correctamente:

1. un docente autenticado crea una sesión de **Encuesta de caracterización de estudiantes**;
2. obtiene un código y/o enlace de acceso;
3. un estudiante entra sin iniciar sesión;
4. la plataforma reconoce la sesión;
5. el estudiante responde la encuesta real definida en el Word original;
6. puede omitir preguntas cuando el instrumento lo permita;
7. puede retirarse cuando corresponda;
8. envía su respuesta;
9. el servidor/Firebase confirma de manera fiable la recepción;
10. la respuesta queda almacenada de forma anónima;
11. un docente autorizado puede consultar cantidad de respuestas y resultados básicos;
12. puede exportar las respuestas para análisis posterior;
13. participantes no pueden leer respuestas de otras personas;
14. no se almacena UID, nombre, email, `deviceId`, `anonId` global ni identidad de intervención en la encuesta.

La aplicación completa no necesita estar visualmente terminada todavía.

Esta debe ser una **versión estable funcional**, no un prototipo con datos mock.

---

# PRINCIPIO DE PRIORIDAD

Trabaja en este orden:

## Prioridad A — Bloqueos que afectan directamente recolección y seguridad

Resolver primero los problemas críticos necesarios para permitir una recolección fiable:

- H01 — payload con `undefined`;
- H02 — Firestore Rules verificables;
- H03 — separación de información pública/privada de sesión;
- H04 — contrato y validación de respuestas;
- H05 — escalamiento/modificación insegura de grants;
- H06 — propiedad y seguridad de revisiones;
- H08 — snapshots/versiones sobrescribibles;
- H10 — duplicación/reintento;
- H11 — conflicto entre sesión administrativa autenticada y participante;
- H14 — aislamiento incorrecto de `convivencia-digital/` dentro del TypeScript raíz;
- H16 — exportaciones seguras.

## Prioridad B — Encuesta estudiantil funcional

Tan pronto como la infraestructura necesaria sea fiable, implementar la encuesta.

## Prioridad C — Otros saneamientos

Continuar con correcciones de reproducibilidad, consultas y deuda técnica directamente relacionada.

No retrasar innecesariamente la encuesta por refactors que puedan realizarse después.

---

# PARTE 1 — AISLAMIENTO Y VALIDACIÓN DE PROYECTOS

Resolver H14.

La aplicación Next.js de la raíz no debe compilar accidentalmente:

`convivencia-digital/`

Configurar correctamente:

- `tsconfig`;
- lint;
- scripts;
- exclusiones necesarias;

sin eliminar ni modificar funcionalmente la aplicación Vite.

Los dos proyectos deben poder validarse de forma independiente.

No migrar todavía `convivencia-digital/`.

---

# PARTE 2 — TOOLING REPRODUCIBLE

La raíz debe disponer de validaciones no interactivas.

Preparar, cuando corresponda:

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`

Añadir únicamente tooling razonable.

Configurar lint sin diálogo interactivo.

Crear infraestructura de pruebas suficiente para los cambios críticos.

---

# PARTE 3 — FIRESTORE RULES Y EMULADORES

Resolver H02.

Establecer infraestructura local reproducible para probar Firestore Rules.

Preferentemente utilizar Firebase Emulator Suite.

Añadir archivos/configuración necesarios para poder ejecutar tests de reglas localmente.

No desplegar reglas a producción.

Probar como mínimo:

## Público/participante

Puede realizar únicamente las operaciones necesarias para una sesión válida.

No puede:

- listar respuestas;
- leer respuestas;
- modificar definiciones;
- leer configuración privada;
- modificar sesiones;
- consultar datos administrativos.

## Docente

Solo puede acceder a instituciones permitidas.

## Experto

Solo puede realizar sus operaciones autorizadas.

## Superadmin

Mantiene funciones administrativas requeridas.

## Cross-institution

Un usuario de institución A no puede acceder a datos privados de institución B.

---

# PARTE 4 — FRONTERA CONFIABLE DE ADMISIÓN

La auditoría concluyó que el cliente actual no puede garantizar adecuadamente:

- acceso;
- sesión;
- contraseña;
- ética;
- snapshot;
- idempotencia;
- validación del payload.

Introducir una frontera mínima server-side dentro de Next.js.

Puede utilizar:

- Route Handlers;
- Server-side Firebase;
- Firebase Admin SDK;

si es la solución adecuada.

No migrar toda la aplicación al servidor innecesariamente.

## Responsabilidades recomendadas

La frontera de participación debe encargarse progresivamente de:

- resolver código;
- validar sesión;
- verificar estado;
- comprobar tipo de actividad;
- devolver únicamente configuración pública;
- validar payload;
- realizar persistencia idempotente;
- devolver confirmación fiable.

Si se utiliza Firebase Admin:

- credenciales solo en variables de entorno;
- nunca exponerlas al cliente;
- documentar configuración;
- recordar que Admin SDK ignora Firestore Rules;
- implementar autorización server-side explícita.

---

# PARTE 5 — CORREGIR RECEPCIÓN DEL INSTRUMENTO LEGACY

Resolver H01.

No enviar valores `undefined` a Firestore.

Crear una forma explícita de:

- construir;
- sanitizar;
- validar;

payloads.

No depender de `JSON.stringify` para eliminar propiedades accidentalmente.

Diferenciar errores:

- validación;
- sesión inválida;
- sesión cerrada;
- autorización;
- conectividad;
- error interno.

Mantener compatibilidad con el instrumento existente.

---

# PARTE 6 — IDEMPOTENCIA

Resolver H10.

Evitar respuestas duplicadas por:

- doble clic;
- timeout;
- reintento;
- pérdida de confirmación;
- ejecución concurrente;
- flush repetido.

Utilizar un identificador técnico de envío/intento cuando sea apropiado.

Ese identificador:

- no representa a una persona;
- no se reutiliza entre encuestas;
- no se comparte con intervención;
- no crea identidad global;
- no permite correlación entre instrumentos independientes.

La persistencia debe ser realmente idempotente en servidor/base de datos.

---

# PARTE 7 — SEGURIDAD DE SESIONES

Resolver H03.

Separar conceptualmente y, cuando sea necesario, físicamente:

## Session public view

Solo información requerida para participar.

## Session administration

Configuración privada.

No exponer públicamente:

- hashes innecesarios;
- salts;
- tokens de reinicio;
- controles administrativos;
- notas éticas;
- metadata privada.

Mantener compatibilidad razonable con sesiones legacy.

---

# PARTE 8 — PERMISOS

Resolver H05 y H06 de manera acotada.

## Grants

Un docente no puede:

- reemplazar un grant existente arbitrariamente;
- degradar un superadmin;
- otorgarse privilegios;
- modificar instituciones ajenas.

## Expert reviews

Una revisión debe quedar asociada de forma verificable al experto autenticado.

No aceptar un `expertEmail` arbitrario proveniente del cliente como autoridad.

Datos derivados de validación deben calcularse de manera confiable.

No hacer todavía un rediseño completo del sistema de roles.

---

# PARTE 9 — SNAPSHOTS Y VERSIONES

Resolver H08 en la nueva infraestructura.

Una definición utilizada en una sesión no puede modificarse retrospectivamente.

Implementar separación entre:

## Draft

Editable.

## Published version

Inmutable.

Crear una nueva versión cuando cambie el contenido.

La sesión debe referenciar una versión concreta.

No sobrescribir snapshots existentes silenciosamente.

Mantener compatibilidad con históricos.

---

# PARTE 10 — ENCUESTA DE CARACTERIZACIÓN DE ESTUDIANTES

Una vez que la infraestructura mínima necesaria sea fiable, implementar prioritariamente la encuesta.

## Fuente de verdad

El documento fuente es:

`docs/encuestas/Encuesta diagnóstica estudiantes grado 5.docx`

El archivo original debe tratarse como fuente autoritativa.

La auditoría ya registró su SHA-256.

Antes de crear la definición digital:

1. leer nuevamente el documento completo;
2. inspeccionar párrafos;
3. tablas;
4. instrucciones;
5. opciones;
6. selección única;
7. selección múltiple;
8. campos complementarios;
9. campos de texto;
10. participación/no participación;
11. fecha/código;
12. notas/pies cuando correspondan.

No inventar contenido.

No resumir preguntas.

No adaptar preguntas al modelo del CDEC.

---

# PARTE 11 — TRAZABILIDAD DE DIGITALIZACIÓN

Crear una definición versionada de la encuesta.

Debe ser posible rastrear:

- documento fuente;
- hash del DOCX;
- versión digital;
- orden;
- número de pregunta;
- tipo de respuesta;
- opciones.

Cuando sea útil, conservar un `sourceQuestionNumber`.

No es necesario construir todavía un CMS completo.

Una definición TypeScript/JSON tipada y validada puede ser suficiente para esta primera versión.

La estructura debe permitir futuras encuestas sin copiar toda la aplicación.

---

# PARTE 12 — TIPOS DE PREGUNTA

La arquitectura de encuesta debe soportar como mínimo los tipos realmente encontrados en el Word.

Por ejemplo, según lo que exista en el documento:

- selección única;
- selección múltiple;
- texto;
- opción complementaria;
- fecha;
- opción de no responder;
- participación/retiro.

No reducir todo a escala Likert.

No crear puntuaciones que no existan en la metodología.

No interpretar una respuesta ausente como `0`.

Distinguir:

- no contestada;
- no aplica, si existe;
- prefiero no responder, si existe;
- respuesta explícita.

---

# PARTE 13 — PARTICIPACIÓN, OMISIÓN Y RETIRO

La auditoría detectó que el documento permite omitir respuestas o retirarse.

Por tanto:

NO reutilizar la validación actual que obliga a completar todo el instrumento.

La experiencia debe permitir:

- omitir preguntas cuando el documento lo permita;
- expresar no participación cuando corresponda;
- retirarse antes de enviar;
- no registrar respuestas sustantivas inexistentes como si fueran respuestas válidas.

No convertir el porcentaje de progreso en presión para completar todas las preguntas.

---

# PARTE 14 — CÓDIGO Y FECHA DEL WORD

El Word contiene campos de código anónimo y fecha.

No asumir automáticamente que el código debe ser:

- `anonId`;
- `deviceId`;
- student ID;
- UID;
- código de intervención;
- clave para emparejar familia;
- clave para pre/post.

Analizar la función metodológica de ese campo.

Para esta primera versión:

- priorizar anonimato;
- no crear enlace con identidad;
- no compartir código con otros módulos.

Si no existe evidencia metodológica suficiente para automatizar ese campo, documentar la decisión conservadora utilizada.

La fecha puede registrarse cuando sea metodológicamente apropiado, evitando convertirla innecesariamente en identificador.

---

# PARTE 15 — MODELO DE DATOS DE LA ENCUESTA

Crear un dominio claramente separado del instrumento legacy.

No guardar la encuesta dentro de:

`payload.cdec`

ni dentro de PCDE.

Diseñar algo equivalente conceptualmente a:

- survey definition;
- survey version;
- survey session;
- anonymous survey response.

Los nombres finales deben seguir las convenciones reales del proyecto.

## Cada respuesta puede contener

- random technical response ID;
- session ID;
- institution ID cuando sea necesario para organización;
- survey definition/version ID;
- timestamp del servidor;
- respuestas.

## No debe contener

- Firebase UID;
- email;
- nombre;
- perfil de estudiante;
- `deviceId`;
- `anonId` del instrumento;
- studentCode de unidad;
- código que permita vincularla con intervención;
- identificador familiar compartido.

---

# PARTE 16 — SESIÓN DE ENCUESTA

El docente debe poder crear una sesión de tipo encuesta estudiantil.

No hace falta rediseñar todavía todo el dashboard.

Agregar el flujo mínimo coherente dentro de la UI existente.

Debe permitir:

1. crear sesión;
2. identificar que corresponde a encuesta de estudiantes;
3. fijar la versión de encuesta;
4. generar código;
5. generar enlace;
6. abrir/cerrar;
7. ver cantidad de respuestas.

Mantener los controles avanzados fuera del flujo normal cuando no correspondan.

---

# PARTE 17 — ACCESO DEL ESTUDIANTE

Crear un flujo sencillo.

Idealmente:

1. abrir enlace o página de código;
2. resolver la sesión;
3. mostrar título/instrucciones;
4. aceptar/continuar cuando corresponda;
5. responder;
6. revisar;
7. enviar;
8. obtener confirmación persistente.

No exigir cuenta.

No pedir institución manualmente si el enlace/código ya permite resolverla.

No mezclar lenguaje del CDEC con la encuesta.

---

# PARTE 18 — UI DE LA ENCUESTA

No realizar todavía el gran rediseño global.

Sí crear una interfaz de encuesta cuidada y estable.

Prioridades:

- estudiantes de quinto;
- pantalla pequeña;
- Chromebook;
- tablet;
- celular;
- buena legibilidad;
- controles grandes;
- jerarquía clara;
- avance comprensible;
- sin saturación;
- accesible.

Utilizar el sistema visual actual de manera coherente.

Puede inspirarse moderadamente en `convivencia-digital/`, pero NO iniciar todavía la migración de su sistema visual completo.

---

# PARTE 19 — AUTOGUARDADO LOCAL

Si se utiliza almacenamiento local:

- debe estar limitado a esta encuesta/sesión;
- no reutilizar claves globales;
- versionar el esquema;
- manejar equipos compartidos;
- limpiar después de envío confirmado;
- proporcionar recuperación tras recarga;
- no contener identidad.

Un borrador local no equivale a respuesta recibida.

La interfaz debe distinguir:

- guardado en este dispositivo;
- enviando;
- enviado.

---

# PARTE 20 — RESULTADOS MÍNIMOS PARA DOCENTE

Implementar una primera versión funcional de resultados.

Debe mostrar como mínimo:

- nombre de encuesta;
- sesión;
- estado;
- fecha;
- número de respuestas;
- distribución básica por preguntas cerradas;
- respuestas abiertas cuando corresponda.

No inventar interpretación científica.

No generar automáticamente conclusiones sobre estudiantes.

No mezclar resultados con CDEC/pre-post.

Un dashboard visual avanzado puede esperar.

---

# PARTE 21 — EXPORTACIÓN

Implementar exportación útil para análisis.

Preferentemente CSV y/o JSON.

Debe incluir de forma clara:

- response ID técnico;
- session ID;
- survey version;
- timestamp;
- respuestas.

Mantener:

- orden de preguntas;
- códigos de pregunta estables;
- valores ausentes diferenciados;
- multiselección sin pérdida de información.

No incluir PII.

Resolver riesgo de Spreadsheet Formula Injection.

La protección de exportación no debe modificar el valor original almacenado.

---

# PARTE 22 — SEGURIDAD DE LA ENCUESTA

Crear tests para garantizar:

Participante:

- puede consultar únicamente la metadata pública necesaria;
- puede enviar una respuesta válida;
- no puede leer respuestas;
- no puede listar respuestas;
- no puede modificar definición;
- no puede modificar sesión;
- no puede acceder a datos administrativos.

Docente autorizado:

- puede crear/administrar sesiones de su institución;
- puede consultar resultados de su institución.

Docente de otra institución:

- no puede consultar resultados.

---

# PARTE 23 — NO IMPLEMENTAR AÚN ENCUESTA DE FAMILIAS

La arquitectura debe quedar preparada para reutilizarse.

Pero en esta fase:

NO digitalizar aún:

`docs/encuestas/Encuesta diagnostica familias grado quinto.docx`

Puede analizarse solo lo necesario para evitar diseñar una infraestructura incompatible.

No crear todavía el formulario familiar.

---

# PARTE 24 — NO IMPLEMENTAR TODAVÍA BANCO DE UNIDADES

No migrar:

`convivencia-digital/`

No construir todavía:

- catálogo;
- progreso de unidad;
- intervención;
- identidad de estudiante.

Solo preservar la posibilidad arquitectónica futura.

---

# PARTE 25 — PRE/POST

No tomar en esta fase una decisión metodológica irreversible sobre emparejamiento pre/post.

No:

- eliminar históricos;
- reemplazar `anonId` histórico;
- crear una identidad global;
- vincular encuesta con pre/post;
- vincular encuesta con unidad.

Encapsular comportamiento legacy cuando sea posible.

Documentar los puntos que requieren decisión metodológica.

---

# PARTE 26 — REPRODUCIBILIDAD DE ANALÍTICA

Continuar corrigiendo H09 si puede hacerse sin poner en riesgo la entrega prioritaria de la encuesta.

Los nuevos datos deben quedar correctamente versionados desde el comienzo.

Para legacy:

- usar snapshots cuando exista evidencia fiable;
- no sobrescribir históricos;
- no inventar versiones antiguas;
- documentar limitaciones.

La encuesta nueva sí debe nacer con versionado correcto.

---

# PARTE 27 — CONSULTAS

Corregir H15.

Corregir consultas claramente ineficientes relacionadas directamente con los flujos modificados.

No realizar todavía una optimización completa de todos los dashboards.

Las consultas nuevas de encuestas deben diseñarse correctamente desde el comienzo.

---

# PARTE 28 — TESTS MÍNIMOS

Añadir tests significativos.

## Fundaciones

- reglas;
- aislamiento;
- grants;
- revisiones;
- payload sin undefined;
- idempotencia;
- snapshot inmutable;
- CSV seguro.

## Encuesta estudiante

- crear sesión;
- resolver código;
- sesión inexistente;
- sesión cerrada;
- definición/version correcta;
- respuesta completa;
- respuesta parcialmente omitida;
- selección múltiple;
- texto;
- retiro/no participación;
- doble submit;
- reintento;
- recarga;
- payload inválido;
- participante autenticado accidentalmente como docente;
- usuario sin cuenta;
- acceso entre instituciones;
- prohibición de lectura pública.

No escribir tests puramente cosméticos.

---

# PARTE 29 — VALIDACIÓN MANUAL

Además de tests automáticos, realizar una validación manual razonable del flujo:

## Docente

Crear sesión → copiar acceso → consultar respuestas → cerrar.

## Estudiante

Entrar → responder → omitir alguna pregunta permitida → recargar → continuar → enviar → confirmar.

Probar al menos tamaños aproximados:

- 390px;
- 768px;
- 1365px.

No declarar certificación WCAG completa.

---

# PARTE 30 — CRITERIOS DE ACEPTACIÓN

La fase puede considerarse completada cuando:

### Fundaciones

- aplicación raíz ya no compila `convivencia-digital/`;
- lint es no interactivo;
- typecheck existe y pasa;
- build raíz pasa;
- reglas tienen tests reproducibles;
- fallos críticos modificados cuentan con tests;
- recepción no depende de `undefined`/JSON.stringify;
- escritura nueva es idempotente;
- sesión pública no expone metadata sensible;
- grants críticos están protegidos.

### Encuesta estudiante

- se crea una sesión real;
- existe una versión congelada de encuesta;
- código/enlace funciona;
- estudiante sin cuenta puede responder;
- anonimato no depende de `anonId`/`deviceId`;
- omisión/retiro se respetan;
- respuestas se almacenan en Firebase;
- doble envío no duplica;
- participante no puede leer respuestas;
- docente autorizado puede verlas;
- existe exportación;
- build/tests pasan.

---

# PARTE 31 — DOCUMENTACIÓN

Crear:

`docs/phase-2a-implementation-report.md`

Debe incluir:

1. resumen;
2. H01–H18 abordados;
3. H01–H18 pendientes;
4. arquitectura server-side introducida;
5. modelo de datos de encuesta;
6. reglas;
7. tests;
8. definición/versionado de encuesta;
9. decisiones tomadas sobre código/fecha;
10. implementación de omisión/retiro;
11. resultados/exportación;
12. cambios de variables de entorno;
13. pasos de configuración local;
14. pasos que serían necesarios para despliegue posterior;
15. asuntos metodológicos pendientes;
16. problemas conocidos;
17. resultado de validaciones.

Actualizar documentación existente solo cuando sea necesario.

---

# PARTE 32 — NO DESPLEGAR

No desplegar:

- aplicación;
- Firestore Rules;
- Firebase;
- Functions;
- cambios de producción.

No escribir datos de prueba en producción.

No ejecutar migraciones contra producción.

Trabajar localmente y dejar instrucciones claras para la futura puesta en marcha.

---

# ENTREGA FINAL

Al terminar, responder con un resumen compacto que incluya:

1. estado de la encuesta estudiantil;
2. cómo se crea una sesión;
3. cómo accede el estudiante;
4. dónde se guardan las respuestas;
5. garantía de anonimato aplicada;
6. resultados/exportaciones disponibles;
7. P0 corregidos;
8. P0 pendientes;
9. tests ejecutados;
10. resultado exacto de lint/typecheck/test/build;
11. variables/configuración requerida;
12. archivos principales modificados;
13. documento `docs/phase-2a-implementation-report.md`.

Detente después.

NO iniciar la encuesta de familias.

NO migrar `convivencia-digital/`.

NO iniciar todavía el rediseño global de UI/UX.

NO continuar automáticamente con una fase posterior.