---
title: "Tutorial del Nivel 1-1"
feature: "tutorial-nivel-1"
status: done
version: 1
created: "2026-12-10"
updated: "2026-12-10"
approved: "2026-12-10"
approved_by: "walker"
owner: "opencode"
tags:
  - tutorial
  - nivel-1
  - controles
  - ui
  - level-builder
related:
  - AGENTS.md
  - GDD.md
  - README.md
---

# Tutorial del Nivel 1-1

## 1. Contexto y objetivo

El nivel 1-1 se genera con beats y relleno procedural. No enseña de forma guiada
los controles ni las reglas básicas. Se quiere un tutorial fijo, legible y corto que
enseñe a moverse, saltar, hacer doble salto, recoger fragmentos, usar checkpoints y
llegar a la baliza, con leyendas contextuales adaptadas al control activo.

## 2. Alcance

### Dentro

- Nivel 1-1 fijo y diseñado a mano.
- Leyendas contextuales con icono de teclado, táctil o gamepad.
- 2 checkpoints, 3 núcleos opcionales y una baliza.
- Soporte real de gamepad para mover, saltar, usar el impulso aéreo futuro y pausar.
- Documentación actualizada.

### Fuera

- Cambiar movimiento, física, enemigos, daño o guardado.
- Añadir enemigos a 1-1.
- Rediseñar 1-2, 1-3, 1-4 o la Carrera libre.
- Enseñar wall-jump en 1-1: se mantiene como foco de 1-3.
- Pruebas en navegador.

## 3. Decisiones y supuestos

| Decisión | Valor propuesto | Motivo |
| --- | --- | --- |
| 1-1 es fijo | Sí | El tutorial no puede depender de una semilla. |
| Wall-jump en 1-1 | No | El GDD lo introduce en 1-3. |
| Gamepad | Sí, D-pad/stick + A + X + Start | Las leyendas deben decir la verdad. |
| Panel de leyenda | Abajo, centrado | No pisa los botones táctiles. |
| Hints en otros niveles | Fuera de alcance | Se reutilizará el sistema más adelante. |
| Validación | `npm run build` y revisión estática | `AGENTS.md` prohíbe el navegador. |

## 4. Diseño del nivel

`GROUND_Y = 232`, `TILE = 16`. Longitud total: 1920 px.

| Tramo | X | Contenido | Leyenda |
| --- | ---: | --- | --- |
| A. Moverse | 0–544 | Suelo, línea de 9 fragmentos | `move` |
| B. Saltar | 544–576 | Foso de 2 tiles | `jump` |
| | 576–960 | Suelo, checkpoint en x=700 | `checkpoint` |
| C. Doble salto | 960–1040 | Foso de 5 tiles | `doubleJump` |
| | 1040–1472 | Plataforma + núcleo, escalera + núcleo, checkpoint en x=1440 | — |
| D. Final | 1472–1520 | Foso de 3 tiles | — |
| | 1520–1920 | Plataforma + núcleo, mini foso, baliza en x=1840 | `goal` |

### Leyendas

| ID | Título | Texto | Teclado | Táctil | Gamepad |
| --- | --- | --- | --- | --- | --- |
| `move` | MOVERSE | Corre y recoge los fragmentos | `D / →` | `btn-right` | `D-PAD` |
| `jump` | SALTAR | Mantén para saltar más alto | `ESPACIO` | `btn-jump` | `A` |
| `doubleJump` | DOBLE SALTO | Pulsa saltar otra vez en el aire | `ESPACIO ×2` | dos `btn-jump` | `A ×2` |
| `checkpoint` | CHECKPOINT | Guarda tu reaparición; si caes, vuelves aquí | sprite | sprite | sprite |
| `goal` | BALIZA | Llega para completar el nivel | sprite | sprite | sprite |

### Datos técnicos

