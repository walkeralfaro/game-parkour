---
feature: "refactor-resolucion-gravedad-runner"
title: "Resolución, gravedad y rediseño del runner"
status: proposed
version: 1
created: "2026-12-10"
updated: "2026-12-10"
---

# Resolución, gravedad y rediseño del runner — Especificación

## 1. Problema y contexto

- El juego se ve pequeño y descentrado. Coexisten dos centradores: el CSS centra el
  canvas con flex en `#game` (`src/style.css:23-29`) y Phaser también lo centra con
  `autoCenter: CENTER_BOTH`, escribiendo sus propios márgenes
  (`src/game/config.ts:23-26`; en el fuente instalado, `ScaleManager.updateCenter`
  sobrescribe el CSS). La resolución lógica es 480×270 (`config.ts:10-11`).
- La gravedad global es 1500 px/s² (`config.ts:30`) y se percibe demasiado fuerte.
  El salto está calibrado a ella: velocidad 378 px/s ≈ 47 px de altura.
- El runner actual es una figura humanoide con bufanda
  (`drawRunner`, `src/game/textures.ts:96-171`): cabeza, torso, brazos y piernas con
  zapatos. Se quiere un traje-máquina de correr, no una persona.
- El Laboratorio (`LAB TEST` / tecla `T`) ya permite elegir personaje, fondo,
  coleccionables, enemigos, chunks y semilla; no ofrece resolución ni gravedad.

## 2. Objetivo

Juego bien centrado y ampliable desde el Lab, caída más suave sin romper las
métricas de salto de los niveles, y un runner rediseñado como exo-bot corredor.

## 3. Alcance

### Dentro

- Un solo mecanismo de centrado del canvas.
- Menú de resolución (zoom de pantalla) en el Laboratorio.
- Gravedad por defecto más baja y slider de gravedad en el Laboratorio.
- Rediseño visual del runner en todas sus poses (idle, respiración, parpadeo,
  correr, saltar, pared), manteniendo lienzo, body y claves de textura/animación.

### Fuera

- Cambiar la resolución lógica del mundo (480×270) ni las métricas de niveles.
- Cambiar el diseño del astronauta, enemigos o fondos.
- Persistir zoom/gravedad del Lab en el guardado.
- Probar en navegador.

## 4. Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| REQ-01 | El canvas queda centrado horizontal y verticalmente con un único mecanismo | En `style.css`/`config.ts` hay una sola fuente de centrado; sin márgenes duplicados |
| REQ-02 | Menú de resolución en el Lab: AUTO (FIT) y zoom 2x/3x/4x, aplicado al momento con clamp a la ventana | La lógica sigue 480×270; HUD y mundo no cambian de coordenadas; el zoom efectivo nunca supera el padre |
| REQ-03 | Gravedad por defecto más baja (≈1150 px/s²) en todo el juego | `config` y el Lab comparten una única constante por defecto |
| REQ-04 | Slider de gravedad en el Lab (600–1800), con previsualización en vivo; cerrar sin aplicar restaura, aplicar+reiniciar conserva | El valor se refleja en la física del mundo y en la etiqueta durante el arrastre |
| REQ-05 | Runner rediseñado como exo-bot corredor: casco-visera, núcleo, patas de cuchilla, alerones y cinta de energía; sin anatomía humana | Las 7 poses usan la silueta nueva en el mismo lienzo 12×20; body y claves intactos |
| REQ-06 | Sin regresión de métricas: con la gravedad nueva, la altura de salto simple y doble se mantiene (≈47/35 px) | Cálculo estático `v²/(2g)` dentro de ±2 px de los valores del GDD §8.1 |
| REQ-07 | Documentación actualizada | `GDD.md` (controles, §5.7, métricas §8.1, Lab) y `README.md` describen lo implementado |

## 5. Restricciones

- `AGENTS.md`: sin navegador; API verificada en `node_modules` (Phaser 4.2.1); build verde.
- Movimiento/daño/checkpoints/guardado no cambian salvo la gravedad y las velocidades
  de salto derivadas de ella (REQ-06).
- Los ajustes del Lab son de sesión: no se escriben en `localStorage`.

## 6. Supuestos y preguntas abiertas

| # | Supuesto | Estado |
| --- | --- | --- |
| S-01 | “Resolución” = zoom de pantalla sobre 480×270 lógicos, no un viewport lógico mayor | Cerrado por el usuario |
| S-02 | Concepto del runner: exo-bot corredor con cuchillas | Cerrado por el usuario |
| S-03 | Gravedad base ≈1150 en todo el juego + slider solo en el Lab | Cerrado por el usuario |
| S-04 | El slider se previsualiza en vivo; cerrar sin aplicar restaura el valor previo | Propuesto en `plan.md` |

## 7. Trazabilidad

| REQ | Diseño (`plan.md`) | Tareas (`tasks.md`) |
| --- | --- | --- |
| REQ-01 | §3.1 | A1 |
| REQ-02 | §3.2 | A2–A3 |
| REQ-03, REQ-06 | §3.3 | B1–B2 |
| REQ-04 | §3.3 | B3 |
| REQ-05 | §3.4 | C1 |
| REQ-07 | §4 | D1–D2 |
