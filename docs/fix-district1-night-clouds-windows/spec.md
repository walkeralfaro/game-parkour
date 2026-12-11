---
feature: "fix-district1-night-clouds-windows"
title: "Corrección de nubes y ventanas de district1-night"
status: approved
version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Corrección de nubes y ventanas de district1-night — Especificación

> Qué y por qué. Sin diseño ni tareas: eso vive en `plan.md` y `tasks.md`.
> Cada requisito tiene id estable (`REQ-*`) para trazarlo en ambos documentos.

## 1. Problema y contexto

- `district1-night` incluye `fog-far` y `fog-near`; la niebla cercana queda por delante de las ventanas y reduce su contraste.
- Las nubes actuales se dibujan en canvas como círculos aislados (`bg-clouds` en `textures.ts`), por lo que se leen como manchas, no como nubes.
- Las ventanas tienen base tenue y dos capas con pulso `0.25–1` durante 2200 ms; el cambio es demasiado sutil a 480×270.
- Las texturas actuales se generan por código en `textures.ts`; no existe un asset SVG de nubes.

## 2. Objetivo

Eliminar la niebla, dibujar nubes reconocibles como siluetas SVG con canal alfa y hacer que el parpadeo de las ventanas sea claramente visible, sin alterar gameplay ni el resto del fondo.

## 3. Alcance

### Dentro

- Eliminar capas, texturas y generación de niebla lejana/cercana.
- Crear un asset SVG de nubes a pantalla completa y cargarlo como textura del fondo.
- Dar transparencia real a las nubes mediante alfa en el SVG y en la capa.
- Corregir el contraste, halo y ritmo del pulso de las ventanas.
- Actualizar la documentación afectada tras implementar.

### Fuera

- Nuevos fondos, escenas o IDs de fondo.
- Cambios de gameplay, parallax general o presentaciones existentes.
- Partículas meteorológicas o runtime de clima nuevo.
- Restaurar lluvia.
- Verificación con navegador.

## 4. Requisitos

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| REQ-01 | La niebla se eliminará por completo de `district1-night`. | No existen capas/texturas `bg-fog-far` ni `bg-fog-near` en definición o generación. |
| REQ-02 | Las nubes serán siluetas SVG reconocibles, no círculos/manchas aislados. | Existe un asset SVG de nubes con formas continuas y bases coherentes, cargado como `bg-clouds`. |
| REQ-03 | Las nubes usarán canal alfa. | El SVG tiene fondo transparente y opacidades por forma; la textura `bg-clouds` no es un rectángulo opaco. |
| REQ-04 | El parpadeo de ventanas será claramente visible. | Base oscura, halo/núcleo brillante y pulsos opuestos de alto contraste y ciclo corto. |
| REQ-05 | Ninguna capa posterior tapará las ventanas. | Tras retirar la niebla, solo quedan por delante balizas y elementos de gameplay. |
| REQ-06 | La textura de nubes repetirá sin costuras horizontales al hacer scroll. | Las nubes que cruzan un borde tienen copia desplazada una anchura de tile. |
| REQ-07 | Se conservarán luna menguante, estrellas, ciudad, antenas, neones y presentaciones. | Esas capas y `getBackgroundDefinition(id, presentation)` permanecen equivalentes. |
| REQ-08 | El fondo seguirá siendo determinista y eficiente. | SVG cargado una vez al arrancar; sin tweens/objetos por ventana ni trabajo nuevo por frame. |
| REQ-09 | La documentación reflejará el resultado. | `GDD.md` y `README.md` ya no describen niebla ni nubes canvas; describen SVG con alfa y parpadeo corregido. |

## 5. Restricciones

- `AGENTS.md`: validación solo estática; nunca navegador.
- El asset SVG forma parte del repo y se carga con la API de Phaser verificada en `plan.md`.
- Sin dependencias nuevas, enums, parameter properties ni `any` nuevos.
- No cambiar IDs de fondo, escenas, gameplay ni guardado.
- La excepción al pixel art procedural de `GDD.md` debe quedar documentada para este asset.
- Texturas TileSprite continuas en X y por detrás del gameplay.

## 6. Supuestos y preguntas abiertas

| # | Supuesto o pregunta | Estado |
|---|---|---|
| S-01 | Niebla fuera significa borrar ambas capas y texturas, no bajar su alpha. | Cerrado por petición explícita |
| S-02 | Las nubes SVG se autoran como asset `480×270` y se cargan en `BootScene.preload`. | Cerrado por diseño propuesto |
| S-03 | Se conservan dos subconjuntos de ventanas, con mayor contraste y ciclo más corto. | Cerrado por corrección del efecto existente |
| S-04 | La excepción SVG se documenta en `GDD.md` §9.1. | Cerrado para mantener la fuente de verdad coherente |

## 7. Trazabilidad

| REQ | Diseño (`plan.md`) | Tareas (`tasks.md`) |
|---|---|---|
| REQ-01 | §3.1 | Grupo A |
| REQ-02 | §3.2 | Grupo B |
| REQ-03 | §3.2 | Grupo B |
| REQ-04 | §3.3 | Grupo A |
| REQ-05 | §3.1, §3.3 | Grupo A |
| REQ-06 | §3.2 | Grupo B |
| REQ-07 | §3.1, §4 | Grupo C |
| REQ-08 | §3.4 | Grupos A y B |
| REQ-09 | §4 | Grupo C |
