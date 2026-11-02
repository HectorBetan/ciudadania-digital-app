# Guardianes Digitales — Contrato acumulativo de integración artística y UX

**Documento de producción en curso — 02-11-2026. No es el megaprompt final, NO ejecutar aún.**

## 1. Orden y autoridad
1. El ZIP original de traspaso y las siete fases aprobadas/registradas conservan la autoridad sobre canon, seis misiones, 42 momentos, decisiones, personajes, guion, audios disponibles y rutas 4P/CUIDA/PAUSA/ALERTA/PUENTE/DECIDE.
2. Los recursos nuevos A01–A12 son complementos; jamás reemplazan `global_mapa`, `sXX_cover` o `sXX_scene_*` por el mismo ID. Respetar los seis territorios originales.
3. **Solo** arte con manifiesto `art_approved` entra al paquete final. Candidatos, infografías surgidas por error, descartes y vistas de referencia no se integran.
4. La aprobación visual NO equivale a compatibilidad técnica ni a misión funcional. Codex debe inspeccionar repositorio actual, integrar, probar y documentar su implementación.

## 2. Contrato para cada imagen y grupo
Cada asset debe tener (a) ID sin colisión, (b) ruta relativa PNG maestro + WebP, (c) dimensiones reales y proporción, (d) byte size y SHA256, (e) referencias del canon, (f) misión y momento de uso, (g) intención visual y restricciones pedagógicas, (h) texto alternativo y decisión `decorative`/informativa, (i) áreas de respiro y focos protegidos, (j) modo `object-fit`/recorte según contexto, (k) UI superpuesta independiente, (l) DUA/teclado/touch, (m) tutorial contextual, (n) estado de aprobación, (o) pruebas por dispositivo y (p) integración verificada o pendiente.
Para un grupo visual vinculado, se documentan capas, secuencia narrativa, roles y relación entre archivos; cambios en una imagen no pueden romper continuidad.

## 3. Pipeline de recursos y dimensiones
- PNG maestro conservado a resolución **nativa**, sin inventar píxeles. Los A01/A02 existentes son **1672 × 941 px (1.77684:1)**. WebP optimizado para app, sin cambiar identidad. Derivar tamaños menores (`srcset`) solo si hacen falta, no multiplicar imágenes sin utilidad.
- Ruta de destino **sugerida, sujeta a comprobar estructura real del repo**: `public/ova/assets/stages/<resource_id>.webp`. Usar registro semántico (`stageAssetMap`), no rutas dispersas ni nombres de candidatos.
- Usar `width`/`height` o `aspect-ratio` para reservar espacio y evitar CLS; imagen `loading="lazy"` cuando no sea inmediatamente visible, `fetchpriority` prioritaria solo si es hero crítico; imagen de mapa no debe descargarse dos veces si ya existe. No estirar con `object-fit:fill`.
- Alt visual vacío `alt=""` cuando meramente decorativa; descripción real en texto accesible separado cuando aporta ambiente. Evitar que alt-text incluya spoilers, respuestas o datos personales.
- Fallback local CSS (color/patrón ligero) y DOM completo al faltar imagen/WebP, en modo alto contraste o si falla la red. Nunca bloquear la actividad por ausencia del arte.

## 4. Responsive y espacio seguro
- **Escritorio:** 16:9/16:10 y pantallas anchas. Conservar composición; usar `object-fit:contain` si aparecen todas las estaciones, y `cover` solo cuando se documenta un recorte que no sacrifica foco esencial. No fijar un panel enorme que tape mapa/personajes/fuente; evitar grandes vacíos debajo de ilustraciones cuando el texto crezca.
- **Tablet:** reflujo mediante container queries/breakpoints basados en espacio real, no etiquetas de dispositivo. Comprobar vertical y horizontal, teclado virtual y zoom.
- **Móvil:** escenario pasa a banner/contexto visual opcional; controles siguen el flujo DOM en una columna, no se anclan a píxeles fijos de una imagen recortada. No imponer rotación del teléfono. Evitar UI debajo de controles del navegador o superpuesta a los dedos.
- **Tacto:** objetivos suficientemente grandes (recomendado 44×44 CSS px, WCAG 2.2 AA mínimo 24×24 con condiciones); zoom 200%, texto al 200%, scroll del sistema, focus visible.
- **Rendimiento:** no crear tres PNG para modos visuales; usar imagen base + filtros/capas CSS cuando sea adecuado, sin afectar panel de texto ni contraste.

