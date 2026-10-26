# Pretest y postest de investigación — operación local

Actualizado el 25 de octubre de 2026. Esta guía describe el flujo nuevo que usa `docs/instrucciones/instrumentos.json`. Las sesiones y respuestas anteriores siguen en `sessions` / `submissions`, con su comportamiento y sus exportaciones históricas. La guía pedagógica del contenido está en `docs/instrucciones/GUIA_GENERAL.md`.

## Aplicación docente

1. Entrar a **Pretest y postest** en el panel. Seleccionar la institución y generar códigos de investigación. Descargar el lote, imprimirlo y distribuir un código aleatorio por estudiante sin registrar en la plataforma una relación con nombres. Guardar los códigos para el postest. Si se pierde el archivo, **Consultar códigos ya emitidos** permite recuperar el listado, pero la plataforma no sabe cuáles se entregaron: no reasignar un código ya distribuido. Un código perdido no se empareja por dispositivo, nombre o estimación.
2. Crear una sesión **pretest** de quinto grado con nombre de grupo, sede y modalidad. El servidor congela el JSON completo con versión y SHA-256; no consulta el banco histórico ni exige un umbral de revisión experta. El código de sesión nuevo tiene seis caracteres. Compartir el enlace o QR de la tarjeta.
3. Comprobar el protocolo institucional y el acuerdo técnico-pedagógico interno antes de aplicar. El archivo recibido mantiene `pending_internal_researcher_approval`; la implementación no lo cambia ni declara validación externa.
4. Cada estudiante introduce el código de investigación de ocho caracteres. El servidor comprueba al comenzar que fue emitido para la institución y que no existe otro envío de esa fase; así se detecta un error de digitación antes de responder. Ve 36 afirmaciones en orden del formulario y seis dilemas con tres preguntas. «No he vivido una situación así» aparece solo en ítems elegibles y se guarda como `null`, distinto de cero. El envío exige las 54 respuestas y se confirma únicamente tras la respuesta del servidor.
5. Si se pierde la confirmación, volver con **el mismo código** y confirmar el intento pendiente, incluso si el docente ya cerró la recepción. El servidor solo reconoce ese intento cuando coincide con lo guardado. No borrar la copia local hasta que el docente compruebe el registro. En equipos compartidos, el contenido de un borrador no se abre sin introducir su código.
6. El contador de la lista de sesiones se actualiza en vivo desde Firestore; **Actualizar sesiones** es la alternativa si falla la conexión en vivo. Abrir **Ver envíos** para comprobar hora de servidor en Colombia, estado, versión y huella. Descargar JSON de respuestas, CSV Likert, la lista de dilemas con sus textos y estado de codificación, codificaciones e historial de auditoría. Cerrar la recepción con un motivo al terminar.
7. Crear el **postest** cuando corresponda. Nace cerrado; el docente debe abrirlo con motivo. Usa los mismos 36 IDs/textos y el orden alternativo del JSON, con seis dilemas diferentes. El mismo código de investigación permite el pareado por persona seudónima. No usar nombres en respuestas.

## Modelo y límites de interpretación

| Ruta | Contenido |
| --- | --- |
| `research_instruments/v_{hash de versión}` | JSON aplicado, serializado para preservar arrays anidados de Firestore; huella del contenido y fecha de publicación. No admite escritura directa del cliente. |
| `institutions/{inst}/research_codes/{code}` | Código aleatorio emitido, sin nombres. |
| `institutions/{inst}/research_sessions/{sid}` | Fase, versión/huella, código de acceso, estado, contexto general y contador. |
| `…/research_sessions/{sid}/responses/{attemptId}` | Respuesta completa inmutable, código seudónimo, IDs de pregunta, fecha del servidor, fase, versión, huella, contexto y recuentos. |
| `institutions/{inst}/research_claims/{phase}_{code}` | Un envío por código y fase dentro de la institución; evita duplicar respuestas oficiales en otra sesión. |
| `…/codings/{attemptId}_{dilemmaId}` y `…/audit_events/{id}` | Codificación vigente y eventos inmutables de creación, estado y revisiones. |
| `…/exclusions/{attemptId}` | Estado vigente de exclusión/reincorporación con motivo y autor; la respuesta original no cambia. |
| `access_codes/{code}` | Resolución privada del código corto al destino de sesión. |

La recepción valida IDs exactos, escala 0–3, elegibilidad de «No aplica», tres textos por dilema, código emitido, sesión abierta y huella aplicada. Una transacción crea respuesta y reclamación y aumenta el contador una sola vez. El mismo `attemptId` con el mismo contenido devuelve recibo duplicado; un contenido diferente se rechaza. Firestore niega lecturas públicas y escrituras directas de estas colecciones. Docentes autorizados y superadministradores pueden consultar los resultados de su ámbito.

La navegación vigente oculta revisión experta y PCDE. `src/lib/platformFeatures.ts` deja ambos desactivados y `src/middleware.ts` redirige sus pantallas históricas directas. El código y los datos se conservan. Las sesiones antiguas siguen consultables como históricas, pero no alimentan el nuevo instrumento.

El análisis de investigación calcula medias Likert por dimensión solo con la cobertura mínima definida en el JSON, informa denominadores y «No aplica», y compara códigos iguales entre fases. El panel incluye barras comparativas 0–3 por dimensión con el número de participantes válidos y el cambio pareado cuando existe. El cambio relativo es `100 × cambio medio pareado / media pretest de los mismos pares`; se omite cuando esa media es cero o no hay pares válidos. La rúbrica 0–2 solo se calcula después de codificar los casos aplicables y alcanzar la cobertura mínima por persona, sin mezclarla con Likert. «Aún no disponible» representa ausencia de evidencia; cero es una puntuación real. Son diferencias descriptivas de un grupo único, sin atribución causal. La vista limita la lista inicial a 100 sesiones y avisa cuando podría ser parcial. Los paneles históricos conservan sus límites de reproducibilidad y no se mezclan con el flujo nuevo.

