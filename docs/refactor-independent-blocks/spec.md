---
feature: "refactor-independent-blocks"
title: "Refactor de bloques independientes"
status: approved
version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Refactor de bloques independientes — Especificación

> Qué y por qué. Sin diseño ni tareas: eso vive en `plan.md` y `tasks.md`.
> Cada requisito tiene id estable (`REQ-*`) para trazarlo en ambos documentos.

## 1. Problema y contexto

- `GameScene.ts` crea personajes, enemigos, fondo y objetos de nivel; además concentra entrada, reglas, daño, checkpoints, hints, resultados y efectos.
- `LevelBuilder.ts` y `LevelGenerator.ts` duplican plataformas, paredes, coleccionables y chunks.
- `MemoryBeacon` y `ExitGate` no son clases: son imágenes en grupos cuya activación y consecuencias controla `GameScene`.
- `UIScene` lee y muta dependencia directa de `GameScene.hud` y llama métodos concretos de esa escena.
- Personajes, enemigos y plataformas dependen de condicionales por tipo, constantes dispersas o IDs de nivel.
- Referencias: `src/scenes/GameScene.ts`, `src/systems/LevelBuilder.ts`, `src/systems/LevelGenerator.ts`, `src/game/levels/types.ts`, `src/scenes/UIScene.ts`.

## 2. Objetivo

Cada elemento construible de un nivel debe poder instanciarse desde datos declarativos mediante su contrato, fábrica o registro, encapsular su estado y comportamiento, y reutilizarse en campaña, Carrera libre y Lab sin lógica especial por nivel en las escenas.

## 3. Alcance

### Dentro

- Contratos y extracción independiente de baliza de memoria, puerta de salida, personajes, fondo parallax, enemigos, plataformas/paredes/suelos, coleccionables, spawn, hints, HUD, entrada, audio/FX y registro de animaciones.
- Contratos de extensión para peligros y cachés temporales futuros, sin implementarlos.
- Unificación de primitivas y chunks entre `LevelBuilder` y `LevelGenerator`.
- Eliminación de condicionales por tipo concreto o ID de nivel en escenas y sistemas.
- Conservación verificable de niveles, comportamiento y guardado actuales.

### Fuera

- Nuevos niveles, personajes, enemigos, hazards o mecánicas jugables.
- Ascensor animado entre niveles, halls explorables o potenciadores temporales jugables.
- Cambios de movimiento, daño, checkpoints jugables, rangos, par o guardado.
- Editor externo, Tiled u otra dependencia.
- Verificación o automatización con navegador.

