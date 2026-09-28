# ¿Qué harías tú? — Decisiones que cambian la historia

Actividad web para la unidad de Ética y Valores “Decidir también es convivir”, dirigida a estudiantes de grado quinto. La experiencia trabaja razonamiento ético-convivencial en ciudadanía digital mediante una narrativa interactiva, sin respuestas de correcto/incorrecto ni puntuaciones morales.

## Propósito pedagógico

La historia “La broma que se salió de control” invita a:

- reconocer el problema;
- identificar personas involucradas;
- consultar perspectivas;
- comparar alternativas;
- anticipar consecuencias;
- decidir y argumentar;
- mantener o revisar una postura cuando aparece nueva información.

El recurso organiza evidencias descriptivas para el docente. La valoración pedagógica final sigue siendo humana y contextual.

## Tecnología

- React + Vite + TypeScript.
- CSS propio, sin servicios externos de analítica o publicidad.
- Pruebas con Vitest para lógica narrativa y lectura de CSV.
- Backend opcional: Google Apps Script + Google Sheets.
- SPA estática preparada para GitHub Pages, Netlify o Vercel.

## Ejecutar

```bash
npm install
npm run dev
```

## Verificar

```bash
npm run typecheck
npm test
npm run build
```

## Audio

Los dos archivos definitivos deben ubicarse en:

```text
public/audio/decidir-tambien-es-convivir-Voz-Femenina.mp3
public/audio/decidir-tambien-es-convivir-Voz-Masculina.mp3
```

Ambos contienen el mismo guion; solo cambia la voz. La app muestra una elección de preferencia antes de reproducir y mantiene la transcripción completa por secciones como alternativa accesible. El guion final está integrado en `src/data/audioScript.ts` y documentado en `docs/guion-audio.md`.

## Recursos para trabajar sin conexión

La portada y el pie de página dan acceso a una biblioteca complementaria organizada en tres sesiones. La experiencia interactiva no cambia. Para el trabajo sin conexión, sus contenidos y la nueva actividad se organizan así:

- sesión 1: audio introductorio, inicio de la historia, chat y primera decisión con información incompleta;
- sesión 2: continuación de la misma historia, nueva información, perspectivas, segunda decisión, revisión y reflexión final;
- sesión 3: caso independiente “El último cambio del mural”, sobre participación y responsabilidad en un trabajo digital compartido.

Actualmente la biblioteca permite:

- descargar los audios con voz femenina y masculina;
- generar y descargar una transcripción TXT desde el mismo contenido de `src/data/audioScript.ts`;
- abrir por separado las actividades de las sesiones 1 y 2 para imprimirlas o guardarlas como PDF;
- abrir las orientaciones docentes específicas de las sesiones 1 y 2;
- preparar tres documentos independientes de la sesión 3: relato, actividad para estudiantes y orientaciones docentes.

Las tres sesiones están disponibles. La sesión 3 no utiliza audio, no continúa la historia de Andrés y Samuel y puede desarrollarse completamente en papel.

Las vistas de impresión usan texto HTML, tamaño carta y estilos de alto contraste y bajo consumo de tinta. No se crean capturas de pantalla ni se añade una biblioteca de PDF. En el diálogo del navegador se puede seleccionar “Guardar como PDF”.

La configuración está centralizada en:

```text
src/data/offlineResources.ts
src/data/sessionThree.ts
```

## Editar la narrativa

La narrativa, decisiones, consecuencias, preguntas, apoyos adaptativos y perspectivas están en:

```text
src/data/story.ts
```

Los recursos visuales definitivos están en `public/images/` y su relación narrativa, ruta y texto alternativo se centralizan en `src/data/images.ts`. No es necesario editar los PNG para cambiar su ubicación dentro de la experiencia.

Relación actual:

