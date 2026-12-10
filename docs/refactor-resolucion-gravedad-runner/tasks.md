---
feature: "refactor-resolucion-gravedad-runner"
title: "Resolución, gravedad y rediseño del runner"
status: done
version: 1
spec: spec.md
spec_version: 1
plan: plan.md
plan_version: 1
created: "2026-12-10"
updated: "2026-12-10"
---

# Resolución, gravedad y rediseño del runner — Tareas

> Pasos atómicos derivados de `plan.md`. Progreso y registro viven aquí.

## Grupo A — Centrado y resolución

- [x] **A1 — Centrado único (solo Phaser)**
  - Archivos: `src/style.css`, `src/game/config.ts`
  - Cambio: quitar el centrado flex de `#game` (dejar `width/height: 100%`); mantener `autoCenter: CENTER_BOTH` como único mecanismo.
  - Criterio: grep sin `align-items`/`justify-content` en `#game`; build limpio.
  - Depende: —
  - Trazabilidad: REQ-01

- [x] **A2 — Ajuste de zoom y método applyDisplayZoom**
  - Archivos: `src/game/testSettings.ts`, `src/scenes/GameScene.ts`
  - Cambio: `displayZoom: 'auto' | 2 | 3 | 4` (defecto `'auto'`) y método público `applyDisplayZoom` según `plan.md` §3.2 (FIT o NONE+`setZoom` con clamp `getMaxZoom`).
  - Criterio: `GAME_WIDTH` sigue 480; build limpio.
  - Depende: A1
  - Trazabilidad: REQ-02

- [x] **A3 — Fila de resolución en el menú del Lab con snapshot**
  - Archivos: `src/scenes/TestMenuScene.ts`, `src/scenes/GameScene.ts`
  - Cambio: fila `RESOLUCIÓN` que cicla y previsualiza al momento; `GameScene` guarda snapshot al abrir el menú y restaura zoom/gravedad al cerrar sin aplicar (aplicar conserva).
  - Criterio: el ciclo llama a `applyDisplayZoom`; cerrar sin aplicar restaura el snapshot; build limpio.
  - Depende: A2, B3 (comparte la maqueta del menú)
  - Trazabilidad: REQ-02

## Grupo B — Gravedad

- [x] **B1 — Constante de gravedad y aplicación al crear escena**
  - Archivos: `src/game/gravity.ts` (nuevo), `src/game/config.ts`, `src/game/testSettings.ts`, `src/scenes/GameScene.ts`
  - Cambio: módulo con `DEFAULT_GRAVITY_Y=1150`, rango 600–1800 y snap 25; config lo usa; en `GameScene.create`, `physics.world.gravity.y` = ajuste (test) o defecto (resto).
  - Criterio: una sola definición de 1150 en el código; build limpio.
  - Depende: —
  - Trazabilidad: REQ-03

- [x] **B2 — Reescalar velocidades de salto al nuevo defecto**
  - Archivos: `src/objects/players/Player.ts`
  - Cambio: `jumpSpeed` 378→330 y `doubleJumpSpeed` 324→283 para conservar alturas (≈47/35 px a 1150).
  - Criterio: cálculo `v²/(2·1150)` a ±2 px de 47/35; build limpio.
  - Depende: B1
  - Trazabilidad: REQ-06

- [x] **B3 — Slider de gravedad en el Lab**
  - Archivos: `src/scenes/TestMenuScene.ts`, `src/scenes/GameScene.ts`
  - Cambio: pista+asa arrastrable (600–1800, snap 25) con etiqueta; al arrastrar escribe `testSettings.gravityY` y `physics.world.gravity.y` vía `setTestGravity`.
  - Criterio: mapeo lineal y clamp visibles en código; maqueta compactada sin solapar botones; build limpio.
  - Depende: B1, A3 (misma maqueta y snapshot)
  - Trazabilidad: REQ-04

## Grupo C — Rediseño del runner

- [x] **C1 — Exo-bot corredor en drawRunner**
  - Archivos: `src/game/textures.ts`
  - Cambio: redibujar todas las poses según `plan.md` §3.4 (cúpula-visera, núcleo, estabilizadores, cuchillas, cinta de energía); añadir grafito/núcleo a `COLORS` si hace falta. Mismos lienzos, claves y poses.
  - Criterio: existen las 7 claves `player-*`; el diff no toca otras texturas; sin elementos humanos; build limpio.
  - Depende: —
  - Trazabilidad: REQ-05

## Grupo D — Documentación y cierre

- [x] **D1 — GDD**
  - Archivos: `GDD.md`
  - Cambio: controles (resolución/gravedad del Lab si aplica), §5.7 (nuevo aspecto), §8.1 (gravedad 1150 y alturas conservadas), estructura si cambia.
  - Criterio: coincide con el código y con `plan.md` §3.
  - Depende: A3, B3, C1
  - Trazabilidad: REQ-07

- [x] **D2 — README**
  - Archivos: `README.md`
  - Cambio: nota de resolución/centrado, gravedad del Lab y rediseño del runner en Estado/estructura.
  - Criterio: coincide con `GDD.md`.
  - Depende: D1
  - Trazabilidad: REQ-07

- [x] **D3 — Build y auditoría estática final**
  - Archivos: — (verificación)
  - Cambio: `npm run build` y greps de `plan.md` §5 (un solo centrador, `GAME_WIDTH` 480, una sola constante de gravedad, claves `player-*` intactas).
  - Criterio: build limpio; diff solo con archivos de estas tareas, sin restos ni código muerto.
  - Depende: A3, B3, C1
  - Trazabilidad: REQ-01…REQ-06

- [x] **D4 — Cierre documental**
  - Archivos: `docs/refactor-resolucion-gravedad-runner/tasks.md`, `docs/refactor-resolucion-gravedad-runner/plan.md`
  - Cambio: marcar tareas, rellenar el registro y pasar ambos `status` a `done`.
  - Criterio: checklist y metadata coherentes con el trabajo real.
  - Depende: D3
  - Trazabilidad: REQ-07

## Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
| --- | --- | --- | --- |
| 2026-12-10 | A1 | Hecho | Centrado solo en Phaser; fuera el flex de #game. |
| 2026-12-10 | A2 | Hecho | displayZoom en ajustes y applyDisplayZoom con clamp. |
| 2026-12-10 | B1 | Hecho | DEFAULT_GRAVITY_Y=1150 único; mundo según modo al crear. |
| 2026-12-10 | B2 | Hecho | Salto 330/283: alturas ≈47/35 px a 1150. |
| 2026-12-10 | A3 | Hecho | Fila RESOLUCIÓN con preview y snapshot/restauración. |
| 2026-12-10 | B3 | Hecho | Slider 600–1800 snap 25 con preview en vivo. |
| 2026-12-10 | C1 | Hecho | Runner redibujado como exo-bot; claves/lienzo intactos. |
| 2026-12-10 | D1 | Hecho | GDD: exo-bot, gravedad 1150/métricas y Lab con resolución/slider. |
| 2026-12-10 | D2 | Hecho | README: laboratorio con resolución/gravedad y nuevo runner. |
| 2026-12-10 | D3 | Hecho | Build limpio; auditorías §5 sin hallazgos. |
| 2026-12-10 | D4 | Hecho | Cierre documental; plan y tasks a done. |

## Cierre

- [x] Todas las tareas están marcadas.
- [x] `npm run build` pasa y el diff no tiene restos ni código muerto.
- [x] Documentación actualizada según `plan.md` §4.
- [x] `status` de este archivo y de `plan.md` pasan a `done`.
