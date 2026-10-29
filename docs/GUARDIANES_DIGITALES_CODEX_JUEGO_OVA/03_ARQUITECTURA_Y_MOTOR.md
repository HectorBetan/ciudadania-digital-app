# Arquitectura mínima y motor de misiones

## Conservar tecnología existente
Auditar repositorio. Si está vacío, React + TypeScript + Vite/PWA es una opción válida; si ya funciona con Next.js/Firebase/u otro stack, integrarse sin romper módulos. Elegir despliegue estático descargable y recursos offline; probar cache tras primera precarga.

## Modelo orientativo
`MissionEngine` → `MomentEngine` → `NarrativeScene` → `Choice/Consequence` → `Reflection` → `DecisionRevisit`. `SkillGame` por misión, `AssetRegistry`, `PrintEquivalent`, `TeacherMode`, `AccessibilityPreferences`, `LearningProgress`.

## Conversión de fuente
Seis objetos originales en `fuente_integra_sin_modificacion`; campo `sesion` cambia por S01–S04 vs S05–S06. Crear normalizador de solo lectura: buscar rúbrica primero `fuente.sesion.evaluacion_formativa`, sino `fuente.evaluacion_formativa`; feedback primero `fuente.sesion.retroalimentacion`, sino `fuente.retroalimentaciones`. No eliminar propiedades ajenas.

## Definición narrativa real
`Node {id, missionId, momentIndex, speaker, mediaId, dialog, choices[], reflection, evidenceRef}`; `Choice {id, label, consequenceSceneId, consequenceText, reflectionPrompt, rationaleTags}`. No calcular bondad/maldad: registrar elección y texto de reflexión solo en memoria local cuando sea necesario; no análisis automático de emociones.

## Función específica por territorio
S01: tarjetas de consentimiento + secuencia 4P. S02: semáforo + relación roles/impactos CUIDA. S03: pistas fuente/fecha/evidencia + contraste PAUSA. S04: radar de datos y señales ALERTA. S05: hechos-perspectivas + piezas de acuerdo PUENTE. S06: cinco retos del festival + priorización y asamblea DECIDE.

## DUA y tiempos
Momentos fijos 5/8/5/12/15/10/5. El alumno decide y justifica antes y después de laboratorio. Textos legibles, transcripciones, clicks y teclado, alternativas a arrastre; docente puede pausar/saltar efectos cosméticos sin eliminar evidencia esencial.

## Privacidad
Sin login infantil, fotos/voz, tracking ni llamadas a IA externas. Configurar localStorage solo para progreso VOLUNTARIO y con opción borrar, sin nombres o ID permanentes; reset entre grupos. Exportación formativa opcional y desactivada salvo aprobación del protocolo.

## Pruebas recomendadas
Test unitario de normalización de rúbricas, IDs, branching, estado; pruebas de interacción E2E con Playwright si disponible; auditoría axe si disponible; descarga offline con red cortada, prueba manual de teclado y 6 PDFs B/N; no afirmar resultados de pruebas no corridas.
