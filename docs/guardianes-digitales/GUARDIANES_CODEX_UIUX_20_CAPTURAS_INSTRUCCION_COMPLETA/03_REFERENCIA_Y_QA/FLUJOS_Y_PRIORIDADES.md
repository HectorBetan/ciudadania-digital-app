# Flujos resumidos y prioridades de aceptación

## Navegación (máquina de estados conceptual; ajustar al router existente)

- `Mapa` es centro de la experiencia. Menú visual: **Mapa → Misiones → Desafíos → Ajustes → icono fullscreen**.
- `Mapa` → misión **bloqueada**: información contextual, ningún ingreso, se puede tocar el **mismo pin** indefinidamente.
- `Mapa` / `Misiones` → misión **disponible/en curso/completada**: diálogo contextual → `Comenzar / Continuar / Volver a explorar` → misión.
- `Misión` → `siguiente actividad` (solo al cumplir las reglas originales) → `siguiente momento` → `misión completada` → **Mapa**.
- `Desafío` → reto opcional → reto completado o salida → **Mapa** (con accesos a reintento apropiados si ya existen).
- `Mi recorrido` → `Volver al mapa`.
- `Atrás` navegador: navega historial OVA real y prioriza mapa frente a salida accidental; nunca historial atrapado permanentemente.
- `Volver al portal`: acción consciente que sale del OVA.

## Modal y controles

- Click/tap exterior, Escape y X cierran lo que corresponda y restablecen foco. Click interior no cierra.
- Tutorial `¿Cómo se juega aquí?`: icono gamepad; pista `Hablar con Bit`: bombilla. Son funciones distintas.
- Avisos no críticos: flotantes cerca de la acción, autoocultado razonable, reabribles. Errores bloqueantes: junto al campo y persistentes hasta resolver.
- Barra arriba: `✦ N Puntos de desafío` / `Demo — Guardado local` (o estado real fiel).
- Narración: debajo del título, encima del mapa.
- Footer mapa: `Forma de juego` | `Reiniciar partida` | `Volver al portal`.

## Orden sugerido según dependencia

- P0: integridad de progreso/actividades, fallo Back al portal, popover toque repetido, avance confuso/validación lejana y posibles datos privados.
- P1: menú y Misiones, imprimibles, HUD/selector voz, ayudas, responsive expandido, laboratorios M1/M2.
- P2: variación estética de pantallas, bitácora y microtransiciones.

## Prueba de compatibilidad

- Demo, sesión real named/anonymous, dos voces/solo texto, temas normal/alto contraste/baja estimulación, teclado/touch y escritorio/tablet/móvil.
- No extrapolar que algo funciona porque compiló; ejecutar interacciones reales o marcar NO COMPROBADO.
