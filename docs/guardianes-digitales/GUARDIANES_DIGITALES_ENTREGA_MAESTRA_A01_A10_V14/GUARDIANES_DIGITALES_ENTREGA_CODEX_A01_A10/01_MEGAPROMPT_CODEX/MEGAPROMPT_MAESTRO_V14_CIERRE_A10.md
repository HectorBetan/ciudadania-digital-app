# GUARDIANES DIGITALES — MEGAPROMPT MAESTRO V14 DE CODEX
## Entrega A01–A10 · Ciudad Conecta · 2 de noviembre de 2026

**ESTADO: INSTRUCCIÓN OPERATIVA PARA CODEX.** Trabaja en el repositorio existente; no reconstruyas la aplicación. El presente V14 prevalece sobre todos los prompts históricos V7–V13. Conserva sus requisitos compatibles y descarta marcadores pendientes y estados antiguos. NO integrar A11/A12. NO declarar que A10 está artísticamente aprobado: sus 20 poses individuales son CANDIDATAS seleccionadas para evaluación visual durante implementación.

## 0. Lectura e inspección antes de modificar

1. Lee `00_COMENZAR/LEER_PRIMERO.md`, `00_COMENZAR/ESTADO_Y_PRIORIDADES.md` y `08_MANIFIESTOS` del ZIP.
2. Lee este V14 completo, `07_CONTRATOS_TECNICOS/CONTRATO_DE_INTEGRACION_FINAL.md`, el índice y las **20 capturas originales** en `04_REFERENCIA_20_CAPTURAS_NO_INTEGRAR/capturas/`. Usa las capturas SOLO como referencia de defectos y de diseño, jamás como recursos de la app. Capturas 05 y 20 tienen iconos ilustrativos de terceros que no debes copiar.
3. Consulta la historia V7–V12 y el borrador V13 en `06_HISTORIAL_Y_REQUISITOS` para recuperar detalles de navegación, recuperación real, minijuegos, ranking, etapas y UX; estos archivos son contextuales, NO órdenes separadas de ejecución. Si chocan con V14, prevalece V14. El documento original de traspaso describe A01 como pendiente, pero YA se aprobó; usa las aprobaciones actuales.
4. Los siete ZIP de `05_CANON_Y_FASES_ORIGINALES/FASE_00`…`FASE_06` son AUTORIDAD sobre canon visual y pedagógico, textos, personajes, ilustraciones, audios y actividades. No los sobrescribas. Comprueba primero el repositorio actual (Git, stack, rutas, assets, scripts, Firebase, modelos de datos, tests) y su relación con esos ZIP. Revisa `docs/guardianes-digitales` si existe; no supongas rutas sin comprobarlas.
5. Lee **todos** los `INTEGRACION_A*.md`, las auditorías y los manifiestos de los 10 PNG maestros aprobados en `02_ARTE_NUEVO_APROBADO_A01_A09`. Lee los 20 recursos A10 en `03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/MANIFIESTO_A10.json`. Nunca muevas candidatas directamente sobre arte canónico.
6. Antes de editar, registra baseline, estado Git y una matriz de los 42 momentos, 6 misiones y 12 retos extras existentes/pendientes; conserva los datos y crea etapas de trabajo verificables.

## 1. Objetivo superior e invariantes

Convertir el OVA «Guardianes Digitales: cada decisión cuenta» en una aventura interactiva narrativa de calidad, con seis territorios/stages reconocibles de Ciudad Conecta, ambientación viva, interfaces de videojuego, paneles explorables, Bit como guía, navegación clara, transición y recompensa proporcionales, 3 modos DUA y pruebas reales. Referencias como Interland/halloween.dev aportan principios de exploración/narración, NUNCA arte, marcas, mecánicas copiadas ni conversión a 3D.

