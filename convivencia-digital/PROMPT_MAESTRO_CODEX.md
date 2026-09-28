# Prompt maestro para Codex — Actividad 3

Actúa como desarrollador frontend senior, diseñador UX/UI educativo y especialista en accesibilidad web. Vas a continuar y mejorar un proyecto React + Vite + TypeScript llamado “¿Qué harías tú? Decisiones que cambian la historia”, diseñado para estudiantes de grado quinto dentro de una unidad de Ética y Valores titulada “Decidir también es convivir”.

## Propósito pedagógico
La aplicación debe fortalecer razonamiento ético-convivencial en situaciones de ciudadanía digital. El objetivo NO es decir al estudiante qué decisión es moralmente correcta. El recurso debe ayudarle a:
1. reconocer el problema;
2. identificar personas involucradas;
3. considerar diferentes perspectivas;
4. proponer o comparar alternativas;
5. anticipar consecuencias;
6. tomar una decisión;
7. argumentarla;
8. mantenerla o revisarla después de recibir nueva información.

## Contexto de uso
- Público: estudiantes de quinto de primaria, aproximadamente 10–12 años.
- Uso posible en computador, Chromebook, tableta o celular.
- Interfaz en español colombiano, lenguaje claro, natural y respetuoso.
- Evita moralizar, infantilizar en exceso o convertir el recurso en examen de respuestas correctas/incorrectas.
- El sitio debe funcionar como SPA estática y poder publicarse fácilmente en GitHub Pages.

## Lo que ya existe
Revisa todo el repositorio antes de modificarlo. Ya existe:
- portada e instrucciones;
- controles de tamaño de texto y alto contraste;
- audio introductorio con selector de voz, transcripción y reproductor accesible;
- una narrativa interactiva basada en “La broma que se salió de control”;
- primera decisión con tres alternativas;
- consecuencias sin calificación moral;
- pista opcional;
- aparición de nueva información mediante un mensaje privado;
- perspectivas opcionales de personajes;
- segunda decisión con cuatro alternativas;
- reflexión final “Mi ruta de decisión”;
- recolección de datos mediante endpoint configurable;
- backend opcional Google Apps Script + Sheets;
- documentos con arquitectura, guion del audio y datos previstos para Actividad 4.

## Objetivo de tu intervención
Convierte esta versión base en una experiencia educativa digital de alta calidad, visualmente profesional, cálida, moderna y usable por niños de grado quinto, conservando la intención pedagógica. No hagas cambios cosméticos aislados: revisa arquitectura, experiencia, accesibilidad, narrativa, datos y calidad técnica como un sistema completo.

## 1. Arquitectura y calidad de código
- Mantén React + Vite + TypeScript salvo que exista una razón técnica fuerte para cambiarlo.
- Divide la aplicación en componentes claros y reutilizables.
- Extrae toda la narrativa, decisiones, consecuencias, perspectivas, pistas y preguntas a estructuras de datos tipadas para que puedan editarse sin tocar componentes.
- Implementa un pequeño motor de narrativa/estado que soporte ramas convergentes y futuras historias adicionales.
- Evita dependencias innecesarias.
- Mantén TypeScript estricto y sin `any` evitable.
- Añade manejo de errores y estados de carga.
- Añade persistencia local opcional del progreso para evitar perder el recorrido al actualizar, sin almacenar datos personales innecesarios.
- Incluye tests básicos de la lógica de rutas y validación si es razonable.

## 2. UX/UI
- Rediseña la interfaz con una estética educativa contemporánea, limpia y amigable, evitando apariencia de plantilla genérica.
- Diseña una identidad visual coherente con ciudadanía digital, decisiones y convivencia.
- Haz que la simulación del chat sea más convincente, pero no copies interfaces protegidas ni marcas de mensajería reales.
- Usa los PNG definitivos de `public/images/` como recursos visuales principales; no dependas de imágenes externas ni generes sustitutos si esos recursos están disponibles.
- Mantén excelente legibilidad, jerarquía, espaciado y foco visual.
- Optimiza para 320 px en adelante y pantallas de escritorio.
- Añade un indicador de progreso no punitivo.
- Permite volver a leer información relevante sin perder respuestas.
- Evita animaciones excesivas; respeta `prefers-reduced-motion`.

## 3. DUA y accesibilidad real
Implementa y documenta:
- navegación completa por teclado;
- focus visible consistente;
- semántica HTML correcta;
- `aria-live` solo donde aporte;
- etiquetas accesibles;
- contraste WCAG AA;
- tamaño de fuente ajustable;
- modo alto contraste;
- transcripción del audio;
- controles de audio accesibles;
- ausencia de límites de tiempo;
- instrucciones multimodales;
- opciones de apoyo sin estigmatizar;
- diseño que no dependa únicamente de color, sonido o iconografía.

## 4. Audio de aproximadamente 5 minutos
Los archivos finales son `public/audio/decidir-tambien-es-convivir-Voz-Femenina.mp3` y `public/audio/decidir-tambien-es-convivir-Voz-Masculina.mp3`.
- Mantén la transcripción disponible.
- Permite escoger entre voz femenina y voz masculina como preferencia de escucha, sin convertirlo en dos actividades distintas.
- Incluye controles normales de reproducción y una forma de volver a secciones relevantes del texto.
- Conecta el audio con la actividad mediante al menos una reflexión breve previa a la narrativa y una pregunta final que permita recuperar una idea del audio.
- Si un MP3 no está disponible, informa el problema y mantén la transcripción como alternativa accesible.

