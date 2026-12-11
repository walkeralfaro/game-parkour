import Phaser from 'phaser'
import { audio } from '../game/audio'
import { DEFAULT_BACKGROUND_ID, getBackgroundDefinition } from '../game/backgrounds'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'
import type { LevelResult } from '../game/save'
import { ParallaxBackground } from '../systems/ParallaxBackground'
import { addTextButton, UI_FONT } from '../game/ui'

export interface ResultsData {
  result: LevelResult
  nextLevelId: string | null
  unlockedDash: boolean
  levelName: string
  districtName: string
}

const RANK_COLOR: Record<string, string> = {
  S: '#ffd479',
  A: '#7df9ff',
  B: '#b45cff',
  C: '#cfe8ff',
}

export class ResultsScene extends Phaser.Scene {
  private payload!: ResultsData
  private started = false
  private background!: ParallaxBackground

  constructor() {
    super('ResultsScene')
  }

  init(data: ResultsData): void {
    this.payload = data
  }

  update(_time: number, delta: number): void {
    this.background.advanceAmbient(delta)
  }

  create(): void {
    audio.init(this)
    this.started = false
    this.cameras.main.fadeIn(260, 5, 7, 13)

    this.background = new ParallaxBackground(
      this,
      getBackgroundDefinition(DEFAULT_BACKGROUND_ID, 'results'),
    )

    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05070d, 0.5).setOrigin(0)

    if (!this.payload?.result) {
      this.time.delayedCall(50, () => this.scene.start('MenuScene'))
      return
    }

    const { result, nextLevelId, unlockedDash, levelName, districtName } = this.payload
    const rankColor = RANK_COLOR[result.rank] ?? '#cfe8ff'

    this.add
      .text(GAME_WIDTH / 2, 26, nextLevelId ? 'NIVEL COMPLETADO' : 'DISTRITO COMPLETADO', {
        fontFamily: UI_FONT,
        fontSize: '18px',
        color: '#7df9ff',
        stroke: '#0b0f1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.add
      .text(GAME_WIDTH / 2, 47, `${districtName.toUpperCase()}  ·  ${result.levelId} ${levelName.toUpperCase()}`, {
        fontFamily: UI_FONT,
        fontSize: '8px',
        color: '#b45cff',
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.add
      .text(GAME_WIDTH / 2, 63, 'RANGO', {
        fontFamily: UI_FONT,
        fontSize: '8px',
        color: '#5c7ba8',
      })
      .setOrigin(0.5)
      .setDepth(10)

    const rank = this.add
      .text(GAME_WIDTH / 2, 92, result.rank, {
        fontFamily: UI_FONT,
        fontSize: '44px',
        color: rankColor,
        stroke: '#0b0f1a',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.tweens.add({
      targets: rank,
      scale: { from: 0.6, to: 1 },
      duration: 320,
      ease: 'Back.easeOut',
    })

    const orbPct = result.orbTotal > 0 ? Math.round((result.orbs / result.orbTotal) * 100) : 100

    const lines = [
      `TIEMPO        ${this.formatTime(result.timeMs)}`,
      `FRAGMENTOS    ${result.orbs}/${result.orbTotal}  (${orbPct}%)`,
      `NÚCLEOS       ${result.cores}/${result.coreTotal}`,
      `MUERTES ${result.deaths}    CADENA MÁX x${result.maxChain}`,
    ]

    lines.forEach((line, index) => {
      this.add
        .text(GAME_WIDTH / 2, 130 + index * 13, line, {
          fontFamily: UI_FONT,
          fontSize: '9px',
          color: index === 3 ? '#5c7ba8' : '#cfe8ff',
          align: 'center',
        })
        .setOrigin(0.5)
        .setDepth(10)
    })

    if (unlockedDash) {
      this.add
        .text(GAME_WIDTH / 2, 184, '★ IMPULSO AÉREO DESBLOQUEADO ★', {
          fontFamily: UI_FONT,
          fontSize: '9px',
          color: '#ffd479',
        })
        .setOrigin(0.5)
        .setDepth(10)
    }

    addTextButton(
      this,
      GAME_WIDTH / 2,
      204,
      nextLevelId ? 'SIGUIENTE NIVEL ▶' : 'VER SECCIÓN 1 ▶',
      () => this.goNext(),
      { size: 11 },
    )

    addTextButton(
      this,
      GAME_WIDTH / 2,
      226,
      'REINTENTAR NIVEL',
      () => this.retry(),
      { size: 9, color: '#ffd479' },
    )

    addTextButton(
      this,
      GAME_WIDTH / 2,
      244,
      'MENÚ PRINCIPAL',
      () => this.goMenu(),
      { size: 9, color: '#b45cff' },
    )

    this.add
      .text(
        GAME_WIDTH / 2,
        259,
        nextLevelId
          ? 'ENTER: SIGUIENTE   ·   R: REINTENTAR   ·   ESC: MENÚ'
          : 'ENTER: SECCIÓN 1   ·   R: REINTENTAR   ·   ESC: MENÚ',
        {
          fontFamily: UI_FONT,
          fontSize: '7px',
          color: '#3d5578',
        },
      )
      .setOrigin(0.5)
      .setDepth(10)

    const keyboard = this.input.keyboard
    keyboard?.on('keydown-ENTER', () => this.goNext())
    keyboard?.on('keydown-SPACE', () => this.goNext())
    keyboard?.on('keydown-R', () => this.retry())
    keyboard?.on('keydown-ESC', () => this.goMenu())
  }

  private formatTime(timeMs: number): string {
    const total = Math.max(0, Math.floor(timeMs / 1000))
    const minutes = Math.floor(total / 60)
    const seconds = String(total % 60).padStart(2, '0')
    return `${minutes}:${seconds}`
  }

  private goNext(): void {
    if (this.started || !this.payload) return
    this.started = true
    audio.select()

    if (this.payload.nextLevelId) {
      this.scene.start('GameScene', { mode: 'campaign', levelId: this.payload.nextLevelId })
      return
    }

    this.scene.start('SectionHallScene', { sectionId: 1 })
  }

  private retry(): void {
    if (this.started || !this.payload) return
    this.started = true
    audio.select()
    this.scene.start('GameScene', { mode: 'campaign', levelId: this.payload.result.levelId })
  }

  private goMenu(): void {
    if (this.started) return
    this.started = true
    audio.select()
    this.scene.start('MenuScene')
  }
}
