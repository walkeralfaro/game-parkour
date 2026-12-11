import Phaser from 'phaser'
import { GAME_HEIGHT, GAME_WIDTH } from './config'

type DrawFn = (ctx: CanvasRenderingContext2D) => void

const COLORS = {
  star: '#cfe8ff',
  starDim: '#5c7ba8',
  moon: '#eaf2ff',
  moonShade: '#b9c8e8',
  mountainFar: '#141c30',
  mountainNear: '#1b2440',
  city: '#202b4a',
  cityDark: '#161e35',
  cityLight: '#26345a',
  windowCyan: '#7df9ff',
  windowWarm: '#ffd479',
  platBody: '#2a1f4a',
  platDark: '#191128',
  platShade: '#382a5e',
  platTop: '#7df9ff',
  platTopMid: '#2aa9bd',
  platTopDark: '#1b6d7e',
  player: '#ff9f1c',
  playerLight: '#ffd479',
  playerDark: '#b8641a',
  playerShoe: '#5c2f0c',
  exoGraphite: '#2b3245',
  exoCore: '#7df9ff',
  astroSuit: '#dfe9f7',
  astroShade: '#9fb4d8',
  astroDark: '#33415e',
  astroTank: '#7df9ff',
  astroNozzle: '#5c7ba8',
  astroBoot: '#26345a',
  visor: '#1b1030',
  eye: '#fff6d8',
  scarf: '#b45cff',
  scarfLight: '#d79bff',
  orb: '#7df9ff',
  orbLight: '#eafeff',
  orbDark: '#2aa9bd',
  wallBody: '#302350',
  wallDark: '#1c1433',
  wallTop: '#b45cff',
}

function makeTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: DrawFn,
): void {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key)
  }

  const texture = scene.textures.createCanvas(key, width, height)
  if (!texture) return

  const ctx = texture.context
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  texture.refresh()
}

function rect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
): void {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
}

function pixelCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
): void {
  ctx.fillStyle = color
  for (let y = -radius; y <= radius; y += 1) {
    const half = Math.floor(Math.sqrt(radius * radius - y * y))
    ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1)
  }
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

type RunnerPose = 'idle' | 'breathe' | 'blink' | 'run0' | 'run1' | 'jump' | 'wall'

function drawRunner(ctx: CanvasRenderingContext2D, pose: RunnerPose): void {
  const P = COLORS.player
  const L = COLORS.playerLight
  const D = COLORS.playerDark
  const G = COLORS.exoGraphite
  const CORE = COLORS.exoCore
  const SC = COLORS.scarf

  // Antena, alerón trasero y cinta de energía
  rect(ctx, 2, 0, 1, 3, G)
  rect(ctx, 2, 0, 1, 2, CORE)
  rect(ctx, 0, 5, 2, 3, G)
  rect(ctx, 0, 8, 3, 1, SC)
  rect(ctx, 0, 9, 2, 1, COLORS.scarfLight)
  if (pose === 'run0' || pose === 'jump' || pose === 'blink') {
    rect(ctx, 0, 6, 2, 1, CORE)
    rect(ctx, 0, 7, 1, 1, SC)
  }
  if (pose === 'run1' || pose === 'breathe') {
    rect(ctx, 0, 10, 2, 1, CORE)
    rect(ctx, 0, 11, 1, 1, SC)
  }

  const lift = pose === 'breathe' ? 1 : 0

  // Cúpula-casco con visor único
  rect(ctx, 3, 1 - lift, 7, 6, P)
  rect(ctx, 3, 1 - lift, 7, 1, L)
  rect(ctx, 3, 3 - lift, 1, 3, G)
  rect(ctx, 4, 3 - lift, 6, 3, COLORS.visor)
  if (pose !== 'blink') {
    rect(ctx, 8, 4 - lift, 2, 1, CORE)
  }

  // Torso con núcleo en el pecho
  const torsoHeight = lift === 1 ? 7 : 6
  rect(ctx, 3, 7 - lift, 7, torsoHeight, P)
  rect(ctx, 3, 7 - lift, 2, torsoHeight, L)
  rect(ctx, 4, 12, 5, 2, D)
  rect(ctx, 6, 9 - lift, 2, 1, CORE)
  rect(ctx, 5, 10 - lift, 4, 1, CORE)
  rect(ctx, 6, 11 - lift, 2, 1, CORE)

  // Estabilizadores segmentados con pinza
  if (pose === 'idle' || pose === 'breathe' || pose === 'blink') {
    rect(ctx, 2, 8 - lift, 1, 4, G)
    rect(ctx, 2, 12 - lift, 1, 1, D)
    rect(ctx, 10, 8 - lift, 1, 4, G)
    rect(ctx, 10, 12 - lift, 1, 1, D)
  } else if (pose === 'run0') {
    rect(ctx, 1, 9, 2, 3, G)
    rect(ctx, 0, 12, 1, 1, D)
    rect(ctx, 10, 8, 1, 4, G)
    rect(ctx, 11, 11, 1, 1, D)
  } else if (pose === 'run1') {
    rect(ctx, 2, 8, 1, 4, G)
    rect(ctx, 2, 11, 1, 1, D)
    rect(ctx, 9, 9, 2, 3, G)
    rect(ctx, 11, 12, 1, 1, D)
  } else if (pose === 'wall') {
    rect(ctx, 2, 9, 1, 3, G)
    rect(ctx, 10, 7, 1, 4, G)
    rect(ctx, 11, 10, 1, 2, D)
  } else {
    rect(ctx, 1, 6, 2, 1, G)
    rect(ctx, 1, 7, 1, 2, G)
    rect(ctx, 10, 6, 1, 3, G)
  }

  // Piernas digitígradas con cuchillas de velocidad
  if (pose === 'run0') {
    rect(ctx, 7, 13, 3, 2, P)
    rect(ctx, 9, 15, 2, 2, G)
    rect(ctx, 8, 17, 4, 1, G)
    rect(ctx, 11, 18, 1, 1, L)
    rect(ctx, 3, 13, 2, 3, P)
    rect(ctx, 2, 16, 1, 2, G)
    rect(ctx, 0, 18, 3, 1, G)
    rect(ctx, 0, 19, 1, 1, L)
  } else if (pose === 'run1') {
    rect(ctx, 3, 13, 3, 2, P)
    rect(ctx, 2, 15, 2, 2, G)
    rect(ctx, 0, 17, 4, 1, G)
    rect(ctx, 0, 18, 1, 1, L)
    rect(ctx, 7, 13, 2, 3, P)
    rect(ctx, 9, 16, 1, 2, G)
    rect(ctx, 8, 18, 3, 1, G)
    rect(ctx, 10, 19, 1, 1, L)
  } else if (pose === 'jump') {
    rect(ctx, 3, 13, 3, 2, P)
    rect(ctx, 7, 13, 3, 2, P)
    rect(ctx, 2, 15, 1, 2, G)
    rect(ctx, 9, 15, 1, 2, G)
    rect(ctx, 0, 17, 3, 1, P)
    rect(ctx, 8, 17, 3, 1, P)
    rect(ctx, 2, 18, 1, 1, L)
    rect(ctx, 10, 18, 1, 1, L)
  } else if (pose === 'wall') {
    rect(ctx, 7, 13, 3, 2, P)
    rect(ctx, 9, 15, 2, 2, G)
    rect(ctx, 10, 17, 2, 1, P)
    rect(ctx, 3, 13, 2, 4, P)
    rect(ctx, 3, 17, 1, 2, G)
    rect(ctx, 2, 18, 3, 1, P)
    rect(ctx, 4, 19, 1, 1, L)
  } else {
    rect(ctx, 3, 14, 2, 3, G)
    rect(ctx, 3, 17, 1, 2, G)
    rect(ctx, 2, 18, 4, 1, P)
    rect(ctx, 5, 19, 2, 1, L)
    rect(ctx, 7, 14, 2, 3, G)
    rect(ctx, 8, 17, 1, 2, G)
    rect(ctx, 6, 18, 4, 1, P)
    rect(ctx, 9, 19, 2, 1, L)
  }
}

