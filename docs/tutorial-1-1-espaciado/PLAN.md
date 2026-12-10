---
title: "Espaciado mínimo y leyendas sin cajas en 1-1"
feature: "tutorial-1-1-espaciado"
status: done
version: 1
created: "2026-12-10"
updated: "2026-12-10"
approved: "2026-12-10"
approved_by: "user"
owner: "opencode"
tags:
  - tutorial
  - nivel-1
  - espaciado
  - ui
  - leyendas
related:
  - AGENTS.md
  - GDD.md
  - README.md
  - docs/tutorial-1-1-flotante/PLAN.md
---

# Espaciado mínimo y leyendas sin cajas en 1-1

## 1. Contexto y objetivo

En 1-1 hay fragmentos y núcleos demasiado juntos: la escalera de plataformas tiene
huecos de solo 16 px, hay orbes a 12 px entre sí y núcleos a menos de 30 px de un
fragmento. Además, las leyendas flotantes dibujan un rectángulo alrededor de cada
tecla, el icono toca el título y los iconos táctiles llevan su propia caja de botón.

Se quiere un nivel más limpio y legible:

- distancia mínima entre fragmentos, entre fragmento y núcleo y entre núcleos;
- distancia mínima entre plataformas, con huecos de 32 px en la escalera;
- leyendas sin ninguna caja alrededor de teclas, iconos o texto;
- separación clara entre icono, título y descripción.

La validación será estática: tipos, build, auditoría de distancias y revisión del
código de UI. Sin navegador.

## 2. Alcance

### Dentro

- Reubicar los 34 fragmentos y los 3 núcleos de 1-1 con distancias mínimas.
- Reajustar la escalera de plataformas a huecos de 32 px.
- Alejar la plataforma del salto de pared 32 px de la pared.
- Mover el segundo checkpoint para dejar aire tras la escalera.
- Eliminar el fondo rectangular de las teclas de las leyendas.
- Añadir iconos de flecha sin caja para las leyendas táctiles.
- Aumentar la separación vertical icono/título/descripción.
- Auditar distancias, anclas y encaje en pantalla.
- Actualizar `GDD.md` y `README.md`.

### Fuera

- Cambiar movimiento, física, daño, enemigos, guardado o reglas de checkpoints.
- Cambiar el número de fragmentos (34) o de núcleos (3).
- Cambiar la longitud (2240 px), los suelos, los fosos, el par ni la baliza.
- Rediseñar 1-2, 1-3, 1-4 o la Carrera libre.
- Cambiar los textos de las leyendas.
- Tocar los botones táctiles de juego (`btn-left`, `btn-right`, `btn-jump`).
- Añadir dependencias, tests E2E o automatización de navegador.

## 3. Decisiones y supuestos

| Decisión | Valor propuesto | Motivo |
| --- | --- | --- |
| Fragmento–fragmento | **48 px** centro a centro | Evita racimos y conserva las líneas de orbes. |
| Fragmento–núcleo | **72 px** centro a centro | Los núcleos dejan de estar pegados a los fragmentos. |
| Núcleo–núcleo | **160 px** centro a centro | Cada núcleo tiene su propio espacio. |
| Plataforma–plataforma | **32 px** de borde a borde | La escalera pasa de 16 a 32 px; saltos algo más justos. |
| Pared–plataforma | También **32 px** | La plataforma del wall-jump deja de estar a 8 px de la pared. |
| Teclas de leyenda | Sin rectángulo; solo texto | Lo pide el usuario. |
| Iconos táctiles de leyenda | Texturas nuevas sin fondo de botón | Los `btn-*` de juego conservan su caja. |
| Reparto vertical | Icono `-44`, título `-22`, texto `-8`; `HINT_HEIGHT=52` | Deja 6 px entre icono y título y 7 px entre título y texto. |
| Validación | Script temporal de auditoría + `npm run build` | `AGENTS.md` prohíbe el navegador. |

Supuestos:

- Las distancias R1–R3 se miden centro a centro; R4, de borde a borde.
- El muro del salto de pared cuenta como plataforma para R4.
- El rango del fragmento puede usar el total del nivel sin tocar el guardado.

## 4. Diseño

### 4.1 Reglas de espaciado

- **R1:** dos fragmentos no pueden estar a menos de **48 px**.
- **R2:** un fragmento y un núcleo no pueden estar a menos de **72 px**.
- **R3:** dos núcleos no pueden estar a menos de **160 px**.
- **R4:** dos plataformas (incluida la pared) no pueden estar a menos de **32 px**
  de borde a borde.

