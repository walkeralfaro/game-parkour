---
feature: "refactor-independent-blocks"
title: "Refactor de bloques independientes"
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

# Refactor de bloques independientes — Diseño y plan

> Cómo. Parte de `spec.md` (no lo repite) y no contiene tareas: eso vive en `tasks.md`.

## 1. Resumen

Se extraen los elementos de nivel a contratos, fábricas y registros por dominio, y se centraliza la construcción en un contexto común para campaña, Carrera libre y Lab. Las escenas pasan a orquestar, sin poseer la creación ni las reglas especiales de cada elemento. Responde a `REQ-01`–`REQ-13`.

## 2. Decisiones

| Decisión | Elegida | Alternativa descartada | Motivo |
|---|---|---|---|
| Creación de elementos | Fábricas/registros por dominio | Instanciar desde builders y escenas | Añadir elementos sin tocar orquestadores |
| Datos de nivel | Tipos con ID y parámetros | Coordenadas interpretadas ad hoc por cada sistema | Un lenguaje común para los tres modos |
| Arquitectura de runtime | Clases Phaser + fábricas | ECS/componentes genéricos | Ciclos de vida Phaser directos y menor riesgo |
| Geometría procedural | Biblioteca compartida de chunks | Dos implementaciones Builder/Generator | Una sola fuente de verdad |
| Balizas y salida | Clases propias con eventos | `Image` en grupos controlados por `GameScene` | Estado, respawn y final encapsulados |
| Personajes | Registro con creador y registro de animaciones | `if` por personaje en cada escena | Extensión localizada en un registro |
| Enemigos | Capacidades y configuración en spawn | `instanceof` y constantes privadas | Contacto y peligro desacoplados de la escena |
| HUD | Vista reutilizable de solo lectura + comandos | Objeto mutable `GameScene.hud` | `UIScene` no depende de la clase concreta |
| Alcance | Refactor sin cambio de comportamiento | Añadir ascensor, power-ups o personajes | Verificación incremental y menor riesgo |

## 3. Diseño

### 3.1 Capas y contexto de construcción

- **Datos:** tipos de aparición/spawn y definiciones en `src/game/levels/types.ts`.
- **Construcción:** un contexto común recibido por fábricas y chunks; contendrá escena, RNG, grupos físicos/visual, totales y referencias ya creadas. Ubicación prevista: `src/systems/LevelBuildContext.ts`.
- **Objetos:** clases en `src/objects/`; cada una registra su destrucción/limpieza.
- **Servicios:** sesión HUD, entrada, audio y FX con interfaces propias.
- **Escenas:** componen servicios y registran colisiones/overlaps usando los grupos devueltos por el contexto.

El contexto se crea una vez por nivel. Los registros se resuelven al construir, nunca en `update`.

### 3.2 Contratos de nivel y aparición

- Toda aparición declara `kind`/ID y parámetros; las coordenadas concretas siguen siendo datos del nivel o del chunk.
- `EnemySpawn` conserva `type`, `mode`, `x`, `y`; incorpora parámetros opcionales con valores por defecto de la clase.
- `LevelDefinition` incorpora metadatos declarativos de progresión cuando un nivel los necesite, en lugar de comprobar su ID.
- El punto inicial forma parte del resultado de construcción y se declara una sola vez.
- Los futuros `hazard` y `powerup-cache` solo requieren un tipo de aparición y una interfaz; no se implementan en esta feature.

### 3.3 Plataformas y chunks

- Una fábrica única crea:
  - `ground`: composición de slices con el perfil actual de suelo/plataforma.
  - `platform`: perfil unidireccional actual (`down/left/right = false`).
  - `wall`: perfil sólido actual.
