---
feature: "refactor-animaciones"
title: "Refactor de animaciones: idle, coleccionables y fondo independiente"
status: done
version: 1
spec: spec.md
spec_version: 1
plan: plan.md
plan_version: 1
created: "2026-12-10"
updated: "2026-12-10"
---

# Refactor de animaciones — Tareas

> Tareas atómicas derivadas de `plan.md`. Progreso y registro viven aquí.

## Grupo A — Idle del jugador

- [x] **A1 — Texturas de respiración y parpadeo**
  - Archivos: `src/game/textures.ts`
  - Cambio: poses `breathe`/`blink` en `drawRunner` y claves `player-idle-breathe`/`player-idle-blink` (12×20), sin tocar run/jump/wall ni la clave idle actual.
  - Criterio: existen las 3 claves idle; diff sin cambios en las demás poses; build limpio.
  - Depende: —
  - Trazabilidad: REQ-01

- [x] **A2 — Registro de la animación en Boot**
  - Archivos: `src/scenes/BootScene.ts`
  - Cambio: tras `createTextures`, `anims.create('player-idle', …)` con guarda `anims.exists` y la secuencia de `plan.md` §3.1.
  - Criterio: un solo `anims.create` en `src/`; build limpio.
  - Depende: A1
  - Trazabilidad: REQ-01

- [x] **A3 — Integración en Player**
  - Archivos: `src/objects/Player.ts`
  - Cambio: idle en suelo → `anims.play('player-idle', true)`; correr/aire/pared, `die()` y `revive()` → `anims.stop()` antes de su textura.
  - Criterio: ningún `setTexture` mientras suena el idle; física y body intactos; build limpio.
  - Depende: A2
  - Trazabilidad: REQ-01

## Grupo B — Coleccionables con clase propia

- [x] **B1 — Clases Orb y Core**
  - Archivos: `src/objects/collectibles/Orb.ts`, `src/objects/collectibles/Core.ts`, `src/game/textures.ts`
  - Cambio: textura `fx-ring`; clases con body estático, pulso propio y `collect()` (guardia, mata pulso, desactiva body, tween + anillo, `destroy` al completar) según `plan.md` §3.2.
  - Criterio: la animación visual vive solo en cada clase; sin shaders; build limpio.
  - Depende: —
  - Trazabilidad: REQ-02, REQ-03, REQ-04, REQ-08

- [x] **B2 — Builders instancian las clases**
  - Archivos: `src/systems/LevelBuilder.ts`, `src/systems/LevelGenerator.ts`
  - Cambio: `addOrb`/`placeCore` usan `new Orb/Core(scene, x, y)` en los mismos grupos y posiciones (y `chunkObjects` en Carrera libre).
  - Criterio: mismos totales y posiciones; ningún tween creado en los builders; build limpio.
  - Depende: B1
  - Trazabilidad: REQ-02, REQ-03, REQ-04

- [x] **B3 — GameScene delega en collect()**
  - Archivos: `src/scenes/GameScene.ts`
  - Cambio: `collectOrb`/`collectCore` tipan `Orb`/`Core`, conservan burst/audio/contador/cadena y llaman a `collect()` en vez de `destroy()`.
  - Criterio: la escena no crea tweens ni anillos; una sola recogida por objeto; build limpio.
  - Depende: B2
  - Trazabilidad: REQ-02, REQ-03, REQ-07

## Grupo C — Fondo parallax independiente

- [x] **C1 — Texturas overlay**
  - Archivos: `src/game/textures.ts`
  - Cambio: `bg-stars-a/b`, `bg-halo`, `bg-rain` y `bg-beacons-a/b` en la misma pasada semilla 7777 que `bg-near`, sin consumo extra de `randCity()`.
  - Criterio: layout de `bg-far`/`bg-near` idéntico al actual; overlays 480×270 transparentes; build limpio.
  - Depende: —
  - Trazabilidad: REQ-05, REQ-08

- [x] **C2 — backgroundId por nivel**
  - Archivos: `src/game/levels/types.ts`, `src/game/levels/district1.ts`
  - Cambio: añadir `backgroundId: string` a `LevelDefinition` y `'district1-night'` a los 4 niveles.
  - Criterio: build limpio; ningún otro campo de nivel cambia.
  - Depende: —
  - Trazabilidad: REQ-06

- [x] **C3 — Definición district1-night y sistema ParallaxBackground**
  - Archivos: `src/game/backgrounds.ts`, `src/systems/ParallaxBackground.ts`
  - Cambio: registro con las capas de `plan.md` §3.3 y sistema que las crea desde la definición, con `setScroll`, `drift`, `advanceAmbient` y pulsos de alpha.
  - Criterio: factores y profundidades solo en la definición; el sistema no conoce escenas ni niveles; build limpio.
  - Depende: C1, C2
  - Trazabilidad: REQ-05, REQ-06

