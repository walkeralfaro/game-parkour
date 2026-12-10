---
title: "{{TITLE}}"
feature: "{{FEATURE}}"
status: proposed          # proposed | approved | in-progress | blocked | done | rejected
version: 1
created: "{{DATE}}"
updated: "{{DATE}}"
approved: null            # fecha ISO al aprobar
approved_by: null         # persona o agente que aprueba
owner: "{{OWNER}}"
tags: []
related:
  - AGENTS.md
  - GDD.md
  - README.md
---

# {{TITLE}}

## 1. Contexto y objetivo

Qué problema existe hoy y qué resultado observable se quiere conseguir.

## 2. Alcance

### Dentro

- ...

### Fuera

- ...

## 3. Decisiones y supuestos

| Decisión | Valor propuesto | Motivo |
| --- | --- | --- |
| ... | ... | ... |

## 4. Diseño

Descripción funcional, flujo, datos, UI o contenido. Si hay coordenadas, tablas o
estados, incluirlos aquí antes de las tareas.

## 5. Tareas

### Grupo A — Nombre del área

- [ ] **A1 — Título corto**
  - Archivos: `ruta/archivo.ts`
  - Cambio: qué se hace, en una o dos frases.
  - Criterio: cómo se comprueba estáticamente que está bien.

- [ ] **A2 — Título corto**
  - Archivos: ...
  - Cambio: ...
  - Criterio: ...

### Grupo B — Nombre del área

- [ ] **B1 — Título corto**
  - Archivos: ...
  - Cambio: ...
  - Criterio: ...

## 6. Verificación

- `npm run build`.
- Revisión estática de tipos, geometría, estados y API instalada.
- Prohibido abrir navegador, servidor o automatización.

## 7. Documentación

- `GDD.md`: ...
- `README.md`: ...

## 8. Riesgos y bloqueos

- ...

## 9. Registro de ejecución

| Fecha | Tarea | Resultado | Notas |
| --- | --- | --- | --- |
| — | — | — | — |

## 10. Aprobación

- [ ] El usuario revisó el plan.
- [ ] El alcance y las decisiones están cerrados.
- [ ] Se actualizó la metadata a `approved`.
