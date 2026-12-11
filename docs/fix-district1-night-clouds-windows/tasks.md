---
feature: "fix-district1-night-clouds-windows"
title: "Corrección de nubes y ventanas de district1-night"
status: done
version: 1
spec: spec.md
spec_version: 1
plan: plan.md
plan_version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Corrección de nubes y ventanas de district1-night — Tareas

> Pasos atómicos derivados de `plan.md`. Aquí vive el progreso (`- [ ]`/`- [x]`)
> y el registro; el diseño no se reescribe aquí, se enlaza.

## Grupo A — Niebla fuera y ventanas visibles

- [x] **A1 — Eliminar capas y generación de niebla**
  - Archivos: `src/game/backgrounds.ts`, `src/game/textures.ts`
  - Cambio: retirar `fog-far`/`fog-near`, texturas `bg-fog-*` y el helper `makeFog`.
  - Criterio: build; `grep` sin referencias a fog en fondo/texturas.
  - Depende: —
  - Trazabilidad: REQ-01, REQ-05

- [x] **A2 — Corregir contraste y ritmo de ventanas**
  - Archivos: `src/game/textures.ts`, `src/game/backgrounds.ts`
  - Cambio: base más oscura, halo 5×5 + núcleo 3×3 y pulso opuesto 0.05–1 / 900 ms.
  - Criterio: build; las definiciónes `windows-a/b` usan el nuevo pulso y no hay tweens por ventana.
  - Depende: A1
  - Trazabilidad: REQ-04, REQ-05, REQ-08

## Grupo B — Nubes SVG con alfa

- [x] **B1 — Asset SVG de nubes repetible**
  - Archivos: `src/assets/bg-clouds.svg`
  - Cambio: siluetas continuas con lóbulos y bases planas, fondo transparente, `fill-opacity` por forma y copias a ±480 en bordes.
  - Criterio: XML válido; sin rect de fondo ni círculos aislados como nubes.
  - Depende: —
  - Trazabilidad: REQ-02, REQ-03, REQ-06

- [x] **B2 — Cargar SVG como `bg-clouds` y retirar el canvas**
  - Archivos: `src/scenes/BootScene.ts`, `src/game/textures.ts`, `src/game/backgrounds.ts`
  - Cambio: `preload` con `load.svg('bg-clouds', url, 480×270)`, eliminar generación canvas y ajustar alpha de capa a 0.55.
  - Criterio: build; una sola clave `bg-clouds` procede del Loader y ninguna escena cambia.
  - Depende: B1
  - Trazabilidad: REQ-02, REQ-03, REQ-07, REQ-08

## Grupo C — Documentación y auditoría

- [x] **C1 — Documentar SVG, fin de niebla y parpadeo corregido**
  - Archivos: `GDD.md`, `README.md`
  - Cambio: retirar niebla, declarar la excepción SVG de §9.1 y describir nubes/ventanas finales.
  - Criterio: documentos alineados con `plan.md §3–§4`.
  - Depende: Grupo B
  - Trazabilidad: REQ-09

- [x] **C2 — Auditoría final y build**
  - Archivos: `src/assets/bg-clouds.svg`, `src/game/backgrounds.ts`, `src/game/textures.ts`, `src/scenes/BootScene.ts`
  - Cambio: retirar restos de niebla/canvas de nubes si la auditoría los encuentra.
  - Criterio: `npm run build`, `git diff --check` y auditorías `plan.md §5` sin hallazgos; asset emitido en build.
  - Depende: C1
  - Trazabilidad: REQ-01, REQ-07, REQ-08, REQ-09

## Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
|---|---|---|---|
| 2026-12-11 | A1 | hecho | Capas/texturas `fog-*` y `makeFog` eliminados |
| 2026-12-11 | A2 | hecho | Base oscura, halo 5×5 + núcleo 3×3, pulso 0.05–1 / 900 ms |
| 2026-12-11 | B1 | hecho | `src/assets/bg-clouds.svg` válido, alfa por forma y wrap ±480 |
| 2026-12-11 | B2 | hecho | SVG cargado en `BootScene.preload`; canvas de nubes retirado |
| 2026-12-11 | C1 | hecho | `GDD.md`/`README.md` documentan SVG, sin niebla ni lluvia |
| 2026-12-11 | C2 | hecho | Auditorías §5, XML SVG y build final limpios |

## Cierre

- [x] Todas las tareas están marcadas.
- [x] `npm run build` pasa y el diff no tiene restos ni código muerto.
- [x] Documentación actualizada según `plan.md` §4.
- [x] `status` de este archivo y de `plan.md` pasan a `done`.
