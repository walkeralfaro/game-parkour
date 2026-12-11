---
feature: "fix-district1-night-clouds-windows"
title: "Corrección de nubes y ventanas de district1-night"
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

# Corrección de nubes y ventanas de district1-night — Diseño y plan

> Cómo. Parte de `spec.md` (no lo repite) y no contiene tareas: eso vive en `tasks.md`.

## 1. Resumen

Se retiran las dos capas de niebla, se corrige el pulso de ventanas con base más oscura/halo y ciclo corto, y se sustituye `bg-clouds` canvas por un asset SVG transparente cargado por `BootScene.preload`. Responde a `REQ-01`–`REQ-09`.

## 2. Decisiones

| Decisión | Elegida | Alternativa descartada | Motivo |
|---|---|---|---|
| Niebla | Eliminar capas y `makeFog` | Bajar alpha o dejar solo una capa | Petición explícita y libera las ventanas |
| Nubes | Asset SVG autorado `480×270` cargado con `load.svg` | canvas con `pixelCircle` o paths equivalentes | Petición explícita de SVG y silueta continua |
| Alfa de nubes | `fill-opacity` por forma × alpha de capa | Color sólido con alpha global único | Transparencia por nube y canal alfa real |
| Ventanas | 2 subconjuntos, halo 5×5 + núcleo 3×3, pulso 0.05–1 / 900 ms | 3 subconjuntos o tween por ventana | Contraste visible sin runtime nuevo ni fases frágiles |
| Base de ventanas | Tonos muy oscuros | Base tenue actual | Al bajar el pulso deben parecer apagadas |
| Alcance | Solo `district1-night` en texturas/definición/Boot | Nuevo sistema meteorológico | Cambio acotado y verificable |

## 3. Diseño

### 3.1 Composición resultante

Se eliminan `fog-far` (`bg-fog-far`, depth -15) y `fog-near` (`bg-fog-near`, depth -6).

| Capa | Textura | Depth | Cambio |
|---|---|---:|---|
| `halo` | `bg-halo` | -21 | Sin cambio |
| `far` | `bg-far` | -20 | Sin cambio |
| `stars-a/b` | `bg-stars-a/b` | -19 | Sin cambio |
| `clouds` | `bg-clouds` | -18 | Ahora SVG; alpha de capa 0.55 |
| `near` | `bg-near` | -10 | Ventanas base más oscuras |
| `windows-a` | `bg-windows-a` | -9 | Pulso 0.05–1 / 900 ms |
| `windows-b` | `bg-windows-b` | -9 | Pulso 1–0.05 / 900 ms |
| `beacons-a/b` | `bg-beacons-a/b` | -8 | Sin cambio |

`ParallaxBackground` no necesita cambios: sigue usando TileSprite, `tilePositionX/Y`, velocidad ambiental y tweens de `pulseAlpha`.

### 3.2 Nubes SVG con alfa

- Nuevo asset `src/assets/bg-clouds.svg` con `viewBox="0 0 480 270"` y fondo transparente.
- Cada nube es una silueta continua formada por arcos superiores (varios lóbulos) y base inferior relativamente plana; no círculos sueltos ni rectángulos de niebla.
- Rellenos azulados con `fill-opacity` por nube entre `0.30` y `0.55`; ningún `<rect>` de fondo.
- Las nubes que crucen el borde horizontal se repiten con `transform="translate(±480 0)"` o con el mismo path desplazado, para que el TileSprite sea continuo.
- `BootScene.preload()` importa la URL del asset con `?url` y llama a `this.load.svg('bg-clouds', url, { width: 480, height: 270 })`.
- `createTextures()` deja de generar `bg-clouds` en canvas; la clave procede del Loader.
- La capa multiplica la alfa del SVG por `alpha: 0.55` en la definición.

### 3.3 Corrección del parpadeo de ventanas

Diagnóstico del efecto actual:

- Base `bg-near` todavía visible (`#21697a` / `#7a5a2e`).
- Pulso mínimo `0.25` y duración `2200 ms` por sentido.
- Núcleo de solo `3×3` a resolución lógica `480×270`.
- `fog-near` se renderiza por delante de las ventanas.

Corrección:

