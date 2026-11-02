# QA de aceptación para Codex — completar con resultados reales

## NO modificar contenido didáctico
- [ ] 6 misiones y sus 42 momentos originales intactos, mismo orden y semántica.
- [ ] 12 minijuegos opcionales en lugar de misiones nuevas; puntuación solo por extras, sin calificación moral.
- [ ] Textos, opciones, decisiones, finales, preguntas, voces e imprimibles canónicos preservados.

## Interfaz y juego
- [ ] Menú exacto Mapa/Misiones/Desafíos/Ajustes/fullscreen, pestaña activa sin subrayado.
- [ ] 6 tarjetas de misiones, imprenta individual y ZIP descargable probado.
- [ ] Confirmación para misión, mapa y pines reabribles; alerta bloqueada encima de imagen.
- [ ] Atrás/Adelante/reload, reanudación y retorno al mapa sin redirección accidental al portal.
- [ ] 4P vertical, CUIDA roles, laboratorios con ayuda contextual no resolutiva.
- [ ] HUD, Bit tutorial vs pista, Bit popover, personajes fichas al clic/touch/teclado.
- [ ] `Mi recorrido` completo sin perdida de respuestas, cierres funcionales.
- [ ] Ajustes reales, tres modos DUA y nombres dinámicos.

## Datos y seguridad
- [ ] Demo pide nombre y NO toca Firebase; local guardado/reanudación y limpieza en equipo compartido.
- [ ] Sesiones reales con/sin nombre docente, recuperación segura 2 datos y sin secretos visibles.
- [ ] Ranking docente real solo puntos extras, roles y reglas backend verificadas.

## QA visual y técnico
- [ ] 20 capturas revisadas 1 por 1 y matriz de cambio/estado/evidencia documentada.
- [ ] 1920×1080 / 1366×768 / 1024×768 / 820×1180 / 390×844 / 360×800 / móvil horizontal.
- [ ] Los tres modos DUA, `prefers-reduced-motion`, teclado, touch, zoom al 200%, foco, alt, lector de pantalla.
- [ ] Fallback sin imágenes/voz, carga WebP sin layout shift, `lint/typecheck/build/tests/E2E` reales.
- [ ] A01–A09 trazables y auditados funcionalmente; A10 sigue con estado de candidata si no hay aprobación humana.
- [ ] Registrar commits, rutas, pruebas exitosas/fallidas y defectos pendientes sin afirmar verificaciones ficticias.
