---
feature: "redesign-core-visual-elements"
title: "Rediseño de elementos centrales"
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

# Rediseño de elementos centrales — Diseño y plan

> Cómo. Parte de `spec.md` (no lo repite) y no contiene tareas: eso vive en `tasks.md`.

## 1. Resumen

Se redibujan los sprites procedurales actuales conservando claves, tamaños y cuerpos: baliza antena/nodo, salida ascensor, barredor con orugas, vigía cámara con emisor, plataforma ligera frente a suelo de azotea, pared con agarres, y poses más legibles de CHISPA/LATÓN. Responde a `REQ-01`–`REQ-10`.

## 2. Decisiones

| Decisión | Elegida | Alternativa descartada | Motivo |
|---|---|---|---|
| Técnica visual | Redibujar canvas procedural en `textures.ts` | Assets SVG/PNG externos para todo | Mantiene pipeline, claves y GDD; nubes ya son la excepción |
| Tamaños/cuerpos | Conservar canvas, offsets y cuerpos | Sprites más grandes o física nueva | Cero regresión en saltos, overlaps, pisotón y menú/Lab |
| Suelo vs plataforma | Texturas propias con mismo perfil unidireccional | Crear un sólido completo nuevo | Distingue lectura sin cambiar completableidad |
| Salida | Puerta de ascensor con textura cerrada/abierta | Mantener orbe/baliza genérica | Alinea nivel con el bucle de ascensores del GDD |
| Enemigos | Solo Barredor y Vigía láser | Añadir torreta/minas en esta feature | Alcance pedido y sistemas actuales acotados |
| Rayo del Vigía | Mantener rectángulos, con mejor contraste/emisor | Shaders o Graphics por frame | Reutiliza runtime y coste actuales |

## 3. Diseño

### 3.1 Baliza de memoria y puerta de ascensor

- **`checkpoint` (`16×32`)**: base/pedestal, mástil, plato o antena lateral, núcleo romboidal tenue y punta sin señal expansiva.
- **`checkpoint-on` (`16×32`)**: mismo contorno; núcleo y antena en cian luminoso, arcos de señal y base activa. La silueta no cambia, así el overlap/respawn no se ve afectado.
- **`beacon` (`20×48`)**: marco de cabina, dintel con luz de planta, dos hojas con junta central y umbral. Sin orbe central flotante.
- **`beacon-open` (`20×48`, nueva clave)**: hojas separadas hacia los bordes, interior luminoso cian y luz superior activa. `ExitGate.reach()` cambia a esta textura antes de emitir el evento.
- Se conservan `body.setSize(14,30)` en memoria y `setSize(18,46)` en salida.

### 3.2 Enemigos actuales

- **Barredor (`sweeper`, `16×12`)**: carcasa baja de servicio, banda superior roja, ojo central, dos orugas con segmentos inferiores y cepillo frontal más marcado en el lado de avance. Al voltear el sprite, el cepillo cambia de lado. Cuerpo `14×10`, offset `(1,2)`, patrulla/velocidad y pisotón sin cambios.
- **Vigía láser (`sentry`, `18×14`)**: cabeza-cámara con lente roja central, cuerpo oscuro, antenas/patines, luz cian superior y cañón/emisor inferior orientado por el flip. Cuerpo `16×10`, offset `(1,2)`.
- Telegraph: línea tenue segmentada visualmente mediante rects existentes con menor alpha y altura `2`; debe leerse antes del disparo sin competir con orbes.
- Rayo activo: núcleo rojo más grueso y halo translúcido si el rectángulo actual lo permite con un segundo rectángulo hijo/overlay estático en el enemigo; tiempos `charge 800 ms`, `fire 340 ms`, `cool 1300 ms` y rango por configuración no cambian.
- El modo `chase` solo cambia tinte/velocidad actuales; no se convierte en un tercer sprite.

### 3.3 Plataformas, suelo y paredes

- **Plataforma (`plat-N`, altura 16)**: pasarela unidireccional fina, borde superior cian, alma púrpura oscura, soportes/tornillos inferiores y extremos reforzados. Perfil `down/left/right = false` intacto.
- **Suelo (`ground-N`, altura 16, claves nuevas)**: azotea continua con franja superior cian más gruesa, paneles, rejilla y sombra inferior más pesada. `PlatformFactory.createGround` usa estas texturas por slices, pero mantiene el mismo perfil unidireccional/cuerpos actuales para no alterar completableidad.
- **Pared (`wall`, `16×48`)**: panel vertical púrpura con capuchón superior, franja lateral, remaches y chevrons/agarres repetidos para comunicar wall-jump/wall-slide. Sin cambio de cuerpo ni altura.
- Las texturas `plat-N` y `ground-N` se generan para `1..20` tiles como las actuales; `createGround` conserva slices de máximo 20.

### 3.4 CHISPA y LATÓN