## 4. Requisitos

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| REQ-01 | Cada elemento construible por nivel tendrá tipo/ID, parámetros, contrato y fábrica o registro. | La creación de cada elemento se localiza en su módulo; escenas y builders no la instancian directamente. |
| REQ-02 | La baliza de memoria será independiente y encapsulará activación, estado visual y punto de respawn. | `GameScene` no mantiene su estado ni calcula el respawn desde constantes de suelo. |
| REQ-03 | La salida será independiente y emitirá su activación; la huida/persecución será un modo de aparición. | No existe construcción especial del perseguidor ni finalización condicionada por nivel en `GameScene`. |
| REQ-04 | Cada personaje tendrá registro con creación, animaciones/texturas y medidor especial. | Registrar un personaje no exige modificar la lógica de selección de escenas; Runner y Astronauta conservan su comportamiento. |
| REQ-05 | Cada enemigo expondrá configuración de spawn y capacidades de contacto/peligro. | No quedan comprobaciones `instanceof` de enemigos en `GameScene`; velocidad, patrulla, rango y modo proceden de datos. |
| REQ-06 | Suelo, plataforma y pared tendrán primitivas y perfiles de colisión compartidos; los chunks tendrán una sola implementación. | `LevelBuilder` y `LevelGenerator` no duplican primitivas ni funciones de chunk. |
| REQ-07 | El fondo parallax se seleccionará y configurará solo por definición. | Ninguna escena selecciona capas por nombre ni impone overrides propios de un fondo. |
| REQ-08 | El HUD consumirá una vista de solo lectura y emitirá acciones mediante comandos. | `UIScene` no lee `GameScene.hud` directamente ni llama métodos concretos de `GameScene`. |
| REQ-09 | Coleccionables, hints, spawn y contratos futuros tendrán aparición y eventos desacoplados. | No requieren lógica especial en escenas ni en builders más allá de registrar su aparición. |
| REQ-10 | Entrada, audio, FX y animaciones tendrán proveedores o catálogos propios. | El jugador recibe la entrada normalizada desde un proveedor; los eventos FX están tipados en un catálogo. |
| REQ-11 | Ningún sistema dependerá de IDs concretos de nivel para comportarse. | La auditoría no encuentra condicionales por ID de nivel; las consecuencias se declaran como metadatos. |
| REQ-12 | Se conservará el comportamiento actual de campaña, Carrera libre y Lab. | IDs, layout fijo, beats, seeds, par, totales, colisiones y guardado permanecen equivalentes; build y typecheck pasan. |
| REQ-13 | La documentación reflejará la estructura resultante sin declarar implementado lo futuro. | `GDD.md` y `README.md` coinciden con los módulos creados y conservan las reglas jugables. |

## 5. Restricciones

- Verificación exclusivamente estática: tipos, build producción y auditorías de código. Nunca navegador.
- `AGENTS.md`: sin enums ni parameter properties; sin `any` nuevos; sin dependencias sin justificar.
- Rendimiento: sin búsquedas, asignaciones ni creación de objetos por frame para resolver registros.
- Persistencia: una sola clave versionada; compatibilidad total con partidas existentes.
- Gameplay: no cambiar movimiento, daño, respawn, rangos, métricas ni completableidad.
- Phaser: cualquier API nueva debe verificarse en la versión instalada y citarse en `plan.md`.
- Limpieza: los elementos con tweens o listeners deben liberarlos al destruirse o apagarse la escena.

## 6. Supuestos y preguntas abiertas

| # | Supuesto o pregunta | Estado |
|---|---|---|
| S-01 | Esta feature es un refactor sin cambios de comportamiento; ascensor visual, potenciadores y personajes futuros quedan como contratos. | Cerrado — aprobado por el usuario el 2026-12-11 |
| S-02 | `MemoryBeacon` designa el checkpoint/baliza de memoria actual; `ExitGate` designa la actual salida/futuro ascensor. | Cerrado — aprobado por el usuario el 2026-12-11 |
| S-03 | El catálogo inicial conserva suelo, plataforma unidireccional y pared actuales; sólidos completos, móviles y degradables son contratos futuros. | Cerrado — aprobado por el usuario el 2026-12-11 |
| S-04 | `save.ts` solo podrá centralizar el registro de personajes manteniendo compatibilidad y selección actual. | Cerrado — aprobado por el usuario el 2026-12-11 |

## 7. Trazabilidad

| REQ | Diseño (`plan.md`) | Tareas (`tasks.md`) |
|---|---|---|
| REQ-01 | §3.1–§3.2 | Grupo A |
| REQ-02 | §3.4 | Grupo C |
| REQ-03 | §3.4 | Grupo C |
| REQ-04 | §3.5 | Grupo D |
| REQ-05 | §3.6 | Grupo D |
| REQ-06 | §3.3 | Grupo B |
| REQ-07 | §3.7 | Grupo E |
| REQ-08 | §3.8 | Grupo E |
| REQ-09 | §3.2, §3.6 | Grupos A y F |
| REQ-10 | §3.8 | Grupos D y E |
| REQ-11 | §3.2–§3.6 | Grupo F |
| REQ-12 | §3.1–§3.8, §5 | Todos los grupos |
| REQ-13 | §4 | Grupo F |