- **Exactamente SEIS misiones, SIETE momentos originales por misión (42)**: 1 Galería del Respeto/4P, 2 Plaza de las Voces/CUIDA, 3 Observatorio de Pistas/PAUSA, 4 Fortaleza de los Datos/ALERTA, 5 Puente del Encuentro/PUENTE, 6 Consejo de la Ciudad/DECIDE. Mantener íntegros contenidos, secuencias, elecciones, preguntas, respuestas, reflexiones, ramas, rúbricas, audios, actividades originales e imprimibles. Mejorar representación, no reemplazar contenido.
- **Dos minijuegos extras OPCIONALES por misión (12)**, rejugables, sin sustituir contenido original, ni desbloquear misiones a la fuerza ni puntuar la moralidad de elecciones. Si ya existen 6, revisa y añade exactamente los 6 que faltan; otros existentes se conservan.
- Conservar arte oficial de Fase 00 y Fases 01–06, mapa, logo, seis personajes Luna, Tomás, Samuel, Mariana, Iris, Zoe, mascota Bit y secundarios oficiales. No variar caras, peinados, ropa, identidad ni personalidad. Ningún asset nuevo sobrescribe `global_*`, `sXX_cover`, `sXX_scene_*`.
- NO vincular pretest/postest ni instrumentos de investigación al OVA; tratar nombres de menores, claves de recuperación, ranking, audio y datos bajo mínimos privilegios y medidas de seguridad.

## 2. Navegación, mapa HUB y ventana de ajustes

- Fusionar Inicio/Mapa en HUB central; logo/título y subtítulo protagonistas con mapa oficial completo, sin repetir home separada. Selector de voz masculina/femenina/solo texto bajo branding y antes del mapa; controlar audios sin autoplay intrusivo y conservar la elección hasta cambio explícito de preferencias.
- Menú EXACTO `Mapa · Misiones · Desafíos · Ajustes · [icono fullscreen]`, activa por fondo/pastilla (SIN subrayado), `aria-current`, foco visible y librería de iconos profesional coherente. Fullscreen desde gesto del usuario, escape y fallback sin detener juego; no prometer fullscreen automático imposible por políticas del navegador.
- HUD simple: izquierda `✦ N Puntos de desafío`, derecha `Demo — Guardado local` o estado correcto de sesión real. No puntos por respuestas éticas, no doble conteo, sin ranking oficial para demo.
- Mapa seis pines: hover/foco muestra tarjeta breve; clic/touch/teclado en habilitada abre confirmación; candado bloqueada, check completada; reingreso a completadas sin borrar progreso. Popover de bloqueada SOBRE mapa y reabrible una y otra vez sobre EL MISMO pin; temporal 5–10 segundos o cerrable, con alternativa accesible persistente. Posiciones relativas al rectángulo real de la imagen y recalculadas al recorte/resizing.
- Bajo mapa: ayuda `¿Cómo se juega aquí?` con icono gamepad y tutorial de Bit, distinguible de la pista `Hablar con Bit` (bombilla). Footer en orden `Forma de juego`, `Reiniciar partida`, `Volver al portal`.
- Flecha Atrás: navegación interna OVA a estado anterior/mapa cuando proceda, sin saltar sin querer al portal desde mitad de misión; NO secuestres historial con pushes infinitos. Comprobar Atrás, Adelante, refresh, enlaces profundos, salida explícita, cambios de sesión y guardado.
- **Ajustes como menú de videojuego**: secciones visualización (normal, alto contraste, baja estimulación), audio/narración/solo texto, movimiento/reduced motion, legibilidad, controles, pantalla; iconos, explicación breve, focus, persistencia, restaurar valores. Prohibidos toggles que no cambian nada.

## 3. Nueva pestaña Misiones, Desafíos y 12 minijuegos

- Seis cards basadas en portadas oficiales con misión, ruta, estado bloqueada/disponible/en curso/completada, CTA contextual Comenzar/Continuar/Volver a explorar y sinopsis breve. Misma regla de acceso que mapa; bloqueadas informan sin navegar.
- Imprimir/Ver versión imprimible **real** por misión, y `Descargar todas las versiones imprimibles (ZIP)` válido con seis materiales autorizados. Separar contenidos de docentes cuando sean privados; probar generación/descarga/errores en dispositivos. Evitar enlaces de muestra.
- Desafíos: 12 extras de dos por misión, accesos contextuales y catálogo dedicado; no duplicar una segunda lista enorme bajo mapa. Reintentos y mejor marca con puntuación idempotente; feedback neutral, salida al mapa, siempre opcionales, sin moralizar.
- Un CTA principal a la vez: `Siguiente tarjeta` de baraja interna no compite con `Continuar` de momento; progreso distingue misión, momento 1–7 y tarjeta 1/N; mensajes de error/ayuda cerca del control.

## 4. Integración artística de A01–A09 (10 PNG maestros con WebP)

Los manifiestos y auditorías tienen autoridad sobre las dimensiones, nombres y aprobación. Usa rutas nuevas `gd_*`, registro `stageAssetMap`/`artAssetRegistry`, WebP responsive, PNG fallback solo cuando corresponda y no copies media al repositorio antes de confirmar destinos. Hazlo idempotente; respeta códigos aprobados.

