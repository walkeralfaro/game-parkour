import Phaser from 'phaser'
import { audio } from '../game/audio'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'
import { CAMPAIGN_LEVELS } from '../game/levels'
import { loadSave } from '../game/save'
import type { LevelResult } from '../game/save'
import { addTextButton, UI_FONT } from '../game/ui'

const RANK_COLOR: Record<string, string> = {
  S: '#ffd479',
  A: '#7df9ff',
  B: '#b45cff',
  C: '#cfe8ff',
}

export class LevelSelectScene extends Phaser.Scene {
  private started = false
  private bgFar!: Phaser.GameObjects.TileSprite
  private bgNear!: Phaser.GameObjects.TileSprite

  constructor() {
    super('LevelSelectScene')
  }

  create(): void {
    audio.init(this)
    this.started = false
    this.cameras.main.fadeIn(220, 5, 7, 13)

    this.bgFar = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg-far')
      .setOrigin(0)
      .setDepth(-20)

    this.bgNear = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg-near')
      .setOrigin(0)
      .setDepth(-10)
      .setAlpha(0.72)

    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05070d, 0.42).setOrigin(0)

    this.add
      .text(GAME_WIDTH / 2, 26, 'SELECCIÓN DE NIVEL', {
        fontFamily: UI_FONT,
        fontSize: '18px',
        color: '#7df9ff',
        stroke: '#0b0f1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.add
      .text(GAME_WIDTH / 2, 45, 'DISTRITO 1 · DISTRITO NEÓN', {
        fontFamily: UI_FONT,
        fontSize: '8px',
        color: '#b45cff',
      })
      .setOrigin(0.5)
      .setDepth(10)

    const save = loadSave()

    CAMPAIGN_LEVELS.forEach((level, index) => {
      const y = 76 + index * 38
      const unlocked = save.unlocked.includes(level.id)
      const result = save.results[level.id]

      const row = this.add
        .rectangle(240, y, 404, 33, 0x121a30, unlocked ? 0.82 : 0.5)
        .setStrokeStyle(1, unlocked ? 0x2aa9bd : 0x2a3550)
        .setDepth(5)

      this.add
        .text(56, y, level.id, {
          fontFamily: UI_FONT,
          fontSize: '12px',
          color: unlocked ? '#7df9ff' : '#3d5578',
        })
        .setOrigin(0.5)
        .setDepth(10)

      this.add
        .text(78, y - 9, level.name.toUpperCase(), {
          fontFamily: UI_FONT,
          fontSize: '10px',
          color: unlocked ? '#eafeff' : '#5c7ba8',
        })
        .setOrigin(0, 0)
        .setDepth(10)

      this.add
        .text(78, y + 3, level.tagline, {
          fontFamily: UI_FONT,
          fontSize: '7px',
          color: unlocked ? '#5c7ba8' : '#33425e',
        })
        .setOrigin(0, 0)
        .setDepth(10)

      const status = this.add
        .text(432, y, this.resultLabel(unlocked, result), {
          fontFamily: UI_FONT,
          fontSize: '9px',
          color: this.resultColor(unlocked, result),
          align: 'right',
        })
        .setOrigin(1, 0.5)
        .setDepth(10)

      if (unlocked) {
        row.setInteractive({ useHandCursor: true })
        row.on('pointerover', () => {
          row.setFillStyle(0x1b2947, 0.9)
          row.setStrokeStyle(1, 0x7df9ff)
          status.setColor('#eafeff')
        })
        row.on('pointerout', () => {
          row.setFillStyle(0x121a30, 0.82)
          row.setStrokeStyle(1, 0x2aa9bd)
          status.setColor(this.resultColor(true, result))
        })
        row.on('pointerdown', () => this.startLevel(level.id))
      }
    })

    addTextButton(
      this,
      GAME_WIDTH / 2,
      240,
      '◀ VOLVER AL MENÚ',
      () => this.goBack(),
      { size: 9, color: '#cfe8ff' },
    )

    this.add
      .text(GAME_WIDTH / 2, 257, '1–4: ELEGIR   ·   ESC: VOLVER   ·   M: SONIDO', {
        fontFamily: UI_FONT,
        fontSize: '7px',
        color: '#3d5578',
      })
      .setOrigin(0.5)
      .setDepth(10)

    const keyboard = this.input.keyboard
    keyboard?.on('keydown-ESC', () => this.goBack())
    keyboard?.on('keydown-M', () => {
      audio.resume()
      audio.toggleMute()
    })

    const keyNames = ['ONE', 'TWO', 'THREE', 'FOUR']
    keyNames.forEach((keyName, index) => {
      keyboard?.on(`keydown-${keyName}`, () => {
        const level = CAMPAIGN_LEVELS[index]
        if (level && save.unlocked.includes(level.id)) {
          this.startLevel(level.id)
        }
      })
    })
  }

  update(_time: number, delta: number): void {
    this.bgFar.tilePositionX += delta * 0.004
    this.bgNear.tilePositionX += delta * 0.01
  }

  private resultLabel(unlocked: boolean, result: LevelResult | undefined): string {
    if (!unlocked) return 'BLOQUEADO'
    if (!result) return 'SIN RÉCORD'
    const total = Math.floor(result.timeMs / 1000)
    const minutes = Math.floor(total / 60)
    const seconds = String(total % 60).padStart(2, '0')
    return `RANGO ${result.rank}  ·  ${minutes}:${seconds}`
  }

  private resultColor(unlocked: boolean, result: LevelResult | undefined): string {
    if (!unlocked) return '#3d5578'
    if (!result) return '#5c7ba8'
    return RANK_COLOR[result.rank] ?? '#cfe8ff'
  }

  private startLevel(levelId: string): void {
    if (this.started) return
    this.started = true

    audio.resume()
    audio.select()

    this.cameras.main.fadeOut(200, 5, 7, 13)
    this.time.delayedCall(200, () => {
      this.scene.start('GameScene', { mode: 'campaign', levelId })
    })
  }

  private goBack(): void {
    if (this.started) return
    this.started = true
    audio.select()
    this.scene.start('MenuScene')
  }
}
