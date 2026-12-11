# Neon Parkour — Signal Run

Plataformas de parkour 2D con estética pixel art neón, música y efectos generados
por código. Corre, salta, encadena paredes y esquiva la seguridad de la ciudad
para entregar el Núcleo de Señal.

**Documento de diseño:** [GDD.md](./GDD.md)

## Ejecutar

```bash
npm install
npm run dev
```

Abre la URL que muestre Vite. Para compilar y previsualizar:

```bash
npm run build
npm run preview
```

## Controles

| Acción | Teclado | Táctil | Gamepad |
| --- | --- | --- | --- |
| Moverse | `A` / `D` o flechas | Botones `←` `→` | D-pad o stick izquierdo |
| Saltar | `Espacio`, `W` o `↑` | Botón de salto | `A` |
| Doble salto | Saltar otra vez en el aire (runner) | Igual | `A` otra vez |
| Jetpack (astronauta) | Mantener salto en el aire | Mantener salto | Mantener `A` |
| Salto en pared | Salta pegado a una pared | Igual | Igual |
| Impulso aéreo | `Shift` (desbloqueable) | Botón de impulso | `X` (desbloqueable) |
| Pausa | `P` o `Esc` | Botón `II` del HUD | `Start` |
| Silenciar | `M` | `SONIDO ON/OFF` del HUD | — |
| Reiniciar | `R` en pausa/resultados | Botón de resultados | — |

En escritorio puedes forzar los controles táctiles con `?touch=1`.

## Objetivo

- **Campaña:** completa los 4 niveles del Distrito 1 y llega a la baliza.
- **Fragmentos:** recoge orbes para subir el porcentaje y el rango.
- **Núcleos:** 3 por nivel, escondidos en rutas de riesgo.
- **Cadena:** encadena saltos, paredes, pisotones y orbes para subir el
  multiplicador x1–x8.
- **Rangos:** S, A, B y C según núcleos, fragmentos, tiempo y muertes.
- **Carrera libre:** el modo infinito, generado con semilla fija, con récord de distancia.

### Señales

Tienes 2 señales. Un golpe de enemigo resta una; al llegar a 0 reapareces en el
último checkpoint. Las caídas siempre te devuelven al checkpoint. Los checkpoints
recargan las señales.

## Distrito 1

| Nivel | Nombre | Foco |
| --- | --- | --- |
| 1-1 | Primer Salto | Tutorial fijo: movimiento, salto, doble salto, salto de pared y baliza |
| 1-2 | Entre Tejados | Pilares, puentes y primer pisotón |
| 1-3 | La Grieta | Pozo de wall-jump y drones vigía |
| 1-4 | Huida | Persecución sin checkpoints |

1-1 es un tutorial fijo y dibujado a mano: al acercarte a cada obstáculo aparece
una leyenda flotante sobre el propio objeto, sin caja, con el icono del control
activo (teclado, táctil o gamepad) separado del título y de la descripción. Sus
tramos enseñan a moverse, recoger fragmentos y núcleos, saltar, usar checkpoints,
hacer doble salto y encadenar un salto de pared en una ruta opcional. Fragmentos,
núcleos y plataformas guardan distancias mínimas (48, 72 y 160 px centro a centro;
32 px de borde a borde) para que el trazado respire. El resto de niveles combina
tramos diseñados con relleno procedural de semilla fija.

## Enemigos

- **Barredor:** patrulla el suelo. Píísalo desde arriba para destruirlo y
  rebotar.
- **Dron Vigía:** se queda flotando, carga un láser y dispara. Salta o usa la
  pared para esquivarlo.
- **Vigía perseguidor:** avanza sin parar en el nivel de huida. No te detengas.

## Progreso

El progreso se guarda en `localStorage` (`neon-parkour-save`): niveles
desbloqueados, mejores rangos/tiempos, fragmentos, núcleos y récord de Carrera
libre. El récord antiguo (`neon-parkour-record`) se migra automáticamente.

## Estructura del proyecto