### 4.2 Geometría de 1-1

Se mantienen longitud, suelos, fosos, par y baliza:

- Suelos: 0–480, 512–880, 960–1360, 1360–1760 y 1808–2240.
- Fosos: 32, 80 y 48 px.
- Checkpoints: **640**, **1340** (antes 1320) y **1720**.
- Baliza: **2160**. Par: **75 s**.

**Plataformas**

| Plataforma | X | Rise | Tiles | Cima | Nota |
| --- | ---: | ---: | ---: | ---: | --- |
| Núcleo accesible | 1040 | 40 | 3 | 192 | Se mantiene |
| Peldaño 1 | 1152 | 32 | 2 | 200 | Hueco de 32 px |
| Peldaño 2 | 1216 | 56 | 2 | 176 | Hueco de 32 px |
| Peldaño 3 | 1280 | 80 | 2 | 152 | Hueco de 32 px; núcleo |
| Plataforma de pared | 1528 | 88 | 3 | 144 | A 32 px de la pared |

**Pared:** `x=1480`, `rise=40` (cuerpo 144–192).

**Núcleos (3)**

- `(1064, 172)` sobre la plataforma de 192.
- `(1296, 140)` sobre el peldaño de 152.
- `(1552, 124)` sobre la plataforma de pared; sigue necesitando wall-jump.

**Fragmentos (34)**

| Tramo | X | Y | N |
| --- | --- | ---: | ---: |
| Inicio | 72, 120, 168, 216, 264, 312, 360, 408 | 212 | 8 |
| Foso 1 | 496 | 190 | 1 |
| Tras foso 1 | 540, 588, 700, 748, 796, 844 | 212 | 6 |
| Foso 2 | 920 | 184 | 1 |
| Tras foso 2 | 984 | 212 | 1 |
| Antes de la escalera | 1128 | 212 | 1 |
| Peldaño 1 | 1176 | 192 | 1 |
| Peldaño 2 | 1224 | 168 | 1 |
| Tramo de pared | 1388, 1440, 1488, 1536, 1584, 1632, 1680 | 212 | 7 |
| Foso 3 | 1784 | 190 | 1 |
| Final | 1856, 1904, 1952, 2000, 2048, 2096 | 212 | 6 |
| **Total** | | | **34** |

El checkpoint de 640 ocupa el hueco entre 588 y 700; el de 1340, el hueco tras la
escalera. Ningún orbe queda dentro de un sólido ni a menos de 72 px de un núcleo.

### 4.3 Ruta del salto de pared

No se toca la mecánica. La plataforma se aleja a 1528–1576 y el núcleo a
`(1552, 124)`. La ruta sigue siendo: subir pegado a la pared, saltar de pared en
la zona alta y aterrizar en la plataforma. Simulación con las constantes reales
(`gravityY 1500`, salto 378, empuje de pared 175, lock 150 ms) para arranques en
y=165, 170 y 175: aterriza en x=1555.8, 1551.6 y 1545.3, todas dentro de
1528–1576. El doble salto solo no alcanza la cima de 144.

Si se falla, se cae al suelo seguro y se reintenta.

### 4.4 Leyendas sin cajas y más separadas

- `keycap`: se elimina el `rectangle`; la tecla es texto de 7 px con stroke oscuro
  de 2 px, sin fondo ni borde.
- Texturas nuevas solo para leyendas, de 18×18 y fondo transparente:
  - `hint-left` y `hint-right`: solo la flecha lateral.
  - `hint-jump`: solo la flecha de salto.
- Las leyendas táctiles usan `hint-*`; los controles táctiles de juego siguen
  usando `btn-*`.
- Escalas de leyenda: `hint-left/right` 1.0, `hint-jump` 0.9, `checkpoint` 0.48,
  `beacon` 0.33, `core` 0.85, `orb` 1.2, pared del combo 0.32.
- La leyenda táctil de movimiento muestra las dos flechas, izquierda y derecha.
- Reparto vertical: icono centrado en `-44`, título con origen inferior en `-22`,
  descripción con origen inferior en `-8`, `HINT_HEIGHT=52`.
- Huecos resultantes:
  - el icono más alto mide ~16 px y termina en `-36`; el título empieza en `-30`:
    **6 px** de aire;
  - el título termina en `-22`; la descripción empieza en `-15`: **7 px**;
  - la tecla de texto mide ~7 px y termina en `-40.5`: **10.5 px** hasta el título.