- Sólidos completos, móviles y degradables quedan como variantes futuras, no como primitivas implementadas ahora.
- `ChunkLibrary` recibe contexto, posición, dificultad y RNG, devuelve el ancho consumido y es la única implementación de `flat`, `gap`, `stairs`, `pillars`, `wall` y `bridge`.
- La selección procedural y el ritmo de llamadas RNG se conservan por separado en campaña y generador durante la migración para no alterar layouts; solo se comparte la geometría.
- `BuiltLevel` mantiene los grupos necesarios para colisiones existentes.

### 3.4 Baliza de memoria y puerta de salida

- `MemoryBeacon` sustituye a la imagen de checkpoint:
  - Estado `activated`.
  - Textura/estado visual propios.
  - Punto de respawn calculado desde su anclaje y offset de configuración.
  - Evento tipado al activarse; la escena solo aplica señales, cadena, audio y FX.
- `ExitGate` sustituye a la imagen de baliza de salida:
  - Configuración de modo `beacon | chase` procedente de la definición.
  - Evento tipado `reached`; completar el nivel sigue siendo responsabilidad de la escena.
  - El perseguidor se crea como aparición `sentry` en modo `chase`, con su posición declarada por el constructor; no como construcción especial de `GameScene`.

### 3.5 Personajes

- Registro único por personaje con:
  - ID actual (`runner`, `astronaut`).
  - Creador `(scene, x, y) => Player`.
  - Registro de animaciones para `BootScene`.
  - Texturas/claves necesarias para menú y Lab.
  - Lectura opcional del medidor especial mediante un método de `Player` (por ejemplo `getSpecialMeter()`), eliminando la dependencia pública de `jetpackFuel`.
- `AstronautPlayer` conserva su lógica de jetpack; `Player` conserva movimiento, coyote, buffer, wall-jump e impulso aéreo.
- El menú deja de alternar manualmente entre IDs y consume el registro.
- `save.ts` conserva compatibilidad; su unión de IDs se mantiene para los dos personajes actuales.

### 3.6 Enemigos, coleccionables, hints y spawn

- `enemyFactory` pasa a resolver también configuración por spawn. Cada enemigo expone como mínimo:
  - Capacidad de ser pisoteado y condiciones propias.
  - Límites de peligro para láser o contactos equivalentes.
  - Resultado de contacto desacoplado de su clase concreta.
- `GameScene` deja de comprobar `instanceof Sweeper/SentryDrone` y de crear al perseguidor directamente.
- `Orb` y `Core` conservan `Collectible`; su aparición pasa por el contexto/fábrica común.
- Los triggers de hints se publican como proveedores de datos; escaneo y renderizado quedan fuera de cada builder.
- El spawn inicial evita recalcular `START_X/GROUND_Y` en escenas y generadores.

### 3.7 Fondo parallax

- `getBackgroundDefinition(id)` sigue siendo la única fuente de selección.
- Los overrides visuales, incluido el alfa de cercanía, pasan a la definición u opciones entregadas por el llamante registrado; ninguna escena conoce nombres de capas.
- `ParallaxBackground` conserva avance ambiental, pulso y scroll mediante `tilePositionX/Y`.

### 3.8 HUD, entrada, FX y audio

- **HUD:** `GameScene` expone una vista reutilizable de solo lectura y comandos para pausa, sonido y Lab. `UIScene` depende de esa interfaz, no de la clase ni de campos mutables.
- **Entrada:** un proveedor propio normaliza teclado, táctil y gamepad y devuelve `PlayerInput`. Los botones táctiles escriben en el proveedor.
- **FX:** catálogo tipado de eventos y payloads. Los productores emiten eventos; el consumidor de efectos/audio deja de depender de strings dispersos.
- **Audio:** se mantiene el módulo singleton existente; los llamantes usan sus métodos actuales o eventos del catálogo, sin crear un segundo sistema.
- **Animaciones:** el registro de personajes las registra en `BootScene`; no se registran desde escenas de juego.

### 3.9 APIs de Phaser verificadas

Versión instalada: Phaser `4.2.1`.

