# Guardianes Digitales — A10 ampliado
## Plan maestro de poses reutilizables de Bit
**Fecha:** 2026-11-02
**Estado:** planificación aprobada por continuidad. No generar en este documento.

## Objetivo
Construir una base amplia de poses reutilizables de Bit para tutoriales, popups, transiciones, retroalimentación, descubrimiento, ayudas contextuales y acompañamiento narrativo del videojuego/OVA. Las poses deben servir para PC, tableta y celular, integrarse con HTML/CSS/JS y alimentar tanto la fase de integración como el megaprompt final para Codex.

## Criterios generales
- Generar las poses como **imágenes individuales**, nunca como infografías con muchas poses en un solo archivo.
- Fondo transparente real.
- Mantener canon oficial de Bit: silueta, rostro, orejas/laterales, cuerpo flotante crema-azul, acentos cian y dorados, emblema del pecho.
- No incrustar diálogos, instrucciones, respuestas ni texto fijo.
- Evitar hologramas complejos cuando no sean indispensables.
- Usar una dirección artística coherente con Ciudad Conecta: más videojuego narrativo que sticker o infografía.
- Cada pose debe poder reutilizarse en varios contextos.

## Cantidad recomendada
**Base ideal:** 30 poses sólidas.
**Expansión opcional:** hasta 40 si, tras las primeras 30, detectamos que faltan funciones narrativas o tutoriales.

## Ritmo recomendado
Para evitar errores y no comprometer calidad:
- Generar en **4 rondas** principales para llegar a 30 poses.
- Cada ronda con **7 a 8 imágenes**.
- Después de cada ronda: auditoría, descarte, notas de integración y ajustes.

### Variante alternativa
Si el usuario prefiere aprovechar el máximo técnico por ronda:
- hasta **10 imágenes por ronda**,
- pero solo si el briefing de cada pose está bien cerrado.

## Estructura propuesta de producción
### Ronda 1 — Núcleo tutorial y bienvenida (8)
1. Saluda / Bienvenida
2. Presenta / Introduce misión
3. Señala / Orienta
4. Explica paso
5. Escucha
6. Reflexiona / Piensa
7. Ayuda / Soporte
8. Despedida / Cierre breve

### Ronda 2 — Feedback y progreso (8)
9. Celebra logro
10. Aprueba / Confirmación suave
11. Error amable / Reintento
12. Advertencia / Precaución
13. Pausa / Espera
14. Cargando / Transición
15. Progreso / Avance
16. Misión completada / Meta alcanzada

### Ronda 3 — Interactividad narrativa (7)
17. Propone opciones
18. Invita a decidir
19. Descubre pista
20. Analiza evidencia
21. Acompaña emocionalmente
22. Motiva / Anima
23. Llama la atención / Énfasis

### Ronda 4 — Navegación y uso transversal (7)
24. Ir al mapa / Explorar
25. Abrir ajustes
26. Mostrar ayuda contextual
27. Tutorial táctil / gesto de toque
28. Tutorial teclado / foco
29. Presenta siguiente reto
30. Cierre final / hasta luego

## Expansión opcional 31–40
31. Felicitación especial
32. Pensamiento silencioso
33. Sorpresa / descubrimiento
34. Señala objeto interactivo
35. Señala personaje interactivo
36. Señala panel inferior móvil
37. Señala HUD superior
38. Señala ventana modal
39. Invita a leer / escuchar audio
40. Reinicio o volver a intentar

## Convención de nombres sugerida
- gd_bit_pose_bienvenida
- gd_bit_pose_presenta_mision
- gd_bit_pose_orienta
- gd_bit_pose_explica
- gd_bit_pose_escucha
- gd_bit_pose_reflexiona
- gd_bit_pose_ayuda
- gd_bit_pose_cierre
- ...etc.

## Integración para Codex
Cada pose debe quedar documentada con:
- uso sugerido
- dispositivo (desktop/tablet/mobile)
- posición recomendada en pantalla
- safe area
- dirección de mirada/gesto
- compatibilidad DUA (normal, alto contraste, baja estimulación)
- si admite globo popup o panel asociado
- versión webp y png
- dimensiones y peso
- alt text
- hash SHA256

## Reglas UX importantes
- Los textos del tutorial y diálogos van en capas dinámicas, no dentro del arte.
- En PC: hover opcional + clic/teclado.
- En móvil/tableta: toque, paneles inferiores y áreas táctiles cómodas.
- Bit puede dirigirse al jugador por su nombre, pero el nombre debe renderizarse dinámicamente.
- Los popups tipo cómic o paneles deben ser programados por Codex, no ilustrados dentro del sprite.

## Decisión registrada
La producción ampliada de A10 se hará por lotes individuales, no como láminas informativas. La meta base será 30 poses, con posibilidad de ampliar a 40 según necesidad real.