- **CHISPA (`12×20`, cuerpo `9×18`, offset `(1,2)`)**: cúpula naranja con visor oscuro y ojo cian más grande, núcleo romboidal visible, bufanda púrpura continua hacia atrás en todas las poses, estabilizadores con pinza y pies/cuchillas afiladas. Se mantienen `idle/breathe/blink/run0/run1/jump/wall`.
- **LATÓN (`12×20`, cuerpo `9×18`, offset `(1,2)`)**: casco blanco con visor y un único ojo, parches/desgaste de traje recuperado, torso con panel cian, mochila/manguera y botas oscuras desiguales. En `jetpack`, chorro mayor y doble línea de escape; combustible/velocidad y claves `astro-*` no cambian.
- Las animaciones existentes siguen usando las mismas claves; no se añaden frames ni se altera `register*Animations`.

### 3.5 Compatibilidad y rendimiento

- IDs de textura conservados salvo la adición `beacon-open` y `ground-N`.
- `hints.ts`, menú, Lab y `characterRegistry` no necesitan cambios de claves.
- Texturas generadas una vez en `BootScene`; sin carga, shaders ni trabajo por frame nuevo.
- Canvas y cuerpos verificados contra las clases actuales antes de redibujar.

### 3.6 APIs de Phaser verificadas

Versión instalada: Phaser `4.2.1`.

- `TextureManager.createCanvas(key, width, height)` (`node_modules/phaser/types/phaser.d.ts:135409`), ya usado por `makeTexture`.
- `Physics.Arcade.Image/Sprite.setSize()` y offsets se conservan desde las clases actuales; no se introducen llamadas nuevas de física.
- `setTexture()` existente en `MemoryBeacon`/`ExitGate` para estados; solo se añade el cambio a `beacon-open` en `ExitGate.reach()`.

No se introducen APIs fuera de este conjunto sin verificarlas y actualizar esta sección.

## 4. Impacto

- **Código/módulos:** `src/game/textures.ts`, `src/systems/PlatformFactory.ts` (suelo con textura propia), `src/objects/level/ExitGate.ts` (estado abierto), `src/objects/enemies/SentryDrone.ts` (estilo de telemetría/rayo si se ajusta).
- **Sin cambios:** `Player`, `AstronautPlayer`, `Sweeper` logic, fábricas, builders, escenas, guardado y layouts.
- **Datos:** solo claves `ground-N` y `beacon-open` nuevas; ninguna clave actual se retira.
- **Documentación:** `GDD.md` §5.3/§5.6/§5.8/§7/§8/§9.1 y `README.md` (estado visual) alineados.

## 5. Verificación

Método general: build por grupo y auditorías `grep`. Nunca navegador.

| REQ | Método |
|---|---|
| REQ-01 | `checkpoint`/`checkpoint-on` conservan `16×32`; `MemoryBeacon` mantiene cuerpo/respawn. |
| REQ-02 | Existen `beacon`/`beacon-open` `20×48`; `ExitGate.reach()` cambia a abierta y conserva cuerpo/evento. |
| REQ-03 | `sweeper` conserva `16×12` y el cuerpo/patrulla/pisotón actuales. |
| REQ-04 | `sentry` conserva `18×14`, rango/tiempos y `getHazardBounds()`; telegraph y rayo distinguibles. |
| REQ-05 | `plat-N` y `ground-N` coexisten para 1–20 tiles; `PlatformFactory` mantiene perfiles. |
| REQ-06 | `wall` conserva `16×48`; `createWall` no cambia posición/cuerpo. |
| REQ-07 | Claves `player-*`/`runner-*` y cuerpo `9×18` sin cambios. |
| REQ-08 | Claves `astro-*`/`runner-*` equivalentes y cuerpo `9×18` sin cambios. |
| REQ-09 | `git diff` sin layouts, seeds, guardado, velocidades ni cuerpos. |
| REQ-10 | Revisión de `GDD.md`/`README.md` contra sprites y reglas actuales. |

## 6. Riesgos y bloqueos

- Que un redibujo oculte detalles clave a `12×20` o `16×12`.
- Que `ground-N` altere la lectura de bordes/huecos si el borde superior no coincide con el cuerpo.
- Que `beacon-open` se genere pero nunca se use si `reach()` no cambia la textura.
- Que el rayo nuevo compita en color con fragmentos/núcleos.
- Que se confunda el modo `chase` del Vigía con un enemigo nuevo.

Mitigación: conservar tamaños/cuerpos, franja superior alineada en suelo/plataforma, rojo reservado a peligro y auditoría de claves antes de cerrar.

## 7. Aprobación

- [x] El usuario revisó `spec.md`, este plan y `tasks.md`.
- [x] Alcance y decisiones cerrados; versiones fijadas en la metadata.
- [x] `status: approved`, `approved: true`, `approved_by: user`, `updated: 2026-12-11`.