- `img01.png`: portada;
- `img02.png`, `img03.png`, `img04.png`: conflicto inicial y primera decisión;
- `img05.png`: mensaje privado de Andrés;
- `img06.png`, `img07.png`, `img08.png`: perspectivas de Andrés, Samuel y el grupo;
- `img09.png`: revisión de alternativas y consecuencias;
- `img10.png`: cierre.

La lógica de ruta, validación, persistencia y reglas adaptativas está en:

```text
src/lib/narrative.ts
```

Reglas adaptativas actuales:

- si el estudiante solicita varios apoyos o escribe una respuesta muy breve, se muestran preguntas más guiadas;
- si avanza sin apoyos y consulta varias perspectivas, se ofrece una pregunta de mayor desafío;
- la meta de aprendizaje no cambia: cambia el andamiaje.

## Datos de Actividad 4

Se recopilan datos mínimos con fines pedagógicos:

- código o seudónimo;
- idea recuperada del audio;
- voz elegida para escuchar el audio, si se usó el reproductor;
- decisión inicial;
- apoyos consultados;
- perspectivas consultadas;
- cambio de mirada tras nueva información;
- segunda decisión;
- microdecisión de revisión;
- problema identificado;
- personas afectadas;
- consecuencia destacada;
- decisión final;
- justificación;
- cambio o mantenimiento de postura;
- razón del cambio o mantenimiento;
- señales descriptivas de respuestas breves.

No se deben recoger nombres completos, correos, teléfonos, ubicación, fotografías ni otros datos sensibles.

## Configurar Google Apps Script

1. Crea un Google Sheet.
2. Abre Extensiones > Apps Script.
3. Copia el contenido de `apps-script/Code.gs`.
4. Despliega como Aplicación web.
5. Usa “Ejecutar como: propietario”.
6. Define el acceso según tu institución.
7. Copia la URL que termina en `/exec`.
8. Crea `.env` a partir de `.env.example`.
9. Pega la URL en `VITE_SUBMISSION_ENDPOINT`.
10. Vuelve a compilar o publicar.

La app envía con `fetch` en modo `no-cors`, una limitación práctica de Apps Script en sitios estáticos. Si no hay endpoint configurado, la experiencia funciona completa en modo demostración y no envía respuestas.

## Vista docente local

El enlace “Resumen docente local” permite importar un CSV exportado desde Google Sheets. El análisis ocurre en el navegador y muestra:

- frecuencias de decisiones;
- apoyos y perspectivas consultadas;
- cambio o mantenimiento de postura;
- tabla filtrable de respuestas abiertas.

No hace diagnósticos automáticos ni inferencias morales sobre estudiantes.

## Accesibilidad y DUA

La app incluye:

- navegación por teclado;
- foco visible;
- semántica HTML en secciones, formularios, tablas y navegación;
- controles de tamaño de texto;
- modo alto contraste;
- audio con controles nativos;
- transcripción por secciones;
- ausencia de límite de tiempo;
- apoyos opcionales sin penalización;
- preguntas abiertas y multimodales;
- diseño responsive desde 320 px.

## Publicación

### GitHub Pages

El repositorio incluye `.github/workflows/deploy-pages.yml`.

1. Sube el proyecto a GitHub.
2. En Settings > Pages, selecciona “GitHub Actions”.
3. Haz push a `main` o `master`.
4. El workflow instala dependencias, ejecuta pruebas, compila y publica `dist`.

`vite.config.ts` usa `base: './'` para que los activos funcionen bajo un subdirectorio del repositorio.

### Netlify o Vercel

Configura:

- build command: `npm run build`;
- output directory: `dist`;
- variable opcional: `VITE_SUBMISSION_ENDPOINT`.

## Rol del docente y límites

La aplicación no decide qué estudiante “elige bien”. Presenta consecuencias plausibles, perspectivas y evidencias de argumentación para apoyar una conversación pedagógica. Las respuestas abiertas requieren lectura docente, especialmente cuando se analizan razones, tensiones entre privacidad y cuidado, y cambios de postura.