- [x] **C4 — Fondo en GameScene**
  - Archivos: `src/scenes/GameScene.ts`
  - Cambio: sustituir `bgFar/bgNear` y su update por `ParallaxBackground` con la definición del nivel (Carrera libre: `district1-night`); `nearAlpha` 0.82.
  - Criterio: factores efectivos idénticos a hoy; grep sin `bg-far`/`bg-near` en la escena; build limpio.
  - Depende: C3
  - Trazabilidad: REQ-05, REQ-06

- [x] **C5 — Fondo en menú, selección y resultados**
  - Archivos: `src/scenes/MenuScene.ts`, `src/scenes/LevelSelectScene.ts`, `src/scenes/ResultsScene.ts`
  - Cambio: usar el sistema con `district1-night`, tasas y alphas actuales; `advanceAmbient` en los update (nuevo mínimo en Results).
  - Criterio: las 4 escenas comparten fondo por definición; UI y HUD sin cambios; build limpio.
  - Depende: C3
  - Trazabilidad: REQ-05, REQ-06

## Grupo D — Documentación y cierre

- [x] **D1 — GDD**
  - Archivos: `GDD.md`
  - Cambio: §5.4 (pulso/captura de fragmentos y núcleos, sin shader) y §9.1 (idle, fondo ambientado e independiente por escenario).
  - Criterio: describe lo implementado, sin prometer shader ni tercera capa.
  - Depende: A3, B3, C4, C5
  - Trazabilidad: REQ-09

- [x] **D2 — README**
  - Archivos: `README.md`
  - Cambio: línea de Estado sobre el pulido de animaciones y el fondo por escenario.
  - Criterio: coincide con `GDD.md` y el código.
  - Depende: D1
  - Trazabilidad: REQ-09

- [x] **D3 — Build y auditoría estática final**
  - Archivos: — (verificación)
  - Cambio: `npm run build` y auditorías grep de `plan.md` §5 (un `anims.create`, sin `collectibleFx.ts`, sin `bg-*` en escenas, bodies y layout intactos).
  - Criterio: build limpio; diff solo con archivos de estas tareas, sin restos ni código muerto.
  - Depende: A3, B3, C4, C5
  - Trazabilidad: REQ-07, REQ-08

- [x] **D4 — Cierre documental**
  - Archivos: `docs/refactor-animaciones/tasks.md`, `docs/refactor-animaciones/plan.md`
  - Cambio: marcar tareas, rellenar el registro y pasar ambos `status` a `done`.
  - Criterio: checklist y metadata coherentes con el trabajo real.
  - Depende: D3
  - Trazabilidad: REQ-09

## Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
| --- | --- | --- | --- |
| 2026-12-10 | A1 | Hecho | Poses breathe/blink 12×20; resto de poses intactas. |
| 2026-12-10 | A2 | Hecho | Animación player-idle registrada una vez con guarda exists. |
| 2026-12-10 | A3 | Hecho | Idle con play/stop; stop antes de cada setTexture no-idle. |
| 2026-12-10 | B1 | Hecho | Orb/Core con pulso y collect() propios; textura fx-ring. |
| 2026-12-10 | B2 | Hecho | Builders instancian Orb/Core en los mismos grupos y posiciones. |
| 2026-12-10 | B3 | Hecho | GameScene delega en collect(); contadores/audio intactos. |
| 2026-12-10 | C1 | Hecho | Overlays bg-stars/halo/beacons/rain; layout bg-near intacto. |
| 2026-12-10 | C2 | Hecho | backgroundId en LevelDefinition y en los 4 niveles D1. |
| 2026-12-10 | C3 | Hecho | Registro district1-night y sistema ParallaxBackground desde definición. |
| 2026-12-10 | C4 | Hecho | GameScene usa ParallaxBackground con backgroundId del nivel. |
| 2026-12-10 | C5 | Hecho | Menú/selección/resultados usan la definición district1-night. |
| 2026-12-10 | D1 | Hecho | GDD §5.4/§9.1 documentan captura, idle y fondo por escenario. |
| 2026-12-10 | D2 | Hecho | README añade el pulido de animaciones al Estado. |
| 2026-12-10 | D3 | Hecho | Build limpio; auditorías §5 sin hallazgos. |
| 2026-12-10 | D4 | Hecho | Cierre documental; plan y tasks a done. |

## Cierre

- [x] Todas las tareas están marcadas.
- [x] `npm run build` pasa y el diff no tiene restos ni código muerto.
- [x] Documentación actualizada según `plan.md` §4.
- [x] `status` de este archivo y de `plan.md` pasan a `done`.