- Combo de pared: pared en `dx=-14` y salto en `dx=+8`, sin solaparse.
- Se mantiene el `clamp` de pantalla (ancho medio 106, margen 6) y el límite
  inferior `HUD_BOTTOM + HINT_HEIGHT`.

**Anclas de leyenda (sin cambios)**

| Pista | Rango | Ancla | Título |
| --- | --- | --- | --- |
| `move` | 0–240 | 140, 186 | MOVERSE |
| `orb` | 240–440 | 340, 184 | FRAGMENTOS |
| `jump` | 440–560 | 496, 174 | SALTAR |
| `checkpoint` | 560–720 | 640, 168 | CHECKPOINT |
| `doubleJump` | 800–980 | 920, 164 | DOBLE SALTO |
| `core` | 980–1140 | 1064, 140 | NÚCLEO |
| `wallJump` | 1360–1620 | 1408, 132 | SALTO DE PARED |
| `goal` | 2020–2240 | 2160, 164 | BALIZA |

`wallJump` se queda en 1408,132: el bloque termina en x=1514 y no tapa el núcleo
de 1552. Todos los anclajes quedan a y ≥ 132, así que el bloque nunca sube del
límite del HUD.

## 5. Tareas

### Grupo A — Contenido de 1-1

- [x] **A1 — Reubicar fragmentos y núcleos**
  - Archivos: `src/game/levels/district1.ts`
  - Cambio: aplicar las 34 posiciones de la tabla y los 3 núcleos
    `(1064,172)`, `(1296,140)` y `(1552,124)`.
  - Criterio: R1 ≥48, R2 ≥72 y R3 ≥160 en la auditoría; 34 fragmentos y 3 núcleos.

- [x] **A2 — Reajustar plataformas y checkpoint**
  - Archivos: `src/game/levels/district1.ts`
  - Cambio: escalera en 1152/1216/1280 (rise 32/56/80), plataforma de pared en
    1528 y checkpoint central en 1340.
  - Criterio: R4 ≥32 entre plataformas y entre pared y plataforma; checkpoint
    sobre suelo.

- [x] **A3 — Auditar el nivel**
  - Archivos: ninguno (script temporal en `/tmp/opencode`)
  - Cambio: comprobar R1–R4, orbes y núcleos no incrustados, fosos de 32/80/48,
    checkpoints y baliza sobre suelo, y la simulación del wall-jump.
  - Criterio: todo cumple; el núcleo de pared sigue alcanzable y la ruta
    principal no necesita wall-jump.

### Grupo B — Leyendas sin cajas y más separadas

- [x] **B1 — Quitar el fondo de las teclas**
  - Archivos: `src/scenes/UIScene.ts`
  - Cambio: en `drawHintIcon`, el `keycap` deja de crear el rectángulo y dibuja
    solo la etiqueta con stroke oscuro.
  - Criterio: ninguna tecla de leyenda crea fondo ni borde.

- [x] **B2 — Iconos táctiles de leyenda sin caja**
  - Archivos: `src/game/textures.ts`, `src/game/hints.ts`
  - Cambio: añadir `hint-left`, `hint-right` y `hint-jump` (18×18, solo flecha) y
    usarlos en `HINT_ICONS`; no tocar los `btn-*` de juego.
  - Criterio: las tres leyendas táctiles de movimiento y salto no muestran caja;
    los botones táctiles de juego no cambian.

- [x] **B3 — Separar icono, título y descripción**
  - Archivos: `src/scenes/UIScene.ts`, `src/game/hints.ts`
  - Cambio: `HINT_HEIGHT=52`, icono en `-44`, título en `-22` y texto en `-8`;
    ajustar escalas y offsets del combo según 4.4.
  - Criterio: huecos de 6 px y 7 px; ningún icono supera 16 px de alto.

- [x] **B4 — Revisar ciclo de vida y pantalla**
  - Archivos: `src/scenes/UIScene.ts`
  - Cambio: comprobar `clamp`, fade y cambio de esquema con el bloque más alto;
    confirmar la limpieza de tween y listener en `SHUTDOWN`.
  - Criterio: las 8 anclas quedan bajo el HUD y dentro de 480×270; no quedan
    tweens ni listeners tras salir.

### Grupo C — Documentación y cierre

- [x] **C1 — Actualizar GDD**
  - Archivos: `GDD.md`
  - Cambio: documentar las distancias mínimas de 1-1, el hueco de 32 px entre
    plataformas y las leyendas sin cajas con más separación.
  - Criterio: el GDD describe el nivel y la UI reales.