## 5. Modos DUA y accesibilidad
- Normal: escena original, paneles legibles con superficies independientes del fondo.
- Alto contraste: NO basta filtro global; superficie de texto totalmente opaca, contornos/foco visibles, texto normal ≥4.5:1; texto grande ≥3:1; componentes gráficos esenciales ≥3:1 cuando aplique. Mantener información por icono + palabra, no solo color.
- Baja estimulación: reducir movimiento, saturación/brillos/partículas y sonido ornamental; mantener contraste esencial y permitir activación manual de animación si corresponde. Honrar `prefers-reduced-motion`.
- Narración optativa masculina/femenina/solo texto según canon; sin autoplay invasivo, con subtítulos/transcripción, pausa/repetición/volumen al alcance.
- Acciones: tabulación lógica, `button`, `fieldset`/`legend`, `aria-live` conciso, Focus management al abrir/cerrar popovers; estados anunciados, Escape funcional. Arrastre siempre con alternativa de teclado y touch, sin gestos únicos.
- Imprimibles equivalentes accesibles y sin dependencia del arte ni de color.

## 6. Tutoriales, ayuda y personalización
- Tutorial contextual **corto, progresivo, cerrable y recuperable**, asociado al momento, no un modal extenso cada paso. Distinguir gamepad «¿Cómo se juega aquí?» de bombilla «Hablar con Bit» (pista contextual). Explicar interacción mecánica sin dar respuestas.
- Ayudas adaptativas: primer intento contextual, recordatorio discreto si el usuario no logra activar un control; retirada cuando la acción se domina; no medir valor moral del estudiante ni forzar experiencia de fracaso.
- El nombre del jugador puede aparecer en HUD, mensajes discretos de Bit y tips específicos: normalizar, escapar y limitar longitud; nunca dentro de ilustraciones, títulos de audio prerenderizado, rankings públicos o capturas compartibles sin autorización.
- DEMO siempre requiere nombre de jugador y persistencia **solo local**, no Firebase ni ranking oficial; limpiar/reiniciar local con confirmación y sin cargar datos de otra sesión. No confundir demo local con pretest/postest.
- Sesión real: respetar modalidad docente con/sin nombre, acceso y seguridad; no usar el nombre para inferir resultados personales ni mostrar datos sensibles en ranking. Puntos solo para desafíos opcionales, idempotentes.

## 7. Navegación y UX existentes que NO se pierden
- Menú **Mapa → Misiones → Desafíos → Ajustes → [icono pantalla completa]** y estado activo con pastilla/fondo, nunca subrayado.
- Mapa protagonista, seis puntos, candados/estados, avisos sobre mapa, popovers reabribles, navegación interna Atrás y foco de retorno. Misiones en seis tarjetas con impresión individual y ZIP completo imprimible funcional.
- `Siguiente tarjeta` dentro del laboratorio no duplica `Continuar` de misión; reanudación fiable, panel docente y ranking solo en sesiones reales, reglas de seguridad preservadas.
- Panel **Ajustes tipo videojuego** organizado en secciones con iconos consistentes: visualización (normal/alto contraste/baja estimulación), narración y audio, movimiento/animaciones, accesibilidad y lectura, controles y pantalla. Incluir guardar/restablecer preferencias; no inventar toggles que no cambian nada.

## 8. Verificación de integración exigida a Codex
- Revisar código real antes de implementar. Pruebas funcionales en **1920×1080**, **1366×768**, **1024×768**, **820×1180**, **390×844**, **360×800**, y al menos un landscape móvil.
- Probar interacción completa de 6 misiones, teclado, touch, lector de pantalla, zoom 200%, reduced motion, tres modos, narración solo texto, no red/sin imagen, recuperación en DEMO, bloqueo de misiones y reinicio.
- Capturas antes/después y checklist verificable: ningún fondo tapa paneles, ningún feedback contradice la neutralidad de decisiones éticas, ninguna imagen adelanta solución, ningún texto ilegible, ninguna ruta rota o asset duplicado.
- Registrar para cada recurso `art_approved` → `integrated` solo cuando pruebas reales y revisión humana lo avalen. No afirmar estado integrado por el mero hecho de copiar el archivo.

## 9. Documentos específicos incluidos o previstos
- `A01/INTEGRACION_A01.md` — las cuatro estaciones y ordenamiento 4P vertical.
- `A02/INTEGRACION_A02.md` — plaza, diálogo CUIDA, mapa de roles.
- `A03/...` — Observatorio PAUSA; **pendiente de imagen aprobada**.
- A04–A06 y opcionales posteriores: generar contrato propio tras cada aprobación.
- Al final: ZIP de aprobación con PNG/WebP, documentos por asset, manifiestos completos, QA, mapa de rutas y megaprompt V13 final **solo después de aprobar el arte**.
