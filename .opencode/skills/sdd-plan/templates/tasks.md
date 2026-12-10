---
feature: "{{FEATURE}}"
title: "{{TITLE}}"
status: pending
version: 1
spec: spec.md
spec_version: 1
plan: plan.md
plan_version: 1
created: "{{DATE}}"
updated: "{{DATE}}"
---

# {{TITLE}} — Tareas

> Pasos atómicos derivados de `plan.md`. Aquí vive el progreso (`- [ ]`/`- [x]`)
> y el registro; el diseño no se reescribe aquí, se enlaza.

## Grupo A — {{AREA}}

- [ ] **A1 — Título corto**
  - Archivos: `ruta/archivo.ts`
  - Cambio: una o dos frases.
  - Criterio: verificación estática observable.
  - Depende: —
  - Trazabilidad: REQ-01

## Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
| --- | --- | --- | --- |
| — | — | — | — |

## Cierre

- [ ] Todas las tareas están marcadas.
- [ ] `npm run build` pasa y el diff no tiene restos ni código muerto.
- [ ] Documentación actualizada según `plan.md` §4.
- [ ] `status` de este archivo y de `plan.md` pasan a `done`.
