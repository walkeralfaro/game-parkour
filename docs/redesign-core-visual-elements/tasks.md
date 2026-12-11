---
feature: "redesign-core-visual-elements"
title: "Rediseño de elementos centrales"
status: done
version: 1
spec: spec.md
spec_version: 1
plan: plan.md
plan_version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Rediseño de elementos centrales — Tareas

> Pasos atómicos derivados de `plan.md`. Aquí vive el progreso (`- [ ]`/`- [x]`)
> y el registro; el diseño no se reescribe aquí, se enlaza.

## Grupo A — Plataformas, suelo y paredes

- [x] **A1 — Plataforma unidireccional y suelo de azotea diferenciados**
  - Archivos: `src/game/textures.ts`, `src/systems/PlatformFactory.ts`
  - Cambio: redibujar `plat-N` como pasarela ligera y crear `ground-N` como azotea continua, conservando perfiles y slices.
  - Criterio: build; existen `plat-N`/`ground-N` para 1–20 tiles y perfiles sin cambios.
  - Depende: —
  - Trazabilidad: REQ-05, REQ-09

- [x] **A2 — Pared escalable rediseñada**
  - Archivos: `src/game/textures.ts`
  - Cambio: panel `wall` con capuchón, remaches y agarres/chevrons, conservando `16×48`.
  - Criterio: build; `createWall` y su cuerpo/posición no cambian.
  - Depende: A1
  - Trazabilidad: REQ-06, REQ-09

## Grupo B — Baliza de memoria y salida

- [x] **B1 — Baliza de memoria antena/nodo inactiva y activa**
  - Archivos: `src/game/textures.ts`
  - Cambio: redibujar `checkpoint`/`checkpoint-on` con mástil, núcleo y señal; sin tocar `MemoryBeacon`.
  - Criterio: build; ambas conservan `16×32` y el respawn actual.
  - Depende: —
  - Trazabilidad: REQ-01, REQ-09

- [x] **B2 — Puerta de ascensor cerrada/abierta**
  - Archivos: `src/game/textures.ts`, `src/objects/level/ExitGate.ts`
  - Cambio: redibujar `beacon` como cabina cerrada, crear `beacon-open` y cambiar a ella en `reach()`.
  - Criterio: build; cuerpo `18×46`, modo y evento `EXIT_GATE_REACHED` intactos.
  - Depende: B1
  - Trazabilidad: REQ-02, REQ-09

## Grupo C — Enemigos actuales

- [x] **C1 — Barredor de suelo rediseñado**
  - Archivos: `src/game/textures.ts`
  - Cambio: orugas, cepillo frontal, carcasa y ojo legibles en `sweeper`, sin tocar lógica.
  - Criterio: build; `16×12`, cuerpo `14×10`, patrulla y pisotón conservados.
  - Depende: —
  - Trazabilidad: REQ-03, REQ-09

- [x] **C2 — Vigía láser cámara/emisor rediseñado**
  - Archivos: `src/game/textures.ts`, `src/objects/enemies/SentryDrone.ts`
  - Cambio: redibujar `sentry` y ajustar contraste de telegraph/rayo sin cambiar rango ni tiempos.
  - Criterio: build; `18×14`, cuerpo `16×10`, `800/340/1300 ms` y hazard bounds intactos.
  - Depende: C1
  - Trazabilidad: REQ-04, REQ-09

## Grupo D — Personajes

- [x] **D1 — CHISPA exo-bot corredora rediseñada**
  - Archivos: `src/game/textures.ts`
  - Cambio: visor/núcleo/bufanda/cuchillas más legibles en todas las poses `player-*`, sin tocar `Player`.
  - Criterio: build; canvas `12×20`, claves y cuerpo `9×18` conservados.
  - Depende: —
  - Trazabilidad: REQ-07, REQ-09

- [x] **D2 — LATÓN robot con traje recuperado rediseñado**
  - Archivos: `src/game/textures.ts`
  - Cambio: casco, parches, mochila/manguera y chorro jetpack más legibles en poses `astro-*`, sin tocar lógica.
  - Criterio: build; canvas `12×20`, claves, combustible y cuerpo `9×18` conservados.
  - Depende: D1
  - Trazabilidad: REQ-08, REQ-09

## Grupo E — Documentación y auditoría

- [x] **E1 — Documentar el nuevo lenguaje visual**
  - Archivos: `GDD.md`, `README.md`
  - Cambio: describir baliza, ascensor, dos enemigos, plataformas/paredes y personajes; mantener futuros como futuros.
  - Criterio: documentos alineados con `plan.md §3–§4`.
  - Depende: Grupo D
  - Trazabilidad: REQ-10

- [x] **E2 — Auditoría final de claves y física**
  - Archivos: `src/game/textures.ts`, `src/systems/PlatformFactory.ts`, `src/objects/level/ExitGate.ts`
  - Cambio: retirar claves o helpers muertos si la auditoría los encuentra.
  - Criterio: `npm run build`, `git diff --check` y auditorías `plan.md §5` sin hallazgos; sin diff en layouts/guarda.
  - Depende: E1
  - Trazabilidad: REQ-09, REQ-10

## Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
|---|---|---|---|
| 2026-12-11 | A1 | hecho | `plat-N` ligera y `ground-N` azotea; mismo perfil unidireccional |
| 2026-12-11 | A2 | hecho | `wall` con capuchón, junta, agarres y remaches; `16×48` intacto |
| 2026-12-11 | B1 | hecho | Antena/núcleo inactivo y activo; `16×32` intacto |
| 2026-12-11 | B2 | hecho | `beacon`/`beacon-open` de ascensor; `reach()` abre la puerta |
| 2026-12-11 | C1 | hecho | Barredor con orugas/cepillo; lógica intacta |
| 2026-12-11 | C2 | hecho | Vigía cámara/emisor y rayo con halo; tiempos intactos |
| 2026-12-11 | D1 | hecho | CHISPA visor/núcleo/bufanda/cuchillas; claves y cuerpo intactos |
| 2026-12-11 | D2 | hecho | LATÓN visor/parches/mochila/jetpack; claves y cuerpo intactos |
| 2026-12-11 | E1 | hecho | GDD/README describen baliza, ascensor, enemigos y personajes actuales |
| 2026-12-11 | E2 | hecho | Claves/dimensiones auditadas; build limpio; layouts/guarda intactos |

## Cierre

- [x] Todas las tareas están marcadas.
- [x] `npm run build` pasa y el diff no tiene restos ni código muerto.
- [x] Documentación actualizada según `plan.md` §4.
- [x] `status` de este archivo y de `plan.md` pasan a `done`.
