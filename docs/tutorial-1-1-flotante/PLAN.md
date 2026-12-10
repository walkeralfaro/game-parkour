---
title: "Tutorial flotante y salto de pared en 1-1"
feature: "tutorial-1-1-flotante"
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
  - ui
  - wall-jump
  - level-builder
related:
  - AGENTS.md
  - GDD.md
  - README.md
  - docs/tutorial-nivel-1/PLAN.md
---

# Tutorial flotante y salto de pared en 1-1

## 1. Contexto y objetivo

El tutorial actual de 1-1 usa un panel inferior con caja, separado visualmente del
nivel, y no explica los fragmentos ni los núcleos. Tampoco enseña el salto de
pared, aunque el jugador ya puede hacerlo. Se quiere que las leyendas floten
sobre los objetos que explican, sin caja y con transparencia, y que el nivel sea
más didáctico e interesante: leyenda de fragmentos y núcleos, un tramo de salto
de pared y una ruta opcional de maestría. La validación seguirá siendo estática
(tipos, build y auditoría de geometría), sin navegador.

## 2. Alcance

### Dentro

- Leyendas ancladas al mundo, sin caja, con icono y texto flotante.
- Leyenda de fragmentos y de núcleos.
- Enseñanza del salto de pared con una pared flotante y una plataforma opcional.
- Nivel 1-1 más largo y variado: nuevos fosos, arcos de orbes, tres checkpoints.
- Ajustes de `HudData`, `HintTrigger`, `hints.ts`, `UIScene` y `LevelBuilder`.
- Documentación actualizada.

### Fuera

- Cambiar movimiento, física, daño, enemigos o guardado.
- Añadir enemigos a 1-1.
- Rediseñar 1-2, 1-3, 1-4 o la Carrera libre.
- Sustituir el sistema de pistas por diálogos o cinemáticas.
- Pruebas en navegador, capturas o automatización.

## 3. Decisiones y supuestos

| Decisión | Valor propuesto | Motivo |
| --- | --- | --- |
| Leyendas fuera de caja | Texto e icono flotantes, sin fondo ni borde | Lo pide el usuario; se integran en el nivel. |
| Capa de las leyendas | `UIScene`, posicionada con el scroll de la cámara | Mantiene la regla de que el juego no dibuja HUD. |
| Anclaje | Cada pista tiene `anchorX`/`anchorY` en el mundo | Flota sobre el objeto, no en una franja fija. |
| Fragmentos y núcleos | Pistas nuevas `orb` y `core` | El usuario pide una leyenda para ambos. |
| Salto de pared | Se enseña en una ruta opcional con caída segura | Es didáctico sin bloquear el avance. |
| 1-3 | Sigue siendo el nivel de wall-jump bajo presión | 1-1 enseña; 1-3 examina. |
| Checkpoints | 3 en 1-1 | Nivel más largo y reintentos cómodos. |
| Validación | `npm run build` y auditoría estática | `AGENTS.md` prohíbe el navegador. |

## 4. Diseño

### 4.1 Trazado propuesto

`GROUND_Y = 232`, `TILE = 16`, longitud total: **2240 px**.

| Tramo | X | Contenido | Leyendas |
| --- | ---: | --- | --- |
| A. Moverse | 0–480 | Suelo, 8 orbes en línea | `move`, `orb` |
| B. Saltar | 480–512 | Foso de 32 px | `jump` |
| | 512–880 | Suelo, checkpoint en 640 | `checkpoint` |
| C. Doble salto | 880–960 | Foso de 80 px | `doubleJump` |
| | 960–1360 | Plataforma + núcleo, escalera + núcleo, checkpoint en 1320 | `core` |
| D. Pared | 1360–1760 | Pared flotante, plataforma + núcleo, checkpoint en 1720 | `wallJump` |
| E. Final | 1760–1808 | Foso de 48 px | — |
| | 1808–2240 | Arco de orbes, baliza en 2160 | `goal` |