type AstronautPose =
  | 'idle'
  | 'breathe'
  | 'blink'
  | 'run0'
  | 'run1'
  | 'jump'
  | 'wall'
  | 'jetpack'

function drawAstronaut(ctx: CanvasRenderingContext2D, pose: AstronautPose): void {
  const S = COLORS.astroSuit
  const SH = COLORS.astroShade
  const D = COLORS.astroDark
  const T = COLORS.astroTank
  const NZ = COLORS.astroNozzle
  const BT = COLORS.astroBoot
  const lift = pose === 'breathe' ? 1 : 0

  // Mochila jetpack (detrás, a la izquierda)
  rect(ctx, 0, 7 - lift, 2, 7, D)
  rect(ctx, 0, 6 - lift, 2, 1, NZ)
  rect(ctx, 0, 7 - lift, 1, 5, T)
  rect(ctx, 0, 14, 2, 2, NZ)
  if (pose === 'jetpack') {
    rect(ctx, 0, 16, 2, 3, '#ff9f1c')
    rect(ctx, 0, 19, 1, 1, '#ffd479')
  }
  // Manguera casco-mochila
  rect(ctx, 2, 6 - lift, 3, 1, D)

  // Casco
  rect(ctx, 3, 1 - lift, 7, 6, S)
  rect(ctx, 3, 1 - lift, 7, 2, '#ffffff')
  rect(ctx, 4, 3 - lift, 6, 3, COLORS.visor)
  rect(ctx, 3, 5 - lift, 2, 1, SH)
  if (pose !== 'blink') {
    rect(ctx, 8, 4 - lift, 2, 1, COLORS.orb)
  }

  // Torso
  rect(ctx, 3, 7 - lift, 7, 7 + lift, S)
  rect(ctx, 3, 7 - lift, 2, 7 + lift, SH)
  rect(ctx, 8, 7 - lift, 2, 7 + lift, SH)
  rect(ctx, 5, 9 - lift, 3, 3, D)
  rect(ctx, 6, 10 - lift, 1, 1, T)
  rect(ctx, 8, 11 - lift, 2, 1, '#ff9f1c')
  rect(ctx, 3, 12 - lift, 2, 1, SH)

  // Brazos
  if (pose === 'idle' || pose === 'breathe' || pose === 'blink') {
    rect(ctx, 2, 8 - lift, 1, 5 + lift, D)
    rect(ctx, 10, 8 - lift, 1, 5 + lift, D)
  } else if (pose === 'run0') {
    rect(ctx, 1, 9, 2, 3, D)
    rect(ctx, 10, 8, 1, 4, D)
  } else if (pose === 'run1') {
    rect(ctx, 2, 8, 1, 4, D)
    rect(ctx, 9, 9, 2, 3, D)
  } else if (pose === 'jetpack') {
    rect(ctx, 1, 8, 2, 4, D)
    rect(ctx, 10, 8, 1, 4, D)
  } else {
    rect(ctx, 1, 6, 2, 4, D)
    rect(ctx, 10, 6, 1, 4, D)
  }

  // Piernas
  if (pose === 'run0') {
    rect(ctx, 3, 14, 3, 3, SH)
    rect(ctx, 7, 14, 3, 5, SH)
    rect(ctx, 2, 17, 3, 2, BT)
    rect(ctx, 7, 18, 3, 2, BT)
    rect(ctx, 10, 18, 1, 2, '#ff9f1c')
  } else if (pose === 'run1') {
    rect(ctx, 3, 14, 3, 5, SH)
    rect(ctx, 7, 14, 3, 3, SH)
    rect(ctx, 3, 18, 4, 2, BT)
    rect(ctx, 8, 17, 3, 2, BT)
  } else if (pose === 'jump') {
    rect(ctx, 3, 14, 3, 3, SH)
    rect(ctx, 7, 14, 4, 2, SH)
    rect(ctx, 2, 16, 3, 2, BT)
    rect(ctx, 8, 16, 3, 2, BT)
  } else if (pose === 'wall') {
    rect(ctx, 3, 14, 3, 3, SH)
    rect(ctx, 7, 14, 3, 4, SH)
    rect(ctx, 2, 17, 3, 2, BT)
    rect(ctx, 7, 17, 4, 2, BT)
  } else if (pose === 'jetpack') {
    rect(ctx, 3, 14, 2, 4, SH)
    rect(ctx, 7, 14, 2, 4, SH)
    rect(ctx, 3, 17, 2, 2, BT)
    rect(ctx, 7, 17, 2, 2, BT)
  } else {
    rect(ctx, 3, 14, 3, 4, SH)
    rect(ctx, 7, 14, 3, 4, SH)
    rect(ctx, 3, 18, 3, 2, BT)
    rect(ctx, 7, 18, 3, 2, BT)
  }
}