- `StaticGroup` está documentado para geometría inmutable de niveles (`node_modules/phaser/types/phaser.d.ts:112510`).
- `Group.create(x, y, key, frame, visible, active)` (`node_modules/phaser/src/gameobjects/group/Group.js:308`).
- `physics.add.collider()` y `physics.add.overlap()` (`node_modules/phaser/types/phaser.d.ts:111659` y `:111670`).
- `TileSprite.tilePositionX/Y` (`node_modules/phaser/src/gameobjects/tilesprite/TileSprite.js:649`).
- `AnimationManager.create()` y `exists()` (`node_modules/phaser/types/phaser.d.ts:1568` y `:1477`).
- Emisión y escucha de eventos (`node_modules/phaser/types/phaser.d.ts:10989` y `:10998`).
- `TweenManager.add()` (`node_modules/phaser/types/phaser.d.ts:147173`).

No se introducen APIs fuera de este conjunto sin verificarlas y actualizar esta sección.

## 4. Impacto

- **Código/módulos:** tipos y contexto de nivel; fábricas de plataformas/chunks; `MemoryBeacon` y `ExitGate`; registros de personajes; capacidades/configuración enemigas; fondo, HUD, entrada y FX; integración en escenas.
- **Datos y guardado:** sin cambio de clave ni schema. La selección actual de personaje se conserva.
- **Documentación:** actualizar `GDD.md` §11–§12 y `README.md` (estructura) solo con módulos realmente creados.
- **Gameplay:** sin cambios de niveles, movimiento, daño, respawn, colisiones, rangos o modalidad infinita.

## 5. Verificación

Método general por grupo: `tsc`/build de producción y auditorías `grep` concretas. Nunca navegador.

| REQ | Método |
|---|---|
| REQ-01 | Inventario de imports e instanciaciones directas por elemento. |
| REQ-02 | Ausencia de `activatedCheckpoints`, texturas de checkpoint y cálculo de respawn en `GameScene`. |
| REQ-03 | Ausencia de construcción directa del perseguidor y de finalización por ID/tipo. |
| REQ-04 | Registro único; build; ausencia de alternancia binaria en menú/Lab. |
| REQ-05 | Ausencia de `instanceof Sweeper` / `instanceof SentryDrone` en escenas. |
| REQ-06 | Una sola implementación de primitivas/chunks; revisión de perfiles de colisión. |
| REQ-07 | Ausencia de nombres de capa y overrides en escenas. |
| REQ-08 | Ausencia de acceso directo a `gs.hud` y métodos concretos desde `UIScene`. |
| REQ-09 | Apariciones y eventos de coleccionables/hints/spawn localizados en sus módulos. |
| REQ-10 | Catálogo FX tipado y proveedor de entrada; ausencia de strings `fx-*` fuera del catálogo. |
| REQ-11 | Ausencia de condicionales por ID de nivel en `src/scenes` y `src/systems`. |
| REQ-12 | Diff de datos de `district1.ts`, revisión del orden RNG y `npm run build`. |
| REQ-13 | Contraste de `GDD.md`/`README.md` con el árbol real y esta especificación. |

## 6. Riesgos y bloqueos

- Alterar el orden de llamadas RNG al compartir chunks y cambiar niveles procedurales.
- Cambiar perfiles de colisión al renombrar suelo/plataforma/pared.
- Fugas de listeners o tweens en nuevos objetos.
- Importaciones circulares entre contexto, fábricas, objetos y escenas.
- Convertir el refactor en una reescritura completa de `GameScene`.
- Romper el guardado al tocar el registro de personajes.

Mitigación: extracción por grupos, build al cierre de cada grupo, conservación explícita de perfiles/RNG y auditorías de referencias antes de eliminar código.

## 7. Aprobación

- [x] El usuario revisó `spec.md`, este plan y `tasks.md`.
- [x] Alcance y decisiones cerrados; versiones fijadas en la metadata.
- [x] `status: approved`, `approved: true`, `approved_by: user`, `updated: 2026-12-11`.
