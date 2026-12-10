---
feature: "refactor-resolucion-gravedad-runner"
title: "Resolución, gravedad y rediseño del runner"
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

# Resolución, gravedad y rediseño del runner — Diseño y plan

> Cómo se cumple `spec.md` (REQ-01…REQ-07). Las tareas viven en `tasks.md`.

## 1. Resumen

Un solo centrador (Phaser), zoom de pantalla y gravedad gobernados desde el Lab con
previsualización y restauración al cerrar, gravedad base 1150 con velocidades de
salto reescaladas para conservar alturas, y rediseño completo del sprite del runner
manteniendo claves, lienzo y body.

## 2. Decisiones

| Decisión | Elegida | Descartada | Motivo |
| --- | --- | --- | --- |
| Resolución | Zoom de pantalla (AUTO/FIT + 2x/3x/4x) sobre 480×270 lógicos | Viewport lógico 640×360/960×540 | Cambiar el mundo obliga a rehacer HUD/fondos/cámara y empequeñece al jugador |
| Centrado | Solo Phaser (`autoCenter CENTER_BOTH`); quitar el flex de `#game` | Solo CSS sin autoCenter | El fuente de `ScaleManager.updateCenter` sobrescribe los márgenes del CSS: dos dueños se pisan |
| Gravedad base | 1150 px/s² global + slider Lab 600–1800 | Solo Lab; slider global de sesión | Pedido explícito; fuera del Lab manda el valor por defecto |
| Alturas de salto | Reescalar velocidades ×√(1150/1500): 378→330, 324→283 | Bajar gravedad a secas | A secas el salto sube a ≈62 px y descalibra huecos/techos del GDD §8.1 |
| Runner | Exo-bot corredor (cuchillas, núcleo, alerones, cinta de energía) | Drone bípedo; mensajero con registro | Máxima lectura de “correr” a 12×20 sin parecer persona |
| Ajustes del Lab | Previsualizar resolución/gravedad al instante; cerrar restaura, aplicar conserva | Aplicar solo al reiniciar | El Lab es para iterar rápido; el snapshot evita sorpresas al cerrar sin aplicar |

API verificada en la 4.2.1 instalada: `ScaleManager.setZoom/setMaxZoom`,
`scaleMode` mutable y `updateCenter` escribiendo márgenes
(`src/scale/ScaleManager.js:1210-1244`), `physics.world.gravity` como `Vector2`
(`src/physics/arcade/World.js:121`), `TileSprite` y HUD no dependen del zoom
(coordenadas lógicas constantes).

## 3. Diseño

### 3.1 Centrado único (REQ-01)

- `src/style.css`: `#game` deja de centrar con flex (`align-items`/`justify-content`
  fuera); conserva `width/height: 100%`. El canvas se apoya arriba a la izquierda y
  Phaser lo centra con márgenes.
- `src/game/config.ts`: se mantiene `autoCenter: Phaser.Scale.CENTER_BOTH` como
  único mecanismo. Nada más escribe márgenes del canvas.

### 3.2 Resolución en el Lab (REQ-02)

- `testSettings.displayZoom: 'auto' | 2 | 3 | 4`, defecto `'auto'`.
- `GameScene.applyDisplayZoom(zoom)` (público, lo llama el menú):
  - `'auto'`: `scale.scaleMode = Phaser.Scale.FIT`, `scale.setZoom(1)`.
  - `2|3|4`: `scale.scaleMode = Phaser.Scale.NONE`,
    `scale.setZoom(min(zoom, max(1, scale.getMaxZoom())))` para no recortar nunca
    más allá del padre. Después `scale.refresh()`.
- `GameScene` guarda un snapshot `{ gravityY, displayZoom }` al abrir el menú
  (`toggleTestMenu`); al cerrar sin aplicar restaura ambos (gravedad del mundo y
  zoom); `applyTestSettings` conserva lo previsualizado y reinicia el test.
- En el menú, la fila `RESOLUCIÓN: AUTO|2X|3X|4X` cicla y aplica la previsualización
  al momento. La lógica interna no cambia: `GAME_WIDTH/HEIGHT` siguen 480×270.

### 3.3 Gravedad (REQ-03, REQ-04, REQ-06)

- Constantes únicas en un módulo nuevo `src/game/gravity.ts`:
  `DEFAULT_GRAVITY_Y = 1150`, `MIN_GRAVITY_Y = 600`, `MAX_GRAVITY_Y = 1800`,
  `GRAVITY_STEP = 25`. `config.ts` las referencia en vez del literal 1500.
- `testSettings.gravityY` por defecto `DEFAULT_GRAVITY_Y`. Al crear `GameScene`:
  `physics.world.gravity.y = mode === 'test' ? testSettings.gravityY : DEFAULT_GRAVITY_Y`.
- Velocidades de salto del runner reescaladas para conservar alturas:
  simple 330 px/s (≈47 px), doble 283 px/s (≈35 px) con `h = v²/(2·1150)`.
  El wall-jump reutiliza `jumpSpeed`, sin cambio adicional. El empuje del jetpack
  (−185 px/s) no se toca.
