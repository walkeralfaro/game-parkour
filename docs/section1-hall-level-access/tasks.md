---
feature: "section1-hall-level-access"
title: "Acceso a niveles de la Sección 1"
status: pending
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

- [ ] **A1 — Catálogo de 5 secciones y 12 slots de la Sección 1**
  - Archivos: `src/game/levels/sections.ts`, `src/game/levels/index.ts`
  - Cambio: declarar secciones, tramos A/B/C y `exists` por presencia en `CAMPAIGN_LEVELS`, sin tocar definiciones de nivel.
  - Criterio: build; el catálogo produce 5 secciones y 12 slots (4 existentes, 8 futuros).
  - Depende: —
  - Trazabilidad: REQ-01, REQ-03, REQ-08

- [ ] **A2 — Estados de slot derivados del guardado**
  - Archivos: `src/game/levels/sections.ts`, `src/game/save.ts`
  - Cambio: funciones puras de estado por slot/resultado sin cambiar `SaveData` ni la clave de guardado.
  - Criterio: build; `1-5`–`1-12` siempre `coming-soon` y los existentes reflejan `unlocked/results`.
  - Depende: A1
  - Trazabilidad: REQ-04, REQ-05, REQ-08

## Grupo B — Mapa global de anillos

- [ ] **B1 — Mapa concéntrico con Spire y cinco puertas**
  - Archivos: `src/scenes/LevelSelectScene.ts`
  - Cambio: sustituir la lista actual por rings con Graphics, centro Spire y puertas por sección; solo Sección 1 interactiva.
  - Criterio: build; se ven las 5 secciones y las 2–5 bloqueadas.
  - Depende: A1
  - Trazabilidad: REQ-01

- [ ] **B2 — Navegación y apertura de la puerta de Sección 1**
  - Archivos: `src/scenes/LevelSelectScene.ts`, `src/scenes/MenuScene.ts`, `src/game/config.ts`
  - Cambio: foco por teclado/puntero, Enter para abrir Sección 1, Esc al menú y registro de la escena de sección si se crea separada.
  - Criterio: build; menú abre el mapa y la puerta inicia la vista de Sección 1.
  - Depende: B1
  - Trazabilidad: REQ-02, REQ-07, REQ-09

## Grupo C — Hall/panel de la Sección 1

- [ ] **C1 — Escena de sección con parrilla 3×4 de paradas**
  - Archivos: `src/scenes/SectionHallScene.ts`, `src/game/config.ts`
  - Cambio: crear la vista por tramos con tarjetas de nivel, estado, rango/tiempo/100 % cuando existan y slots futuros deshabilitados.
  - Criterio: build; se ven 12 paradas y solo `exists && unlocked` son interactivas.
  - Depende: A2, B2
  - Trazabilidad: REQ-02, REQ-03, REQ-04, REQ-05

- [ ] **C2 — Foco, botones y lanzamiento desde el hall**
  - Archivos: `src/scenes/SectionHallScene.ts`, `src/scenes/ResultsScene.ts`
  - Cambio: navegación por flechas/WASD, Enter/Espacio, Esc al mapa, toque en paradas y retorno desde resultados finales al hall.
  - Criterio: build; `1-1` se lanza sin tocar su definición y ningún slot futuro inicia `GameScene`.
  - Depende: C1
  - Trazabilidad: REQ-05, REQ-06, REQ-07, REQ-09

## Grupo D — Documentación y auditoría

- [ ] **D1 — Documentar acceso por mapa/hall**
  - Archivos: `GDD.md`, `README.md`
  - Cambio: actualizar flujo de selección, estructura de escenas y alcance futuro de slots/hall caminable.
  - Criterio: documentos alineados con `plan.md §3–§4`; `1-1` sigue descrito como tutorial intacto.
  - Depende: Grupo C
  - Trazabilidad: REQ-10

- [ ] **D2 — Auditoría final de acceso**
  - Archivos: `src/game/levels/sections.ts`, `src/scenes/LevelSelectScene.ts`, `src/scenes/SectionHallScene.ts`, `src/scenes/MenuScene.ts`, `src/scenes/ResultsScene.ts`
  - Cambio: retirar estados/listados duplicados si la auditoría los encuentra.
  - Criterio: `npm run build`, `git diff --check`, auditorías `plan.md §5` y diff de `district1.ts` sin cambios en `1-1`.
  - Depende: D1
  - Trazabilidad: REQ-04, REQ-05, REQ-06, REQ-08, REQ-10

## Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
|---|---|---|---|
| — | — | — | Sin ejecución todavía |

## Cierre

- [ ] Todas las tareas están marcadas.
- [ ] `npm run build` pasa y el diff no tiene restos ni código muerto.
- [ ] Documentación actualizada según `plan.md` §4.
- [ ] `status` de este archivo y de `plan.md` pasan a `done`.
