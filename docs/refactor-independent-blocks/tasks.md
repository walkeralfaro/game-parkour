---
feature: "refactor-independent-blocks"
title: "Refactor de bloques independientes"
status: done
version: 1
spec: spec.md
spec_version: 1
plan: plan.md
plan_version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Refactor de bloques independientes — Tareas

> Pasos atómicos derivados de `plan.md`. Aquí vive el progreso (`- [ ]`/`- [x]`)
> y el registro; el diseño no se reescribe aquí, se enlaza.

## Grupo A — Contratos y contexto común

- [x] **A1 — Tipos de aparición y metadatos de nivel**
  - Archivos: `src/game/levels/types.ts`, `src/game/levels/district1.ts`
  - Cambio: declarar parámetros de spawn, contratos futuros y metadatos sin IDs especiales; sin cambiar coordenadas, seeds ni beats.
  - Criterio: build; `district1.ts` conserva geometría y orden de datos.
  - Depende: —
  - Trazabilidad: REQ-01, REQ-09, REQ-11, REQ-12

- [x] **A2 — Contexto de construcción de nivel**
  - Archivos: `src/systems/LevelBuildContext.ts`, `src/systems/LevelBuilder.ts`, `src/systems/LevelGenerator.ts`
  - Cambio: centralizar escena, RNG, grupos, totales, spawn inicial y registro de objetos creados.
  - Criterio: build; los builders solo delegan construcción al contexto.
  - Depende: A1
  - Trazabilidad: REQ-01, REQ-09, REQ-12

## Grupo B — Plataformas y chunks

- [x] **B1 — Fábrica compartida de suelo, plataforma y pared**
  - Archivos: `src/systems/PlatformFactory.ts`, `src/systems/LevelBuildContext.ts`
  - Cambio: crear las tres primitivas con los perfiles visuales y de colisión actuales.
  - Criterio: build; no quedan `addPlatform`/`addWall` duplicados en builders.
  - Depende: A2
  - Trazabilidad: REQ-06, REQ-12

- [x] **B2 — Biblioteca compartida de chunks**
  - Archivos: `src/systems/ChunkLibrary.ts`, `src/systems/LevelBuilder.ts`, `src/systems/LevelGenerator.ts`
  - Cambio: mover `flat/gap/stairs/pillars/wall/bridge` a una implementación por contexto, conservando selección procedural y orden RNG de cada modo.
  - Criterio: build; una sola definición por chunk y revisión de la secuencia RNG.
  - Depende: B1
  - Trazabilidad: REQ-06, REQ-11, REQ-12

## Grupo C — Baliza de memoria y salida

- [x] **C1 — Clase independiente `MemoryBeacon`**
  - Archivos: `src/objects/level/MemoryBeacon.ts`, `src/systems/LevelBuildContext.ts`, `src/scenes/GameScene.ts`
  - Cambio: encapsular estado, textura, punto de respawn y evento de activación.
  - Criterio: build; `GameScene` no conserva el `Set` ni calcula el respawn del checkpoint.
  - Depende: A2
  - Trazabilidad: REQ-02, REQ-12

- [x] **C2 — Clase independiente `ExitGate` y perseguidor por spawn**
  - Archivos: `src/objects/level/ExitGate.ts`, `src/systems/LevelBuildContext.ts`, `src/scenes/GameScene.ts`
  - Cambio: encapsular salida y evento de llegada; declarar el perseguidor como aparición `chase`.
  - Criterio: build; no hay construcción directa del perseguidor en `GameScene`.
  - Depende: A2
  - Trazabilidad: REQ-03, REQ-11, REQ-12

## Grupo D — Personajes y enemigos

- [x] **D1 — Registro de personajes y medidor especial**
  - Archivos: `src/objects/players/characterRegistry.ts`, `src/objects/players/Player.ts`, `src/objects/players/AstronautPlayer.ts`, `src/scenes/BootScene.ts`, `src/scenes/MenuScene.ts`, `src/scenes/TestMenuScene.ts`, `src/scenes/GameScene.ts`, `src/game/save.ts`
  - Cambio: registrar creador, animaciones, texturas de menú y lectura del medidor; conservar IDs y selección guardada.
  - Criterio: build; ningún menú o escena decide por ID concreto fuera del registro.
  - Depende: A2
  - Trazabilidad: REQ-04, REQ-10, REQ-12

- [x] **D2 — Configuración y capacidades de enemigos**
  - Archivos: `src/objects/enemies/Enemy.ts`, `src/objects/enemies/Sweeper.ts`, `src/objects/enemies/SentryDrone.ts`, `src/objects/enemies/enemyFactory.ts`, `src/scenes/GameScene.ts`
  - Cambio: recibir parámetros desde spawn y exponer contacto, pisotón y peligro sin `instanceof`.
  - Criterio: build; `GameScene` no comprueba clases concretas de enemigo.
  - Depende: A2
  - Trazabilidad: REQ-05, REQ-11, REQ-12

## Grupo E — Fondo, HUD, entrada y efectos

- [x] **E1 — Fondo seleccionado solo por definición**
  - Archivos: `src/game/backgrounds.ts`, `src/systems/ParallaxBackground.ts`, `src/scenes/GameScene.ts`, `src/scenes/MenuScene.ts`, `src/scenes/LevelSelectScene.ts`, `src/scenes/ResultsScene.ts`
  - Cambio: mover overrides a opciones/definición y eliminar nombres de capa en escenas.
  - Criterio: build; ninguna escena impone `nearAlpha` ni conoce capas concretas.
  - Depende: A2
  - Trazabilidad: REQ-07, REQ-12

