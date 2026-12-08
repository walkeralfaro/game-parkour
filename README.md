# Neon Parkour

Prototipo jugable de parkour 2D con Phaser 4, Vite y TypeScript. Todos los gráficos y sonidos se generan por código (no requiere assets externos).

## Ejecutar

```bash
npm install
npm run dev
```

Abre la URL que muestre Vite. Para compilar:

```bash
npm run build
npm run preview
```

## Controles

| Acción | Teclado | Táctil |
| --- | --- | --- |
| Moverse | `A` / `D` o flechas | Botones `←` `→` abajo a la izquierda |
| Saltar | `Espacio`, `W` o `↑` | Botón de flecha arriba a la derecha |
| Doble salto | Pulsa saltar otra vez en el aire | Toca saltar otra vez |
| Salto en pared | Salta pegado a una pared | Salta pegado a una pared |
| Silenciar | `M` | Toca `SONIDO ON/OFF` en el HUD |
| Reiniciar | `R` o toca tras morir | Toca tras morir |

En escritorio puedes forzar los controles táctiles añadiendo `?touch=1` a la URL.

## Mecánicas

- Salto de altura variable, coyote time y buffer de salto.
- Doble salto y deslizamiento/salto en pared.
- Nivel infinito generado por chunks: rectos, huecos, escaleras, pilares, muros y puentes.
- Plataformas one-way (se atraviesan desde abajo).
- Orbes coleccionables, partículas, parallax y récord guardado en `localStorage`.
- Audio procedural con Web Audio: saltos, pared, aterrizaje, orbes, muerte y música chiptune en bucle. El ajuste de silencio se guarda en `localStorage`.

## Estructura

```
src/
  main.ts                     Arranque de Phaser
  game/config.ts              Configuración del juego (escala, física, pixel art)
  game/textures.ts            Generador de texturas pixel art
  game/audio.ts               Efectos y música sintetizados con Web Audio
  scenes/BootScene.ts         Genera texturas y arranca el menú
  scenes/MenuScene.ts         Menú principal
  scenes/GameScene.ts         Lógica de partida, cámara y game over
  scenes/UIScene.ts           HUD y controles táctiles
  objects/Player.ts           Movimiento y estado del jugador
  systems/LevelGenerator.ts   Generación procedural del nivel
```

## Ajustes rápidos

Los valores de sensación de juego están en `src/objects/Player.ts`:

- `moveSpeed`, `groundAccel`, `airAccel`, `jumpSpeed`, `doubleJumpSpeed`.
- `coyoteMs`, `bufferMs`.

La dificultad y los tipos de chunk están en `src/systems/LevelGenerator.ts`.