```
src/
  main.ts                     Arranque de Phaser
  game/
    config.ts                 Escala, física y escenas
    textures.ts               Pixel art procedural
    audio.ts                  Música y SFX con Web Audio
    save.ts                   Persistencia y migración
    hints.ts                  Textos, iconos y proveedor de leyendas contextuales
    backgrounds.ts            Definiciones de fondo parallax por escenario
    hud.ts                    Vista de solo lectura y comandos del HUD
    fxEvents.ts               Catálogo tipado de eventos de efectos
    levels/
      types.ts                Tipos de niveles, beats y layouts fijos
      district1.ts            Los 4 niveles del Distrito 1
      index.ts                Registro y orden de campaña
      sections.ts             Secciones, slots y estados de acceso
  objects/
    players/
      Player.ts               Runner: movimiento parkour y animaciones
      AstronautPlayer.ts      Astronauta: jetpack y animaciones
      characterRegistry.ts    Registro de personajes jugables
    level/
      MemoryBeacon.ts         Baliza de memoria independiente
      ExitGate.ts             Puerta de salida independiente
    collectibles/
      Collectible.ts          Base: pulso y captura animada
      Orb.ts                  Fragmento
      Core.ts                 Núcleo/reliquia
    enemies/
      Enemy.ts                Clase base
      Sweeper.ts              Barredor
      SentryDrone.ts          Dron Vigía / perseguidor
      enemyFactory.ts         Creación de enemigos desde spawn
  systems/
    LevelBuildContext.ts      Contexto común de construcción de nivel
    PlatformFactory.ts        Suelo, plataforma y pared compartidos
    ChunkLibrary.ts           Biblioteca única de chunks procedurales
    InputProvider.ts          Entrada de teclado, táctil y gamepad
    LevelBuilder.ts           Niveles de campaña por beats o layout fijo
    LevelGenerator.ts         Generación infinita sembrada (Carrera libre y laboratorio)
    ParallaxBackground.ts     Fondo parallax desde una definición por escenario
  scenes/
    BootScene.ts              Genera texturas
    MenuScene.ts              Menú principal
    LevelSelectScene.ts       Mapa de anillos
    SectionHallScene.ts       Hall/panel de la Sección 1
    GameScene.ts              Partida, objetivos y resultados
    TestMenuScene.ts          Menú del laboratorio de pruebas
    UIScene.ts                HUD y controles táctiles
```

## Ajustes rápidos

Sensación de movimiento del runner en `src/objects/players/Player.ts`:

- `moveSpeed`, `groundAccel`, `airAccel`, `jumpSpeed`, `doubleJumpSpeed`.
- `coyoteMs`, `bufferMs`.

Diseño de niveles en `src/game/levels/district1.ts` y reglas del constructor en
`src/systems/LevelBuilder.ts`. Los textos e iconos de las leyendas viven en
`src/game/hints.ts`.

Dificultad de la Carrera libre en `src/systems/LevelGenerator.ts`.

Volúmenes en `src/game/audio.ts` (`sfxBus.gain` y la rampa de `musicBus`).

## Estado

Vertical slice del Distrito 1 completo:

- Campaña híbrida (beats handcrafted + relleno con semilla), con 1-1 como
  tutorial fijo.
- Checkpoints, señales, baliza, resultados y guardado.
- Leyendas contextuales flotantes en 1-1, adaptadas a teclado, táctil y gamepad,
  con presentación de fragmentos, núcleos y salto de pared.
- Barredor pisoteable y Dron Vigía con láser telegrafiado.
- Elementos centrales rediseñados sin cambiar físicas: baliza antena, puerta de
  ascensor, plataformas/suelo/paredes diferenciados y ambos personajes.
- HUD de campaña, menú, mapa de anillos, hall de la Sección 1 y pausa.
- Carrera libre conservada.
- Animaciones pulidas: idle con respiración y parpadeo, fragmentos y núcleos con
  pulso y captura animada, y fondo nocturno ambientado (luna menguante con
  cráteres y halo, estrellas, tres diseños de nubes SVG translúcidas, ventanas
  que se encienden/apagan sutilmente y postes de techo con luz roja) definido
  por escenario e independiente de la escena. Sin capas de
  lluvia ni niebla.
- Segundo personaje jugable: el astronauta (sin doble salto), con jetpack de
  pulsación mantenida, partículas de chorro y barra de combustible; se elige en el
  menú (botón PERSONAJE o tecla `C`) y la elección se guarda.
- Laboratorio de pruebas (`LAB TEST` en el menú, tecla `T` dentro): nivel infinito
  procedural con semilla para probar personajes, fondos, coleccionables, enemigos
  y plataformas; sus ajustes se aplican reiniciando el laboratorio y no guarda
  récords. Incluye menú de resolución (AUTO/2x/3x/4x) y slider de gravedad.
- Personajes: el runner es ahora un exo-bot corredor con cuchillas; la gravedad
  por defecto bajó a 1150 manteniendo las alturas de salto.

Pendiente para siguientes iteraciones: Distritos 2–5, jefe EL VIGÍA, Impulso
aéreo jugable, torretas, minas y peligros avanzados.