- [x] **E2 — Interfaz HUD de solo lectura y comandos**
  - Archivos: `src/game/hud.ts`, `src/scenes/GameScene.ts`, `src/scenes/UIScene.ts`
  - Cambio: snapshot reutilizable y callbacks para pausa, sonido y Lab; eliminar acceso directo a `gs.hud`.
  - Criterio: build; `UIScene` no importa ni invoca la clase concreta de `GameScene` para estado o acciones.
  - Depende: A2
  - Trazabilidad: REQ-08, REQ-12

- [x] **E3 — Proveedor de entrada independiente**
  - Archivos: `src/systems/InputProvider.ts`, `src/scenes/GameScene.ts`, `src/scenes/UIScene.ts`
  - Cambio: normalizar teclado, gamepad y táctil en un proveedor que devuelve `PlayerInput`.
  - Criterio: build; los botones táctiles no escriben estado en `GameScene`.
  - Depende: E2
  - Trazabilidad: REQ-08, REQ-10, REQ-12

- [x] **E4 — Catálogo tipado de eventos FX/audio**
  - Archivos: `src/game/fxEvents.ts`, `src/objects/players/Player.ts`, `src/objects/players/AstronautPlayer.ts`, `src/scenes/GameScene.ts`
  - Cambio: centralizar nombres y payloads de eventos; conservar consumidores actuales.
  - Criterio: build; no quedan event strings `fx-*` fuera del catálogo y sus emisores.
  - Depende: D1
  - Trazabilidad: REQ-10, REQ-12

## Grupo F — Coleccionables, hints e integración

- [x] **F1 — Aparición común de coleccionables, hints y spawn**
  - Archivos: `src/systems/LevelBuildContext.ts`, `src/systems/LevelBuilder.ts`, `src/systems/LevelGenerator.ts`, `src/game/hints.ts`
  - Cambio: delegar creación e inventario inicial al contexto y publicar hints como proveedor de datos.
  - Criterio: build; builders no instancian coleccionables directamente.
  - Depende: A2, B1
  - Trazabilidad: REQ-01, REQ-09, REQ-12

- [x] **F2 — Retirada de casos especiales por nivel y tipo**
  - Archivos: `src/scenes/GameScene.ts`, `src/systems/LevelBuilder.ts`, `src/systems/LevelGenerator.ts`, `src/game/levels/types.ts`
  - Cambio: sustituir condicionales por ID, perseguidor especial y nuevas construcciones por metadatos y capacidades ya extraídos.
  - Criterio: build; auditoría sin condicionales por ID de nivel en escenas/sistemas.
  - Depende: B2, C1, C2, D1, D2, E1, E2, E3, E4, F1
  - Trazabilidad: REQ-03, REQ-05, REQ-11, REQ-12

- [x] **F3 — Auditoría final y documentación**
  - Archivos: `GDD.md`, `README.md`, módulos creados en los grupos anteriores
  - Cambio: actualizar estructura técnica y retirar referencias a implementaciones sustituidas.
  - Criterio: `npm run build`, `git diff --check` y auditorías `plan.md §5` sin hallazgos; documentos alineados con el árbol real.
  - Depende: F2
  - Trazabilidad: REQ-12, REQ-13

## Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
|---|---|---|---|
| 2026-12-11 | SDD Plan | Documentos creados y aprobados | `spec.md` v1, `plan.md` v1 aprobado, `tasks.md` v1 |
| 2026-12-11 | A1 | hecho | Contratos de spawn y `unlocksAirDash`; build del grupo A limpio |
| 2026-12-11 | A2 | hecho | `LevelBuildContext` adoptado por Builder y Generator |
| 2026-12-11 | B1 | hecho | `PlatformFactory` única; builders delegan primitivas |
| 2026-12-11 | B2 | hecho | `ChunkLibrary` única; build del grupo B limpio |
| 2026-12-11 | C1 | hecho | `MemoryBeacon` independiente; `GameScene` sin `Set` de checkpoints |
| 2026-12-11 | C2 | hecho | `ExitGate` independiente y perseguidor por spawn; build del grupo C limpio |
| 2026-12-11 | D1 | hecho | Registro de personajes y `getSpecialMeter()`; guardado sin cambios |
| 2026-12-11 | D2 | hecho | Spawn parametrizado y capacidades; `GameScene` sin `instanceof` de enemigos |
| 2026-12-11 | E1 | hecho | Fondo por ID/presentación; escenas sin `nearAlpha` ni capas |
| 2026-12-11 | E2 | hecho | `HudController`/`HudView`; `UIScene` desacoplada de `GameScene` |
| 2026-12-11 | E3 | hecho | `InputProvider` para teclado, gamepad y táctil |
| 2026-12-11 | E4 | hecho | `FX_EVENT` tipado; sin strings `fx-*` fuera del catálogo |
| 2026-12-11 | F1 | hecho | Coleccionables solo vía contexto; proveedor `findActiveHint` |
| 2026-12-11 | F2 | hecho | Sin condicionales por ID de nivel; huida derivada de `ExitGate.mode` |
| 2026-12-11 | F3 | hecho | Auditorías §5, build final y `GDD.md`/`README.md` actualizados |

## Cierre

- [x] Todas las tareas están marcadas.
- [x] `npm run build` pasa y el diff no tiene restos ni código muerto.
- [x] Documentación actualizada según `plan.md` §4.
- [x] `status` de este archivo y de `plan.md` pasan a `done`.