function makePlatform(scene: Phaser.Scene, tiles: number): void {
  const width = tiles * 16
  const height = 16

  makeTexture(scene, `plat-${tiles}`, width, height, (ctx) => {
    // Pasarela ligera: alma corta, borde superior luminoso y soportes visibles.
    rect(ctx, 0, 0, width, height, COLORS.platBody)
    rect(ctx, 0, 0, width, 1, COLORS.platTop)
    rect(ctx, 0, 1, width, 2, COLORS.platTopMid)
    rect(ctx, 0, 13, width, 3, COLORS.platDark)
    rect(ctx, 0, 3, 2, 10, COLORS.platShade)
    rect(ctx, width - 2, 3, 2, 10, COLORS.platDark)

    for (let x = 4; x < width - 4; x += 16) {
      rect(ctx, x, 5, 2, 8, COLORS.platDark)
      rect(ctx, x + 2, 11, 4, 2, COLORS.platDark)
      rect(ctx, x + 3, 4, 2, 2, COLORS.platShade)
      rect(ctx, x + 7, 8, 3, 1, COLORS.platShade)
    }

    rect(ctx, 0, 15, width, 1, '#3d2d68')
  })
}

function makeGround(scene: Phaser.Scene, tiles: number): void {
  const width = tiles * 16
  const height = 16

  makeTexture(scene, `ground-${tiles}`, width, height, (ctx) => {
    // Azotea continua: superficie ancha, paneles y sombra inferior.
    rect(ctx, 0, 0, width, height, COLORS.city)
    rect(ctx, 0, 0, width, 1, COLORS.platTop)
    rect(ctx, 0, 1, width, 3, COLORS.platTopMid)
    rect(ctx, 0, 12, width, 4, '#11172b')
    rect(ctx, 0, 3, 2, 9, COLORS.cityLight)
    rect(ctx, width - 2, 3, 2, 9, COLORS.cityDark)

    for (let x = 0; x < width; x += 16) {
      rect(ctx, x, 4, 1, 8, COLORS.cityDark)
      rect(ctx, x + 3, 6, 6, 1, '#2c3a5e')
      rect(ctx, x + 11, 8, 3, 2, COLORS.cityDark)
      rect(ctx, x + 4, 10, 2, 1, COLORS.platTopMid)
    }
  })
}

function drawButtonBackground(
  ctx: CanvasRenderingContext2D,
  size: number,
  round: boolean,
): void {
  const inset = 2
  ctx.fillStyle = 'rgba(8, 14, 30, 0.62)'
  if (round) {
    pixelCircle(ctx, size / 2, size / 2, size / 2 - inset, 'rgba(8, 14, 30, 0.62)')
    pixelCircle(ctx, size / 2, size / 2, size / 2 - inset - 1, 'rgba(30, 52, 88, 0.35)')
    ctx.strokeStyle = 'rgba(125, 249, 255, 0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2 - inset, 0, Math.PI * 2)
    ctx.stroke()
  } else {
    rect(ctx, 1, 1, size - 2, size - 2, '#101a30')
    rect(ctx, 3, 3, size - 6, size - 6, '#172541')
    rect(ctx, 1, 1, size - 2, 1, '#7df9ff')
    rect(ctx, 1, size - 2, size - 2, 1, '#2aa9bd')
    rect(ctx, 1, 1, 1, size - 2, '#3a6f9c')
    rect(ctx, size - 2, 1, 1, size - 2, '#2aa9bd')
  }
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  direction: -1 | 1,
  color: string,
): void {
  for (let i = 0; i < 7; i += 1) {
    const x = cx + direction * (i - 3)
    rect(ctx, x, cy - i, 2, 2, color)
    rect(ctx, x, cy + i, 2, 2, color)
  }
  rect(ctx, cx - direction * 3, cy - 1, 2, 2, color)
  rect(ctx, cx - direction * 3, cy + 1, 2, 2, color)
}

