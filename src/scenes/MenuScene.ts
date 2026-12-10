import Phaser from 'phaser'
import { audio } from '../game/audio'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'
import { getContinueLevelId, getLevel } from '../game/levels'
import { getEndlessRecord, hasAirDash, loadSave } from '../game/save'
import { addTextButton, UI_FONT } from '../game/ui'
import type { GameSceneData } from './GameScene'

export class MenuScene extends Phaser.Scene {
  private started = false
  private bgFar!: Phaser.GameObjects.TileSprite
  private bgNear!: Phaser.GameObjects.TileSprite

  constructor() {
    super('MenuScene')
  }

  create(): void {
    audio.init(this)
    this.started = false
    this.cameras.main.fadeIn(350, 5, 7, 13)

    this.bgFar = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg-far')
      .setOrigin(0)
      .setDepth(-20)

    this.bgNear = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg-near')
      .setOrigin(0)
      .setDepth(-10)
      .setAlpha(0.8)

    const shade = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05070d, 0.28).setOrigin(0)

    this.add
      .text(GAME_WIDTH / 2, 56, 'NEON\nPARKOUR', {
        fontFamily: UI_FONT,
        fontSize: '36px',
        color: '#7df9ff',
        align: 'center',
        stroke: '#0b0f1a',
        strokeThickness: 6,
        lineSpacing: -8,
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.add
      .text(GAME_WIDTH / 2, 100, 'SIGNAL RUN  ·  DISTRITO 1', {
        fontFamily: UI_FONT,
        fontSize: '9px',
        color: '#b45cff',
      })
      .setOrigin(0.5)
      .setDepth(10)

    const runner = this.add
      .image(GAME_WIDTH / 2, 136, 'player-run-0')
      .setScale(2.6)
      .setDepth(10)

    this.tweens.add({
      targets: runner,
      y: 130,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    const save = loadSave()
    const nextId = getContinueLevelId()
    const nextLevel = getLevel(nextId)
    const completed = Object.keys(save.results).length
    const record = getEndlessRecord()

    const continueButton = addTextButton(
      this,
      GAME_WIDTH / 2,
      174,
      `JUGAR   ${nextLevel.id} ${nextLevel.name.toUpperCase()}`,
      () => this.startLevel({ mode: 'campaign', levelId: nextId }),
      { size: 11 },
    )

    addTextButton(
      this,
      GAME_WIDTH / 2,
      196,
      'SELECCIÓN DE NIVEL',
      () => this.openLevelSelect(),
      { size: 10, color: '#cfe8ff' },
    )

    addTextButton(
      this,
      GAME_WIDTH / 2,
      218,
      'CARRERA LIBRE',
      () => this.startLevel({ mode: 'endless' }),
      { size: 10, color: '#ffd479' },
    )

    const progress = hasAirDash()
      ? `DISTRITO 1: ${completed}/4 NIVELES  ·  IMPULSO AÉREO DESBLOQUEADO`
      : `DISTRITO 1: ${completed}/4 NIVELES  ·  RÉCORD LIBRE: ${record} m`

    this.add
      .text(GAME_WIDTH / 2, 240, progress, {
        fontFamily: UI_FONT,
        fontSize: '8px',
        color: '#5c7ba8',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.add
      .text(GAME_WIDTH / 2, 254, 'ESPACIO: JUGAR   ·   2: NIVELES   ·   3: LIBRE   ·   M: SONIDO', {
        fontFamily: UI_FONT,
        fontSize: '7px',
        color: '#3d5578',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.tweens.add({
      targets: [continueButton, runner],
      alpha: { from: 1, to: 0.82 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    this.tweens.add({
      targets: shade,
      alpha: { from: 0.28, to: 0.4 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
    })

    const keyboard = this.input.keyboard
    keyboard?.on('keydown-SPACE', () => {
      this.startLevel({ mode: 'campaign', levelId: getContinueLevelId() })
    })
    keyboard?.on('keydown-ENTER', () => {
      this.startLevel({ mode: 'campaign', levelId: getContinueLevelId() })
    })
    keyboard?.on('keydown-TWO', () => this.openLevelSelect())
    keyboard?.on('keydown-L', () => this.openLevelSelect())
    keyboard?.on('keydown-THREE', () => this.startLevel({ mode: 'endless' }))
    keyboard?.on('keydown-F', () => this.startLevel({ mode: 'endless' }))
    keyboard?.on('keydown-M', () => {
      audio.resume()
      audio.toggleMute()
    })
  }

  update(_time: number, delta: number): void {
    this.bgFar.tilePositionX += delta * 0.006
    this.bgNear.tilePositionX += delta * 0.014
  }

  private openLevelSelect(): void {
    if (this.started) return
    this.started = true
    audio.resume()
    audio.select()
    this.scene.start('LevelSelectScene')
  }

  private startLevel(data: GameSceneData): void {
    if (this.started) return
    this.started = true

    audio.resume()
    audio.start()

    this.cameras.main.fadeOut(220, 5, 7, 13)
    this.time.delayedCall(220, () => {
      this.scene.start('GameScene', data)
    })
  }
}