- **Orbes:** ~34 en total: línea inicial, arcos sobre los fosos, ruta de la
  escalera y remate antes de la baliza.
- **Núcleos:** 3, todos en rutas opcionales.
- **Checkpoints:** 640, 1320 y 1720.
- **Par:** 75 s.

### 4.2 Tramo de salto de pared

- Pared flotante en `x=1480`, `rise=40`: ocupa `y=144–192`, deja 40 px libres
  sobre el suelo para poder pasar por debajo.
- Plataforma en `x=1504`, `rise=88`, 3 tiles: superficie en `y=144`, 8 px a la
  derecha de la pared.
- Núcleo en `(1528, 124)`.
- El doble salto alcanza ~82 px y no llega a la plataforma de 88 px. El salto de
  pared añade ~44 px y permite entrar desde el aire, deslizarse y saltar.
- El salto de pared empuja siempre hacia fuera de la pared. La ruta verificada
  cruza bajo la pared y salta pegado a su cara derecha para aterrizar en la
  plataforma; la pista lo indica con «Cruza, salta pegado y repite salto».
- Si el jugador falla, cae al suelo safe y puede reintentar sin morir.
- La ruta principal sigue por el suelo, por debajo de la pared; el núcleo es
  opcional.

### 4.3 Leyendas flotantes

Sin caja, sin borde y sin panel inferior. Cada leyenda es un bloque transparente
con icono, título y una línea breve, anclado a un punto del mundo.

| ID | Disparador X | Ancla | Título | Texto | Color |
| --- | ---: | --- | --- | --- | --- |
| `move` | 0–240 | 140, 186 | MOVERSE | Corre y explora la azotea | cian |
| `orb` | 240–440 | 340, 184 | FRAGMENTOS | Recógelos para subir el rango | ámbar |
| `jump` | 440–560 | 496, 174 | SALTAR | Pulsa salto para cruzar el hueco | cian |
| `checkpoint` | 560–720 | 640, 168 | CHECKPOINT | Actívalo para reaparecer aquí | ámbar |
| `doubleJump` | 800–980 | 920, 164 | DOBLE SALTO | Vuelve a pulsar salto en el aire | cian |
| `core` | 980–1140 | 1064, 140 | NÚCLEO | Ruta opcional de maestría | púrpura |
| `wallJump` | 1360–1620 | 1408, 132 | SALTO DE PARED | Cruza, salta pegado y repite salto | púrpura |
| `goal` | 2020–2240 | 2160, 164 | BALIZA | Llega para completar el nivel | cian |

- Los rangos no se solapan.
- El bloque se dibuja encima del ancla, con el borde inferior a ~8 px del punto.
- Icono según el control activo; `wallJump` usa un icono compuesto pared + salto.
- Alpha ~0.92, texto con stroke fino para legibilidad, balanceo suave de ±2 px.
- La posición se recalcula cada frame con `camera.scrollX/scrollY` de `GameScene`.
- Se oculta al pausar, morir, completar o salir del rango.
- La ancla de `wallJump` se desplaza a `1408, 132` para que la leyenda no tape el
  núcleo de la plataforma; la auditoría de pantalla confirma que queda visible.
- El bloque se limita al área útil: nunca sube por debajo del HUD ni sale de los
  laterales.

## 5. Tareas

### Grupo A — Modelo de datos

- [x] **A1 — Anclas de pista y pared con altura**
  - Archivos: `src/game/levels/types.ts`
  - Cambio: añadir `orb`, `core` y `wallJump` a `HintId`; añadir `anchorX` y `anchorY` a `HintTrigger`; añadir `rise?` a la pieza `wall`.
  - Criterio: compila sin enums ni `any`; los niveles existentes no cambian.

- [x] **A2 — Builder para paredes elevadas y anclas**
  - Archivos: `src/systems/LevelBuilder.ts`
  - Cambio: pasar `rise` a `addWall` y conservar `anchorX/anchorY` en `BuiltLevel.hints`; la rama procedural sigue intacta.
  - Criterio: 1-2/1-3/1-4 compilan y no reciben anclas nuevas.