- Base de ventana casi apagada: cian `#153d4d`, cálida `#4d3517`.
- Cada ventana brillante dibuja primero un halo `5×5` con su color a alfa aproximada `0.30` y después el núcleo `3×3`.
- `windows-a`: alpha inicial y pulso `0.05 → 1`.
- `windows-b`: alpha inicial y pulso `1 → 0.05`.
- Duración de cada sentido: `900 ms`; los dos subconjuntos siguen opuestos.
- Se conserva la asignación por paridad secuencial y las mismas posiciones/RNG de ciudad.

### 3.4 Determinismo y rendimiento

- El SVG se carga una sola vez en `BootScene`.
- No se añaden tweens por ventana: siguen existiendo dos tweens de capa.
- La generación de ventanas no consume RNG adicional.
- Al eliminar `makeFog` desaparecen dos TileSprites y dos texturas canvas.

### 3.5 APIs de Phaser verificadas

Versión instalada: Phaser `4.2.1`.

- `LoaderPlugin.svg(key, url, svgConfig, xhrSettings)` (`node_modules/phaser/types/phaser.d.ts:90412`).
- `SVGFileConfig` y `SVGSizeConfig` (`node_modules/phaser/types/phaser.d.ts:100673`, `:100696`).
- `SVGFile.onProcess()` serializa el SVG en un Blob y lo carga como imagen; `addToCache()` lo guarda como textura (`node_modules/phaser/src/loader/filetypes/SVGFile.js:87`, `:195`).
- `TileSprite` y `tilePositionX/Y` (`node_modules/phaser/types/phaser.d.ts:74472`, `:74625`).
- `TweenManager.add()` para `pulseAlpha` (`node_modules/phaser/types/phaser.d.ts:147173`).

No se introducen APIs fuera de este conjunto sin verificarlas y actualizar esta sección.

## 4. Impacto

- **Código/módulos:** `src/assets/bg-clouds.svg`, `src/scenes/BootScene.ts`, `src/game/textures.ts`, `src/game/backgrounds.ts`.
- **Datos:** desaparecen `bg-fog-far` y `bg-fog-near`; `bg-clouds` pasa de canvas procedural a textura cargada desde SVG.
- **Escenas/gameplay:** sin cambios. `BootScene.preload` solo añade la carga.
- **Documentación:** `GDD.md` §9.1 (excepción SVG y fin de la niebla) y `README.md` (estado del fondo).
- **Build:** Vite debe emitir el asset importado con `?url` y la clave debe existir antes de `MenuScene.create`.

## 5. Verificación

Método general: build por grupo y auditorías `grep`. Nunca navegador.

| REQ | Método |
|---|---|
| REQ-01 | `grep` sin `fog-far`, `fog-near`, `bg-fog-*` ni `makeFog` en `src`. |
| REQ-02 | El SVG contiene paths continuos de nube; `grep` localiza `load.svg('bg-clouds', …)`. |
| REQ-03 | El SVG no define fondo opaco y usa `fill-opacity` por forma. |
| REQ-04 | Definición con pulso `0.05–1 / 900 ms`; base oscura y halo 5×5 + núcleo 3×3 en texturas. |
| REQ-05 | Ninguna capa de fondo queda entre `windows-a/b` y las balizas/gameplay salvo las propias balizas en -8. |
| REQ-06 | El SVG repite las nubes de borde a `±480`. |
| REQ-07 | Capas de luna/estrellas/ciudad/balizas y presentaciones sin cambios; `npm run build`. |
| REQ-08 | Carga única en `BootScene.preload`; sin tweens por ventana. |
| REQ-09 | Revisión de `GDD.md` y `README.md` contra la composición final. |

## 6. Riesgos y bloqueos

- Que `load.svg` rasterice con fondo incorrecto si el SVG no declara transparentes sus formas.
- Costuras al repetir el tile si una nube cruza el borde sin copia desplazada.
- Que el asset importado no se emita en build si se usa una ruta public en lugar de `?url`.
- Que el halo de ventana ensucie la fachada si crece demasiado.
- Que la excepción SVG contradiga `GDD.md` si no se documenta.

Mitigación: SVG autónomo sin rect de fondo, duplicados a `±480`, importación Vite `?url`, halo limitado a `5×5` y actualización documental en el mismo flujo.

## 7. Aprobación

- [x] El usuario revisó `spec.md`, este plan y `tasks.md`.
- [x] Alcance y decisiones cerrados; versiones fijadas en la metadata.
- [x] `status: approved`, `approved: true`, `approved_by: user`, `updated: 2026-12-11`.
