---
feature: "redesign-district1-night"
title: "Rediseño de district1-night"
status: approved
version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Rediseño de district1-night — Especificación

> Qué y por qué. Sin diseño ni tareas: eso vive en `plan.md` y `tasks.md`.
> Cada requisito tiene id estable (`REQ-*`) para trazarlo en ambos documentos.

## 1. Problema y contexto

- `src/game/backgrounds.ts` define `district1-night` con halo, fondo lejano, dos capas de estrellas, ciudad, balizas y lluvia.
- `src/game/textures.ts` genera una luna menguante en `bg-far`, pero `bg-halo` dibuja un disco completo superpuesto.
- Las ventanas iluminadas se dibujan estáticas dentro de `bg-near`; solo parpadean las puntas de antena.
- La lluvia existe como textura `bg-rain`, capa `rain` y grupo de parallax propio.
- No existen capas de nubes ni niebla.
- `src/systems/ParallaxBackground.ts` ya soporta capas, pulso de alfa y velocidad ambiental.

## 2. Objetivo

Rediseñar `district1-night` sin lluvia, con luna menguante craterizada, ventanas parpadeantes, nubes y niebla, manteniendo cielo estrellado, luces de neón, siluetas urbanas y legibilidad del gameplay.

## 3. Alcance

### Dentro

- Eliminar la capa, textura y grupo de lluvia de `district1-night`.
- Restaurar la lectura de luna en cuarto menguante y añadir cráteres visibles.
- Hacer parpadear subconjuntos de ventanas ya generadas.
- Añadir una capa de nubes y capas de niebla.
- Preservar montañas, ciudad, antenas, estrellas, neón y presentaciones por escena.
- Actualizar la documentación afectada tras implementar.

### Fuera

- Nuevos fondos, IDs de fondo o escenas.
- Cambios de gameplay, física, cámaras, iluminación global o paleta de entidades.
- Partículas meteorológicas en tiempo real o sistemas nuevos de clima.
- Assets externos o dependencias nuevas.
- Verificación con navegador.

## 4. Requisitos

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| REQ-01 | La lluvia se eliminará por completo de `district1-night`. | No existen capa/textura/grupo `rain` ni textura `bg-rain` en definición o generación. |
| REQ-02 | La luna volverá a leerse como cuarto menguante y tendrá cráteres sobre la zona iluminada. | Fondo y halo comparten la misma silueta menguante; ningún disco completo la cubre. |
| REQ-03 | Las ventanas de la ciudad parpadearán por subconjuntos desfasados. | Hay una base urbana estable y dos subconjuntos luminosos con pulso opuesto; no hay tweens por ventana. |
| REQ-04 | Existirá una capa de nubes en movimiento ambiental. | La capa usa velocidad y parallax declarados y su textura es continua al repetirse. |
| REQ-05 | Existirán capas de niebla frontal y urbana. | Ambas usan texturas repetibles, alpha contenida y quedan detrás de plataformas y entidades. |
| REQ-06 | Se conservarán cielo estrellado, montañas, ciudad, antenas y luces de neón. | Siguen las capas de estrellas, siluetas, ventanas cálidas/cian y balizas existentes. |
| REQ-07 | Se conservarán el ID `district1-night`, presentaciones y comportamiento de parallax actuales. | Las escenas existentes no cambian su selección de fondo ni sus llamadas al runtime. |
| REQ-08 | El rediseño será determinista y eficiente. | Texturas generadas una vez al arrancar con RNG sembrado; sin objetos, búsquedas ni tweens nuevos por frame. |
| REQ-09 | La documentación reflejará el fondo resultante. | `GDD.md` y `README.md` dejan de describir lluvia en Distrito 1 y describen luna, ventanas, nubes y niebla. |

## 5. Restricciones

- `AGENTS.md`: validación estática únicamente; build de producción permitido.
- Sin assets externos: todo el pixel art se genera por código.
- Sin enums, parameter properties, `any` nuevos ni dependencias.
- No alterar gameplay, depths de entidades ni legibilidad de plataformas/colectibles.
- Las texturas `TileSprite` deben repetir sin costuras visibles en X.
- API de Phaser solo en la versión instalada, citada en `plan.md`.

## 6. Supuestos y preguntas abiertas

| # | Supuesto o pregunta | Estado |
|---|---|---|
| S-01 | “Eliminar la lluvia” significa borrar capa/textura/grupo, no reducir su alpha. | Cerrado por petición explícita |
| S-02 | Se conserva la orientación histórica de la menguante ya dibujada en `bg-far`. | Cerrado por evidencia en `textures.ts` |
| S-03 | Nubes y niebla se resuelven con capas TileSprite y mecanismos existentes de velocidad/pulso. | Cerrado por reutilización del runtime actual |
| S-04 | El parpadeo de ventanas reutiliza `pulseAlpha` por capas. | Cerrado por reutilización del runtime actual |

## 7. Trazabilidad

| REQ | Diseño (`plan.md`) | Tareas (`tasks.md`) |
|---|---|---|
| REQ-01 | §3.1 | Grupo A |
| REQ-02 | §3.2 | Grupo A |
| REQ-03 | §3.3 | Grupo A |
| REQ-04 | §3.4 | Grupo B |
| REQ-05 | §3.4 | Grupo B |
| REQ-06 | §3.1–§3.4 | Grupos A y B |
| REQ-07 | §3.1, §4 | Grupo C |
| REQ-08 | §3.5 | Grupos A y B |
| REQ-09 | §4 | Grupo C |
