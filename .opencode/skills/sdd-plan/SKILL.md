---
name: SDD Plan
description: Convierte una petición en un plan aprobable dentro de docs/<feature>/PLAN.md, con metadata, tareas atómicas agrupadas y criterios de aceptación. Úsala antes de tocar código.
---

# SDD Plan

## Cuándo usarla

- Antes de implementar una feature, un rediseño o un cambio con varios pasos.
- Cuando haya que decidir alcance, orden de trabajo o criterios de aceptación.
- Cuando el usuario pida "un plan", "una propuesta" o "por dónde empezar".

No la uses para dudas puntuales, arreglos triviales de una línea ni para
consultar la API de Phaser.

## Reglas duras

- Leer siempre `AGENTS.md`, `GDD.md`, `README.md` y el código del área afectada.
- No escribir código ni modificar archivos de implementación desde esta skill.
- No probar en navegador. La validación se planifica como tipos, build y revisión estática.
- No inventar APIs de Phaser: si el plan depende de una, indicar que se verificará en
  `node_modules` de la versión instalada.
- Un plan por feature, en `docs/<feature>/PLAN.md`. Slug en kebab-case, estable y descriptivo.
- Si el agente está en Plan mode, no escribir el archivo: presentar el plan en la
  conversación y esperar a un agente con permiso de escritura.
- Un plan no se considera aprobado hasta que el usuario lo diga explícitamente.

## Flujo

1. **Reconocimiento**: leer los documentos y localizar los módulos implicados.
2. **Aclaración**: hacer como máximo una ronda de preguntas concretas si hay ambigüedad
   de alcance, controles, reglas de gameplay o persistencia.
3. **Slug**: elegir el nombre de la carpeta, por ejemplo `tutorial-nivel-1`.
4. **Plantilla**: copiar `templates/PLAN.md` a `docs/<feature>/PLAN.md`.
5. **Metadata**: rellenar título, feature, versión, fechas, estado `proposed` y etiquetas.
6. **Diseño**: describir el comportamiento esperado antes de las tareas.
7. **Tareas atómicas**: dividir el trabajo en unidades comprobables y agruparlas por área.
8. **Criterios**: cada tarea debe tener archivos, cambio y criterio de aceptación.
9. **Riesgos**: incluir decisiones abiertas, supuestos y lo que queda fuera de alcance.
10. **Revisión**: comprobar que no hay tareas duplicadas, vagas ni dependencias ocultas.
11. **Presentación**: enseñar el plan y pedir aprobación explícita.
12. **Aprobación**: solo entonces cambiar `status` a `approved`, rellenar `approved` y
    `approved_by`, y actualizar `updated`. Si hay cambios, subir `version`.

## Anatomía obligatoria del plan

- Metadata YAML.
- Contexto y objetivo.
- Alcance y fuera de alcance.
- Decisiones y supuestos.
- Diseño funcional o de contenido.
- Tareas agrupadas, con checkboxes `- [ ]`.
- Verificación.
- Documentación.
- Riesgos.
- Registro de ejecución.
- Aprobación.

## Calidad de una tarea atómica

Una tarea es atómica si:

- tiene un resultado observable;
- toca un área concreta y, como mucho, unos pocos archivos;
- se puede completar sin esperar a otra tarea no terminada;
- tiene un criterio de aceptación verificable sin navegador;
- no mezcla refactor, feature y documentación en el mismo paso.

## Anti-patrones

- "Implementar el tutorial" como única tarea.
- Tareas sin archivos o sin criterio.
- Planes que dependen de probar en navegador.
- Cambiar reglas de gameplay sin actualizar `GDD.md` en el mismo plan.
- Aprobar el plan por silencio: la aprobación debe ser explícita.
- Añadir dependencias o tests E2E sin justificarlo y sin aprobación aparte.