- [x] **C2 — Actualizar README**
  - Archivos: `README.md`
  - Cambio: mencionar el espaciado mínimo y las leyendas sin cajas.
  - Criterio: el README coincide con 1-1 y con el HUD.

- [x] **C3 — Build y revisión del diff**
  - Archivos: `docs/tutorial-1-1-espaciado/PLAN.md`
  - Cambio: ejecutar `npm run build` y revisar el diff.
  - Criterio: build limpio, sin logs, sin `any` nuevos y sin cambios fuera de
    alcance.

- [x] **C4 — Cierre del plan**
  - Archivos: `docs/tutorial-1-1-espaciado/PLAN.md`
  - Cambio: marcar tareas, rellenar el registro y pasar `status` a `done`.
  - Criterio: metadata y checklist coherentes con el trabajo real.

## 6. Verificación

- `npm run build`.
- Auditoría estática:
  - R1 ≥48 px, R2 ≥72 px y R3 ≥160 px, sin excepciones;
  - R4 ≥32 px entre plataformas y entre pared y plataforma;
  - 34 fragmentos y 3 núcleos, ninguno dentro de un sólido;
  - fosos de 32/80/48 px; checkpoints 640/1340/1720 y baliza 2160 sobre suelo;
  - ruta principal completable sin wall-jump;
  - simulación del wall-jump con aterrizaje en 1528–1576;
  - 8 anclas sin solape, con y ≥ 86 y bloque dentro de pantalla.
- Revisión de UI: ningún `keycap` crea rectángulo; iconos de leyenda sin caja;
  huecos de 4.4.
- Prohibido abrir navegador, servidor o automatización.

## 7. Documentación

- `GDD.md`: distancias mínimas, plataformas y leyendas sin cajas.
- `README.md`: espaciado y presentación de leyendas.
- `docs/tutorial-1-1-flotante/PLAN.md`: se conserva como historial.

## 8. Riesgos y bloqueos

- La ruta del wall-jump exige saltar en la zona alta de la pared; la simulación
  confirma el aterrizaje, pero sigue siendo una ruta opcional y exigente.
- Mover la plataforma de pared 24 px a la derecha cambia el punto de aterrizaje;
  la simulación verifica que los tres arranques válidos caen dentro.
- El bloque de leyenda más alto se acerca al HUD; el `clamp` (y ≥ 86) y las y ≥ 132 lo
  mantienen dentro.
- Quitar la caja de las teclas reduce el contraste; se compensa con stroke de 2 px.
- Cambiar coordenadas invalida comparaciones visuales con capturas antiguas, pero
  el guardado conserva los resultados existentes.

## 9. Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
| --- | --- | --- | --- |
| 2026-12-10 | A1 | Hecho | 34 orbes y 3 núcleos recolocados; R1/R2/R3 sin violaciones. |
| 2026-12-10 | A2 | Hecho | Escalera 1152/1216/1280 con huecos de 32 px, plataforma de pared 1528 y checkpoint 1340. |
| 2026-12-10 | A3 | Hecho | Auditoría: R1–R4 limpias, 0 incrustados, fosos 32/80/48, checkpoints y baliza sobre suelo, wall-jump aterriza en 1545–1556. |
| 2026-12-10 | B1 | Hecho | `keycap` sin rectángulo; texto de 7 px con stroke. |
| 2026-12-10 | B2 | Hecho | Texturas `hint-left/right/jump` sin fondo; los `btn-*` de juego no cambian. |
| 2026-12-10 | B3 | Hecho | `HINT_HEIGHT=52`, icono -44, título -22, texto -8; iconos ≤16 px. |
| 2026-12-10 | B4 | Hecho | `clamp`, fade y limpieza de tween/listener revisados; 8 anclas bajo el HUD. |
| 2026-12-10 | C1 | Hecho | GDD: espaciado mínimo de 1-1 y leyendas sin cajas. |
| 2026-12-10 | C2 | Hecho | README: distancias mínimas y presentación de leyendas. |
| 2026-12-10 | C3 | Hecho | `npm run build` limpio; diff revisado sin logs ni cambios fuera de alcance. |
| 2026-12-10 | C4 | Hecho | Plan cerrado. |

## 10. Aprobación

- [x] El usuario revisó el plan.
- [x] El alcance y las decisiones están cerrados.
- [x] Se actualizó la metadata a `approved`.
