# Implementación Guardianes V14

## Base antes de editar — 2026-11-02

- HEAD: 99d576d. Código existente preservado; copia local en `.guardianes-staging/recovery-before-v14`.
- Paquete completo localizado y extraído sin sobrescribir: `.guardianes-staging/v14/GUARDIANES_DIGITALES_ENTREGA_CODEX_A01_A10`. La extracción aportada bajo docs contiene solo 85 archivos; la copia completa contiene 172.
- Integridad: 170 entradas SHA-256 del manifiesto coinciden; siete ZIP originales pasan CRC.
- Leídos inicio, prioridades, V14, contratos A01–A10, índice/matriz de capturas, canon y antecedentes V7–V13. Las 20 capturas se revisaron individualmente.
- Base: 111/111 pruebas unitarias y compilación de producción correctas.
- Stack conservado: Next.js 14, React 18, Firebase, despliegue manual Vercel. Sin operaciones productivas.
- Precedencia: petición final del usuario mantiene horizontal obligatorio en móviles sobre la recomendación vertical de V14.

## Inventario curricular previo

| Misión | Momento | Título original |
|---|---|---|
| S01 | 1 | Misión y pulso |
| S01 | 2 | Dilema ramificado |
| S01 | 3 | Decisión individual |
| S01 | 4 | Laboratorio 4P |
| S01 | 5 | Reto multimodal |
| S01 | 6 | Segunda decisión |
| S01 | 7 | Salida |
| S02 | 1 | Misión y semáforo |
| S02 | 2 | Dilema ramificado |
| S02 | 3 | Decisión individual |
| S02 | 4 | Mapa de roles |
| S02 | 5 | Laboratorio CUIDA |
| S02 | 6 | Segunda decisión |
| S02 | 7 | Salida |
| S03 | 1 | Misión y radar |
| S03 | 2 | Dilema ramificado |
| S03 | 3 | Decisión individual |
| S03 | 4 | Laboratorio PAUSA |
| S03 | 5 | Reto de verificación |
| S03 | 6 | Segunda decisión |
| S03 | 7 | Salida interactiva |
| S04 | 1 | Misión y escudo |
| S04 | 2 | Dilema ramificado |
| S04 | 3 | Decisión individual |
| S04 | 4 | Radar de señales |
| S04 | 5 | Laboratorio ALERTA |
| S04 | 6 | Segunda decisión |
| S04 | 7 | Salida |
| S05 | 1 | Misión y semáforo |
| S05 | 2 | Dilema ramificado |
| S05 | 3 | Decisión individual |
| S05 | 4 | Miradas del conflicto |
| S05 | 5 | Taller PUENTE |
| S05 | 6 | Segunda decisión |
| S05 | 7 | Salida |
| S06 | 1 | Misión del consejo |
| S06 | 2 | Caso integrador ramificado |
| S06 | 3 | Plan individual |
| S06 | 4 | Tablero de retos |
| S06 | 5 | Asamblea de acuerdos |
| S06 | 6 | Carta y decisión final |
| S06 | 7 | Salida |

Doce desafíos existentes: se conserva su catálogo y motor de puntuación (máximo 1200, dos por misión). La matriz de validación final registrará comprobaciones reales y pendientes.

## Seguridad pendiente

Siguen pendientes la revocación/sustitución de la clave histórica de Firebase Admin y la renovación de PARTICIPATION_SECRET, según `docs/data-model-and-privacy.md`, sección 9. No se rotaron ni se modificó `.env.local`.

## Entrega implementada y comprobada

- Hub con Mapa, Misiones, Desafíos, Ajustes e icono fullscreen; iconografía Lucide, selección activa y fila única de puntos/guardado. Narración antes del mapa, avisos dentro del mapa y diálogos compartidos para tarjetas/territorios.
- Seis tarjetas de misión con estados y repaso; seis cuadernos públicos con descarga ZIP real, separados de los 36 imprimibles docentes.
- Historial interno de vistas con validación de desbloqueo; no incluye respuestas, nombre ni llaves. Recargar vuelve al hub y conserva el avance.
- Demo solicita nombre en cada entrada, recupera su apodo local para confirmarlo y no usa Firebase/ranking oficial. Reinicio drena escrituras pendientes antes de limpiar.
- Tres modos DUA persistentes con migración de ajustes previos, letra grande, movimiento y efectos. Horizontal obligatorio en dispositivos táctiles; se corrigió cambio de puntero durante la partida.
- A01–A06 integrados en los seis talleres; A07 complementa la escena original con siete fichas; A08 apoya CUIDA y crea inventario PAUSA; A09 ilustra únicamente la pieza revisada. A10 usa dos candidatas como acompañamiento adicional, sin declararlas aprobadas ni sustituir retratos.
- 4P vertical, orientación contextual CUIDA, carpeta sin pistas anticipadas, Bit personalizado, paneles y transiciones con foco. Originales, seis misiones, 42 momentos y doce extras conservados.