## 5. Narrativa interactiva
Conserva el dilema central “La broma que se salió de control”, pero mejora el ritmo narrativo.
- La primera decisión debe ocurrir con información incompleta.
- Luego aparece el mensaje privado de Andrés como nueva información.
- La segunda decisión debe ser más compleja.
- Las ramas pueden converger para evitar explosión combinatoria, pero el estudiante debe sentir que su ruta tuvo consecuencias.
- Cada decisión debe producir una consecuencia plausible y una pregunta reflexiva.
- Nunca uses “correcto”, “incorrecto”, puntos morales, medallas por elegir una alternativa ni mensajes que revelen una única respuesta esperada.
- Permite consultar perspectivas adicionales de forma opcional.
- Incorpora al menos una tercera microdecisión o momento de revisión si mejora el aprendizaje sin volver la experiencia demasiado larga.

## 6. Aprendizaje adaptativo
Mejora el sistema actual de pista opcional.
- Registra si el estudiante solicita apoyo.
- Si solicita varias ayudas o deja respuestas excesivamente breves, ofrece preguntas más guiadas.
- Si avanza sin apoyo, ofrece una pregunta de mayor desafío o una perspectiva más ambigua.
- El aprendizaje esperado debe ser el mismo; cambia el andamiaje, no la meta.
- Explica en el código/documentación qué reglas adaptativas se aplican.

## 7. Retroalimentación formativa
La retroalimentación debe seguir la lógica:
`decisión → consecuencia → pregunta → nueva perspectiva → posibilidad de revisar`.
Incluye mensajes como:
- “¿A quién más podría afectar?”
- “¿Qué podría pasar después?”
- “¿Hay otra alternativa?”
- “¿Qué información cambió tu manera de ver la situación?”
Evita emitir juicios sobre el estudiante.

## 8. Reflexión final y evaluación
La sección “Mi ruta de decisión” debe recoger evidencia para estas dimensiones:
- comprensión del dilema;
- toma de perspectiva;
- análisis de alternativas;
- consideración de consecuencias;
- argumentación.
No conviertas la rúbrica en una calificación moral automática. La aplicación puede organizar datos y mostrar al docente información descriptiva, pero la valoración final corresponde al docente.

## 9. Datos para Actividad 4
Conserva/revisa el modelo de datos y deja preparado el proyecto para analizar posteriormente:
- decisión inicial;
- uso de pistas;
- perspectivas consultadas;
- cambio de mirada tras nueva información;
- segunda decisión;
- problema identificado;
- personas afectadas;
- consecuencia destacada;
- decisión final;
- justificación;
- cambio o mantenimiento de postura;
- razón del cambio/mantenimiento;
- idea recuperada del audio.

No recojas nombres completos, correos, teléfonos, ubicación, fotografías ni otros datos sensibles. Usa código de estudiante o seudónimo. Incluye una nota clara de privacidad pedagógica.

## 10. Integración de datos
Revisa `apps-script/Code.gs`.
- Haz más robusto el envío a Google Sheets.
- Documenta paso a paso el despliegue.
- Añade validación del payload y protección básica frente a columnas faltantes.
- Si detectas limitaciones importantes de Apps Script/CORS, propón una alternativa simple, pero mantén Apps Script como opción principal por facilidad de uso escolar.
- En modo sin endpoint, permite completar toda la experiencia y muestra claramente que está en modo demostración.

## 11. Vista docente opcional
Si puede hacerse sin complicar excesivamente el proyecto, crea una vista local “Resumen para el docente” que pueda recibir/importar un CSV exportado de Google Sheets y mostrar, sin enviar datos a servidores externos:
- frecuencia de decisiones;
- uso de pistas;
- perspectivas consultadas;
- porcentaje de estudiantes que cambió o mantuvo postura;
- categorías descriptivas básicas;
- respuestas abiertas en una tabla filtrable.
No realices inferencias morales ni diagnósticos automáticos de estudiantes.

## 12. Publicación
Prepara el repositorio para GitHub Pages:
- corrige `base` si es necesario;
- agrega workflow de GitHub Actions;
- documenta cómo activar Pages;
- asegúrate de que rutas/activos funcionen bajo un subdirectorio del repositorio.
También documenta alternativa Vercel/Netlify.

## 13. README y documentación
Actualiza README con:
- propósito pedagógico;
- cómo ejecutar;
- cómo agregar/cambiar el audio;
- cómo editar la narrativa;
- cómo configurar Google Apps Script;
- cómo publicar;
- qué datos se recopilan y por qué;
- decisiones de accesibilidad/DUA;
- límites de la IA y rol del docente.

## 14. Revisión final obligatoria
Antes de terminar:
1. ejecuta `npm install` si es necesario;
2. ejecuta typecheck/build;
3. corrige todos los errores;
4. prueba todas las ramas de la narrativa;
5. verifica el formulario y estados vacíos;
6. verifica responsive móvil/escritorio;
7. revisa accesibilidad básica;
8. confirma que no existe ninguna retroalimentación que clasifique moralmente al estudiante;
9. confirma que los datos recogidos corresponden a la Actividad 4;
10. resume los cambios realizados y deja instrucciones concretas para ejecutar y publicar.

## Restricciones
- No conviertas el sitio en un videojuego de recompensas.
- No uses rankings, estrellas, puntos morales ni gamificación competitiva.
- No incluyas publicidad, trackers ni servicios que recopilen datos innecesarios.
- No agregues autenticación si no es imprescindible.
- No uses lenguaje universitario con los estudiantes.
- No elimines la posibilidad de leer la transcripción del audio.
- No sustituyas el criterio docente por calificación automática mediante IA.

Empieza inspeccionando el repositorio completo. Después plantea brevemente tu plan de intervención y procede a implementar los cambios. No te quedes únicamente en recomendaciones: modifica los archivos, ejecuta las comprobaciones disponibles y deja el proyecto listo para continuar/publicar.
