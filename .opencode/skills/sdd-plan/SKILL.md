---
name: SDD Plan
description: Crea spec.md, plan.md y tasks.md (requisitos, diseño y tareas atómicas) en docs/<feature>/ antes de implementar. Úsala para features, rediseños o refactors con varios pasos.
---

# SDD Plan

Tres documentos, tres responsabilidades. No se mezclan ni se duplican:

| Archivo | Contiene | Responde |
| --- | --- | --- |
| `spec.md` | Problema, alcance, requisitos `REQ-*` con criterio, restricciones | Qué y por qué |
| `plan.md` | Decisiones, diseño, impacto, verificación, riesgos, aprobación | Cómo |
| `tasks.md` | Tareas atómicas con checkboxes, dependencias y registro | Qué pasos, en qué orden |

## Cuándo usarla

- Feature, rediseño o refactor con varios pasos o decisiones.
- El usuario pide un plan, una propuesta o una especificación.

No para dudas puntuales, arreglos triviales ni consultas de API.

## Reglas duras

- Leer `AGENTS.md`, `GDD.md`, `README.md` y solo el código afectado (rutas concretas, no el repo entero).
- No escribir código de implementación; solo los tres documentos.
- Nunca navegador ni automatización: la verificación se planifica como build, tipos y auditoría estática.
- No inventar APIs: lo que dependa de una librería se verifica en la versión instalada (`node_modules`) y se cita en `plan.md`.
- Un slug por feature: kebab-case, estable y descriptivo (`refactor-<tema>`, `<feature>`...). `docs/<slug>/` contiene exactamente `spec.md`, `plan.md` y `tasks.md`.
- Nada se aprueba por silencio: la aprobación explícita se registra en `plan.md`.

## Flujo

1. **Reconocimiento**: documentos base + módulos implicados. Anotar evidencia, no copiar código.
2. **Aclaración**: máximo una ronda de preguntas si hay ambigüedad de alcance, gameplay, controles o persistencia.
3. **Spec**: copiar `templates/spec.md` a `docs/<slug>/spec.md`. Problema, alcance dentro/fuera y tabla de requisitos con criterio de aceptación por requisito. Sin diseño ni tareas.
4. **Plan**: copiar `templates/plan.md`. Diseño derivado de la spec: decisiones con alternativa descartada, componentes/interfaces/flujo, impacto, verificación por `REQ-*` y riesgos. Sin lista de tareas.
5. **Tasks**: copiar `templates/tasks.md`. Derivar tareas **solo** desde el plan, agrupadas por área. Cada tarea: archivos, cambio, criterio, dependencias y `REQ-*` trazado.
6. **Revisión cruzada**: cada requisito tiene diseño, al menos una tarea y un método de verificación; cada tarea traza a un requisito; sin contenido duplicado entre documentos (si algo se repite, se enlaza por id/sección).
7. **Presentación**: resumir los tres documentos en la conversación y pedir aprobación explícita.
8. **Aprobación**: fijar en `plan.md` las versiones de `spec.md` y `tasks.md`, pasar `status: approved` con `approved` y `approved_by`, y actualizar `updated`. Si cambia la spec tras aprobar, subir versiones y volver a aprobar.

Fases incrementales: si el usuario pide solo una fase (p. ej. «haz la spec»), genera solo ese artefacto y enlaza los demás como pendientes. No regenerar los tres en cada respuesta.

## Calidad

- **Requisito**: observable, con criterio verificable sin navegador. `REQ-01`, `REQ-02`...
- **Tarea atómica**: resultado observable, un área y pocos archivos, criterio estático, sin mezclar refactor + feature + documentación. Dependencias explícitas, nunca ocultas.
- **Diseño**: solo el detalle que evita inventar al implementar (firmas, estados, constantes). Si no cambia la implementación, no entra.

## Eficiencia de tokens

- Leer por rutas y rangos (`grep`, secciones concretas); no releer documentos ya cargados en la conversación.
- Referenciar por id (`REQ-03`, `plan.md §4.2`) en vez de repetir texto entre archivos.
- Frases cortas, tablas cuando comparan. Nada de prosa introductoria en los documentos.
- Si el cambio es de una línea, no usar esta skill.

## Anti-patrones

- Spec con diseño, plan con tareas o tasks que redefinen el diseño.
- Tareas sin archivos, sin criterio o que dependen de probar en navegador.
- Cambiar reglas de gameplay sin reflejarlo en la spec y en `GDD.md` en el mismo flujo.
- Aprobar por silencio o ejecutar sin `plan.md` en `approved`.