function drawWaningMoon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  options: { punchShadow?: boolean; craters?: boolean } = {},
): void {
  pixelCircle(ctx, cx, cy, radius, color)

  const shadowX = cx + Math.round(radius * 0.38)
  const shadowY = cy + Math.round(-radius * 0.31)
  const shadowRadius = radius - 2

  if (options.punchShadow) {
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    pixelCircle(ctx, shadowX, shadowY, shadowRadius, color)
    ctx.restore()
  } else {
    pixelCircle(ctx, shadowX, shadowY, shadowRadius, '#0b0f1a')
  }

  if (options.craters) {
    rect(ctx, cx - 9, cy - 1, 3, 2, COLORS.moonShade)
    rect(ctx, cx - 6, cy + 6, 3, 2, COLORS.moonShade)
    rect(ctx, cx - 2, cy + 11, 3, 2, COLORS.moonShade)
    rect(ctx, cx - 8, cy - 7, 2, 2, COLORS.moonShade)
    rect(ctx, cx - 4, cy - 12, 2, 2, COLORS.moonShade)
  }
}

function makeBackgrounds(scene: Phaser.Scene): void {
  const rand = seededRandom(2024)

  makeTexture(scene, 'bg-far', GAME_WIDTH, GAME_HEIGHT, (ctx) => {
    // Estrellas
    for (let i = 0; i < 90; i += 1) {
      const x = Math.floor(rand() * GAME_WIDTH)
      const y = Math.floor(rand() * 150) + 6
      const big = rand() > 0.86
      rect(ctx, x, y, big ? 2 : 1, big ? 2 : 1, big ? COLORS.star : COLORS.starDim)
    }

    // Luna menguante con cráteres
    drawWaningMoon(ctx, 398, 48, 13, COLORS.moon, { craters: true })

    // Montañas lejanas (periodo 480 para que el tile sea continuo)
    for (let x = 0; x < GAME_WIDTH; x += 1) {
      const h =
        52 +
        18 * Math.sin((x / GAME_WIDTH) * Math.PI * 2 * 2) +
        10 * Math.sin((x / GAME_WIDTH) * Math.PI * 2 * 5 + 1.7) +
        6 * Math.sin((x / GAME_WIDTH) * Math.PI * 2 * 9 + 0.4)
      rect(ctx, x, GAME_HEIGHT - h, 1, h, COLORS.mountainFar)
    }

    // Segunda cordillera
    for (let x = 0; x < GAME_WIDTH; x += 1) {
      const h =
        28 +
        12 * Math.sin((x / GAME_WIDTH) * Math.PI * 2 * 3 + 2.1) +
        7 * Math.sin((x / GAME_WIDTH) * Math.PI * 2 * 7 + 0.9)
      rect(ctx, x, GAME_HEIGHT - h, 1, h, COLORS.mountainNear)
    }
  })

  const beaconTips: Array<{ x: number; y: number }> = []
  const litWindows: Array<{ x: number; y: number; color: string; group: number }> = []

  makeTexture(scene, 'bg-near', GAME_WIDTH, GAME_HEIGHT, (ctx) => {
    const randCity = seededRandom(7777)
    let x = 0

    const drawBuilding = (bx: number, width: number, height: number): void => {
      const top = GAME_HEIGHT - height
      rect(ctx, bx, top, width, height, COLORS.city)
      rect(ctx, bx, top, width, 2, COLORS.cityLight)
      rect(ctx, bx, top, 2, height, COLORS.cityLight)
      rect(ctx, bx + width - 2, top, 2, height, COLORS.cityDark)

      // Ventanas
      for (let wy = top + 7; wy < GAME_HEIGHT - 4; wy += 9) {
        for (let wx = bx + 5; wx < bx + width - 5; wx += 7) {
          if (randCity() > 0.45) {
            const color = randCity() > 0.75 ? COLORS.windowWarm : COLORS.windowCyan
            const windowIndex = litWindows.length
            const hash = (windowIndex * 37 + 11) % 100
            const group = hash >= 72 ? Math.floor((hash - 72) / 10) : -1
            litWindows.push({ x: wx, y: wy, color, group })
            const baseColor =
              group >= 0
                ? color === COLORS.windowWarm
                  ? '#4d3517'
                  : '#153d4d'
                : hash < 55
                  ? color
                  : '#0d1526'
            rect(ctx, wx, wy, 3, 3, baseColor)
          }
        }
      }

      // Poste de techo con luz roja de aeronave
      if (randCity() > 0.65) {
        const postX = bx + Math.floor(width / 2)
        const postTop = top - 14
        rect(ctx, postX, postTop, 2, 14, COLORS.cityLight)
        rect(ctx, postX - 2, postTop + 3, 6, 1, COLORS.cityLight)
        rect(ctx, postX - 1, top - 1, 4, 2, COLORS.cityDark)
        beaconTips.push({ x: postX + 1, y: postTop })
      }
    }

    while (x < GAME_WIDTH) {
      const width = 18 + Math.floor(randCity() * 26)
      const height = 42 + Math.floor(randCity() * 78)
      drawBuilding(x, width, height)
      x += width + 4 + Math.floor(randCity() * 6)
    }

    // Edificios que cruzan el borde para que el tile sea continuo
    const wrapWidth = 24
    const wrapHeight = 58
    drawBuilding(-8, wrapWidth, wrapHeight)
    rect(ctx, GAME_WIDTH - 8, GAME_HEIGHT - wrapHeight, 8, wrapHeight, COLORS.city)
  })

  const makeWindows = (key: string, group: number): void => {
    makeTexture(scene, key, GAME_WIDTH, GAME_HEIGHT, (ctx) => {
      for (const window of litWindows) {
        if (window.group !== group) continue
        const haloColor =
          window.color === COLORS.windowWarm
            ? 'rgba(255, 212, 121, 0.22)'
            : 'rgba(125, 249, 255, 0.22)'
        for (const offsetX of [-GAME_WIDTH, 0, GAME_WIDTH]) {
          rect(ctx, window.x + offsetX - 1, window.y - 1, 5, 5, haloColor)
          rect(ctx, window.x + offsetX, window.y, 3, 3, window.color)
        }
      }
    })
  }
  makeWindows('bg-windows-a', 0)
  makeWindows('bg-windows-b', 1)
  makeWindows('bg-windows-c', 2)

  const makeStars = (key: string, seed: number): void => {
    const starRand = seededRandom(seed)
    makeTexture(scene, key, GAME_WIDTH, GAME_HEIGHT, (ctx) => {
      for (let i = 0; i < 45; i += 1) {
        const x = Math.floor(starRand() * GAME_WIDTH)
        const y = Math.floor(starRand() * 150) + 6
        const big = starRand() > 0.5
        rect(ctx, x, y, big ? 2 : 1, big ? 2 : 1, COLORS.star)
      }
    })
  }
  makeStars('bg-stars-a', 20241)
  makeStars('bg-stars-b', 20242)

  makeTexture(scene, 'bg-halo', GAME_WIDTH, GAME_HEIGHT, (ctx) => {
    drawWaningMoon(ctx, 398, 48, 19, COLORS.moon, { punchShadow: true })
  })

  makeTexture(scene, 'bg-beacons', GAME_WIDTH, GAME_HEIGHT, (ctx) => {
    for (const tip of beaconTips) {
      for (const offset of [-GAME_WIDTH, 0, GAME_WIDTH]) {
        rect(ctx, tip.x + offset - 2, tip.y - 1, 5, 5, 'rgba(255, 77, 77, 0.28)')
        rect(ctx, tip.x + offset - 1, tip.y, 3, 3, '#ff4d4d')
      }
    }
  })

}

