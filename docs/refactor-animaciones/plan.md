---
feature: "refactor-animaciones"
title: "Refactor de animaciones: idle, coleccionables y fondo independiente"
status: done
version: 1
spec: spec.md
spec_version: 1
tasks: tasks.md
tasks_version: 1
created: "2026-12-10"
updated: "2026-12-10"
approved: "2026-12-10"
approved_by: "walker"
---

# Refactor de animaciones — Diseño y plan

> Cómo se cumple `spec.md` (REQ-01…REQ-09). Las tareas viven en `tasks.md`.

## 1. Resumen

Tres piezas: animación idle por frames en `Player`; colectibles como clases
`Orb`/`Core` que se pulsan y capturan a sí mismos; y un sistema `ParallaxBackground`
independiente de la escena, alimentado por una definición por escenario.

## 2. Decisiones

| Decisión | Elegida | Descartada | Motivo |
| --- | --- | --- | --- |
| Idle | Respirar + bufanda + parpadeo en frames de 12×20 | Bob clásico; flotación zero-g | El bob en suelo parece despegue; flotar contradice estar apoyado |
| Captura | Tween escala/alpha + anillo + burst actual | Shader/PostPipeline por sprite | Coste GPU y fallback Canvas; el tween cumple igual |
| Colectibles | Clases `Orb`/`Core` en `objects/collectibles/` | Helper `collectibleFx.ts` | Cada objeto animado tiene su documento, como `Player`/enemigos; la escena no conoce su interior visual |
| Fondo | Sistema + definición por escenario (`backgroundId`) | Helper fijo de noche del Distrito 1 | Reemplazable por escenario sin tocar escenas; hoy está duplicado en 4 |
| Fondo animado | Overlays transparentes sobre `bg-far`/`bg-near` | Tercera capa de edificios | Profundidad suficiente sin saturar ni gastar en móvil |

API verificada en la 4.2.1 instalada (antes de implementar, re-confirmar en `node_modules`):
`AnimationManager.create`, `AnimationFrame { key, frame, duration }`,
`Sprite.anims.play/stop`, `Factory.existing(gameObject, isStatic)`, `disableBody`.

## 3. Diseño

### 3.1 Idle (REQ-01)

- Texturas nuevas 12×20 en `textures.ts`: `player-idle-breathe` (cabeza/torso −1 px,
  bufanda con lag abajo) y `player-idle-blink` (ojo cerrado en color visor, bufanda alta).
  Pies y body (9×18, offset 1,2) intactos.
- Secuencia registrada una vez en `BootScene` tras `createTextures`, con guarda
  `anims.exists`: `[player-idle 950ms, player-idle-breathe 750ms, player-idle 950ms,
  player-idle-blink 130ms]`, `repeat: -1` (loop ≈2,78 s).
- `Player.updateTexture`: rama en suelo sin dirección → `anims.play('player-idle', true)`;
  correr/aire/pared y `die()`/`revive()` → `anims.stop()` antes de su `setTexture`
  (AnimationState sobrescribe la textura mientras suena).

### 3.2 Coleccionables (REQ-02, REQ-03, REQ-04)

`Orb` y `Core` extienden `Phaser.Physics.Arcade.Image` y se registran con
`scene.physics.add.existing(this, true)` (body estático, como el `staticImage` actual).
Cada uno encapsula:

- Pulso desde el constructor: tween de escala yoyo infinito (fragmento 1→1.15/700 ms;
  reliquia 1→1.12/950 ms), fase determinista `(round(x/16) % 8) * 90` ms. Solo escala:
  posición y body no se mueven. Tween guardado en campo privado.
- `collect()`: guardia `collected`, mata su pulso, `disableBody(false, false)` (deja de
  solapar sin ocultarse) y captura con tween propio (fragmento: escala 1.5, alpha 0,
  120 ms; reliquia: 1.7, 220 ms) + anillo `fx-ring` (textura nueva 28×28) tintado
  cian/púrpura, escala 0.5→2, alpha 0.6→0, depth 22. Se destruye al completar.

