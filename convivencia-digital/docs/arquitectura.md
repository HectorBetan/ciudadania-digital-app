# Arquitectura — Actividad 3

## Decisión técnica

El proyecto se mantiene en React + Vite + TypeScript para conservar una SPA estática fácil de publicar en GitHub Pages. No requiere autenticación ni servidor propio. El envío de respuestas usa un endpoint opcional de Google Apps Script para contextos escolares.

## Organización

- `src/data/story.ts`: narrativa, decisiones, consecuencias, perspectivas, preguntas y apoyos adaptativos.
- `src/data/audioScript.ts`: transcripción final del audio en secciones reutilizables.
- `src/data/images.ts`: catálogo de los 10 PNG definitivos con ruta y texto alternativo.
- `src/lib/narrative.ts`: motor pequeño de ruta, selección de opciones, validación, señales de respuesta breve y nivel adaptativo.
- `src/lib/submit.ts`: validación del payload y envío a endpoint opcional.
- `src/lib/csv.ts`: lectura local de CSV para la vista docente.
- `src/components/*`: componentes de audio, accesibilidad, progreso, chat, decisiones, perspectivas y resumen docente.
- `apps-script/Code.gs`: backend opcional para Google Sheets.

## Flujo del estudiante

1. Portada con propósito, privacidad, ruta de aprendizaje e imagen principal.
2. Audio introductorio con selector de voz, reproductor accesible y transcripción por secciones.
3. Primera decisión con información incompleta.
4. Consecuencia formativa y pregunta abierta.
5. Mensaje privado de Andrés como nueva información, acompañado por la escena visual correspondiente.
6. Consulta opcional de perspectivas con imágenes de Andrés, Samuel y el grupo.
7. Segunda decisión con tensión entre privacidad, cuidado y apoyo.
8. Microdecisión de revisión antes de cerrar el plan, con apoyo visual sobre alternativas y consecuencias.
9. Reflexión final “Mi ruta de decisión”.
10. Envío remoto o cierre en modo demostración.

## Recursos visuales

Los PNG definitivos están en `public/images/`. La app usa `src/data/images.ts` como catálogo de rutas y textos alternativos:

- `img01.png`: portada.
- `img02.png`: presentación inicial del conflicto digital.
- `img03.png`: reacción visible de Andrés antes de conocer toda la información.
- `img04.png`: Samuel pensando su primera decisión.
- `img05.png`: mensaje privado de Andrés.
- `img06.png`: perspectiva de Andrés.
- `img07.png`: perspectiva de Samuel.
- `img08.png`: perspectiva del grupo.
- `img09.png`: revisión de alternativas y consecuencias.
- `img10.png`: cierre.

## Motor narrativo

Las ramas son convergentes: cada decisión produce una consecuencia propia y una pregunta, pero la historia vuelve a un tronco común para evitar explosión combinatoria. El estado conserva la ruta del estudiante para que sienta continuidad y para que la Actividad 4 pueda analizar patrones descriptivos.

## Aprendizaje adaptativo

Las reglas están en `getSupportLevel`:

- `guided`: aparece cuando hay dos o más apoyos solicitados o respuestas abiertas muy breves;
- `challenge`: aparece cuando el estudiante avanza sin apoyos y consulta varias perspectivas;
- `steady`: estado base con preguntas abiertas.

La adaptación cambia la forma de acompañar, no el objetivo pedagógico ni la interpretación moral de la decisión.

## Persistencia local

El progreso se guarda en `localStorage` con la clave `actividad3-progress-v2`. Esto evita perder el recorrido al actualizar la página. Se solicita código o seudónimo, no datos personales sensibles.

## Accesibilidad y DUA

El proyecto ofrece controles de tamaño de texto, alto contraste, transcripción, reproductor de audio accesible, navegación por teclado, foco visible, preguntas de apoyo opcionales, ausencia de límites de tiempo y diseño responsive desde 320 px. El contenido no depende solo del color ni del audio.

## Datos y privacidad

El modelo evita nombres completos, correos, teléfonos, fotografías o ubicación. La evidencia recogida describe decisiones, apoyos, perspectivas y argumentos. No hay calificación automática ni inferencia moral.

## Publicación

`vite.config.ts` usa `base: './'` para funcionar en subdirectorios. El workflow `.github/workflows/deploy-pages.yml` instala dependencias, ejecuta pruebas, compila y publica `dist` en GitHub Pages.