export function createTextures(scene: Phaser.Scene): void {
  makeBackgrounds(scene)

  for (let tiles = 1; tiles <= 20; tiles += 1) {
    makePlatform(scene, tiles)
    makeGround(scene, tiles)
  }

  makeTexture(scene, 'wall', 16, 48, (ctx) => {
    // Panel vertical escalable: capuchón púrpura, junta central y agarres.
    rect(ctx, 0, 0, 16, 48, COLORS.wallBody)
    rect(ctx, 0, 0, 16, 4, COLORS.wallTop)
    rect(ctx, 0, 0, 16, 1, COLORS.orbLight)
    rect(ctx, 0, 4, 2, 44, COLORS.platShade)
    rect(ctx, 14, 4, 2, 44, COLORS.wallDark)
    rect(ctx, 7, 4, 1, 44, COLORS.platDark)

    for (let y = 9; y < 44; y += 11) {
      rect(ctx, 4, y, 8, 2, COLORS.platTopMid)
      rect(ctx, 5, y + 2, 6, 1, COLORS.platShade)
      rect(ctx, 6, y + 3, 4, 1, COLORS.platDark)
    }

    rect(ctx, 2, 6, 1, 1, COLORS.orbLight)
    rect(ctx, 13, 6, 1, 1, COLORS.orbLight)
    rect(ctx, 2, 42, 1, 1, COLORS.orbLight)
    rect(ctx, 13, 42, 1, 1, COLORS.orbLight)
  })

  makeTexture(scene, 'orb', 10, 10, (ctx) => {
    for (let y = 0; y < 10; y += 1) {
      const half = Math.round(5 - Math.abs(y - 4.5))
      rect(ctx, 5 - half, y, half * 2, 1, COLORS.orb)
    }
    rect(ctx, 4, 2, 2, 2, COLORS.orbLight)
    rect(ctx, 3, 4, 1, 1, COLORS.orbLight)
    rect(ctx, 5, 6, 2, 1, COLORS.orbDark)
  })

  makeTexture(scene, 'dust', 4, 4, (ctx) => {
    rect(ctx, 1, 0, 2, 4, '#dff8ff')
    rect(ctx, 0, 1, 4, 2, '#dff8ff')
  })

  makeTexture(scene, 'fx-ring', 28, 28, (ctx) => {
    for (let i = 0; i < 24; i += 1) {
      const angle = (i / 24) * Math.PI * 2
      rect(
        ctx,
        Math.round(14 + Math.cos(angle) * 11) - 1,
        Math.round(14 + Math.sin(angle) * 11) - 1,
        2,
        2,
        '#ffffff',
      )
    }
  })

  makeTexture(scene, 'player-idle', 12, 20, (ctx) => drawRunner(ctx, 'idle'))
  makeTexture(scene, 'player-idle-breathe', 12, 20, (ctx) => drawRunner(ctx, 'breathe'))
  makeTexture(scene, 'player-idle-blink', 12, 20, (ctx) => drawRunner(ctx, 'blink'))
  makeTexture(scene, 'player-run-0', 12, 20, (ctx) => drawRunner(ctx, 'run0'))
  makeTexture(scene, 'player-run-1', 12, 20, (ctx) => drawRunner(ctx, 'run1'))
  makeTexture(scene, 'player-jump', 12, 20, (ctx) => drawRunner(ctx, 'jump'))
  makeTexture(scene, 'player-wall', 12, 20, (ctx) => drawRunner(ctx, 'wall'))
  makeTexture(scene, 'astro-idle', 12, 20, (ctx) => drawAstronaut(ctx, 'idle'))
  makeTexture(scene, 'astro-idle-breathe', 12, 20, (ctx) => drawAstronaut(ctx, 'breathe'))
  makeTexture(scene, 'astro-idle-blink', 12, 20, (ctx) => drawAstronaut(ctx, 'blink'))
  makeTexture(scene, 'astro-run-0', 12, 20, (ctx) => drawAstronaut(ctx, 'run0'))
  makeTexture(scene, 'astro-run-1', 12, 20, (ctx) => drawAstronaut(ctx, 'run1'))
  makeTexture(scene, 'astro-jump', 12, 20, (ctx) => drawAstronaut(ctx, 'jump'))
  makeTexture(scene, 'astro-wall', 12, 20, (ctx) => drawAstronaut(ctx, 'wall'))
  makeTexture(scene, 'astro-jetpack', 12, 20, (ctx) => drawAstronaut(ctx, 'jetpack'))

  makeTexture(scene, 'btn-left', 40, 40, (ctx) => {
    drawButtonBackground(ctx, 40, false)
    drawArrow(ctx, 20, 20, 1, COLORS.windowCyan)
  })

  makeTexture(scene, 'btn-right', 40, 40, (ctx) => {
    drawButtonBackground(ctx, 40, false)
    drawArrow(ctx, 20, 20, -1, COLORS.windowCyan)
  })

  makeTexture(scene, 'btn-jump', 48, 48, (ctx) => {
    drawButtonBackground(ctx, 48, true)

    // Flecha hacia arriba
    for (let i = 0; i < 10; i += 1) {
      const half = Math.floor(i / 2) + 1
      rect(ctx, 24 - half, 20 + i, half * 2, 1, COLORS.windowCyan)
    }
    rect(ctx, 23, 29, 2, 9, COLORS.windowCyan)
    rect(ctx, 23, 29, 1, 9, COLORS.orbLight)
    rect(ctx, 20, 37, 8, 1, COLORS.orbLight)
  })

  makeTexture(scene, 'hint-left', 18, 18, (ctx) => {
    drawArrow(ctx, 9, 9, 1, COLORS.windowCyan)
  })

  makeTexture(scene, 'hint-right', 18, 18, (ctx) => {
    drawArrow(ctx, 9, 9, -1, COLORS.windowCyan)
  })

  makeTexture(scene, 'hint-jump', 18, 18, (ctx) => {
    for (let i = 0; i < 8; i += 1) {
      const half = Math.floor(i / 2) + 1
      rect(ctx, 9 - half, 2 + i, half * 2, 1, COLORS.windowCyan)
    }
    rect(ctx, 7, 10, 4, 5, COLORS.windowCyan)
    rect(ctx, 5, 15, 8, 1, COLORS.orbLight)
  })

  const drawMemoryPortal = (
    ctx: CanvasRenderingContext2D,
    frame: number,
    active: boolean,
  ): void => {
    const frameColor = active ? '#2fe38a' : COLORS.starDim
    const frameLight = active ? '#baffd9' : COLORS.platTopMid
    const membrane = active ? '#064e3b' : '#1b2440'
    const bandColor = active ? '#34d399' : COLORS.platTopMid
    const bandLight = active ? '#a7f3d0' : COLORS.starDim
    const coreColor = active ? '#4ade80' : COLORS.platTopMid

    // Mini portal del tamaño aproximado del personaje: umbral y pilares.
    rect(ctx, 2, 28, 20, 4, COLORS.city)
    rect(ctx, 2, 28, 20, 1, active ? '#2fe38a' : COLORS.platTopMid)
    rect(ctx, 3, 9, 3, 20, COLORS.cityLight)
    rect(ctx, 18, 9, 3, 20, COLORS.cityDark)
    rect(ctx, 3, 9, 1, 20, frameLight)
    rect(ctx, 20, 9, 1, 20, frameColor)

    // Arco superior.
    rect(ctx, 5, 3, 14, 2, frameColor)
    rect(ctx, 3, 5, 18, 3, frameColor)
    rect(ctx, 3, 5, 18, 1, frameLight)
    rect(ctx, 10, 1, 4, 2, frameLight)

    // Membrana con bandas móviles según el frame.
    rect(ctx, 7, 9, 10, 20, membrane)
    for (let band = 0; band < 3; band += 1) {
      const bandY = 11 + ((frame * 3 + band * 6) % 16)
      rect(ctx, 8, bandY, 8, 1, band === 1 ? bandLight : bandColor)
    }

    // Núcleo romboidal pulsante.
    const coreHalf = frame % 2 === 0 ? 2 : 3
    const coreY = 18
    rect(ctx, 11, coreY - coreHalf - 1, 2, 1, frameLight)
    rect(ctx, 12 - coreHalf, coreY - coreHalf + 1, coreHalf * 2, coreHalf * 2 - 2, coreColor)
    rect(ctx, 11, coreY + coreHalf, 2, 1, frameLight)
    rect(ctx, 11, coreY - 1, 2, 2, active ? '#dcfce7' : COLORS.starDim)

    // Luces laterales escalonadas.
    const lightY = 11 + ((frame * 5) % 16)
    rect(ctx, 4, lightY, 2, 2, active ? '#baffd9' : COLORS.starDim)
    rect(ctx, 18, 25 - ((frame * 5) % 16), 2, 2, active ? '#2fe38a' : COLORS.starDim)
  }

  for (let frame = 0; frame < 4; frame += 1) {
    makeTexture(scene, `memory-portal-${frame}`, 24, 32, (ctx) =>
      drawMemoryPortal(ctx, frame, false),
    )
    makeTexture(scene, `memory-portal-on-${frame}`, 24, 32, (ctx) =>
      drawMemoryPortal(ctx, frame, true),
    )
  }

  makeTexture(scene, 'checkpoint', 24, 32, (ctx) => drawMemoryPortal(ctx, 0, false))
  makeTexture(scene, 'checkpoint-on', 24, 32, (ctx) => drawMemoryPortal(ctx, 0, true))

  if (!scene.anims.exists('memory-portal')) {
    scene.anims.create({
      key: 'memory-portal',
      repeat: -1,
      frameRate: 5,
      frames: [
        { key: 'memory-portal-0' },
        { key: 'memory-portal-1' },
        { key: 'memory-portal-2' },
        { key: 'memory-portal-3' },
      ],
    })
  }
  if (!scene.anims.exists('memory-portal-on')) {
    scene.anims.create({
      key: 'memory-portal-on',
      repeat: -1,
      frameRate: 8,
      frames: [
        { key: 'memory-portal-on-0' },
        { key: 'memory-portal-on-1' },
        { key: 'memory-portal-on-2' },
        { key: 'memory-portal-on-3' },
      ],
    })
  }

  const drawExitGate = (
    ctx: CanvasRenderingContext2D,
    frame: number,
    open: boolean,
  ): void => {
    const drawGlyph = (x: number, y: number, type: number, color: string): void => {
      switch (type % 8) {
        case 0:
          rect(ctx, x, y, 1, 5, color)
          rect(ctx, x, y, 3, 1, color)
          rect(ctx, x + 2, y + 3, 1, 1, color)
          break
        case 1:
          rect(ctx, x, y + 2, 3, 1, color)
          rect(ctx, x + 1, y, 1, 5, color)
          break
        case 2:
          rect(ctx, x, y, 1, 3, color)
          rect(ctx, x, y + 2, 3, 1, color)
          rect(ctx, x + 2, y + 2, 1, 3, color)
          break
        case 3:
          rect(ctx, x + 1, y, 1, 5, color)
          rect(ctx, x, y + 2, 3, 1, color)
          rect(ctx, x + 2, y, 1, 1, color)
          rect(ctx, x + 2, y + 4, 1, 1, color)
          break
        case 4:
          rect(ctx, x + 1, y, 1, 1, color)
          rect(ctx, x, y + 1, 1, 1, color)
          rect(ctx, x + 2, y + 1, 1, 1, color)
          rect(ctx, x + 1, y + 2, 1, 3, color)
          break
        case 5:
          rect(ctx, x, y, 3, 1, color)
          rect(ctx, x, y + 4, 3, 1, color)
          rect(ctx, x, y, 1, 5, color)
          rect(ctx, x + 2, y + 1, 1, 3, color)
          break
        case 6:
          rect(ctx, x, y + 1, 2, 1, color)
          rect(ctx, x + 1, y + 2, 2, 1, color)
          rect(ctx, x, y + 3, 2, 1, color)
          rect(ctx, x + 2, y + 4, 1, 1, color)
          break
        default:
          rect(ctx, x + 1, y, 1, 2, color)
          rect(ctx, x, y + 2, 3, 1, color)
          rect(ctx, x + 1, y + 3, 1, 2, color)
          break
      }
    }
    const glyphType = (index: number): number => (index * 3 + 1) % 8
    const glyphColor = (index: number, phaseOffset = 0): string => {
      const phase = (frame + phaseOffset) % 8
      if (index % 8 === phase) return COLORS.orbLight
      if (index % 8 === (phase + 7) % 8) return COLORS.platTop
      return COLORS.orbDark
    }
    const drawWord = (x: number, y: number, startIndex: number): void => {
      for (let glyph = 0; glyph < 3; glyph += 1) {
        const index = startIndex + glyph
        drawGlyph(x + glyph * 4, y, glyphType(index), glyphColor(index))
      }
    }

    // Marco grande de cabina, dintel y umbral.
    rect(ctx, 2, 4, 36, 64, COLORS.city)
    rect(ctx, 2, 4, 36, 7, COLORS.platTopMid)
    rect(ctx, 2, 4, 36, 1, COLORS.platTop)
    rect(ctx, 2, 11, 5, 53, COLORS.cityLight)
    rect(ctx, 33, 11, 5, 53, COLORS.cityDark)
    rect(ctx, 2, 64, 36, 6, COLORS.cityDark)
    rect(ctx, 2, 64, 36, 1, COLORS.platTop)

    // Escritura alienígena: tres palabras en el dintel y columnas en los pilares.
    drawWord(4, 5, 0)
    drawWord(14, 5, 3)
    drawWord(25, 5, 6)

    for (let row = 0; row < 5; row += 1) {
      const y = 16 + row * 10
      const leftIndex = 9 + row
      const rightIndex = 14 + row
      drawGlyph(3, y, glyphType(leftIndex), glyphColor(leftIndex))
      drawGlyph(34, y, glyphType(rightIndex), glyphColor(rightIndex, 2))
    }

    rect(ctx, 18, 1, 4, 3, frame % 8 === 0 ? COLORS.orbLight : COLORS.orbDark)

    if (open) {
      rect(ctx, 9, 14, 22, 50, COLORS.orbDark)
      rect(ctx, 12, 17, 16, 44, COLORS.orb)
      rect(ctx, 19, 20, 2, 38, COLORS.orbLight)
      rect(ctx, 7, 14, 5, 50, COLORS.platBody)
      rect(ctx, 28, 14, 5, 50, COLORS.platBody)
      rect(ctx, 11, 14, 1, 50, COLORS.platTopMid)
      rect(ctx, 28, 14, 1, 50, COLORS.platTopMid)

      const ringGlyphs: Array<[number, number]> = [
        [12, 18],
        [17, 16],
        [22, 18],
        [26, 28],
        [22, 40],
        [17, 42],
        [12, 40],
        [10, 28],
      ]
      ringGlyphs.forEach(([gx, gy], index) => {
        const glyphIndex = 23 + index
        drawGlyph(gx, gy, glyphType(glyphIndex), glyphColor(glyphIndex))
      })
    } else {
      rect(ctx, 9, 14, 11, 50, COLORS.platBody)
      rect(ctx, 20, 14, 11, 50, COLORS.platBody)
      drawGlyph(13, 24, glyphType(19), glyphColor(19))
      drawGlyph(24, 24, glyphType(20), glyphColor(20))
      drawGlyph(13, 40, glyphType(21), glyphColor(21))
      drawGlyph(24, 40, glyphType(22), glyphColor(22))
      rect(ctx, 19, 14, 2, 50, COLORS.platDark)
      rect(ctx, 9, 14, 1, 50, COLORS.platShade)
      rect(ctx, 30, 14, 1, 50, COLORS.platShade)
      rect(ctx, 18, 36, 4, 2, frame === 0 ? COLORS.orbLight : COLORS.orbDark)
    }
  }

  for (let frame = 0; frame < 8; frame += 1) {
    makeTexture(scene, `exit-gate-${frame}`, 40, 72, (ctx) =>
      drawExitGate(ctx, frame, false),
    )
    makeTexture(scene, `exit-gate-open-${frame}`, 40, 72, (ctx) =>
      drawExitGate(ctx, frame, true),
    )
  }

  makeTexture(scene, 'beacon', 40, 72, (ctx) => drawExitGate(ctx, 0, false))
  makeTexture(scene, 'beacon-open', 40, 72, (ctx) => drawExitGate(ctx, 0, true))

  if (!scene.anims.exists('exit-gate')) {
    scene.anims.create({
      key: 'exit-gate',
      repeat: -1,
      frameRate: 4,
      frames: [
        { key: 'exit-gate-0' },
        { key: 'exit-gate-1' },
        { key: 'exit-gate-2' },
        { key: 'exit-gate-3' },
        { key: 'exit-gate-4' },
        { key: 'exit-gate-5' },
        { key: 'exit-gate-6' },
        { key: 'exit-gate-7' },
      ],
    })
  }
  if (!scene.anims.exists('exit-gate-open')) {
    scene.anims.create({
      key: 'exit-gate-open',
      repeat: -1,
      frameRate: 6,
      frames: [
        { key: 'exit-gate-open-0' },
        { key: 'exit-gate-open-1' },
        { key: 'exit-gate-open-2' },
        { key: 'exit-gate-open-3' },
        { key: 'exit-gate-open-4' },
        { key: 'exit-gate-open-5' },
        { key: 'exit-gate-open-6' },
        { key: 'exit-gate-open-7' },
      ],
    })
  }

  makeTexture(scene, 'core', 14, 16, (ctx) => {
    for (let y = -7; y <= 7; y += 1) {
      const half = 7 - Math.abs(y)
      rect(ctx, 7 - half, 8 + y, half * 2 + 1, 1, COLORS.scarf)
    }
    rect(ctx, 5, 6, 4, 4, COLORS.windowWarm)
    rect(ctx, 6, 5, 2, 2, COLORS.orbLight)
    rect(ctx, 4, 10, 1, 2, COLORS.scarfLight)
    rect(ctx, 9, 4, 1, 2, COLORS.scarfLight)
  })

  makeTexture(scene, 'sweeper', 16, 12, (ctx) => {
    // Barredor de servicio: carcasa baja, cepillo frontal y orugas segmentadas.
    rect(ctx, 1, 3, 13, 6, '#3a1f2e')
    rect(ctx, 1, 3, 13, 1, '#ff6b6b')
    rect(ctx, 2, 4, 10, 4, '#6b2233')
    rect(ctx, 4, 5, 6, 2, COLORS.visor)
    rect(ctx, 6, 5, 2, 2, '#ff6b6b')
    rect(ctx, 7, 1, 2, 2, '#ff6b6b')
    rect(ctx, 2, 7, 8, 1, COLORS.cityDark)

    rect(ctx, 13, 4, 2, 6, '#6b2233')
    rect(ctx, 14, 3, 1, 8, '#ff6b6b')
    rect(ctx, 12, 9, 1, 2, COLORS.cityDark)
    rect(ctx, 14, 9, 1, 2, COLORS.cityDark)

    rect(ctx, 1, 9, 5, 3, COLORS.cityDark)
    rect(ctx, 8, 9, 4, 3, COLORS.cityDark)
    rect(ctx, 2, 10, 1, 1, COLORS.starDim)
    rect(ctx, 4, 10, 1, 1, COLORS.starDim)
    rect(ctx, 9, 10, 1, 1, COLORS.starDim)
    rect(ctx, 11, 10, 1, 1, COLORS.starDim)
  })

  makeTexture(scene, 'sentry', 18, 14, (ctx) => {
    // Centinela cámara: lente central, aletas laterales y emisor inferior.
    rect(ctx, 3, 1, 12, 2, COLORS.starDim)
    rect(ctx, 8, 0, 2, 2, COLORS.orb)
    rect(ctx, 0, 9, 4, 3, COLORS.cityDark)
    rect(ctx, 14, 9, 4, 3, COLORS.cityDark)
    rect(ctx, 1, 4, 16, 6, '#3a1f2e')
    rect(ctx, 1, 4, 16, 1, '#ff6b6b')
    rect(ctx, 3, 5, 12, 4, '#6b2233')
    rect(ctx, 6, 5, 6, 2, COLORS.visor)
    rect(ctx, 7, 5, 3, 2, '#ff6b6b')
    rect(ctx, 2, 6, 2, 1, COLORS.orbDark)
    rect(ctx, 14, 6, 2, 1, COLORS.orbDark)
    rect(ctx, 7, 10, 4, 3, COLORS.cityLight)
    rect(ctx, 8, 11, 2, 2, '#ff4d6d')
  })
}
