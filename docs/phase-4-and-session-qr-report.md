# Fase 4 — Verificación de familias y acceso por QR

Fecha: 28 de septiembre de 2026.

## Estado real del roadmap

La encuesta de estudiantes prevista en Fase 3 se implementó durante 2A. Al comenzar esta entrega, la encuesta de familias también tenía definición, verificador del Word, rutas públicas y docentes, recepción, resultados, exportación y pruebas. El master roadmap aún la marcaba como pendiente. Esta entrega revisa esa implementación, valida el estado local y actualiza el seguimiento.

La siguiente fase funcional es la Fase 5: banco de unidades didácticas y migración desde `convivencia-digital/`. El master roadmap incluye ahora la secuencia de ese trabajo. No se inicia la migración en esta entrega.

## Encuesta de familias verificada

- Fuente: `docs/encuestas/Encuesta diagnostica familias grado quinto.docx`.
- Definición: `src/data/family-characterization.v1.json`, versión `family-characterization-v1`.
- Cotejo completo: 144 párrafos, 21 tablas, 25 preguntas y 149 opciones; huella del Word intacta.
- Administración: `/admin/family-surveys`; participación pública: `/encuesta-familias/[code]`, también accesible desde `/participar`.
- Infraestructura compartida con estudiantes: catálogo, registro de definiciones, administración, formulario, validación, recepción y resultados. Cada tipo mantiene su versión, sesiones y respuestas independientes.
- Persistencia en `institutions/{instId}/survey_sessions/{sid}/responses/{responseId}`; versiones publicadas verificadas por contenido y contador transaccional.
- Omisión, retiro y categorías literales de reserva/indecisión conservados; sin añadir una pregunta de consentimiento que no figure en la fuente.
- CSV con protección de fórmulas y JSON con definición. Las respuestas públicas no adjuntan identidad de la cuenta docente.

La definición, los documentos originales y la lógica de recepción de ambas encuestas ya existían y no se modifican para añadir el QR. La evidencia de persistencia usa Firebase Auth y Firestore Emulator; no acredita un despliegue en producción.

## Cambios de acceso

`src/components/SessionAccessShare.tsx` presenta código, enlace y QR con un mismo destino. Se incorpora automáticamente a las tarjetas de encuestas de estudiantes/familias y a las sesiones pretest/postest. En estas últimas aparece tanto al crear una sesión como al volver a consultar las existentes. Las sesiones antiguas sin `sessionCode` conservan su identificador como código.

| Actividad | Destino del QR |
| --- | --- |
| Encuesta de estudiantes | `/encuesta/{code}` |
| Encuesta de familias | `/encuesta-familias/{code}` |
| Pretest/postest | `/s/{instId}/{sid}` |

El dominio se obtiene del sitio abierto por el docente. Copiar enlace, escanear el QR y abrir la actividad comparten ese destino. La descarga genera un PNG de 1024 × 1024 píxeles en el navegador. No se persisten imágenes ni se envían enlaces a un servicio externo de QR.

Para pretest/postest se conserva el ingreso por contraseña, solicitada después de abrir el enlace. El QR no incluye contraseña, clave de reinicio, hash ni token de admisión. Cerrar una sesión conserva su enlace y QR, pero muestra el estado cerrado y el servidor sigue rechazando nuevas respuestas.

El QR usa blanco/negro y margen de cuatro módulos, tiene nombre accesible y está acompañado por código/enlace para participantes que no pueden escanear. Las acciones ofrecen mensajes de copia/descarga y un texto de recuperación ante fallos del portapapeles o de generación del archivo.

Dependencias añadidas: [`qrcode.react`](https://github.com/zpao/qrcode.react) 4.2.0 para generar SVG localmente; `jsqr` 1.4.0 solo en desarrollo para decodificar imágenes en las pruebas. No se actualizan otras versiones del lockfile.

## Validación de esta entrega

Las comprobaciones de QR decodifican los píxeles de la imagen visible y del PNG descargado, y comparan el contenido con el enlace de acceso. No se limitan a comprobar que exista un elemento gráfico.

| Comando | Resultado |
| --- | --- |
| `pnpm survey:verify` | Pasa para ambas encuestas; originales intactos. |
| `pnpm test` | Pasan 37 pruebas unitarias. |
| `pnpm lint` | Pasa sin errores; conserva 16 avisos históricos de hooks. |
| `pnpm typecheck` | Pasa. |
| `pnpm test:e2e` | Pasan 20 recorridos con Chrome, Firebase Auth y Firestore locales; incluye lectura real de QR y PNG. |
| `pnpm test:rules` | Pasan 16 pruebas de reglas, persistencia, aislamiento y autorización en emuladores. |
| `pnpm build` | Pasa: compilación, lint/types y generación de 35 páginas estáticas. |

Los recorridos de navegador conservan las pruebas estudiantiles y familiares de persistencia, recuperación, cierre, resultados, exportación, aislamiento de roles y uso en 390/768/1365 px. Se amplían las pruebas de creación de ambas encuestas con lectura del QR/PNG y se añaden recorridos pretest/postest: creación, lectura del QR, recarga, pantalla móvil e ingreso desde un navegador participante con contraseña.

Se inspeccionó la captura móvil de la creación y listado pretest en `test-results/screenshots/qr-pre-390.png`. Las capturas pre/post y los otros recorridos son artefactos locales ignorados por Git. Las pruebas con emuladores usaron el proyecto demo y Java 21 temporal disponible en el equipo, sin cambiar su configuración global.

## Pendientes

Publicación/configuración del entorno real y las decisiones metodológicas pendientes del informe 2A. Las Fases 5–8 conservan su alcance en el master roadmap. Los datos de intervención de la futura Fase 5 deben permanecer separados de las respuestas anónimas.
