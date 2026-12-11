---
feature: "section1-hall-level-access"
title: "Acceso a niveles de la Sección 1"
status: done
version: 1
spec: spec.md
spec_version: 1
tasks: tasks.md
tasks_version: 1
created: "2026-12-11"
updated: "2026-12-11"
approved: true
approved_by: "user"
---

# Acceso a niveles de la Sección 1 — Diseño y plan

> Cómo. Parte de `spec.md` (no lo repite) y no contiene tareas: eso vive en `tasks.md`.

## 1. Resumen

Se propone un híbrido: mapa global de anillos con cinco puertas y, al abrir la Sección 1, un hall/panel de ascensor estático con 12 paradas por tramos. La alternativa de hall caminable completo queda diferida. Responde a `REQ-01`–`REQ-10`.

## 2. Decisiones

| Decisión | Elegida | Alternativas descartadas | Motivo |
|---|---|---|---|
| Vista global | Mapa concéntrico de anillos con Spire y una puerta por sección | Hall caminable común | Muestra la estructura de campaña sin física/cámara/input extra |
| Vista de sección | Hall/panel de ascensor estático con 3 columnas por tramo | Mapa circular de 12 nodos o lista actual de 12 filas | Lee como paradas de ascensor y cabe en 480×270 |
| Implementación visual | Paneles interactivos Phaser, no escena jugable | Reutilizar `GameScene`/jugador en un hall físico | Menor riesgo y sin tocar controles de gameplay |
| Slots futuros | Catálogo de 12 slots; solo 4 existen | Ocultar 5–12 hasta crearlos | Anticipa la Sección 1 completa sin lanzar definiciones ausentes |
| Estado | Derivado de `unlocked/results` existentes | Nuevo schema o contadores por sección | Compatibilidad total y menor superficie |
| Alcance | Solo Sección 1 y vistas de acceso | Hall caminable global o secciones 2–5 jugables | 1-1 intacto y entrega acotada |

### Alternativas comparadas

| Alternativa | Descripción | Ventaja | Coste/riesgo |
|---|---|---|---|
| **A. Hall caminable** | Personaje camina ante 5 puertas; dentro, otro hall con 12 puertas | Máxima inmersión diegética | Física, cámara, input, colisiones y limpieza; texto pequeño |
| **B. Solo mapa** | Anillos globales y nodos circulares en cada sección | Claro y barato | 12 nodos en un anillo a 480×270 quedan apretados; menos “puerta” |
| **C. Híbrido recomendado** | Mapa de anillos → puerta → hall/panel de ascensor con paradas | Estructura global clara + llegada temática por sección | Dos vistas UI, sin coste de hall físico |

## 3. Diseño

### 3.1 Catálogo de secciones y slots

- Nuevo módulo `src/game/levels/sections.ts` con metadatos puros de campaña:
  - `SectionDefinition`: número, nombre corto, etiqueta de anillo y tema.
  - `SectionLevelSlot`: `levelId`, número, tramo `A | B | C`, etiqueta y `exists`.
- Las cinco secciones se declaran para la vista global; solo la Sección 1 construye slots.
- Los 12 slots de la Sección 1 se derivan de `1-1`–`1-12` y del tramo por posición; `exists` se calcula contra `CAMPAIGN_LEVELS`.
- `1-1`–`1-4` reutilizan `name`, `tagline` y estado del guardado de su `LevelDefinition`.
- `1-5`–`1-12` no leen `getLevel()` para nombre/estado jugable; su estado es siempre `próximamente`.
- Helpers de estado reciben `SaveData` y devuelven estados discriminados por unión: `locked`, `available`, `completed` y `coming-soon`, junto con rango/tiempo/100 % derivados cuando existan.
- Sin cambios en `SaveData`, clave `neon-parkour-save` ni en `district1.ts`.

### 3.2 Vista global: mapa de anillos y puertas

- `LevelSelectScene` pasa a ser la vista global o delega el modo global a una escena registrada equivalente.
- Centro `Spire`; cinco círculos concéntricos con `Graphics.strokeCircle`.
- Una puerta/etiqueta por anillo en posiciones legibles; la Sección 1 está habilitada y las 2–5 muestran candado/`BLOQUEADA`.
- Fondo parallax actual con presentación `select`; el mapa se dibuja sobre una sombra legible.
- Foco inicial en la Sección 1. Izquierda/derecha o A/D recorren puertas; Enter/Espacio abre la habilitada; Esc vuelve al menú.
- Puntero/táctil: cada puerta es texto/rect interactivo, con hover/foco consistente.

### 3.3 Vista de sección: hall/panel de ascensor

