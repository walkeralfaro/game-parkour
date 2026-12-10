---
feature: "{{FEATURE}}"
title: "{{TITLE}}"
status: proposed
version: 1
spec: spec.md
spec_version: 1
tasks: tasks.md
tasks_version: 1
created: "{{DATE}}"
updated: "{{DATE}}"
approved: null
approved_by: null
---

# {{TITLE}} — Diseño y plan

> Cómo. Parte de `spec.md` (no lo repite) y no contiene tareas: eso vive en `tasks.md`.

## 1. Resumen

Enfoque elegido en 3-5 líneas y a qué requisitos responde (`REQ-*`).

## 2. Decisiones

| Decisión | Elegida | Alternativa descartada | Motivo |
| --- | --- | --- | --- |
| ... | ... | ... | ... |

## 3. Diseño

Componentes, interfaces, flujo y datos. Solo el detalle necesario para
implementar sin inventar: firmas, estados, coordenadas o contratos.

### 3.1 ...

## 4. Impacto

- Código/módulos:
- Datos y guardado:
- Documentación (`GDD.md`, `README.md`):

## 5. Verificación

Cómo se comprueba cada requisito de forma estática: build, tipos y auditorías
concretas. Nunca con navegador.

| REQ | Método |
| --- | --- |
| REQ-01 | ... |

## 6. Riesgos y bloqueos

- ...

## 7. Aprobación

- [ ] El usuario revisó `spec.md`, este plan y `tasks.md`.
- [ ] Alcance y decisiones cerrados; versiones fijadas en la metadata.
- [ ] Solo entonces: `status: approved`, `approved`, `approved_by`, `updated`.