### Grupo B — Contenido del nivel

- [x] **B1 — Nuevo trazado de 2240 px**
  - Archivos: `src/game/levels/district1.ts`
  - Cambio: suelos 0–480, 512–880, 960–1360, 1360–1760 y 1808–2240; fosos de 32/80/48; pared flotante y plataforma de salto de pared; 3 núcleos; 3 checkpoints; baliza en 2160; ~34 orbes; `parTimeSec=75`.
  - Criterio: la ruta principal se completa sin usar el salto de pared; el núcleo de pared exige el salto de pared.

- [x] **B2 — Pistas con anclas**
  - Archivos: `src/game/levels/district1.ts`
  - Cambio: definir las 8 pistas de la tabla con sus rangos y anclas; ajustar `tagline`.
  - Criterio: rangos sin solapes; la primera pista incluye el spawn; las anclas quedan dentro de pantalla al activarse.

### Grupo C — Estado de la pista

- [x] **C1 — Anclas en `HudData`**
  - Archivos: `src/scenes/GameScene.ts`
  - Cambio: añadir `hintX` y `hintY`; inicializarlos en ambos modos; copiar el ancla activa en `updateHint`; limpiarlos al pausar, morir y completar.
  - Criterio: `hud.hint` y sus coordenadas cambian juntos; sin asignaciones por frame.

### Grupo D — Presentación flotante

- [x] **D1 — Copys e iconos de fragmentos, núcleos y pared**
  - Archivos: `src/game/hints.ts`
  - Cambio: añadir entradas para `orb`, `core` y `wallJump`; soportar un icono compuesto pared + salto.
  - Criterio: los 8 `HintId` tienen copia e icono para teclado, táctil y gamepad.

- [x] **D2 — Bloque flotante sin caja**
  - Archivos: `src/scenes/UIScene.ts`
  - Cambio: sustituir el panel inferior por un bloque transparente con icono, título y texto; posicionarlo con el scroll de `GameScene`; balanceo suave y fade; ocultarlo cuando no haya pista.
  - Criterio: no hay rectángulo de fondo; las leyendas flotan sobre sus objetos y no tapan HUD ni botones táctiles.

- [x] **D3 — Cambio de control y ciclo de vida**
  - Archivos: `src/scenes/UIScene.ts`
  - Cambio: reconstruir el icono al cambiar entre teclado, táctil y gamepad; limpiar listeners y tweens en `SHUTDOWN`.
  - Criterio: el icono cambia sin recargar; no quedan listeners tras salir.

### Grupo E — Documentación y cierre

- [x] **E1 — Actualizar GDD**
  - Archivos: `GDD.md`
  - Cambio: 1-1 enseña salto de pared en ruta opcional; 1-3 sigue siendo el examen; leyendas flotantes; 3 checkpoints; par 75.
  - Criterio: tabla de niveles, UI y curva de dificultad coinciden con el código.

- [x] **E2 — Actualizar README**
  - Archivos: `README.md`
  - Cambio: describir las leyendas flotantes, fragmentos/núcleos y el tramo de pared.
  - Criterio: el README describe el nivel real.

- [x] **E3 — Build y auditoría estática**
  - Archivos: `docs/tutorial-1-1-flotante/PLAN.md`
  - Cambio: ejecutar `npm run build`; auditar fosos, alturas, alcance de salto, salto de pared, orbes/núcleos incrustados, rangos y anclas visibles.
  - Criterio: build limpio; 34 orbes y 3 núcleos alcanzables; pared de 40 px de elevación y plataforma de 88 px; ninguna ancla bajo el HUD.

- [x] **E4 — Cierre del plan**
  - Archivos: `docs/tutorial-1-1-flotante/PLAN.md`
  - Cambio: marcar tareas, rellenar el registro y pasar `status` a `done`.
  - Criterio: metadata y checklist coherentes con el trabajo real.

