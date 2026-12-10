---
name: SDD Apply
description: Ejecuta un plan aprobado de docs/<feature>/PLAN.md tarea por tarea, actualizando checkboxes, registro y estado; valida con typecheck/build y sin navegador.
---

# SDD Apply

## Cuándo usarla

- Cuando exista `docs/<feature>/PLAN.md` con `status: approved`.
- Cuando el usuario pida ejecutar, aplicar o continuar un plan ya aprobado.
- Cuando haya que retomar un plan en `in-progress` o `blocked`.

No la uses si el plan no está aprobado o si el usuario pide un cambio de alcance:
en ese caso, primero hay que volver a `sdd-plan`.

## Preflight

1. Leer `AGENTS.md`.
2. Leer el plan completo y comprobar `status`.
3. Si `status` no es `approved` ni `in-progress`, detenerse y pedir aprobación.
4. Leer `GDD.md`, `README.md` y el código de los módulos afectados.
5. Verificar que las tareas pendientes no contradicen reglas del proyecto.
6. Si hay un bloqueo o una decisión abierta, detenerse antes de tocar código.

## Flujo de ejecución

1. Cambiar `status` a `in-progress` y actualizar `updated`.
2. Recorrer los grupos en orden, respetando dependencias.
3. Para cada tarea:
   - releer solo el contexto necesario;
   - verificar la API de Phaser en `node_modules`;
   - hacer el cambio mínimo y localizado;
   - ejecutar la verificación acordada;
   - marcar la tarea con `- [x]`;
   - añadir una fila al registro de ejecución.
4. No adelantar tareas de otros grupos si eso genera conflictos.
5. Al terminar un grupo, ejecutar `npm run build` y revisar el diff.
6. Al terminar todo, comprobar la definición de terminado y pasar `status` a `done`.

## TDD y verificación en este proyecto

- Cada tarea ya trae su criterio de aceptación: ese criterio es el "test" mínimo.
- Si existe lógica pura y un runner sin navegador, escribir primero el test y luego la
  implementación. Hoy el proyecto no tiene runner de tests: no añadirlo sin aprobación.
- La verificación estándar es `npm run build`, revisión de tipos y lectura cuidadosa.
- Prohibido abrir navegador, servidor de desarrollo, WebDriver, Playwright, Puppeteer,
  capturas o pruebas E2E.
- Si una tarea no se puede verificar estáticamente, el plan debe decirlo antes de ejecutarla.

## Actualización del plan

- Mantener el plan como fuente de verdad del progreso.
- `- [ ]` pendiente, `- [x]` hecho.
- Añadir al registro: fecha, tarea, resultado y notas.
- Si una tarea cambia de alcance, parar, volver a `sdd-plan`, subir `version` y pedir
  aprobación de nuevo.
- Si algo bloquea, poner `status: blocked` y documentar el bloqueo.
- No borrar tareas ni reescribir el plan para que parezca terminado.

## Definition of Done

- Todas las tareas del plan están marcadas.
- `npm run build` pasa.
- No hay código muerto, logs ni cambios fuera de alcance.
- `GDD.md` y `README.md` están actualizados si cambió el comportamiento.
- El diff se revisó.
- `status: done` y fecha de cierre en la metadata.

## Reglas duras

- No implementar nada que no esté en el plan aprobado.
- No tocar movimiento, daño, checkpoints o guardado sin una tarea explícita.
- No usar skills de Phaser salvo que la tarea lo exija; uno a la vez.
- No eliminar ni sobrescribir trabajo ajeno sin investigarlo antes.
- No cerrar una tarea "probándola" en un navegador. Nunca.
