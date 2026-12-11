---
feature: "redesign-core-visual-elements"
title: "Rediseño de elementos centrales"
status: approved
version: 1
created: "2026-12-11"
updated: "2026-12-11"
---

# Rediseño de elementos centrales — Especificación

> Qué y por qué. Sin diseño ni tareas: eso vive en `plan.md` y `tasks.md`.
> Cada requisito tiene id estable (`REQ-*`) para trazarlo en ambos documentos.

## 1. Problema y contexto

- Los checkpoints, la salida, el Barredor, el Vigía láser, plataformas, paredes, CHISPA y LATÓN ya tienen clases y fábricas independientes creadas en `textures.ts`.
- Sus siluetas actuales son simples y algunos elementos se confunden: plataforma y suelo comparten textura, la salida parece una baliza genérica y el Vigía apenas comunica cámara/emisor.
- `MemoryBeacon` usa `checkpoint`/`checkpoint-on` (`16×32`, cuerpo `14×30`).
- `ExitGate` usa `beacon` (`20×48`, cuerpo `18×46`) y no tiene estado visual al alcanzarla.
- `PlatformFactory` crea suelo/plataforma con texturas `plat-N` y pared `wall` (`16×48`).
- `Sweeper` usa `16×12`, cuerpo `14×10`; `SentryDrone`, `18×14`, cuerpo `16×10`, rayo horizontal por rectángulos.
- Ambos jugadores usan lienzos `12×20` y cuerpo `9×18`; sus animaciones dependen de claves de textura existentes.

## 2. Objetivo

Rediseñar la lectura visual de checkpoint, salida, dos enemigos, plataformas, paredes y ambos personajes, sin cambiar gameplay, física, tamaños de sprite/cuerpo ni datos de nivel.

## 3. Alcance

### Dentro

- Baliza de memoria inactiva/activa más reconocible como nodo/antena.
- Salida como cabina/puerta de ascensor con estado cerrado/al alcanzarla.
- Barredor de suelo y Vigía láser rediseñados, sin añadir tipos nuevos.
- Plataforma unidireccional, suelo y pared visualmente diferenciados.
- Redibujo de poses de CHISPA y LATÓN, incluida la pose jetpack.
- Actualización documental alineada con el nuevo lenguaje visual.

### Fuera

- Cambios de movimiento, daño, tiempos, rangos, velocidades, cuerpos o colisiones.
- Nuevos enemigos, plataformas móviles, hazards o personajes jugables.
- Cambios en layout/hints de `1-1` o en datos de niveles.
- Assets externos nuevos; se conserva la excepción SVG ya aprobada para nubes.
- Verificación con navegador.

## 4. Requisitos

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| REQ-01 | La baliza de memoria se leerá como nodo/antena y su estado activo será inequívoco. | Texturas `checkpoint`/`checkpoint-on` conservan `16×32`; activo añade señal/núcleo luminoso sin cambiar cuerpo ni respawn. |
| REQ-02 | La finalización se leerá como puerta de ascensor cerrada/abierta. | `beacon` representa la cabina cerrada y `beacon-open` su estado alcanzado; cuerpo `18×46` y evento/modo intactos. |
| REQ-03 | El enemigo de suelo se leerá como barredor pisoteable. | Silueta baja con orugas/cepillo y ojo; conserva `16×12`, cuerpo `14×10`, patrulla y pisotón. |
| REQ-04 | El enemigo láser se leerá como cámara/centinela con emisor. | Silueta con ojo/emisor y telegraph/rayo distinguibles; conserva `18×14`, cuerpo `16×10`, rango y tiempos. |
| REQ-05 | Plataforma y suelo serán visualmente distintos sin cambiar su perfil. | Plataforma ligera unidireccional; suelo con cuerpo/borde de azotea; ambos mantienen alturas y colisiones actuales. |
| REQ-06 | La pared se leerá como superficie escalable de wall-jump. | Conserva `wall` `16×48`, cuerpo y posición; añade agarres/chevrons y borde superior legibles. |
| REQ-07 | CHISPA conservará poses/claves y ganará legibilidad como exo-bot corredora. | Mismos canvas `12×20`, claves de animación y cuerpo `9×18`; visor, núcleo, bufanda y cuchillas diferenciados. |
| REQ-08 | LATÓN conservará poses/claves y se leerá como robot simple con traje encontrado. | Mismos canvas `12×20`, claves y cuerpo `9×18`; casco, mochila, manguera, parches y jetpack diferenciados. |
| REQ-09 | No habrá cambios jugables ni de datos. | Sin tocar layouts, beats, seeds, guardado, velocidades, daños, tiempos de láser ni cuerpos de física. |
| REQ-10 | La documentación reflejará el nuevo lenguaje visual sin prometer tipos futuros. | `GDD.md` y `README.md` describen los elementos actuales; torreta/minas/jefe siguen como futuros. |

## 5. Restricciones

- `AGENTS.md`: pixel art procedural por código salvo la excepción SVG de nubes ya documentada.
- Conservar claves y dimensiones de textura usadas por hints, menú, Lab y animaciones.
- Conservar offsets/cuerpos actuales para no alterar saltos, wall-jump, pisotón ni overlaps.
- Sin assets externos nuevos ni dependencias.
- Validación solo estática: build, tipos y auditoría de claves/dimensiones.
- No tocar el layout ni hints de `1-1`; solo cambian sus texturas globales.

## 6. Supuestos y preguntas abiertas

| # | Supuesto o pregunta | Estado |
|---|---|---|
| S-01 | El rediseño es visual y conserva gameplay/física/datos. | Cerrado por el alcance de esta petición |
| S-02 | Solo hay dos enemigos: Barredor de suelo y Vigía láser; `chase` es un modo del Vigía, no un tercer tipo. | Cerrado por `EnemyType` actual y GDD |
| S-03 | Se conservan claves y tamaños de textura actuales, con `beacon-open` como única clave nueva. | Cerrado para minimizar regresiones |
| S-04 | El suelo puede tener texturas propias aunque mantenga el perfil unidireccional actual. | Cerrado para distinguirlo sin cambiar colisiones |

## 7. Trazabilidad

| REQ | Diseño (`plan.md`) | Tareas (`tasks.md`) |
|---|---|---|
| REQ-01 | §3.1 | Grupo B |
| REQ-02 | §3.1 | Grupo B |
| REQ-03 | §3.2 | Grupo C |
| REQ-04 | §3.2 | Grupo C |
| REQ-05 | §3.3 | Grupo A |
| REQ-06 | §3.3 | Grupo A |
| REQ-07 | §3.4 | Grupo D |
| REQ-08 | §3.4 | Grupo D |
| REQ-09 | §3.5, §4 | Grupo E |
| REQ-10 | §4 | Grupo E |
