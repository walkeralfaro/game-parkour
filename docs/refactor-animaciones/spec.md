---
feature: "refactor-animaciones"
title: "Refactor de animaciones: idle, coleccionables y fondo independiente"
status: proposed
version: 1
created: "2026-12-10"
updated: "2026-12-10"
---

# Refactor de animaciones — Especificación

## 1. Problema y contexto

- El idle del jugador es un único frame estático (`player-idle`, `src/game/textures.ts:347`):
  al quedarse quieto no respira ni parpadea. El resto de poses se cambia a mano en
  `Player.updateTexture` (`src/objects/Player.ts:193-210`).
- Fragmentos y reliquias son `staticImage` sin clase propia creadas por los builders
  (`LevelBuilder.ts:277,371`, `LevelGenerator.ts:236`); al recogerse desaparecen al
  instante, solo con el burst de partículas (`GameScene.ts:514-541`). Jugador y enemigos
  sí tienen clase propia; plataformas, checkpoints y baliza, no.
- El fondo nocturno (`bg-far`/`bg-near`, `textures.ts:236-311`) ya tiene parallax por
  scroll, pero está hardcodeado y duplicado en GameScene, MenuScene, LevelSelectScene y
  ResultsScene, y `LevelDefinition` no declara qué fondo usa cada escenario
  (`src/game/levels/types.ts:49-60`). Las texturas son estáticas: nada destella ni cae.
- El HUD sí es independiente: vive en `UIScene` y no debe verse afectado.

## 2. Objetivo

Idle vivo, colectibles con clase propia que se animan solos y un fondo nocturno
ambientado y reemplazable por escenario, sin tocar gameplay.

## 3. Alcance

### Dentro

- Idle por frames (respiración + bufanda + parpadeo) integrado en `Player`.
- Clases propias `Orb` y `Core` con pulso ambiental y captura animada, instanciadas por
  ambos builders (campaña y Carrera libre).
- Fondo ambientado (estrellas, halo de luna, balizas, lluvia) sobre las capas actuales,
  en las 4 escenas que ya lo usan.
- Fondo como sistema independiente con definición declarativa por escenario
  (`backgroundId` en `LevelDefinition`); en este slice, `district1-night` en todo.
- Actualizar `GDD.md` y `README.md`.

### Fuera

- Movimiento, salto, daño, checkpoints, guardado, rangos y generación de niveles.
- Rediseño del arte del personaje (sigue el runner con visor y bufanda).
- Tercera capa de edificios; parpadeo de ventanas individuales.
- Encapsular plataformas, checkpoints y baliza en clases propias (otro refactor).
- Shaders/PostPipeline, dependencias o assets nuevos, pruebas en navegador.

## 4. Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| REQ-01 | Idle en suelo con respiración, bufanda con lag y parpadeo; deja de sonar al correr, saltar o morir | Secuencia de frames definida una sola vez; ningún `setTexture` compite con la animación; body del jugador intacto |
| REQ-02 | Fragmento (`orb`): clase propia, pulso ambiental y captura cian corta con anillo | Pulso y captura viven en su clase; una sola recogida por objeto aunque el jugador siga solapando |
| REQ-03 | Reliquia (`core`): clase propia, pulso y captura púrpura más larga que el fragmento | Igual que REQ-02, con duración y tinte propios diferenciables en el código |
| REQ-04 | Builders solo instancian colectibles; `GameScene` solo puntúa, da audio/cadena y burst | Sin `collectibleFx.ts`; ningún tween del colectible se crea fuera de su clase |
| REQ-05 | Fondo ambientado en partida, menú, selección y resultados | Overlays de estrellas, halo, balizas y lluvia presentes en las 4 escenas vía el sistema de fondo |
| REQ-06 | Fondo independiente y reemplazable por escenario | La escena no conoce claves `bg-*` ni factores numéricos; cambiar el fondo de un nivel = cambiar su `backgroundId` |
| REQ-07 | Sin cambios de gameplay | Conteos, audio, cadena, posiciones, hitboxes y factores de parallax efectivos idénticos a hoy |
| REQ-08 | Eficiencia y determinismo | Sin shaders ni dependencias; texturas generadas una vez con semilla fija; sin asignaciones por frame ni `Math.random` nuevo |
| REQ-09 | Documentación del comportamiento nuevo | `GDD.md` §5.4/§9.1 y `README.md` describen idle, colectibles y fondo según lo implementado |

## 5. Restricciones

- `AGENTS.md`: prohibido navegador/automatización; API de Phaser verificada en
  `node_modules` (4.2.1); build siempre verde; cambios mínimos y localizados.
- Las texturas de `bg-near` no cambian de layout: el orden de llamadas `randCity()`
  (semilla 7777) debe preservarse para que edificios y balizas alineen.
- HUD (`UIScene`) y posición/factores actuales del parallax no se tocan.

## 6. Supuestos y preguntas abiertas

| # | Supuesto | Estado |
| --- | --- | --- |
| S-01 | «Reliquias» = núcleos (`core`); «fragmentos» = orbes (`orb`) | Asumido; confirmar al aprobar |
| S-02 | Estilo de idle elegido: respirar + bufanda (no bob clásico ni flotación) | Cerrado por el usuario |
| S-03 | Captura sin shader: tween + anillo + burst existente | Cerrado por el usuario |
| S-04 | Fondo: ambientar capas existentes y aplicarlo en las 4 escenas | Cerrado por el usuario |

## 7. Trazabilidad

| REQ | Diseño (`plan.md`) | Tareas (`tasks.md`) |
| --- | --- | --- |
| REQ-01 | §3.1 | A1–A3 |
| REQ-02, REQ-03, REQ-04 | §3.2 | B1–B3 |
| REQ-05, REQ-06 | §3.3 | C1–C5 |
| REQ-07, REQ-08 | §3.2–§3.3, §5 | B1, C1, D3 |
| REQ-09 | §4 | D1–D2 |
