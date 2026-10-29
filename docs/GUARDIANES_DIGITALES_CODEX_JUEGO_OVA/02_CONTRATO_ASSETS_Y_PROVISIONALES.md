> **ACTUALIZACIÓN PRIORITARIA V5 — DUA SIN SATURACIÓN:** Los apoyos existen, pero se muestran bajo demanda. En narraciones, usar **audio pausado + botón «Leer texto»**; no mostrar la transcripción completa al lado del reproductor. Cuando se elige leer, sustituir audio por transcripción; sin MP3, mostrar texto automáticamente. Las consecuencias solo después de elegir. Consultar `11_DUA_PRESENTACION_GRADUAL_V5.md` para Codex o `08_DUA_PRESENTACION_GRADUAL_PRODUCCION_V5.md` para recursos IA.

# Contrato de recursos provisionales y sustitución por recursos finales

## Por qué existe
Codex y el equipo creativo trabajan en paralelo. La aplicación debe ser **completamente jugable con assets temporales locales**. No se debe bloquear hasta recibir las 30 ilustraciones de misión en total, 12 voces, 6 videos opcionales, etc.

## Identificadores
Los 132 `asset_id` únicos se encuentran en el JSON maestro. `asset_id` es la clave estable, no el nombre visible de archivo. `ruta_sugerida` es una sugerencia de destino que puede corregirse en un registro central, nunca mediante reemplazos de ruta en 50 componentes.

## Implementar
- `AssetRegistry` generado desde catálogo maestro en compilación/inicio.
- `resolveAsset(id, purpose)` devuelve (`final` aprobado, o `temp` local funcional, o fallback accesible HTML/CSS).
- Asociar `alt_es`, `transcript_es`, `metadata`, `estimatedDuration`, `status`, `reviewedBy`, `licenseEvidence`.
- Datos multimedia externos no se recuperan desde URLs remotas durante clase.
- Importar recursos finales progresivamente: `pending→reviewed→approved→integrated`, sin romper estados previos.
- Indicador pequeño opcional solo para investigadores «recurso ilustrativo temporal», nunca introducirlo en evidencia estudiantil como si fuera parte del dilema.

## Calidad de provisionales
- **Imagen**: por cada una de las seis misiones generar SVGs diferentes y coloridos con escenario, expresiones y espacio para diálogo; nunca generar imagen con texto incrustado.
- **Retratos**: avatares geométricos coherentes y nombres en HTML; no representar personas reales ni estereotipos.
- **Fondo / mapa**: SVG visible, zonas claramente distintas, hitboxes HTML accesibles.
- **Chat**: burbujas HTML con texto fuente original, no un PNG ilegible; roles ficticios.
- **Audio**: transcripción fiel y botón opcional; si falta voz no simular audio cargado.
- **Video**: animación de viñetas sin reproducción automática, o poster con escena numerada y texto visible.
- **Música**: no requerida, por defecto desactivada.
- **Minijuego**: interacciones REALES con feedback distinto y reintento, no capturas de pantallas.
- **Papel**: versiones B/N para cada una de las 6 misiones, con mismo dilema/criterio.

## Garantía de no rehacer pantalla
Los componentes piden `asset_id`, jamás importan archivos físicos individuales. Cuando el equipo creativo entregue `s01_scene_start.webp`, solo se actualiza el registro central (o se copia a la ruta estable) y el DOM accesible conserva textos, controles, foco y narración.

## Fallback y DUA
Recursos de voz/video pueden permanecer opcionales para siempre. Ningún recurso incompleto debe esconder información esencial. Las ilustraciones tienen `alt` / descripción textual significativa y se verifica su papel en la resolución.

## Contrato con equipo de IA
Entrega: `asset_id`, archivo, ruta, prompt/origen, versión, texto alternativo o transcripción, licencia y visto bueno de investigadores. Codex no asume que estar presente equivale a estar aprobado.
