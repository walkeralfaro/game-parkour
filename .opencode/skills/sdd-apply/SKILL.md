---
name: SDD Apply
description: Ejecuta tasks.md tarea por tarea desde un plan.md aprobado, sin re-decidir diseño ni alcance; valida con build al cierre de grupo y sin navegador.
---

# SDD Apply

Principio: `plan.md` ya decidió, `tasks.md` ya ordenó. Esta skill solo ejecuta.

- No reanalizar spec, arquitectura ni alternativas.
- No releer el repo, el plan completo ni la spec en cada tarea.
- Si algo contradice lo aprobado, parar: no se rediseña aquí.

## Cuándo usarla

- `docs/<feature>/plan.md` en `approved`, `in-progress` o `blocked` (al retomar este último, el usuario debe haber resuelto el bloqueo en el plan) y su `tasks.md` existe.
- El usuario pide ejecutar, aplicar o continuar ese trabajo.

No si `plan.md` está `proposed`/`rejected` o si piden cambiar alcance: volver a `sdd-plan`.

## Preflight (una sola vez, barato)

1. Localizar la feature: la indicada por el usuario o el único `plan.md` con `status: approved|in-progress|blocked` (buscar solo en frontmatter).
2. Leer frontmatter de `plan.md` y `tasks.md`: comprobar que `spec_version`, `tasks_version` y `plan_version` coinciden entre ambos. Si no coinciden, parar.
3. Del plan, solo §2 (decisiones), §5 (verificación) y los títulos: es el mapa de la ejecución. No leer `spec.md` completa; un `REQ-*` concreto solo si un criterio resulta ambiguo.
4. Pasar `plan.md` y `tasks.md` a `status: in-progress` y actualizar `updated` (una vez).
5. Rigen las reglas de `AGENTS.md`: prohibido navegador/servidor/automatización; API solo en la versión instalada.

## Bucle por tarea

Elegir siempre la primera tarea `- [ ]` cuyas dependencias ya estén `- [x]`. En orden, sin paralelizar ni reordenar.

Para cada tarea, sin contexto extra:

1. Leer **solo** sus `Archivos:` (rangos o símbolos concretos, no archivos enteros si son grandes) y la sección de `plan.md` citada en su `Cambio:` (p. ej. §3.2), si la cita.
2. Si el cambio usa una API ya citada en el plan, confirmar solo esa firma en `node_modules` (grep dirigido). No explorar alternativas ni cargar skills de Phaser salvo que la tarea lo diga.
3. Aplicar el `Cambio:` literalmente, tocando solo sus `Archivos:`. Ajustar un import/tipo directo imprescindible para compilar está permitido y se anota en el registro; cualquier archivo, dependencia o decisión nueva no.
4. Verificar el `Criterio:` de forma barata: leer el diff de la tarea y el grep puntual que pida. El `npm run build` completo se hace **al cerrar cada grupo** (y al final), no en cada tarea: «build limpio» se certifica en ese checkpoint.
5. Si pasa: marcar `- [x]`, añadir una fila al registro (`fecha | tarea | hecho | nota ≤1 línea`) y seguir sin resumir la tarea al usuario.
6. Si no pasa y el arreglo está dentro del `Cambio:`/`Archivos:`, corregirlo ahí y repetir solo esa verificación.

## Bloqueos (parar, no decidir)

Parar ante la primera de estas situaciones; no improvisar una solución:

- La API instalada contradice al plan, o el criterio es imposible tal como está escrito.
- Hace falta un archivo/decisión no prevista, o el cambio exige tocar algo prohibido por `AGENTS.md` sin tarea explícita.
- Las versiones plan/tasks no coinciden (preflight) o una dependencia está sin marcar.

Acción: dejar la tarea sin marcar, poner `plan.md` y `tasks.md` en `status: blocked` con `updated`, fila en el registro (`bloqueado | motivo en 1 línea`) y reportar solo: tarea, motivo y qué debe cambiar en `sdd-plan`. Al retomar, el bucle continúa desde la primera tarea pendiente.

## Cierre

1. Al terminar cada grupo: `npm run build` + `git diff --stat` y lectura del diff del grupo. Si falla, volver a la última tarea del grupo y corregir solo dentro de su alcance; si no es posible, bloqueo según arriba.
2. Al terminar todas: ejecutar la lista **Cierre** de `tasks.md` tal cual (build final, diff sin restos/logs/código muerto, docs según `plan.md` §4).
3. Pasar `plan.md` y `tasks.md` a `status: done` con `updated`. `spec.md` no se toca: queda como versión histórica aprobada.
4. Informe final breve: feature, tareas completadas (n.º), resultado del build y, si aplica, el bloqueo. Nada de reexplicar el diseño.

## Reglas duras

- Nada que no esté en `tasks.md` + `plan.md` aprobado. Nada de rediseñar, reordenar ni «mejorar de paso».
- No añadir dependencias, test runners ni skills salvo que una tarea lo nombre explícitamente.
- No borrar tareas ni reescribir criterios para darlas por buenas; el registro dice la verdad.
- Prohibido cerrar tareas «probándolas» en navegador. Nunca.
