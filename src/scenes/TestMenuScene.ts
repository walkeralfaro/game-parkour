import Phaser from 'phaser'
import { audio } from '../game/audio'
import { BACKGROUND_DEFINITIONS, type BackgroundId } from '../game/backgrounds'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'
import { GRAVITY_STEP, MAX_GRAVITY_Y, MIN_GRAVITY_Y } from '../game/gravity'
import type { ChunkType } from '../game/levels/types'
import type { PlayableCharacterId } from '../game/save'
import {
  TEST_SEEDS,
  testSettings,
  type DisplayZoom,
  type TestCollectibles,
  type TestEnemies,
} from '../game/testSettings'
import { addTextButton, UI_FONT } from '../game/ui'
import type { GameScene } from './GameScene'

const COLLECTIBLE_OPTIONS: TestCollectibles[] = ['both', 'orbs', 'cores', 'none']
const ENEMY_OPTIONS: TestEnemies[] = ['both', 'sweeper', 'sentry', 'none']
const CHUNK_TYPES: ChunkType[] = ['flat', 'gap', 'stairs', 'pillars', 'wall', 'bridge']
const DISPLAY_ZOOM_OPTIONS: DisplayZoom[] = ['auto', 2, 3, 4]

const SLIDER_X = 140
const SLIDER_Y = 160
const SLIDER_WIDTH = 200

const COLLECTIBLE_LABELS: Record<TestCollectibles, string> = {
  both: 'AMBOS',
  orbs: 'ORBS',
  cores: 'NÚCLEOS',
  none: 'NINGUNO',
}

const ENEMY_LABELS: Record<TestEnemies, string> = {
  both: 'AMBOS',
  sweeper: 'BARREDOR',
  sentry: 'VIGÍA',
  none: 'NINGUNO',
}

function nextIn<T>(values: readonly T[], current: T): T {
  const index = values.indexOf(current)
  return values[(index + 1) % values.length]
}

function displayZoomLabel(zoom: DisplayZoom): string {
  return zoom === 'auto' ? 'AUTO (FIT)' : `${zoom}X · ${zoom * 480}×${zoom * 270}`
}

export class TestMenuScene extends Phaser.Scene {
  constructor() {
    super('TestMenuScene')
  }

  create(): void {
    audio.init(this)
    const game = this.scene.get('GameScene') as GameScene

    this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 440, 248, 0x05070d, 0.9)
      .setStrokeStyle(2, 0x7df9ff, 0.7)
      .setDepth(90)

    this.add
      .text(GAME_WIDTH / 2, 20, 'LABORATORIO TEST', {
        fontFamily: UI_FONT,
        fontSize: '14px',
        color: '#7df9ff',
      })
      .setOrigin(0.5)
      .setDepth(100)

    const chunkButtons = new Map<ChunkType, Phaser.GameObjects.Text>()

    const gravityLabel = this.add
      .text(GAME_WIDTH / 2, 146, '', {
        fontFamily: UI_FONT,
        fontSize: '10px',
        color: '#7df9ff',
      })
      .setOrigin(0.5)
      .setDepth(100)

    const sliderTrack = this.add
      .rectangle(SLIDER_X, SLIDER_Y, SLIDER_WIDTH, 6, 0x101a30, 0.95)
      .setOrigin(0, 0.5)
      .setStrokeStyle(1, 0x7df9ff, 0.6)
      .setDepth(100)
      .setInteractive({ useHandCursor: true })

    const sliderHandle = this.add
      .rectangle(SLIDER_X, SLIDER_Y, 10, 16, 0xffd479, 0.95)
      .setOrigin(0.5)
      .setDepth(101)
      .setInteractive({ useHandCursor: true })

    const refresh = (): void => {
      characterButton.setText(
        `PERSONAJE: ${testSettings.characterId === 'astronaut' ? 'ASTRONAUTA' : 'RUNNER'}`,
      )
      backgroundButton.setText(`FONDO: ${testSettings.backgroundId.toUpperCase()}`)
      resolutionButton.setText(`RESOLUCIÓN: ${displayZoomLabel(testSettings.displayZoom)}`)
      collectiblesButton.setText(
        `COLECCIONABLES: ${COLLECTIBLE_LABELS[testSettings.collectibles]}`,
      )
      enemiesButton.setText(`ENEMIGOS: ${ENEMY_LABELS[testSettings.enemies]}`)
      seedButton.setText(`SEMILLA: ${testSettings.seed.toUpperCase()}`)
      gravityLabel.setText(`GRAVEDAD: ${testSettings.gravityY} px/s²`)
      const gravityRatio =
        (testSettings.gravityY - MIN_GRAVITY_Y) / (MAX_GRAVITY_Y - MIN_GRAVITY_Y)
      sliderHandle.setPosition(SLIDER_X + gravityRatio * SLIDER_WIDTH, SLIDER_Y)
      for (const type of CHUNK_TYPES) {
        chunkButtons.get(type)?.setText(
          `${type.toUpperCase()}: ${testSettings.chunkTypes.includes(type) ? 'SÍ' : 'NO'}`,
        )
      }
    }

