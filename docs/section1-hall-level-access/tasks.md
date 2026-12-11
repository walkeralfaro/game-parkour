---
feature: "section1-hall-level-access"
title: "Acceso a niveles de la Sección 1"
status: done
version: 1
spec: spec.md
spec_version: 1
plan: plan.md
plan_version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Acceso a niveles de la Sección 1 — Tareas

> Pasos atómicos derivados de `plan.md`. Aquí vive el progreso (`- [ ]`/`- [x]`)
> y el registro; el diseño no se reescribe aquí, se enlaza.

## Grupo A — Catálogo de secciones y slots

- [x] **A1 — Catálogo de 5 secciones y 12 slots de la Sección 1**
  - Archivos: `src/game/levels/sections.ts`, `src/game/levels/index.ts`
  - Cambio: declarar secciones, tramos A/B/C y `exists` por presencia en `CAMPAIGN_LEVELS`, sin tocar definiciones de nivel.
  - Criterio: build; el catálogo produce 5 secciones y 12 slots (4 existentes, 8 futuros).
  - Depende: —
  - Trazabilidad: REQ-01, REQ-03, REQ-08

- [x] **A2 — Estados de slot derivados del guardado**
  - Archivos: `src/game/levels/sections.ts`, `src/game/save.ts`
  - Cambio: funciones puras de estado por slot/resultado sin cambiar `SaveData` ni la clave de guardado.
  - Criterio: build; `1-5`–`1-12` siempre `coming-soon` y los existentes reflejan `unlocked/results`.
  - Depende: A1
  - Trazabilidad: REQ-04, REQ-05, REQ-08

## Grupo B — Mapa global de anillos

- [x] **B1 — Mapa concéntrico con Spire y cinco puertas**
  - Archivos: `src/scenes/LevelSelectScene.ts`
  - Cambio: sustituir la lista actual por rings con Graphics, centro Spire y puertas por sección; solo Sección 1 interactiva.
  - Criterio: build; se ven las 5 secciones y las 2–5 bloqueadas.
  - Depende: A1
  - Trazabilidad: REQ-01

- [x] **B2 — Navegación y apertura de la puerta de Sección 1**
  - Archivos: `src/scenes/LevelSelectScene.ts`, `src/scenes/MenuScene.ts`, `src/game/config.ts`
  - Cambio: foco por teclado/puntero, Enter para abrir Sección 1, Esc al menú y registro de la escena de sección si se crea separada.
  - Criterio: build; menú abre el mapa y la puerta inicia la vista de Sección 1.
  - Depende: B1
  - Trazabilidad: REQ-02, REQ-07, REQ-09

## Grupo C — Hall/panel de la Sección 1

- [x] **C1 — Escena de sección con parrilla 3×4 de paradas**
  - Archivos: `src/scenes/SectionHallScene.ts`, `src/game/config.ts`
  - Cambio: crear la vista por tramos con tarjetas de nivel, estado, rango/tiempo/100 % cuando existan y slots futuros deshabilitados.
  - Criterio: build; se ven 12 paradas y solo `exists && unlocked` son interactivas.
  - Depende: A2, B2
  - Trazabilidad: REQ-02, REQ-03, REQ-04, REQ-05

- [x] **C2 — Foco, botones y lanzamiento desde el hall**
  - Archivos: `src/scenes/SectionHallScene.ts`, `src/scenes/ResultsScene.ts`
  - Cambio: navegación por flechas/WASD, Enter/Espacio, Esc al mapa, toque en paradas y retorno desde resultados finales al hall.
  - Criterio: build; `1-1` se lanza sin tocar su definición y ningún slot futuro inicia `GameScene`.
  - Depende: C1
  - Trazabilidad: REQ-05, REQ-06, REQ-07, REQ-09

## Grupo D — Documentación y auditoría

- [x] **D1 — Documentar acceso por mapa/hall**
  - Archivos: `GDD.md`, `README.md`
  - Cambio: actualizar flujo de selección, estructura de escenas y alcance futuro de slots/hall caminable.
  - Criterio: documentos alineados con `plan.md §3–§4`; `1-1` sigue descrito como tutorial intacto.
  - Depende: Grupo C
  - Trazabilidad: REQ-10

- [x] **D2 — Auditoría final de acceso**
  - Archivos: `src/game/levels/sections.ts`, `src/scenes/LevelSelectScene.ts`, `src/scenes/SectionHallScene.ts`, `src/scenes/MenuScene.ts`, `src/scenes/ResultsScene.ts`
  - Cambio: retirar estados/listados duplicados si la auditoría los encuentra.
  - Criterio: `npm run build`, `git diff --check`, auditorías `plan.md §5` y diff de `district1.ts` sin cambios en `1-1`.
  - Depende: D1
  - Trazabilidad: REQ-04, REQ-05, REQ-06, REQ-08, REQ-10

## Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
|---|---|---|---|
| 2026-12-11 | A1 | hecho | Catálogo en `sections.ts`; 12 slots con `exists` derivado |
| 2026-12-11 | A2 | hecho | Estados puros desde `SaveData`; schema sin cambios |
| 2026-12-11 | B1 | hecho | Mapa de 5 anillos con Spire y puertas; solo S1 abierta |
| 2026-12-11 | B2 | hecho | Foco ←/→/AD, Enter y puntero; menú abre el mapa |
| 2026-12-11 | C1 | hecho | `SectionHallScene` 3×4 registrada; futuros no interactivos |
| 2026-12-11 | C2 | hecho | Foco/puntero/teclado y resultados finales → hall S1 |
| 2026-12-11 | D1 | hecho | GDD/README actualizados al mapa/hall de Sección 1 |
| 2026-12-11 | D2 | hecho | Auditorías §5 y build limpios; 1-1 y guardado sin cambios |

## Cierre

- [x] Todas las tareas están marcadas.
- [x] `npm run build` pasa y el diff no tiene restos ni código muerto.
- [x] Documentación actualizada según `plan.md` §4.
- [x] `status` de este archivo y de `plan.md` pasan a `done`.