Los builders pasan de `physics.add.staticImage` a `new Orb/Core(scene, x, y)` sobre los
mismos grupos/posiciones. `GameScene` conserva guardia, burst, audio, contador y cadena,
y delega lo visual en `collect()`; el contador sube al instante de la captura.

### 3.3 Fondo parallax (REQ-05, REQ-06)

- Texturas overlay nuevas en `textures.ts` (480×270, semillas fijas): `bg-stars-a/b`,
  `bg-halo` (centrada en la luna (398,48) de `bg-far`), `bg-beacons-a/b` y `bg-rain`
  (gotas diagonales con copia envuelta en bordes). `bg-beacons-*` se genera en la
  **misma pasada** semilla 7777 que `bg-near`, guardando puntas de antena sin consumir
  `randCity()` extra; puntas de borde duplicadas en `x ± 480`.
- `src/game/backgrounds.ts`: registro de definiciones. `district1-night` declara capas
  `{ texture, parallaxX, parallaxY, depth, alpha, pulseAlpha?, velocity? }`:
  halo (-21, pulso 0.25↔0.45/2400 ms), far (-20), estrellas A/B (-19, contrafase),
  near (-10), balizas A/B (-9, contrafase), lluvia (-5, velocidad 0.06/0.28 px·ms⁻¹).
  Factores: far/estrellas/halo 0.12/0.05; near/balizas 0.32/0.12; lluvia 0.45/0.20.
- `src/systems/ParallaxBackground.ts`: constructor `(scene, definition, { nearAlpha })`
  crea los TileSprites `scrollFactor 0` desde la definición, lanza los `pulseAlpha` y
  expone `setScroll(scrollX, scrollY)`, `drift(delta, rates)` y `advanceAmbient(delta)`.
- `LevelDefinition` gana `backgroundId: string`; los 4 niveles del Distrito 1 usan
  `'district1-night'`. Menú, selección, resultados y Carrera libre usan esa definición.
  El alpha de la capa cercana sigue por escena (0.82/0.8/0.72/0.66 como hoy, con sus
  `shade` intactos). `UIScene` no cambia.

## 4. Impacto

- Código: `textures.ts`, `BootScene.ts`, `Player.ts`, nuevos `objects/collectibles/*`,
  `LevelBuilder.ts`, `LevelGenerator.ts`, `GameScene.ts`, nuevos `game/backgrounds.ts` y
  `systems/ParallaxBackground.ts`, `levels/types.ts`, `district1.ts`, Menu/Select/Results.
- Datos/guardado: ninguno.
- Documentación: `GDD.md`, `README.md` (REQ-09).

## 5. Verificación

| REQ | Método |
| --- | --- |
| REQ-01 | `npm run build`; grep: un solo `anims.create`, `stop()` antes de cada `setTexture` no-idle |
| REQ-02–04 | Build; grep sin `collectibleFx.ts`; `collect()` con guardia visible en cada clase |
| REQ-05–06 | Build; grep sin claves `bg-*` ni factores numéricos en escenas; factores solo en la definición |
| REQ-07–08 | Build; diff: posiciones, conteos, hitboxes y layout `bg-near` intactos; sin shaders, dependencias ni `Math.random` nuevo |

## 6. Riesgos

- AnimationState pisa `setTexture` si el idle sigue sonando al correr/morir → `stop()` previo (tarea A3).
- Doble recogida durante el tween de captura → guardia + body desactivado dentro de `collect()`.
- `randCity()` extra al generar balizas desalinea edificios → una sola pasada (tarea C1).
- Acoplamiento accidental del fondo en escenas → criterio grep en C4/C5 y §5.
- Lluvia sobre UI: depth -5 bajo los `shade` (0) y alpha 0.35; no compite con telegraphs.

## 7. Aprobación

- [x] El usuario revisó `spec.md`, este plan y `tasks.md`.
- [x] Alcance y decisiones cerrados; versiones fijadas en la metadata.
- [x] Solo entonces: `status: approved`, `approved`, `approved_by`, `updated`.