- **A01** `gd_s01_stage_laboratorio_4p`: escenario con CUATRO estaciones vacías, UI de tarjetas independiente HTML/CSS, ordenar las cuatro acciones originales 4P verticalmente con subir/bajar y alternativa teclado/touch; sin respuestas dibujadas.
- **A02** `gd_s02_stage_plaza_apoyo`: ambiente de escucha/roles CUIDA; no sugerir moralidad/solución ni convertirlo en otra plaza repetida.
- **A03** `gd_s03_stage_mesa_pistas`: mesa PAUSA, evidencia/fuentes/fecha/autor dinámicos DOM; no mostrar solución ni certificados de veracidad en arte.
- **A04** `gd_s04_stage_sala_seguridad`: controles de protección ALERTA DOM sobre/adyacentes a sala; sin datos personales ficticios o filtraciones.
- **A05** `gd_s05_stage_taller_puente`: diálogo y reconstrucción PUENTE; no reconciliación automática; preservar decisiones originales.
- **A06** `gd_s06_stage_sala_consejo`: hemiciclo DECIDE, deliberación sin predeterminar acuerdo, preservando elemento arquitectónico central.
- **A07** `gd_s06_escena_grupal_candidata`: aprobada artísticamente como COMPLEMENTO de escena grupal, no reemplazo silencioso `s06_scene_people`; preparar los seis hotspots de protagonistas y Bit con nombres y fichas del canon dinámicas.
- **A08** SOLO `gd_s02_prop_dialogo_apoyo` (burbuja acceso conversación) y `gd_s03_prop_carpeta_pistas` (inventario real de pistas desbloqueadas). Marco publicación y ficha evidencia se realizan en DOM; otros A08 rechazados NO se incluyen.
- **A09** `gd_s05_prop_pieza_puente`: aprobación CONDICIONADA; solo ficha ilustrada opcional del constructor, NO bloque repetible que encaje físicamente; no usar como prueba de respuesta ni obligar uso.

**Todas** las imágenes necesitan asset_id, ruta, PNG, WebP, dimensión NATIVA (sin inventar resolución), SHA256, alt o `alt=""` decorativo, `object-fit`, safe areas, misión/momento, función, fallback, tamaño de transferencia y verificación. No crear tres fondos distintos por tema DUA. Revisar cada asset en PC, tableta y móvil antes de activar.

## 5. A10 — biblioteca de 20 poses INDIVIDUALES de Bit (NO auditadas)

Se incluyen 20 PNG originales, sus 20 WebP web, manifiesto de roles y 8 referencias individuales que el usuario aportó, además de canon Fase00. No son 30 poses definitivas ni el producto de collage recortado. **A10 no se sometió a auditoría artística final por decisión expresa del usuario.** Presérvala como biblioteca CANDIDATA; primero validar rasgos oficiales de Bit (dos aletas altas, triángulo frontal cian/dorado, rostro en pantalla oscura, núcleo circular cian, cuerpo flotante crema/azul/dorado), gesto, ausencia de pistas y calidad de alfa. **Si no supera verificación, usar Bit del canon, no sustituirlo silenciosamente.**

Integración deseada: componente `BitGuide`/equivalente que elija pose según situación de narración, ayuda, escucha, reflexión, reintento, bienvenida, tutorial, progreso, despedida, etc.; animar transiciones suaves por CSS/JS, no GIF pesado por defecto; mantener contenedor estable para evitar saltos de tamaño y no hacer autoplay invasivo. Los textos de habla, nombre del estudiante, tips y popups tipo cómic se renderizan mediante DOM accesible, NUNCA texto/rótulos incrustados. Pistas ≠ tutorial de controles; Bit no da respuestas ni califica ética. Iconos añadidos en una pose no deben confundir decisión como correcta, incluso si son genéricos: desactivar candidato dudoso.

## 6. Interactividad narrativa real: personas, objetos, escenarios

