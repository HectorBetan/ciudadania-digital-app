# GUARDIANES DIGITALES — LEER PRIMERO

## Propósito de ESTE paquete

Una instrucción autocontenida para Codex que debe revisar y corregir, de manera minuciosa, las observaciones de interfaz, navegación, menús, ayudas, laboratorios, DUA, cierre y responsive expuestas en **20 capturas de pantalla originales** del OVA.

**Este paquete es ejecutable desde ahora**. No depende de entregables artísticos nuevos ni autoriza rehacer aspectos ya resueltos. Se debe auditar contra el repositorio actual y actuar solo donde falte cumplimiento.

## Orden de lectura obligatorio para Codex

1. `01_INSTRUCCION/PROMPT_MAESTRO_CODEX_UIUX_REVISION_20_CAPTURAS.md` — instrucción principal, leer íntegra.
2. `03_REFERENCIA_Y_QA/INDICE_ORIGINAL_20_CAPTURAS.md` — descripción por imagen.
3. `02_CAPTURAS/01.png` hasta `02_CAPTURAS/20.png` — **abrir y examinar visualmente todas**.
4. `03_REFERENCIA_Y_QA/MATRIZ_20_CAPTURAS.csv` — trazabilidad y estados por completar durante auditoría.
5. `03_REFERENCIA_Y_QA/FLUJOS_Y_PRIORIDADES.md` — reglas resumidas de navegación/prioridad.

Si un cambio ya fue implementado por Codex en una versión anterior, marcar `YA CUMPLE` y no intervenir salvo un defecto verificable. Nunca reimportar imágenes por el hecho de que se encuentren aquí: **estas capturas son referencia visual y NO assets de la aplicación**.

## Reglas de ejecución

- Antes de modificar, comprobar `git status` y detectar trabajo ya hecho.
- Seguir el repositorio actual como fuente de verdad de componentes y rutas: no inventar nombres de ficheros.
- Conservar seis misiones y las 42 actividades, progreso, demo, datos, puntuaciones y sesiones.
- No copiar los dibujos de iconos mostrados en las capturas 05 y 20 (referencia de terceros).
- Implementar, compilar, probar y documentar lo realmente hecho. Instrucción principal prevalece sobre esta guía abreviada.

## Integridad

`MANIFEST_ARCHIVOS.json` contiene hash SHA-256 y tamaños. Cada captura PNG se copió byte a byte de la evidencia original enviada por el usuario, sin alterarla ni reducirla.


Es importante que cada mision se sienta un poco como un stage diferente, que la pantalla final de cada mision tenga algo diferencial tambien referente a la mision, que parezca mas de esa miison, pero integrado al videojuego. Lo mismo cuando consulte nuevamente una mision ya terminada y sus resultados, que esta ventana sea mas como de la mision. Que todo se sienta mas personalizado. Mas tipo videojuego. Aunque con una integridad visual. Muy dinamico, interactivo. Muy buen videojuego/OVA