- `HintTrigger { id, x, width }` en píxeles.
- `FixedPiece`: `ground`, `platform`, `orb`, `core`, `checkpoint`, `beacon`, `wall`.
- `platform` usa `rise` sobre `GROUND_Y`; el resto usa `x` absoluto.
- Los suelos anchos se parten en tramos de máximo 20 tiles por la textura `plat-N`.
- Los hints se guardan en `BuiltLevel.hints` y se evalúan por `player.x`.

## 5. Tareas

### Grupo A — Modelo de datos

- [x] **A1 — Tipos de layout fijo y leyendas**
  - Archivos: `src/game/levels/types.ts`
  - Cambio: añadir `HintId`, `HintTrigger`, `FixedPiece`, `FixedLayout` y `fixed?` a `LevelDefinition`.
  - Criterio: compila sin enums ni `any`; los niveles existentes no cambian.

- [x] **A2 — Hints en el resultado del builder**
  - Archivos: `src/systems/LevelBuilder.ts`
  - Cambio: añadir `hints: HintTrigger[]` a `BuiltLevel`, vacío para niveles procedurales.
  - Criterio: 1-2/1-3/1-4 siguen compilando y no reciben hints.

### Grupo B — Constructor de niveles fijos

- [x] **B1 — Rama `buildFixed()`**
  - Archivos: `src/systems/LevelBuilder.ts`
  - Cambio: si existe `definition.fixed`, construir desde piezas fijas; si no, usar beats.
  - Criterio: la rama procedural queda intacta y la fija produce plataformas, orbes, checkpoints y baliza.

- [x] **B2 — Helpers reutilizables**
  - Archivos: `src/systems/LevelBuilder.ts`
  - Cambio: extraer `placeCheckpoint(x)`, `placeBeacon(x)`, `placeCore(x, y)` y el partido de suelos anchos.
  - Criterio: no se duplica la creación de objetos; los totales de orbes/núcleos se actualizan igual.

- [x] **B3 — Devolver hints y finishX**
  - Archivos: `src/systems/LevelBuilder.ts`
  - Cambio: devolver los disparadores y calcular `finishX` desde la última pieza.
  - Criterio: el nivel fijo termina en la baliza y `hints` contiene los 5 disparadores.

### Grupo C — Contenido del tutorial

- [x] **C1 — Suelos, fosos y orbes**
  - Archivos: `src/game/levels/district1.ts`
  - Cambio: sustituir los beats de 1-1 por el trazado de la tabla: 0–544, 576–960, 1040–1472, 1520–1920; fosos de 32/80/48 px; ~28 fragmentos; suelo extra a la izquierda del spawn.
  - Criterio: el foso de 80 px no se cruza con salto simple y sí con doble salto.

- [x] **C2 — Plataformas, núcleos, checkpoints y baliza**
  - Archivos: `src/game/levels/district1.ts`
  - Cambio: añadir 3 plataformas altas con núcleo, checkpoints en x=700 y x=1440, baliza en x=1840.
  - Criterio: cada núcleo está sobre una plataforma alcanzable; checkpoint y baliza apoyan en suelo.

- [x] **C3 — Leyendas y textos del nivel**
  - Archivos: `src/game/levels/district1.ts`
  - Cambio: definir los 5 `HintTrigger` en los rangos acordados; actualizar `tagline` y `parTimeSec=60`.
  - Criterio: los rangos no se solapan y el primero incluye el spawn.

- [x] **C4 — Auditoría estática de geometría**
  - Archivos: `docs/tutorial-nivel-1/PLAN.md`
  - Cambio: revisar coordenadas, alturas, alcance de salto y colisiones.
  - Criterio: ningún orbe dentro de una plataforma; todas las piezas alcanzables; sin huecos no intencionales.

### Grupo D — Disparadores en GameScene

- [x] **D1 — `hint` en `HudData`**
  - Archivos: `src/scenes/GameScene.ts`
  - Cambio: añadir `hint: HintId | null` y valor inicial `null`.
  - Criterio: el HUD compila y el resto de modos no se altera.

- [x] **D2 — Evaluar la leyenda activa**
  - Archivos: `src/scenes/GameScene.ts`
  - Cambio: en `updateCampaign()`, calcular el hint según `player.x` y los disparadores del nivel.
  - Criterio: aparece dentro del rango y desaparece al salir; sin asignaciones por frame.