## Resultado y evidencias

114 pruebas unitarias, 49 de integración/reglas y 30 casos únicos de navegador aprobados entre corrida general y correcciones focalizadas. Compilación de producción correcta. Se recorrieron las seis misiones, los doce extras por ratón y tacto, ambas voces, recuperación offline/entre dispositivos, ranking y materiales imprimibles. Los modos visuales se probaron en siete tamaños; los seis talleres en 54 combinaciones adicionales.

La corrida general obtuvo 26/28 y detectó dos selectores del indicador de guardado tras compactar el HUD; se corrigió su estructura sin ocultar los estados y ambos pasaron después. También se detectó y corrigió el bloqueo por orientación al cambiar el tipo de puntero. No se presenta una corrida parcial como si hubiera pasado íntegra.

La auditoría posterior verifica 420 hashes de fuentes, 87 archivos originales y 132 IDs canónicos. Los 24 WebP nuevos suman 1,93 MB; se cargan por tamaño y necesidad. /ova pasa de 207 a 217 kB First Load JS. No se generó arte adicional innecesario.

- [Matriz curricular y de extras](QA_42_MOMENTOS_12_EXTRAS.md)
- [Contratos, recursos y A10 pendiente](MATRIZ_ASSETS_A01_A10.md) y [registro técnico](MATRIZ_ASSETS_A01_A10.json)
- [Veinte capturas: observaciones y acciones](QA_CAPTURAS_01_20.md)
- [Adaptación, DUA y pendientes manuales](QA_RESPONSIVE_DUA.md)
- [Demo, Firebase, ranking y credenciales pendientes](SEGURIDAD_DEMO_FIREBASE_RANKING.md)

## Herramientas y límites

Se utilizaron PowerShell/Python para inventario y hashes, pnpm/TypeScript, Chrome/Playwright local para interacción, capturas y codificación de imágenes, Vitest y emuladores Firebase. Se consultó la guía Sites para trabajar exclusivamente sobre este repositorio local. Están disponibles MCP de navegador/Playwright, Firebase, GitHub y herramientas creativas; no se necesitó conectar otro MCP. No se usaron las herramientas creativas para reemplazar el material aprobado. Las pruebas físicas y la auditoría formal A10 no se resuelven instalando un plugin.

No se desplegó, no se publicaron reglas, no se modificó .env.local, no se activaron servicios de pago ni se hizo commit. Los servidores y emuladores iniciados para QA se cerraron. El ZIP aportado y su extracción parcial bajo docs se conservaron sin sobrescritura.

## Archivos de implementación

- `src/components/ova/OvaPlayer.tsx`, `OvaHome.tsx`, `OvaWorld.tsx`, `OvaMissionAccess.tsx`: navegación, hub, tarjetas y acceso.
- `OvaGameShell.tsx`, `OvaSettings.tsx`, `OvaOrientationGate.tsx`, `landscape.css`, `adventure.css`: preferencias y adaptación.
- `OvaAdventureArt.tsx`, `OvaWorkshop.tsx`, `OvaMoment.tsx`, `OvaBit.tsx`, `OvaCoach.tsx`: escenarios, interacciones y acompañamiento.
- `useOvaGame.ts`, `useAdventureHistory.ts`, `src/lib/ova/preferences.ts`, `gameState.ts`: perfil local, guardado e historial.
- `src/lib/ova/studentNotebooks.ts`, `art.v14.json`, `characters.v14.json`, `public/ova/assets/v14/`: imprimibles y recursos nuevos.
- `scripts/import-guardianes-v14.cjs`, `package.json`, `pnpm-lock.yaml`: importación verificable e iconos.
- Pruebas OVA/media existentes adaptadas a admisión nominal; `tests/ova-v14.test.ts`, `tests/e2e/ova-v14.spec.ts`, `ova-v14-layout.spec.ts`: cobertura nueva.

## Próxima revisión

La implementación local de esta fase está verificada. Continúan pendientes la auditoría artística formal de A10, revisión con lector de pantalla, pruebas móviles físicas, ensayo pedagógico y comprobación del despliegue remoto tras publicación manual. La exposición histórica de Firebase Admin/PARTICIPATION_SECRET sigue pendiente de revocación/sustitución por el propietario.