- Slider en `TestMenuScene`: pista (x 140–340, y según maqueta) y asa arrastrable
  (`setInteractive`, `pointerdown/move` con `pointer.isDown`). Mapeo lineal
  600–1800 con snap de 25; etiqueta `GRAVEDAD: 1150`. Al arrastrar: actualiza
  `testSettings.gravityY` y `game.setTestGravity(v)` (escribe
  `physics.world.gravity.y`). Maqueta compactada a filas de 16–18 px para que
  resolución y slider convivan con chunks y botones.

### 3.4 Rediseño del runner (REQ-05)

Mismo lienzo 12×20, mismas claves (`player-idle*`, `player-run-*`, `player-jump`,
`player-wall`) y mismas animaciones registradas; solo cambia `drawRunner` y se
añaden dos colores (grafito y núcleo) a `COLORS` si hacen falta. Paleta: conserva
el naranja/armado principal (`#ff9f1c/#ffd479/#b8641a`) sobre grafito `#2b3245`.

Silueta (orientada a la derecha; el flip la invierte):

| Zona | Dibujo |
| --- | --- |
| Cabeza | Cúpula ancha (3,1,7,5) con visor único: banda oscura (4,3,5,2) y un píxel-ojo cian. Antena corta con punta luminosa en (2,0). Sin cara ni pelo. |
| Torso | Placa trapezoidal (3,6,7,7) inclinada hacia delante; núcleo rombo cian en el pecho (6,9). Sin brazos humanos: dos estabilizadores segmentados cortos desde los hombros, con pinzas en la punta. |
| Espalda | Alerón de velocidad en la espalda alta (0–2, 5–7) y cinta de energía segmentada saliendo hacia atrás (sustituye a la bufanda), ondulada por pose. |
| Piernas | Bisagras digitígradas: fémur corto, “rodilla” inversa y espinilla larga terminada en **cuchilla** curvada hacia delante (sin zapatos). |
| Pose correr | Piernas en tijera con cuchillas opuestas, estabilizadores balanceados, cinta estirada hacia atrás, cúpula inclinada 1 px. |
| Pose saltar | Piernas replegadas atrás con cuchillas hacia arriba, estabilizadores abiertos. |
| Pose pared | Cuchilla frontal apoyada, estabilizador delantero en pinza contra la pared. |
| Idle/respirar/parpadear | Núcleo “respira” (brillo alterno), cinta baja/sube 1 px, el píxel-ojo se apaga en el frame de parpadeo. |

### 3.5 Orden de lectura

El exo-bot mantiene naranja principal (máxima legibilidad) y el cian solo en
visor/núcleo: enemigo sigue en magenta/rojo, colectibles ámbar/cian.

## 4. Impacto

- Código: `src/style.css`, `src/game/config.ts`, nuevo `src/game/gravity.ts`,
  `src/game/testSettings.ts`, `src/scenes/GameScene.ts`, `src/scenes/TestMenuScene.ts`,
  `src/game/textures.ts` (solo `drawRunner`/`COLORS`), `src/objects/players/Player.ts`
  (velocidades de salto).
- Datos/guardado: ninguno (los ajustes del Lab son de sesión).
- Documentación: `GDD.md` (controles, §5.7/§5.8, métricas §8.1, estructura) y `README.md`.

## 5. Verificación

| REQ | Método |
| --- | --- |
| REQ-01 | grep: sin `align-items/justify-content` en `#game`; `autoCenter` solo en config |
| REQ-02 | Build; grep de `applyDisplayZoom` con clamp `getMaxZoom`; `GAME_WIDTH` sigue 480 |
| REQ-03, REQ-06 | Build; cálculo estático de alturas con 1150 y las nuevas velocidades |
| REQ-04 | Build; mapeo del slider visible en código (rango 600–1800, snap 25, escritura a `world.gravity.y`) |
| REQ-05 | Build; grep de claves `player-*` intactas; el diff de `drawRunner` no toca otras texturas |
| REQ-07 | Diff de `GDD.md`/`README.md` coherente con el código |

## 6. Riesgos

- **Zoom NONE en ventanas pequeñas:** el clamp a `getMaxZoom()` evita recorte, pero
  el 4x puede quedar en 1x efectivo; la etiqueta muestra el zoom pedido, no el
  efectivo (aceptable en el Lab).
- **Resize con zoom activo:** en modo NONE el ScaleManager no reajusta el tamaño al
  cambiar la ventana; `refresh()` al aplicar y el `updateCenter` mantienen el
  centrado, pero un resize grande puede descentrar hasta el siguiente ajuste.
- **Gravedad ≠ 1150 en Lab:** valores extremos rompen las métricas (a 600 se vuela,
  a 1800 apenas se salta); es intencionado en el Lab, pero la campaña vuelve siempre
  a 1150 al crear la escena.
- **Doble centrador residual:** cualquier otro CSS que toque márgenes del canvas
  reintroduciría el descentrado; queda una sola fuente.
- **Legibilidad del rediseño a 12×20:** la silueta debe leerse en movimiento; si el
  núcleo/visor se confunde con colectibles, se ajusta en la pose (tarea C1).

## 7. Aprobación

- [x] El usuario revisó `spec.md`, este plan y `tasks.md`.
- [x] Alcance y decisiones cerrados; versiones fijadas en la metadata.
- [x] Solo entonces: `status: approved`, `approved`, `approved_by`, `updated`.
