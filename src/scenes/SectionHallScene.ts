import Phaser from 'phaser'
import { audio } from '../game/audio'
import { DEFAULT_BACKGROUND_ID, getBackgroundDefinition } from '../game/backgrounds'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'
import {
  CAMPAIGN_LEVELS,
  getSection1Slots,
  getSectionDefinition,
  getSectionProgress,
  getSectionSlotStatus,
  isSlotLaunchable,
  type SectionLevelSlot,
  type SectionSlotStatus,
} from '../game/levels'
import { loadSave } from '../game/save'
import { ParallaxBackground } from '../systems/ParallaxBackground'
import { addTextButton, UI_FONT } from '../game/ui'

export interface SectionHallSceneData {
  sectionId?: number
}

const COLUMN_X = [86, 240, 394] as const
const ROW_Y = [86, 122, 158, 194] as const
const TRAMO_LABELS = ['TRAMO A', 'TRAMO B', 'TRAMO C'] as const

interface SlotView {
  slot: SectionLevelSlot
  status: SectionSlotStatus
  card: Phaser.GameObjects.Rectangle
  idText: Phaser.GameObjects.Text
  labelText: Phaser.GameObjects.Text
  statusText: Phaser.GameObjects.Text
}

export class SectionHallScene extends Phaser.Scene {
  private started = false
  private background!: ParallaxBackground
  private sectionId = 1
  private focusedSlotIndex = 0
  private slotViews: SlotView[] = []
  private cabin!: Phaser.GameObjects.Rectangle

  constructor() {
    super('SectionHallScene')
  }

  init(data?: SectionHallSceneData): void {
    this.sectionId = data?.sectionId ?? 1
  }

  create(): void {
    audio.init(this)
    this.started = false
    this.slotViews = []

    const section = getSectionDefinition(this.sectionId)
    if (!section || section.id !== 1) {
      this.time.delayedCall(50, () => this.scene.start('LevelSelectScene'))
      return
    }

    this.background = new ParallaxBackground(
      this,
      getBackgroundDefinition(DEFAULT_BACKGROUND_ID, 'select'),
    )

    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05070d, 0.42).setOrigin(0)

    addTextButton(this, 42, 20, '◀ MAPA', () => this.goBackToMap(), {
      size: 9,
      color: '#cfe8ff',
    })