- [x] **D3 — Limpiar hints por estado**
  - Archivos: `src/scenes/GameScene.ts`
  - Cambio: poner `hud.hint = null` al pausar, morir, respawnear y completar.
  - Criterio: el panel no se ve durante muerte, pausa ni resultados.

### Grupo E — Panel de leyendas

- [x] **E1 — Textos e iconos por control**
  - Archivos: `src/game/hints.ts`
  - Cambio: diccionario de copys y especificación de iconos para teclado, táctil y gamepad.
  - Criterio: los 5 `HintId` tienen entrada; sin textos duplicados en UIScene.

- [x] **E2 — Panel en UIScene**
  - Archivos: `src/scenes/UIScene.ts`
  - Cambio: contenedor inferior centrado, fondo oscuro, borde cian, título y descripción.
  - Criterio: no pisa los botones táctiles ni el HUD superior.

- [x] **E3 — Keycaps e iconos táctiles**
  - Archivos: `src/scenes/UIScene.ts`
  - Cambio: dibujar keycaps de texto y reutilizar `btn-right`/`btn-jump`; iconos de checkpoint/baliza con sus texturas.
  - Criterio: cada hint muestra su icono correcto sin texturas nuevas.

- [x] **E4 — Esquema de control dinámico**
  - Archivos: `src/scenes/UIScene.ts`
  - Cambio: teclado al pulsar una tecla, táctil al tocar un botón, gamepad al mover el mando; reconstruir el panel al cambiar.
  - Criterio: el icono cambia sin recargar la escena.

- [x] **E5 — Ciclo de vida**
  - Archivos: `src/scenes/UIScene.ts`
  - Cambio: limpiar listeners y tweens en `SHUTDOWN`.
  - Criterio: no quedan listeners tras salir de la partida.

### Grupo F — Gamepad

- [x] **F1 — Activar gamepad**
  - Archivos: `src/game/config.ts`
  - Cambio: `input.gamepad: true`.
  - Criterio: la API está verificada en Phaser 4.2.1 y no cambia teclado/táctil.

- [x] **F2 — Entrada de gamepad**
  - Archivos: `src/scenes/GameScene.ts`
  - Cambio: D-pad/stick izquierdo para mover, `A` para salto/doble, `X` para dash futuro y `Start` para pausa; detectar flanco de subida.
  - Criterio: un mando conectado mueve y salta; sin mando no hay errores.

- [x] **F3 — Leyendas de gamepad**
  - Archivos: `src/scenes/UIScene.ts`
  - Cambio: mostrar `D-PAD`, `A` y `A ×2` cuando el esquema activo sea gamepad.
  - Criterio: el hint se actualiza al usar el mando.

### Grupo G — Documentación y cierre

- [x] **G1 — Actualizar GDD**
  - Archivos: `GDD.md`
  - Cambio: 1-1 como tutorial fijo, excepción a la campaña híbrida, leyendas contextuales y gamepad.
  - Criterio: la tabla de niveles y las reglas coinciden con el código.

- [x] **G2 — Actualizar README**
  - Archivos: `README.md`
  - Cambio: tagline de 1-1 y tabla de controles con gamepad.
  - Criterio: el README describe el juego real.

- [x] **G3 — Build y revisión**
  - Archivos: —
  - Cambio: ejecutar `npm run build` y revisar el diff.
  - Criterio: build limpio, sin logs, sin restos y sin cambios fuera de alcance.

- [x] **G4 — Cierre del plan**
  - Archivos: `docs/tutorial-nivel-1/PLAN.md`
  - Cambio: marcar todo, rellenar el registro y pasar `status` a `done`.
  - Criterio: metadata y checklist coherentes con el trabajo real.

## 6. Verificación

- `npm run build`.
- Auditoría de alturas y distancias: salto simple ≈47 px de alto y ≈63 px de alcance;
  doble salto ≈83 px de alto y >100 px de alcance.
