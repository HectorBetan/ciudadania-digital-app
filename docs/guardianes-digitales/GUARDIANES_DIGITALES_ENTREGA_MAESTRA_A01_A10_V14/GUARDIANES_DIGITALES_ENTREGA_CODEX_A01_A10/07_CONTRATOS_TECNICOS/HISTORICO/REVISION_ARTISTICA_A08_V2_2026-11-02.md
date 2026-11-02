# Guardianes Digitales — A08
## Revisión de dirección artística V2 · 2 de noviembre de 2026

**Estado:** revisión conceptual registrada. **A08 NO APROBADO; NO GENERAR EN ESTE TURNO.**
**Disparador del próximo paso:** cuando el usuario escriba «Continúa», generar nuevos candidatos A08; su auditoría se realizará en una iteración posterior.
**Protección de continuidad:** A01–A07 aprobados artísticamente no se modifican, y ningún archivo nuevo se integra aún en Codex.

### Diagnóstico de A08 anterior
Los candidatos producidos muestran posibilidades para objetos interactivos, pero se ven excesivamente como cómic, sticker o icono gigante. La saturación, las aureolas neón, los bordes pesados, las pantallas simuladas y la acumulación de signos compiten con los escenarios y los personajes aprobados. Además, varias generaciones fueron collages o láminas con textos, no ilustraciones individuales. Los recortes obtenidos de la última lámina no se han aprobado.

### Nueva identidad visual solicitada
Una estética de **videojuego narrativo ilustrado**, sobria y cálida, integrada en Ciudad Conecta: materiales y luz compatibles con A01–A07, azul/crema/dorado/cian con moderación, formas claras, volumen y perspectiva ilustrada sutiles, detalles significativos y bordes discretos. **Minimalismo selectivo**, no diseño plano, interfaz genérica ni trasplante del juego al 3D. El objeto debe actuar como un pequeño descubrimiento dentro del escenario, no como una ilustración que reclama toda la pantalla.

### Qué tomar de las referencias externas sin copiarlas
- **Interland**: destinos pedagógicos diferenciados, reglas claras, interacciones comprensibles, progreso, feedback inmediato y compatibilidad desktop/tablet/móvil. No reproducir estética, personajes, mapa ni mecánicas particulares. Fuente oficial: https://www.beinternetawesome.withgoogle.com/en_us/faq y análisis de diseño https://www.commarts.com/webpicks/interland.
- **halloween.dev / The Last Deploy**: la premisa visible introduce de inmediato un contexto y una expectativa narrativa. No se logró verificar la experiencia jugable interna desde la página accesible (https://halloween.dev/). Aprovechar únicamente la idea de descubrimiento contextual, nunca el terror, sobresaltos, luces intermitentes ni otros efectos inapropiados para quinto.
- **Videojuegos narrativos de consola**: economía visual, jerarquía entre escena, personajes, objetos explorables y objetivos; presentación progresiva de información, transiciones elegantes y persistencia de contexto. No copiar interfaces ni convertir el proyecto en 3D.

### Replanteamiento de producción A08
1. Antes de dibujar, verificar si el recurso aporta valor artístico real en vez de resolverlo con un componente HTML/CSS accesible y un icono profesional.
2. En la siguiente iteración producir **un solo nuevo candidato piloto**: carpeta de pistas S03, con exterior visual neutro, sin fotografías discernibles, logos, sello de verdad, certeza o contenido legible. Se evaluará si queda coherente con la mesa del Observatorio A03.
3. Si el piloto es válido, considerar una burbuja de conversación S02 de aspecto narrativo sobrio, sin símbolos de respuesta ni lenguaje de aplicaciones de mensajería sobredimensionado.
4. Para el marco de permiso de S01, preferir inicialmente HTML/CSS en lugar de otra imagen; no producir por cantidad.
5. La lupa de S03 ya se encuentra representada en el escenario A03 y no requiere duplicación.
6. **Un asset por archivo:** sin sprite sheet, lámina, texto, títulos, peanas, fondos arquitectónicos, hologramas de respuesta o collages; transparencia real y bordes suaves, con sujeto completo y margen seguro. Preferir PNG maestro y WebP optimizado después de generar, inspeccionar y auditar. No inventar dimensiones: registrar dimensiones, tamaño de archivo y SHA256 tras obtener cada archivo.

### Interactividad y contrato para Codex
- Toda etiqueta, nombre, descripción, característica, feedback e instrucción es una capa HTML/CSS; nunca texto integrado en la imagen.
- Desktop: hover solo para anticipación opcional; clic/Enter/Espacio realiza la acción. Tablet/móvil: toque, sin depender de hover ni arrastre; alternativa semántica para todos los puntos explorables.
- Al seleccionar, mostrar ficha contextual/popover o panel inferior adaptable con contenido estrictamente derivado del canon y revelado en el momento pedagógico pertinente; permitir cerrar, volver a abrir, Escape, foco visible y retorno al origen.
- Colocar etiquetas dinámicas y hotspots responsive anclados mediante coordenadas normalizadas o layouts adaptativos; evitar tapar rostros, botones o contenido. En móvil, si la imagen se recorta, proveer lista de objetos equivalente.
- Los objetos decorativos no aparentan ser botones si no tienen acción. Los estados activos, visitados y disponibles deben ser distinguibles por forma/texto además de color.
- Tres modos: normal, alto contraste y baja estimulación. Una sola ilustración base; contrastes y opacidad mediante CSS, suprimir halos animados y movimiento no esencial en baja estimulación, respetar `prefers-reduced-motion`.
- Tutorial gradual de Bit centrado en **cómo explorar y usar controles**; jamás revelar decisiones correctas o soluciones de la misión.
- Integración en PC, tablet, móvil y orientación cambiante; controles táctiles adecuados; texto legible, soporte de lector de pantalla y pruebas con teclado.
- Demo siempre solicita nombre, guarda localmente, no envía datos a Firebase ni participa en ranking. En el modo institucional mantener la elección docente de inicio nominal/anónimo. Personalizar algunos mensajes de Bit, HUD y tips usando el nombre del jugador, nunca dentro del arte.
- Mantener intactos personajes, recursos originales, seis misiones, los 42 momentos pedagógicos, ramas y decisiones. Los nuevos recursos únicamente enriquecen presentación e interacción.

### Criterios de auditoría de los futuros A08
1. ¿Se integra visualmente con el arte narrativo aprobado de Ciudad Conecta?
2. ¿Es menos recargado y menos cómic/sticker que los descartados?
3. ¿Se reconoce a 64–128 px sin resplandor excesivo?
4. ¿Su presencia aporta una interacción o contexto real en vez de ornamento redundante?
5. ¿Es una imagen aislada con alfa auténtico, sin textos ni soluciones?
6. ¿Es viable su uso responsive, con popovers accesibles y modos DUA?
7. ¿Mantiene el canon y no prejuzga la respuesta del alumno?
8. ¿Está documentada su ruta, propósito, tamaño real, SHA256, estado, texto alternativo y checklist de integración?

### Flujo posterior
**Próximo turno («Continúa»):** generar solamente nueva propuesta A08, sin auditoría formal. **Turno siguiente:** auditar, decidir aprobación o corrección puntual y preparar siguiente recurso solo si se justifica. **Final del proyecto:** ZIP con exclusivamente aprobados, contratos de integración por recurso, manifiestos, pruebas y megaprompt Codex acumulativo. No finalizar megaprompt aún.