- Escena A07 y presentaciones de personajes: sobre el escenario, nombre HTML/CSS cerca de Luna, Tomás, Samuel, Mariana, Iris, Zoe y Bit; al pasar mouse en PC muestra vista previa, al CLIC/Enter/Espacio abre ficha con nombre, descripción y características oficiales; en tablet/móvil TOQUE abre panel inferior o ficha responsive; sin textos horneados en PNG, sin cubrir caras.
- También para mapa y objetos relevantes: zonas interactivas visibles y claras, coordenadas normalizadas recalculadas respecto al área de imagen realmente mostrada, tooltips/popovers con cierre y reapertura, Escape, foco inicial y restauración de foco, lector de pantalla. Si crop móvil oculta objetivo, ofrecer lista alternativa de personajes/objetos explorables. No ítems decorativos fingiendo interacción.
- Las fichas se basan EXCLUSIVAMENTE en canon original; no inventar biografías o relaciones ni dar spoilers. Narración por nombre del usuario en algunos diálogos breves, no en todos.

## 7. Experiencia de juego, seis stages y actividades existentes

- Romper el patrón de seis «imagen + título + formulario». Conservar las 42 actividades pero presentar en variedad de stages, diálogos ramificados, exploración, tarjetas, objetos, laboratorios, tablero, constructor y asamblea; las respuestas guardadas deben permanecer semánticamente idénticas.
- Evitar huecos enormes debajo de imágenes al revelar consecuencias: grid adaptativo y panel de altura automática, CTA cercano, no `min-height` fijo absurdo, sin overflow cortado ni tapar ilustración. Usar capturas 07–10, 13–15 y 19 para comparar; 11 necesita 4P vertical, 16 mapa roles, 17 distinguir siguiente tarjeta/continuar, 12 bitácora, 18 cierre.
- Tutoriales progresivos y reabribles por momento, 1–3 pasos cortos, habilidad de juego no elección ética; gestos de Bit con popup accesible. Tras misión o extra retornar a mapa, conservar resultados. `Mi recorrido` como bitácora/camino visual que retiene preguntas, decisiones y textos, no encuesta; descargas e imprimibles funcionales.
- Microanimaciones, transición de stage, progreso/retroalimentación moderados y desactivables. Sin flashes, partículas constantes, sonidos invasivos, SVG improvisados como sustituto de arte aprobada, 3D innecesario ni copiar Interland/halloween.dev.

## 8. DUA, accesibilidad, responsive y rendimiento (obligatorio)

- Modos `normal`, `alto_contraste`, `baja_estimulacion`. Alta legibilidad de textos y controles en TODOS; alto contraste con fondos opacos y foco visible, no filtro global; baja estimulación reduce saturación, transiciones, parallax, neón y efectos sin atenuar contraste esencial. Prefiere CSS/tokens y UNA imagen base, no tres packs de arte. Respeta `prefers-reduced-motion` también en modo normal.
- WCAG 2.2 AA como objetivo verificable: texto 4.5:1 (grande 3:1), interfaz gráfica esencial 3:1, botones objetivos ~44 CSS px cuando sea posible, tabulación, teclados, `button`/`dialog`, aria live sobrio, Escape, restauración de foco, zoom 200%, foco no oculto; versión sin drag (botones/teclado/touch).
- Voz masculina/femenina/solo texto aprobada, transcripción, control de pausa/repetir/volumen, sin autoplay sorpresivo. No cambiar audios oficiales ni reconstruir frases largas dentro de imágenes.
- QA visual en **1920×1080, 1366×768, 1024×768, 820×1180, 390×844, 360×800 y un móvil horizontal**, tres modos DUA, foco, zoom, lector, imagen fallida, conexión lenta; no imponer rotación. En desktop `contain` si se necesitan 4 estaciones; `cover` solo recortando zonas seguras y compensando hotspots. Móvil: escena como contexto o banner, interfaz real en flujo DOM, paneles que no cubren controles. Reservar ratio y dimensiones, lazy loading selectivo, WebP optimizado.

## 9. Identidad del jugador, demo, guardado real, Firebase y ranking

- **DEMO requiere siempre nombre de jugador**, no es anónimo, NO usa Firebase; guardado y recuperación solo local en ese navegador. Personalizar ocasionalmente el HUD/tips/Bit con ese nombre validado, limitado y escapado; no incrustarlo en arte o audio prerenderizado. DEMO SIN ranking oficial, sin escritura a base real, reiniciar con confirmación y aviso en equipos compartidos.
- **SESIONES REALES**: docente decide nombrada o anónima; credenciales de recuperación preservan contrato V11: `código de sesión + identificador secreto privado del jugador no adivinable` (identificador anónimo o privado por usuario), sin password adicional y separado del nombre visible/alias ranking; verificar backend, roles, antifraude y nunca exponer tokens en URL, logs o ranking.
- Firebase/Auth/Firestore/Storage: reglas deny by default, aislamiento por sesión, permisos docentes, migración conservadora, checkpoints/local vs servidor sin cruces, ranking docente por sesión real, alias públicos seguros, puntos únicamente por minijuegos opcionales, anti-doble acumulación y mejor marca. No tocar configuración productiva destructivamente sin autorización; no inventar credenciales. OVA separado de encuestas y tesis.

