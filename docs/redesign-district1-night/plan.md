---
feature: "redesign-district1-night"
title: "Rediseño de district1-night"
status: done
version: 1
spec: spec.md
spec_version: 1
tasks: tasks.md
tasks_version: 1
created: "2026-12-11"
updated: "2026-12-11"
approved: true
approved_by: "user"
---

# Rediseño de district1-night — Diseño y plan

> Cómo. Parte de `spec.md` (no lo repite) y no contiene tareas: eso vive en `tasks.md`.

## 1. Resumen

Se recompone `district1-night` en `backgrounds.ts` y `textures.ts`: fuera lluvia, luna menguante compartida por fondo/halo, ventanas divididas en dos capas pulsantes, más nubes y dos nieblas como texturas TileSprite. No cambia el runtime salvo retirar el grupo `rain`. Responde a `REQ-01`–`REQ-09`.

## 2. Decisiones

| Decisión | Elegida | Alternativa descartada | Motivo |
|---|---|---|---|
| Lluvia | Eliminar definición, textura y grupo | Mantenerla con alpha 0 | La petición es eliminarla; evita coste y resto muerto |
| Luna | Helper compartido fondo/halo con sombra recortada | Pintar halo completo o luna nueva independiente | Recupera la menguante histórica y evita doble silueta |
| Cráteres | Rects deterministas sobre la zona iluminada | Ruido aleatorio libre | Deben quedar dentro de la parte visible |
| Ventanas | Base tenue + dos capas pulsantes desfasadas | Tween por ventana o textura animada frame a frame | Reutiliza `pulseAlpha` y coste constante |
| Nubes/niebla | Texturas TileSprite con velocidad ambiental | Partículas o sistema meteorológico nuevo | Una generación al arrancar y cero trabajo por frame |
| Grupos parallax | Reutilizar `far` y `near` | Nuevos grupos `clouds`/`fog` | El runtime no necesita más ramas de deriva |
| Alcance | Solo `district1-night` | Generalizar varios fondos | ID único actual y cambio acotado |

## 3. Diseño

### 3.1 Composición de capas

Orden de definición = orden de creación. Todas quedan por detrás del gameplay.

| ID | Textura | Grupo | Depth | Parallax | Alpha / pulso | Velocidad |
|---|---|---|---|---|---:|---|
| `halo` | `bg-halo` | `far` | -21 | 0.12 / 0.05 | 0.18; pulso 0.14–0.28 / 2600 ms | — |
| `far` | `bg-far` | `far` | -20 | 0.12 / 0.05 | 1 | — |
| `stars-a` | `bg-stars-a` | `far` | -19 | 0.12 / 0.05 | Pulso actual | — |
| `stars-b` | `bg-stars-b` | `far` | -19 | 0.12 / 0.05 | Pulso actual opuesto | — |
| `clouds` | `bg-clouds` | `far` | -18 | 0.18 / 0.07 | 0.48 | 0.012 / 0 |
| `fog-far` | `bg-fog-far` | `far` | -15 | 0.24 / 0.08 | 0.16 | -0.008 / 0 |
| `near` | `bg-near` | `near` | -10 | 0.32 / 0.12 | Definición actual y overrides por presentación | — |
| `windows-a` | `bg-windows-a` | `near` | -9 | 0.32 / 0.12 | Pulso 0.25–1 / 2200 ms | — |
| `windows-b` | `bg-windows-b` | `near` | -9 | 0.32 / 0.12 | Pulso 1–0.25 / 2200 ms | — |
| `beacons-a` | `bg-beacons-a` | `near` | -8 | 0.32 / 0.12 | Pulso actual | — |
| `beacons-b` | `bg-beacons-b` | `near` | -8 | 0.32 / 0.12 | Pulso actual opuesto | — |
| `fog-near` | `bg-fog-near` | `near` | -6 | 0.38 / 0.14 | 0.22 | 0.010 / 0 |

- `ParallaxLayerGroup` pasa a ser solo `'far' | 'near'`.
- Se elimina la capa `rain`, la textura `bg-rain` y su `seededRandom`.
- `getBackgroundDefinition(id, presentation)` y el override de la capa `near` se conservan.

### 3.2 Luna menguante y cráteres

- Nuevo helper en `textures.ts`, por ejemplo `drawWaningMoon(ctx, cx, cy, radius, color, punchShadow)`.
- Silueta histórica: disco en `(398, 48)` r=13; sombra desplazada a `(403, 44)` r=11.
- En `bg-far`: dibujar el disco, pintar la sombra con el color de cielo y añadir cráteres `moonShade` solo dentro de la zona iluminada resultante (arcos izquierdo/inferior).
- En `bg-halo`: dibujar el disco ampliado y recortar la misma sombra con `destination-out`, de modo que el halo también sea menguante y no se pinte un disco opaco.
- Cráteres deterministas mediante rects/núcleos pequeños; sin nuevas llamadas RNG que alteren la secuencia de estrellas/montañas.

