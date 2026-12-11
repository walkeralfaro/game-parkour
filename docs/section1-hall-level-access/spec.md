---
feature: "section1-hall-level-access"
title: "Acceso a niveles de la Sección 1"
status: proposed
version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Acceso a niveles de la Sección 1 — Especificación

> Qué y por qué. Sin diseño ni tareas: eso vive en `plan.md` y `tasks.md`.
> Cada requisito tiene id estable (`REQ-*`) para trazarlo en ambos documentos.

## 1. Problema y contexto

- `LevelSelectScene` muestra una lista vertical de los niveles registrados en `CAMPAIGN_LEVELS`.
- Solo existen `1-1`–`1-4`; la Sección 1 objetivo tiene 12 niveles en 3 tramos.
- `1-1` es un tutorial fijo y no debe modificarse en esta feature.
- `MenuScene` continúa en el primer nivel sin resultado y `ResultsScene` enlaza al siguiente nivel registrado.
- El guardado ya contiene `unlocked` y `results` por nivel; no define secciones ni slots futuros.

## 2. Objetivo

Sustituir la lista actual por una navegación por secciones y niveles pensada para la Sección 1 completa, sin crear todavía los niveles 5–12 ni tocar el tutorial 1-1.

## 3. Alcance

### Dentro

- Vista global de las cinco secciones/anillos con una puerta por sección.
- Vista de la Sección 1 con sus 12 paradas agrupadas en tramos A, B y C.
- Slots existentes `1-1`–`1-4` lanzables según el guardado actual.
- Slots `1-5`–`1-12` visibles pero no lanzables hasta que exista su definición.
- Navegación con puntero/táctil y teclado en ambas vistas.
- Acceso desde el menú principal y retorno desde resultados al selector de sección cuando corresponda.

### Fuera

- Crear niveles `1-5`–`1-12` o modificar el layout, hints y espaciados de `1-1`.
- Hacer jugables las Secciones 2–5.
- Hall explorable con personaje caminando, física o cámara propia.
- Cambiar guardado, desbloqueos, rangos, reintentos o flujo de salida de nivel.
- Aplicar todavía la puerta de sección por fragmentos del diseño de campaña completa.

## 4. Requisitos

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| REQ-01 | Existirá una vista global de anillos con Spire en el centro y una puerta/selector por cada una de las cinco secciones. | Las cinco secciones son visibles; solo la Sección 1 puede abrirse en esta feature. |
| REQ-02 | Abrir la puerta de la Sección 1 mostrará su selector de niveles. | Desde la vista global se alcanza el selector de la Sección 1 en una acción. |
| REQ-03 | El selector de la Sección 1 mostrará exactamente 12 paradas agrupadas A/B/C. | Se ven `1-1`–`1-4`, `1-5`–`1-8` y `1-9`–`1-12` con su tramo. |
| REQ-04 | `1-1`–`1-4` conservarán su estado de desbloqueo y resultado desde el guardado. | Bloqueado, sin récord, rango/tiempo y 100 % se derivan de `unlocked/results` sin cambiar el schema. |
| REQ-05 | `1-5`–`1-12` aparecerán como próximos/bloqueados y nunca iniciarán un nivel. | Ninguna parada futura es interactiva ni llama a `GameScene` con una definición ausente. |
| REQ-06 | El tutorial `1-1` no se modificará. | Sin cambios en su layout fijo, hints, piezas ni espaciados; solo puede cambiar cómo se lanza desde el selector. |
| REQ-07 | La navegación será operable con puntero/táctil y teclado, con foco visible y vuelta atrás. | Se puede elegir sección, navegar paradas, confirmar y volver sin ratón o sin teclado. |
| REQ-08 | El acceso será gobernado por un catálogo de secciones/slots separado de las escenas. | Añadir una definición existente actualiza su slot sin lógica especial en la vista. |
| REQ-09 | Se conservarán continuar, siguiente nivel, reintentar y Carrera libre/Lab. | Menú, resultados y modos actuales mantienen sus rutas salvo el nuevo acceso al selector. |
| REQ-10 | La documentación reflejará el nuevo acceso y lo que sigue futuro. | `GDD.md` y `README.md` distinguen selector implementado, slots 5–12 futuros y hall caminable futuro. |

## 5. Restricciones

- `AGENTS.md`: sin navegador; verificación estática y build.
- Sin cambios de schema de guardado ni migración.
- Sin enums, parameter properties, `any` nuevos ni dependencias.
- Resolución lógica `480×270`: texto y targets legibles en móvil.
- No modificar `1-1`, sus hints ni el espaciado cerrado.
- No usar el fallback de `getLevel()` para lanzar slots inexistentes.
- Toda API de Phaser nueva debe verificarse en la versión instalada y citarse en `plan.md`.

## 6. Supuestos y preguntas abiertas

| # | Supuesto o pregunta | Estado |
|---|---|---|
| S-01 | Los slots 5–12 se muestran como «Próximamente» en lugar de ocultarse. | Cerrado para esta planificación |
| S-02 | La puerta de la Sección 1 está abierta; las secciones 2–5 quedan bloqueadas sin requisito de fragmentos todavía. | Cerrado para esta planificación |
| S-03 | El hall caminable queda fuera; esta feature puede usar una vista de hall/panel no explorable. | Cerrado para esta planificación |
| S-04 | «No modificar 1-1» se limita a su definición jugable; sí puede seleccionarse desde la nueva vista. | Cerrado por petición explícita |

## 7. Trazabilidad

| REQ | Diseño (`plan.md`) | Tareas (`tasks.md`) |
|---|---|---|
| REQ-01 | §3.2 | Grupo B |
| REQ-02 | §3.2–§3.3 | Grupos B y C |
| REQ-03 | §3.3 | Grupo C |
| REQ-04 | §3.1, §3.3 | Grupos A y C |
| REQ-05 | §3.1, §3.3 | Grupos A y C |
| REQ-06 | §3.4, §4 | Grupo C |
| REQ-07 | §3.4 | Grupos B y C |
| REQ-08 | §3.1 | Grupo A |
| REQ-09 | §3.4 | Grupo C |
| REQ-10 | §4 | Grupo D |