- Revisión de colisiones, rangos de hints y estados de UI.
- Prohibido abrir navegador, servidor o automatización.

## 7. Documentación

- `GDD.md`: tutorial fijo, leyendas y controles.
- `README.md`: nivel 1-1 y controles.

## 8. Riesgos y bloqueos

- El gamepad añade una API nueva: verificar en `node_modules` antes de usarla.
- Un panel inferior puede tapar al jugador si la cámara baja demasiado: revisar el layout.
- Cambiar 1-1 altera los récords existentes del nivel; el guardado conserva el resultado anterior.
- El tutorial no enseña señales, daño ni wall-jump: se introducen en 1-2 y 1-3.

## 9. Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
| --- | --- | --- | --- |
| 2026-12-10 | A1 | Hecho | `HintId`, `HintTrigger`, `FixedLayout` y `fixed?`; `beats` pasa a opcional. |
| 2026-12-10 | A2 | Hecho | `BuiltLevel.hints` vacío en niveles procedurales. |
| 2026-12-10 | B1 | Hecho | Rama `buildFixed()`; la procedural conserva su comportamiento. |
| 2026-12-10 | B2 | Hecho | Helpers `placeCheckpoint`, `placeBeacon`, `placeCore` y suelos partidos a 20 tiles. |
| 2026-12-10 | B3 | Hecho | `finishX` usa la longitud fija; `hints` expone los 5 disparadores. |
| 2026-12-10 | C1 | Hecho | Suelos 0–544, 576–960, 1040–1472 y 1520–1920; fosos de 32/80/48 px; 28 orbes. |
| 2026-12-10 | C2 | Hecho | 3 núcleos (1144/156, 1400/122, 1624/156), checkpoints 700 y 1440, baliza 1840. |
| 2026-12-10 | C3 | Hecho | Hints 0–520, 520–600, 600–780, 900–1060 y 1700–1920; tagline y par actualizados. |
| 2026-12-10 | C4 | Hecho | Auditoría estática: plataformas de 30/56/60/90 px de altura, todas alcanzables; sin orbes incrustados. |
| 2026-12-10 | D1 | Hecho | `hud.hint` inicializado a `null` en campaña y Carrera libre. |
| 2026-12-10 | D2 | Hecho | `updateHint()` recorre los disparadores según `player.x`, sin allocations por frame. |
| 2026-12-10 | D3 | Hecho | Hint limpiado al pausar, morir y completar. |
| 2026-12-10 | E1 | Hecho | `src/game/hints.ts` con copys e iconos por esquema. |
| 2026-12-10 | E2 | Hecho | Panel inferior 100–380 × 212–262, fuera de los botones táctiles. |
| 2026-12-10 | E3 | Hecho | Keycaps procedurales y texturas `btn-*`, `checkpoint` y `beacon`. |
| 2026-12-10 | E4 | Hecho | Esquema por tecla, botón táctil o flanco de mando; reconstrucción solo al cambiar. |
| 2026-12-10 | E5 | Hecho | Listener `keydown` retirado en `SHUTDOWN`. |
| 2026-12-10 | F1 | Hecho | `input.gamepad: true`; API verificada en Phaser 4.2.1. |
| 2026-12-10 | F2 | Hecho | D-pad/stick, `A`, `X` y `Start` (`buttons[9]`) con detección de flanco. |
| 2026-12-10 | F3 | Hecho | Iconos `D-PAD`, `A` y `A x2` al usar el mando. |
| 2026-12-10 | G1 | Hecho | GDD: controles, tutorial fijo, leyendas, estructura y fases. |
| 2026-12-10 | G2 | Hecho | README: controles, nivel 1-1, estructura y estado. |
| 2026-12-10 | G3 | Hecho | `npm run build` limpio; diff revisado y sin restos. |
| 2026-12-10 | G4 | Hecho | Plan cerrado con `status: done` y checklist completa. |

## 10. Aprobación

- [x] El usuario revisó el plan.
- [x] El alcance y las decisiones están cerrados.
- [x] Se actualizó la metadata a `approved`.