## 6. Verificación

- `npm run build`.
- Auditoría de geometría: fosos de 32/80/48; suelo bajo la pared; plataforma de
  pared a 88 px; doble salto máximo ~82 px; salto de pared ~44 px adicionales.
- Comprobar que la ruta principal no depende del salto de pared y que el núcleo
  de pared sí.
- Comprobar que ningún orbe o núcleo queda dentro de una plataforma o pared.
- Comprobar rangos de pista sin solapes y anclas dentro de 480×270 al activarse.
- Prohibido abrir navegador, servidor o automatización.

## 7. Documentación

- `GDD.md`: tutorial, salto de pared, leyendas flotantes y tabla de 1-1.
- `README.md`: foco de 1-1, fragmentos/núcleos y controles.
- `docs/tutorial-nivel-1/PLAN.md`: se conserva como historial de la primera versión.

## 8. Riesgos y bloqueos

- La pared flotante puede leerse como un error visual; se puede añadir un soporte
  neón decorativo sin bloquear el paso.
- Las anclas altas pueden acercarse al HUD; la auditoría ajusta `anchorY` si hace
  falta.
- El salto de pared combina doble salto y pared; si la plataforma queda
  inalcanzable, se baja `rise` o se acerca la plataforma a la pared.
- Cambiar la longitud de 1-1 invalida comparaciones con récords antiguos, pero el
  guardado conserva los resultados existentes.
- Enseñar salto de pared en 1-1 contradice la nota previa del GDD que lo asignaba
  solo a 1-3; se actualiza la documentación en el mismo cambio.

## 9. Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
| --- | --- | --- | --- |
| 2026-12-10 | A1 | Hecho | `HintId` con `orb`, `core` y `wallJump`; `HintTrigger` con `anchorX/anchorY`; `wall.rise?`. |
| 2026-12-10 | A2 | Hecho | `addWall(x, rise)` y `hints` con anclas; la rama procedural no cambia. |
| 2026-12-10 | B1 | Hecho | Trazado de 2240 px, fosos 32/80/48, 34 orbes, 3 núcleos, 3 checkpoints, baliza 2160 y par 75; la ruta principal no necesita wall-jump y el núcleo se alcanza desde la cara derecha. |
| 2026-12-10 | B2 | Hecho | 8 pistas con rangos sin solapes; `wallJump` anclada en 1408,132 para no tapar el núcleo. |
| 2026-12-10 | C1 | Hecho | `hintX/hintY` en `HudData`; `updateHint` copia el ancla y `clearHint()` limpia pausa, muerte y meta. |
| 2026-12-10 | D1 | Hecho | Copys e iconos de `orb`, `core` y `wallJump`, con icono compuesto pared + salto; copy final «Cruza, salta pegado y repite salto». |
| 2026-12-10 | D2 | Hecho | Bloque flotante sin caja, anclado al mundo, con fade, balanceo y límites de pantalla. |
| 2026-12-10 | D3 | Hecho | Icono reconstruido al cambiar de esquema; tween y listener retirados en `SHUTDOWN`. |
| 2026-12-10 | E1 | Hecho | GDD: 1-1 con 3 checkpoints, par 75, salto de pared opcional, fragmentos/núcleos y leyendas flotantes. |
| 2026-12-10 | E2 | Hecho | README: foco de 1-1, leyendas flotantes y tramo de pared. |
| 2026-12-10 | E3 | Hecho | `npm run build` limpio; auditoría: 34 orbes, 3 núcleos, fosos 32/80/48, 0 incrustados, anclas visibles y simulación de wall-jump que aterriza en la plataforma. |
| 2026-12-10 | E4 | Hecho | Checklist completa y plan cerrado con `status: done`. |

## 10. Aprobación

- [x] El usuario revisó el plan.
- [x] El alcance y las decisiones están cerrados.
- [x] Se actualizó la metadata a `approved`.