- Nueva escena `SectionHallScene` registrada en `config.ts`, recibiendo `sectionId: 1` como dato de escena.
- Cabecera con nombre de sección, progreso derivado (niveles completados, fragmentos y Respeto si se muestra) y botón de vuelta al mapa.
- Tres columnas por tramo (`A`, `B`, `C`) y cuatro paradas por columna.
- Cada parada muestra número/ID, nombre o `PRÓXIMAMENTE`, estado y, si existe resultado, rango/tiempo/100 %.
- Un carril de ascensor a la izquierda marca visualmente el tramo/parada con foco; no hay viaje animado entre niveles en esta feature.
- Solo las paradas `exists && unlocked` son interactivas.
- `1-1` se lanza igual que hoy: la escena solo pasa su ID a `GameScene`; no se toca su layout fijo.

### 3.4 Navegación e integración

- Foco por teclado: flechas/WASD se mueven entre paradas habilitadas respetando la parrilla 3×4; Enter/Espacio confirma; Esc vuelve al mapa.
- Foco por puntero/táctil: hover/foco al pasar o tocar una parada habilitada; segundo toque/confirmación la lanza, siguiendo el patrón actual de filas/botones.
- Gamepad queda fuera de esta feature, igual que en los menús actuales; no se altera `InputProvider` de gameplay.
- `MenuScene`: la acción actual de selección abre la vista global; `JUGAR` continúa con `getContinueLevelId()` sin cambios.
- `ResultsScene`: siguiente y reintentar conservan su lógica. Cuando no haya siguiente nivel registrado (`1-4` hoy), la acción principal puede abrir el hall de la Sección 1 en lugar de limitarse al menú.
- `GameScene`: sin cambios de entrada/salida; sigue recibiendo `levelId` ya validado.

### 3.5 APIs de Phaser verificadas

Versión instalada: Phaser `4.2.1`.

- `Graphics.lineStyle`, `strokeCircle`, `fillCircle`, `beginPath` y `arc` (`node_modules/phaser/types/phaser.d.ts:29362`, `:29424`, `:29483`, `:29492`, `:29733`).
- `setInteractive()` y eventos `on()` en GameObjects (`node_modules/phaser/types/phaser.d.ts:25957`, `:10998`).
- Cámara `startFollow()`/`setDeadzone()` solo como referencia de la alternativa caminable descartada (`node_modules/phaser/types/phaser.d.ts:4148`, `:3933`).
- Transiciones `fadeIn/fadeOut` y `scene.start` ya usadas por `MenuScene`/`LevelSelectScene`.

No se introducen APIs fuera de este conjunto sin verificarlas y actualizar esta sección.

## 4. Impacto

- **Código/módulos:** `src/game/levels/sections.ts`, `src/scenes/LevelSelectScene.ts`, nueva `src/scenes/SectionHallScene.ts`, `src/scenes/MenuScene.ts`, `src/scenes/ResultsScene.ts`, `src/game/config.ts`.
- **Datos:** catálogo nuevo en memoria; guardado sin cambios.
- **Tutorial 1-1:** `src/game/levels/district1.ts` no se toca.
- **Documentación:** `GDD.md` §3.4, §6.3, §10.2 y §11; `README.md` (controles y estructura).
- **Futuro:** un hall caminable podrá reutilizar el catálogo y las transiciones sin rehacer estados.

## 5. Verificación

Método general: build por grupo y auditorías `grep`. Nunca navegador.

| REQ | Método |
|---|---|
| REQ-01 | Definición con 5 secciones; solo la 1 habilitada en la vista global. |
| REQ-02 | La puerta de Sección 1 inicia la escena/vista de sección con `sectionId: 1`. |
| REQ-03 | Catálogo con 12 slots y tramos A/B/C (4 por tramo). |
| REQ-04 | Estados derivados de `SaveData.unlocked/results`; sin cambios en `save.ts`. |
| REQ-05 | Slots con `exists: false` nunca interactivos ni pasan su ID a `GameScene`. |
| REQ-06 | `git diff` sin cambios en el bloque `1-1` de `district1.ts`. |
| REQ-07 | Revisión de bindings de flechas/WASD, Enter/Espacio, Esc y botones táctiles. |
| REQ-08 | Las vistas leen el catálogo de `sections.ts`; sin listas de niveles hardcodeadas en escenas. |
| REQ-09 | `getContinueLevelId`, siguiente/reintentar y `scene.start` actuales conservados. |
| REQ-10 | `GDD.md`/`README.md` alineados con vistas, slots futuros y hall caminable diferido. |

## 6. Riesgos y bloqueos

- Saturar `480×270` con 12 tarjetas, tramos y estados.
- Que `getLevel()` oculte IDs ausentes lanzando el primer nivel por fallback.
- Foco de teclado incoherente entre puntero y teclado.
- Listeners de teclado acumulados al cambiar de modo/escena.
- Confundir “hall panel” con un hall explorable prometido en el GDD.

Mitigación: parrilla 3×4, guarda `exists`, foco único por índice, limpieza por `started`/ciclo de escena y documentación explícita del alcance.

## 7. Aprobación

- [x] El usuario revisó `spec.md`, este plan y `tasks.md` (opción C aprobada).
- [x] Alcance y decisiones cerrados; versiones fijadas en la metadata.
- [x] `status: approved`, `approved: true`, `approved_by: user`, `updated: 2026-12-11`.