## 10. Matriz de 20 capturas: inspeccionar y resolver cada una

01 Mapa, menú y logo; 02 sala de desafíos como referencia para seis tarjetas Misiones; 03 barra inferior/audio/ayuda; 04 ayuda replegada; 05 icono fullscreen referencial; 06 aviso de bloqueo encima de mapa; 07 introducción M1; 08 ayuda Bit M1; 09 consecuencias y desbalance; 10 decisión razonablemente equilibrada; 11 4P reordenación vertical; 12 `Mi recorrido`; 13 introducción M2; 14 consecuencias M2; 15 decisión M2; 16 CUIDA mapa de roles; 17 tarjeta 5/8 y CTA; 18 cierre M2; 19 M3 antes/después consecuencias; 20 referencias iconos NO copiables.

Crear en el repo `QA_CAPTURAS_01_20.md` con fila por número: archivo exacto, problema, componente, implementación y prueba, antes/después si puede capturar, estado probado/no probado y bloqueos honestos.

## 11. Ejecución por etapas: MODIFICAR EL PROYECTO, NO SOLO DESCRIBIRLO

**Etapa 0:** snapshot Git seguro, baseline build/tests, inventario 42, Firebase, permisos, assets, audios, visuales, posibles migraciones.  
**Etapa 1:** navegación Mapa/Misiones/Desafíos/Ajustes, estado activo, popup bloqueados, navbar/historial, HUD, voz, footer, fullscreen.  
**Etapa 2:** Misiones seis cards + impresión/ZIP real; 12 retos opcionales y puntos; mejorar ajustes game-like.  
**Etapa 3:** actividad por 42 momentos, tutoriales progresivos, 4P vertical, CUIDA roles, CTA, layouts adaptativos, bitácora.  
**Etapa 4:** integrar assets aprobados A01–A09 con registro, fallback, dimensiones y safe areas; A09 opcional; hotspots A07.  
**Etapa 5:** integrar poses A10 SOLO después de revisión individual y sin falsa aprobación; personalización nombre, narración, paneles Bit, transiciones y DUA.  
**Etapa 6:** guardar demo y recuperación real segura, Firebase/ranking, regresiones, probar 20 capturas, 42 momentos, 12 retos, seis resoluciones × tres modos, teclado/touch/zoom, impresión y recursos.  
**Etapa 7:** generar documentación de resultados, capturas comparativas si es posible y estado final honesto.

Pruebas reales: lint, typecheck, build, unit/integración, E2E si entorno tiene navegador, emulador Firebase/rules si está habilitado, seguridad, regresión de guardado. NO afirmar éxito de pruebas no ejecutadas. Si alguna función requiere permisos/secretos/despliegue de pago, terminar todo lo independiente y documentar el bloqueo sin inventar credenciales ni pedir cambio indiscriminado.

## 12. Entregables que debes escribir dentro del repo

- `IMPLEMENTACION_GUARDIANES_V14.md`: baseline, archivos reales cambiados, qué funciona, qué falta, comandos/pruebas/resultados.
- `MATRIZ_ASSETS_A01_A10.md` o JSON: mapa de activos oficiales/nuevos, rutas, dimensiones, hashes, aprobación visual, integración/QA, fallback y riesgos de las poses A10.
- `QA_CAPTURAS_01_20.md`: veinte filas con estado por captura.
- `QA_42_MOMENTOS_12_EXTRAS.md`: preservación semántica de actividades y puntos opcionales.
- `QA_RESPONSIVE_DUA.md`: pantallas/temas, teclado, móvil/táctil, zoom y audio/solo texto.
- `SEGURIDAD_DEMO_FIREBASE_RANKING.md`: local sin Firebase, sesión real, roles, credenciales y reglas.

**Criterio de éxito:** juego original intacto en contenido/canon, profundamente mejorado en experiencia, sin falsos «aprobado» ni «integrado», medible en QA y utilizable por estudiantes de quinto en computador, tableta y celular. Empieza inspeccionando el código, continúa implementando por etapas y termina con build y reporte. No detenerse en generar otro plan. No agregar A11/A12.**