La exportación **Matriz de integración CSV** une las cifras disponibles de Likert y rúbrica por dimensión. Las columnas de extractos anonimizados, evidencias de las unidades, observaciones, relación entre fuentes e interpretación permanecen vacías para revisión de los investigadores. No inventa hallazgos ni copia automáticamente textos de menores. Las encuestas nuevas registran además estado y conteos de respuestas contestadas y omitidas; las anteriores conservan sus registros sin rellenar retroactivamente esos campos.

La exportación **Dilemas y estado de codificación** presenta una fila por caso, las tres preguntas y respuestas originales, criterios aplicables, puntuaciones existentes y estado pendiente/codificado. También identifica exclusiones documentadas. Contiene texto libre de menores: mantenerla restringida al equipo investigador y revisar cualquier extracto antes de compartirlo.

La lista **Casos por revisar y codificar** permite filtrar dentro de la sesión por código seudónimo, estado, dilema y criterio aplicable. «Abrir caso» lleva sus respuestas al formulario de rúbrica; una codificación posterior actualiza el conteo. Los filtros no cambian datos almacenados.

Las encuestas de caracterización, los consentimientos físicos y las unidades siguen separados. El código estable permite vínculo longitudinal seudónimo, pero no garantiza anonimato absoluto. La plataforma no guarda correspondencias nominales, IP, geolocalización ni identificadores de dispositivo como variables de investigación. El borrado del navegador no retira un envío confirmado; para una consulta o solicitud de retiro debe usarse el propio código ante los investigadores. La vista docente permite excluir o reincorporar un envío con motivo y evento de auditoría, sin alterar el original; los análisis nuevos omiten los excluidos. Esto no equivale a supresión del servidor. Aún falta definir el plazo de retención y un procedimiento completo de supresión según el protocolo institucional; no se automatiza una eliminación irreversible.

## Verificación y publicación

La verificación se hizo en el proyecto demo con emuladores locales de Firebase y datos ficticios: integridad del JSON, reglas, transacción de recepción, validación temprana del código, reintentos, rechazo de duplicados y campos indebidos, cierre, acceso docente, contador en vivo, recorrido de navegador a 390 px, confirmación perdida incluso tras cerrar la sesión, codificación y análisis. No se consultaron ni modificaron respuestas oficiales. Las pruebas locales no demuestran el estado del Firebase remoto ni de la versión publicada.

Antes de una aplicación real: registrar aprobación interna del instrumento, incorporar estos cambios en el equipo que despliega, publicar aplicación y reglas de manera coordinada, verificar la configuración de servidor y ejecutar un recorrido de ensayo autorizado en el entorno final. No cargar respuestas ficticias en la colección oficial. Antes de publicar sigue pendiente revocar la clave de Firebase Admin expuesta históricamente y sustituir `PARTICIPATION_SECRET` donde se usó; ver `docs/data-model-and-privacy.md`, sección 9. `.env.local` no se modificó.

### Lista corta para abrir la aplicación real

1. Los dos investigadores registran su acuerdo interno sobre el contenido exacto de `instrumentos.json` y el protocolo institucional de consentimiento/asentimiento. El estado `pending_internal_researcher_approval` del archivo expresa que esta decisión aún no está registrada aquí; no convertirlo en una supuesta validación externa.
2. Completar la rotación pendiente de la clave Firebase Admin y `PARTICIPATION_SECRET` en los entornos afectados. Verificar que el servidor publicado usa el proyecto Firebase previsto y `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=false`, sin exponer valores secretos en documentos o capturas.
3. Publicar esta versión de la aplicación junto con `firestore.rules`. En un entorno de ensayo autorizado, confirmar inicio docente, creación de sesión, 36 afirmaciones, seis dilemas, guardado de 54 respuestas ficticias, contador, reintento idempotente y exportaciones. Registrar versión/huella y hora del ensayo. No usar colecciones oficiales para ese ensayo.
4. En el entorno real, generar y distribuir códigos seudónimos únicos, crear la sesión pretest y comprobar desde un dispositivo estudiantil que el enlace abre la versión aprobada. Mantener cerrado el postest. Antes de terminar, cotejar el contador confirmado con los recibos, revisar cualquier pendiente y cerrar la sesión con motivo. Conservar la exportación según el protocolo institucional.

**Estado al 25 de octubre de 2026:** el flujo está implementado y probado localmente. La aplicación real aún requiere los pasos 1–3 y la comprobación del paso 4 en la infraestructura final; no se declara publicada ni aplicada desde este repositorio.

## Unidades didácticas

La primera unidad continúa intacta y operativa con su sesión propia dentro de la web Next.js. Sus fuentes pedagógicas originales relevantes están en `docs/historico/primera-unidad/`; la segunda aplicación Vite se retiró. El banco muestra cinco posiciones reservadas sin contenido inventado ni acceso. La preferencia pedagógica de un solo recorrido OVA para seis unidades durante varias semanas requiere una sesión contenedora y progreso por unidad, con opción de nombre activable por el docente **solo en ese dominio**. No se debe reutilizar el código de investigación ni cruzar datos nominales de intervención con pretest/postest. La sesión contenedora y el campo de nombre quedan pendientes de los materiales y del acuerdo institucional de tratamiento; no se activaron para la aplicación de mañana.