### 3.3 Ventanas parpadeantes

- Durante la generación actual de `bg-near`, registrar cada ventana iluminada con posición, color ya elegido y orden secuencial.
- `bg-near` pinta la base de todas las ventanas en tono tenue.
- `bg-windows-a` pinta los índices pares en su color cálido/cian original; `bg-windows-b`, los impares.
- Ambas texturas se dibujan con offsets `-480, 0, 480` para cubrir el wrap actual de edificios.
- La asignación por índice no consume RNG adicional y conserva la secuencia de construcción de la ciudad.
- Las antenas y `bg-beacons-a/b` no cambian.

### 3.4 Nubes y niebla

- `bg-clouds`: nueva semilla local; 10–14 agrupaciones de círculos/rects pixelados en tonos azules claros con alfa por píxel. Dibujar cada elemento con offsets X `-480, 0, 480`.
- `bg-fog-far`: bandas alargadas y suaves en la zona de montañas/skyline; offsets X/Y para repetición continua.
- `bg-fog-near`: bandas bajas y más densas sobre la base urbana; offsets X/Y.
- Colores `rgba` fríos y alpha por forma contenidos para no lavar plataformas ni colectibles.
- La deriva procede de `velocity` y `advanceAmbient` existentes; no se añaden partículas ni objetos por frame.

### 3.5 Determinismo y rendimiento

- Todas las texturas se generan una vez en `BootScene` mediante `createTextures`.
- Nuevas semillas locales solo para nubes/nieblas; no debe cambiar el orden RNG de estrellas, ciudad ni balizas.
- El runtime conserva un `TileSprite` y como máximo un tween de pulso por capa.
- Total previsto: 12 capas TileSprite, todas detrás del gameplay.

### 3.6 APIs de Phaser verificadas

Versión instalada: Phaser `4.2.1`.

- `TileSprite` y `tilePositionX/Y` (`node_modules/phaser/types/phaser.d.ts:74472`, `:74625`).
- `TweenManager.add()` para `pulseAlpha` (`node_modules/phaser/types/phaser.d.ts:147173`).
- Canvas textures mediante el patrón ya usado por `makeTexture(scene, key, w, h, draw)` en `textures.ts`.

No se introducen APIs fuera de este conjunto sin verificarlas y actualizar esta sección.

## 4. Impacto

- **Código/módulos:** `src/game/backgrounds.ts`, `src/game/textures.ts`, `src/systems/ParallaxBackground.ts` solo si el compilador exige retirar el grupo `rain`.
- **Datos:** se eliminan textura `bg-rain` y se añaden `bg-clouds`, `bg-fog-far`, `bg-fog-near`, `bg-windows-a` y `bg-windows-b`.
- **Escenas/Lab:** sin cambios; siguen seleccionando por `backgroundId` y presentación.
- **Documentación:** `GDD.md` §9.1 y `README.md` (estado del fondo) dejan de mencionar lluvia.
- **Gameplay:** sin cambios.

## 5. Verificación

Método general: build de producción tras cada grupo y auditorías `grep`. Nunca navegador.

| REQ | Método |
|---|---|
| REQ-01 | `grep` sin `bg-rain`, capa `rain` ni grupo `'rain'` en definición/runtime/texturas. |
| REQ-02 | Revisión del helper y texturas `bg-far`/`bg-halo`: misma silueta menguante y cráteres solo en zona iluminada. |
| REQ-03 | Definición con `windows-a/b` y pulsos opuestos; registro de ventanas sin RNG adicional. |
| REQ-04 | Capa `clouds` con velocidad/parallax y offsets de wrap en la textura. |
| REQ-05 | Capas `fog-far`/`fog-near` con depth negativa, alpha contenida y offsets de wrap. |
| REQ-06 | Las capas existentes de estrellas, ciudad y balizas permanecen en la definición. |
| REQ-07 | Sin cambios en llamadas de escenas; `npm run build`. |
| REQ-08 | Una sola generación en `makeBackgrounds`; sin tweens/objetos por ventana o partícula nueva. |
| REQ-09 | Revisión de `GDD.md` y `README.md` contra la composición final. |

## 6. Riesgos y bloqueos

- Que el halo recortado deje un borde visible sobre `bg-far`.
- Que los cráteres caigan sobre la sombra y dejen de leerse como superficie lunar.
- Que la niebla reduzca contraste en plataformas o parezca un rectángulo.
- Costuras al repetir nubes/niebla en los bordes del tile.
- Alterar la secuencia RNG de la ciudad al registrar ventanas.

Mitigación: helper lunar único, offsets de wrap, alphas bajas y registro de ventanas sin llamadas RNG nuevas.

## 7. Aprobación

- [x] El usuario revisó `spec.md`, este plan y `tasks.md`.
- [x] Alcance y decisiones cerrados; versiones fijadas en la metadata.
- [x] `status: approved`, `approved: true`, `approved_by: user`, `updated: 2026-12-11`.