    this.add
      .text(GAME_WIDTH / 2, 20, section.shortLabel, {
        fontFamily: UI_FONT,
        fontSize: '16px',
        color: '#7df9ff',
        stroke: '#0b0f1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10)

    const save = loadSave()
    const slots = getSection1Slots()
    const progress = getSectionProgress(slots, CAMPAIGN_LEVELS, save)

    this.add
      .text(
        GAME_WIDTH / 2,
        40,
        `${section.name.toUpperCase()} · ${progress.completed}/${progress.existingTotal} · RESPETO ${progress.respect}`,
        {
          fontFamily: UI_FONT,
          fontSize: '8px',
          color: '#b45cff',
        },
      )
      .setOrigin(0.5)
      .setDepth(10)

    const rail = this.add.graphics().setDepth(4)
    rail.lineStyle(2, 0x2aa9bd, 0.8)
    rail.lineBetween(10, ROW_Y[0] ?? 86, 10, ROW_Y[ROW_Y.length - 1] ?? 194)
    this.cabin = this.add
      .rectangle(10, ROW_Y[0] ?? 86, 12, 24, 0x7df9ff, 0.9)
      .setStrokeStyle(1, 0xeafeff)
      .setDepth(6)

    TRAMO_LABELS.forEach((label, column) => {
      this.add
        .text(COLUMN_X[column], 58, label, {
          fontFamily: UI_FONT,
          fontSize: '9px',
          color: '#5c7ba8',
        })
        .setOrigin(0.5)
        .setDepth(10)
    })

    slots.forEach((slot, index) => {
      const status = getSectionSlotStatus(slot, CAMPAIGN_LEVELS, save)
      const launchable = isSlotLaunchable(status)
      const column = slot.tramo === 'A' ? 0 : slot.tramo === 'B' ? 1 : 2
      const row = (slot.slot - 1) % 4
      const x = COLUMN_X[column] ?? (COLUMN_X[0] as number)
      const y = ROW_Y[row] ?? (ROW_Y[0] as number)

      const card = this.add
        .rectangle(x, y, 132, 30, 0x121a30, launchable ? 0.82 : 0.45)
        .setStrokeStyle(1, launchable ? 0x2aa9bd : 0x2a3550)
        .setDepth(5)

      const idText = this.add
        .text(x - 56, y, slot.levelId, {
          fontFamily: UI_FONT,
          fontSize: '10px',
          color: launchable ? '#7df9ff' : '#3d5578',
        })
        .setOrigin(0, 0.5)
        .setDepth(10)

      const labelText = this.add
        .text(x - 30, y - 6, slot.label.toUpperCase(), {
          fontFamily: UI_FONT,
          fontSize: '8px',
          color: launchable ? '#eafeff' : '#5c7ba8',
        })
        .setDepth(10)

      const statusText = this.add
        .text(x - 30, y + 7, this.statusLabel(status), {
          fontFamily: UI_FONT,
          fontSize: '7px',
          color: this.statusColor(status),
        })
        .setDepth(10)

      if (launchable) {
        card.setInteractive({ useHandCursor: true })
        card.on('pointerover', () => {
          this.focusedSlotIndex = index
          this.updateFocus()
        })
        card.on('pointerdown', () => {
          this.focusedSlotIndex = index
          this.updateFocus()
          this.startSlot(slot, status)
        })
      }

      this.slotViews.push({ slot, status, card, idText, labelText, statusText })
    })

    this.focusedSlotIndex = Math.max(
      0,
      this.slotViews.findIndex((view) => isSlotLaunchable(view.status)),
    )
    this.updateFocus()

    this.add
      .text(
        GAME_WIDTH / 2,
        252,
        'FLECHAS/WASD: MOVERSE · ENTER: JUGAR · ESC: MAPA · M: SONIDO',
        {
          fontFamily: UI_FONT,
          fontSize: '7px',
          color: '#3d5578',
        },
      )
      .setOrigin(0.5)
      .setDepth(10)

    const keyboard = this.input.keyboard
    keyboard?.on('keydown-LEFT', () => this.moveFocus(-1, 0))
    keyboard?.on('keydown-A', () => this.moveFocus(-1, 0))
    keyboard?.on('keydown-RIGHT', () => this.moveFocus(1, 0))
    keyboard?.on('keydown-D', () => this.moveFocus(1, 0))
    keyboard?.on('keydown-UP', () => this.moveFocus(0, -1))
    keyboard?.on('keydown-W', () => this.moveFocus(0, -1))
    keyboard?.on('keydown-DOWN', () => this.moveFocus(0, 1))
    keyboard?.on('keydown-S', () => this.moveFocus(0, 1))
    keyboard?.on('keydown-ENTER', () => this.confirmFocusedSlot())
    keyboard?.on('keydown-SPACE', () => this.confirmFocusedSlot())
    keyboard?.on('keydown-ESC', () => this.goBackToMap())
    keyboard?.on('keydown-M', () => {
      audio.resume()
      audio.toggleMute()
    })

    this.cameras.main.fadeIn(220, 5, 7, 13)
  }

  update(_time: number, delta: number): void {
    if (!this.background) return
    this.background.drift(delta, 0.004, 0.01)
    this.background.advanceAmbient(delta)
  }

  private statusLabel(status: SectionSlotStatus): string {
    if (status.kind === 'coming-soon') return 'PRÓXIMAMENTE'
    if (status.kind === 'locked') return 'BLOQUEADO'
    if (!status.result) return 'SIN RÉCORD'

    const total = Math.floor(status.result.timeMs / 1000)
    const minutes = Math.floor(total / 60)
    const seconds = String(total % 60).padStart(2, '0')
    const complete = status.complete100 ? ' · 100%' : ''
    return `RANGO ${status.result.rank} · ${minutes}:${seconds}${complete}`
  }

  private statusColor(status: SectionSlotStatus): string {
    if (status.kind === 'coming-soon' || status.kind === 'locked') return '#3d5578'
    if (!status.result) return '#5c7ba8'
    const colors: Record<string, string> = {
      S: '#ffd479',
      A: '#7df9ff',
      B: '#b45cff',
      C: '#cfe8ff',
    }
    return colors[status.result.rank] ?? '#cfe8ff'
  }

  private moveFocus(columnDelta: number, rowDelta: number): void {
    if (this.started) return

    const current = this.slotViews[this.focusedSlotIndex]
    if (!current) return

    const column = current.slot.tramo === 'A' ? 0 : current.slot.tramo === 'B' ? 1 : 2
    const row = (current.slot.slot - 1) % 4
    const nextColumn = Phaser.Math.Clamp(column + columnDelta, 0, 2)
    const nextRow = Phaser.Math.Clamp(row + rowDelta, 0, 3)
    const nextIndex = nextColumn * 4 + nextRow

    if (nextIndex !== this.focusedSlotIndex) {
      this.focusedSlotIndex = nextIndex
      this.updateFocus()
      audio.resume()
      audio.select()
    }
  }

  private updateFocus(): void {
    this.slotViews.forEach((view, index) => {
      const focused = index === this.focusedSlotIndex
      const launchable = isSlotLaunchable(view.status)
      view.card.setFillStyle(
        focused ? 0x1b2947 : 0x121a30,
        focused ? 0.92 : launchable ? 0.82 : 0.45,
      )
      view.card.setStrokeStyle(
        focused ? 2 : 1,
        focused ? 0x7df9ff : launchable ? 0x2aa9bd : 0x2a3550,
      )
      view.idText.setColor(focused ? '#eafeff' : launchable ? '#7df9ff' : '#3d5578')
      view.labelText.setColor(
        focused ? '#eafeff' : launchable ? '#eafeff' : '#5c7ba8',
      )
      if (focused) this.cabin.setY(view.card.y)
    })
  }

  private confirmFocusedSlot(): void {
    const view = this.slotViews[this.focusedSlotIndex]
    if (view) this.startSlot(view.slot, view.status)
  }

  private startSlot(slot: SectionLevelSlot, status: SectionSlotStatus): void {
    if (this.started || !slot.exists || !isSlotLaunchable(status)) return
    this.started = true
    audio.resume()
    audio.select()
    this.cameras.main.fadeOut(200, 5, 7, 13)
    this.time.delayedCall(200, () => {
      this.scene.start('GameScene', { mode: 'campaign', levelId: slot.levelId })
    })
  }

  private goBackToMap(): void {
    if (this.started) return
    this.started = true
    audio.select()
    this.scene.start('LevelSelectScene')
  }
}