    const characterButton = addTextButton(
      this,
      GAME_WIDTH / 2,
      40,
      '',
      () => {
        const ids: PlayableCharacterId[] = ['runner', 'astronaut']
        testSettings.characterId = nextIn(ids, testSettings.characterId)
        audio.resume()
        audio.select()
        refresh()
      },
      { size: 10 },
    ).setDepth(100)

    const backgroundButton = addTextButton(
      this,
      GAME_WIDTH / 2,
      58,
      '',
      () => {
        const ids = Object.keys(BACKGROUND_DEFINITIONS) as BackgroundId[]
        testSettings.backgroundId = nextIn(ids, testSettings.backgroundId)
        audio.resume()
        audio.select()
        refresh()
      },
      { size: 10, color: '#cfe8ff' },
    ).setDepth(100)

    const resolutionButton = addTextButton(
      this,
      GAME_WIDTH / 2,
      76,
      '',
      () => {
        testSettings.displayZoom = nextIn(DISPLAY_ZOOM_OPTIONS, testSettings.displayZoom)
        game.applyDisplayZoom(testSettings.displayZoom)
        audio.resume()
        audio.select()
        refresh()
      },
      { size: 10, color: '#7df9ff' },
    ).setDepth(100)

    const collectiblesButton = addTextButton(
      this,
      GAME_WIDTH / 2,
      94,
      '',
      () => {
        testSettings.collectibles = nextIn(COLLECTIBLE_OPTIONS, testSettings.collectibles)
        audio.resume()
        audio.select()
        refresh()
      },
      { size: 10, color: '#ffd479' },
    ).setDepth(100)

    const enemiesButton = addTextButton(
      this,
      GAME_WIDTH / 2,
      112,
      '',
      () => {
        testSettings.enemies = nextIn(ENEMY_OPTIONS, testSettings.enemies)
        audio.resume()
        audio.select()
        refresh()
      },
      { size: 10, color: '#ff6b6b' },
    ).setDepth(100)

    const seedButton = addTextButton(
      this,
      GAME_WIDTH / 2,
      130,
      '',
      () => {
        testSettings.seed = nextIn(TEST_SEEDS, testSettings.seed as (typeof TEST_SEEDS)[number])
        audio.resume()
        audio.select()
        refresh()
      },
      { size: 10 },
    ).setDepth(100)

    const setGravityFromX = (x: number): void => {
      const ratio = Phaser.Math.Clamp((x - SLIDER_X) / SLIDER_WIDTH, 0, 1)
      const raw = MIN_GRAVITY_Y + ratio * (MAX_GRAVITY_Y - MIN_GRAVITY_Y)
      const snapped = Math.round(raw / GRAVITY_STEP) * GRAVITY_STEP
      game.setTestGravity(snapped)
      refresh()
    }

    let dragging = false
    const onPointerMove = (pointer: Phaser.Input.Pointer): void => {
      if (dragging) setGravityFromX(pointer.x)
    }
    const onPointerUp = (): void => {
      dragging = false
    }
    const startDrag = (pointer: Phaser.Input.Pointer): void => {
      dragging = true
      audio.resume()
      setGravityFromX(pointer.x)
    }
    sliderTrack.on('pointerdown', startDrag)
    sliderHandle.on('pointerdown', startDrag)
    this.input.on('pointermove', onPointerMove)
    this.input.on('pointerup', onPointerUp)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off('pointermove', onPointerMove)
      this.input.off('pointerup', onPointerUp)
    })

    this.add
      .text(GAME_WIDTH / 2, 176, 'PLATAFORMAS / CHUNKS', {
        fontFamily: UI_FONT,
        fontSize: '8px',
        color: '#5c7ba8',
      })
      .setOrigin(0.5)
      .setDepth(100)

    CHUNK_TYPES.forEach((type, index) => {
      const column = index < 3 ? 0 : 1
      const row = index % 3
      const button = addTextButton(
        this,
        column === 0 ? 130 : 350,
        192 + row * 16,
        '',
        () => {
          const enabled = testSettings.chunkTypes.includes(type)
          if (enabled && testSettings.chunkTypes.length <= 1) {
            audio.select()
            return
          }
          testSettings.chunkTypes = enabled
            ? testSettings.chunkTypes.filter((chunk) => chunk !== type)
            : [...testSettings.chunkTypes, type]
          audio.resume()
          audio.select()
          refresh()
        },
        { size: 9, color: '#cfe8ff' },
      ).setDepth(100)
      chunkButtons.set(type, button)
    })

    addTextButton(
      this,
      GAME_WIDTH / 2 - 90,
      242,
      'APLICAR Y REINICIAR',
      () => game.applyTestSettings(),
      { size: 10, color: '#ffd479' },
    ).setDepth(100)

    addTextButton(
      this,
      GAME_WIDTH / 2 + 90,
      242,
      'CERRAR [T]',
      () => game.toggleTestMenu(),
      { size: 10 },
    ).setDepth(100)

    refresh()
  }
}
