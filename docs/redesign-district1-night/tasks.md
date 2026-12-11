---
feature: "redesign-district1-night"
title: "Rediseño de district1-night"
status: done
version: 1
spec: spec.md
spec_version: 1
plan: plan.md
plan_version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Rediseño de district1-night — Tareas

> Pasos atómicos derivados de `plan.md`. Aquí vive el progreso (`- [ ]`/`- [x]`)
> y el registro; el diseño no se reescribe aquí, se enlaza.

## Grupo A — Luna, lluvia y ventanas

- [x] **A1 — Luna menguante compartida con cráteres**
  - Archivos: `src/game/textures.ts`
  - Cambio: helper único para `bg-far` y `bg-halo`; sombra recortada y cráteres solo en la zona iluminada.
  - Criterio: build; `bg-halo` ya no dibuja un disco completo.
  - Depende: —
  - Trazabilidad: REQ-02, REQ-06, REQ-08

- [x] **A2 — Eliminar lluvia de definición, texturas y grupo**
  - Archivos: `src/game/backgrounds.ts`, `src/game/textures.ts`, `src/systems/ParallaxBackground.ts`
  - Cambio: retirar capa `rain`, textura `bg-rain`, grupo `'rain'` y su RNG.
  - Criterio: build; `grep` sin referencias a lluvia en fondo/texturas/runtime.
  - Depende: —
  - Trazabilidad: REQ-01, REQ-07

- [x] **A3 — Ventanas base y dos capas parpadeantes**
  - Archivos: `src/game/textures.ts`, `src/game/backgrounds.ts`
  - Cambio: registrar ventanas durante `bg-near`, pintar base tenue y generar `bg-windows-a/b` por paridad con pulsos opuestos.
  - Criterio: build; sin RNG adicional y sin tweens por ventana.
  - Depende: A2
  - Trazabilidad: REQ-03, REQ-06, REQ-08

## Grupo B — Nubes y niebla

- [x] **B1 — Textura y capa de nubes**
  - Archivos: `src/game/textures.ts`, `src/game/backgrounds.ts`
  - Cambio: generar `bg-clouds` sembrada y continua en X; añadir capa `clouds` con deriva ambiental.
  - Criterio: build; la textura usa offsets de wrap y la capa declara velocidad.
  - Depende: A2
  - Trazabilidad: REQ-04, REQ-08

- [x] **B2 — Texturas y capas de niebla lejana/cercana**
  - Archivos: `src/game/textures.ts`, `src/game/backgrounds.ts`
  - Cambio: generar `bg-fog-far` y `bg-fog-near` con bandas repetibles y añadir ambas capas con alpha contenida.
  - Criterio: build; ambas quedan en depth negativa y detrás de balizas/gameplay.
  - Depende: A2
  - Trazabilidad: REQ-05, REQ-08

## Grupo C — Integración y documentación

- [x] **C1 — Documentar el nuevo fondo**
  - Archivos: `GDD.md`, `README.md`
  - Cambio: retirar lluvia/halo completo y describir menguante craterizada, ventanas, nubes, niebla, estrellas y neón.
  - Criterio: documentos alineados con `plan.md §3.1`; sin afirmar cambios de gameplay.
  - Depende: Grupo B
  - Trazabilidad: REQ-09

- [x] **C2 — Auditoría final del fondo**
  - Archivos: `src/game/backgrounds.ts`, `src/game/textures.ts`, `src/systems/ParallaxBackground.ts`
  - Cambio: retirar restos de lluvia o claves no usadas si la auditoría los encuentra.
  - Criterio: `npm run build`, `git diff --check` y auditorías `plan.md §5` sin hallazgos.
  - Depende: C1
  - Trazabilidad: REQ-01, REQ-07, REQ-08, REQ-09

## Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
|---|---|---|---|
| 2026-12-11 | A1 | hecho | Helper `drawWaningMoon` en `bg-far` y `bg-halo` con cráteres |
| 2026-12-11 | A2 | hecho | Sin capa/textura/grupo `rain` en fondo ni texturas |
| 2026-12-11 | A3 | hecho | Ventanas base + `bg-windows-a/b` pulsantes desfasadas |
| 2026-12-11 | B1 | hecho | `bg-clouds` sembrada con wrap X y capa ambiental |
| 2026-12-11 | B2 | hecho | `bg-fog-far`/`bg-fog-near` repetibles y capas tras gameplay |
| 2026-12-11 | C1 | hecho | `GDD.md` y `README.md` sin lluvia; fondo documentado |
| 2026-12-11 | C2 | hecho | Auditorías §5 y build final limpios; sin restos de lluvia |

## Cierre

- [x] Todas las tareas están marcadas.
- [x] `npm run build` pasa y el diff no tiene restos ni código muerto.
- [x] Documentación actualizada según `plan.md` §4.
- [x] `status` de este archivo y de `plan.md` pasan a `done`.
