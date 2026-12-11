import Phaser from 'phaser'
import { audio } from '../game/audio'
import { DEFAULT_BACKGROUND_ID, getBackgroundDefinition } from '../game/backgrounds'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'
import {
  CAMPAIGN_LEVELS,
  getSection1Slots,
  getSectionProgress,
  SECTION_DEFINITIONS,
} from '../game/levels'
import type { SectionDefinition } from '../game/levels'
import { loadSave } from '../game/save'
import { ParallaxBackground } from '../systems/ParallaxBackground'
import { addTextButton, UI_FONT } from '../game/ui'

const MAP_CENTER_X = 154
const MAP_CENTER_Y = 140
const RING_RADII_X = [132, 108, 84, 60, 36] as const
const RING_RADII_Y = [62, 50, 38, 27, 16] as const
const ACCESS_ANGLES = [-90, -25, 55, 90, 180] as const
const MAIN_ACCESS_ANGLE = 55

export class LevelSelectScene extends Phaser.Scene {
  private started = false
  private background!: ParallaxBackground
  private focusedSectionIndex = 0
  private doorRows: Phaser.GameObjects.Rectangle[] = []
  private doorLabels: Phaser.GameObjects.Text[] = []
  private doorStatuses: Phaser.GameObjects.Text[] = []
  private focusGraphics!: Phaser.GameObjects.Graphics
  private gatePositions = new Map<number, Phaser.Types.Math.Vector2Like>()

  constructor() {
    super('LevelSelectScene')
  }

  create(): void {
    audio.init(this)
    this.started = false
    this.focusedSectionIndex = 0
    this.doorRows = []
    this.doorLabels = []
    this.doorStatuses = []

    this.background = new ParallaxBackground(
      this,
      getBackgroundDefinition(DEFAULT_BACKGROUND_ID, 'select'),
    )

    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05070d, 0.42).setOrigin(0)

    this.add
      .text(GAME_WIDTH / 2, 24, 'MAPA DE ANILLOS', {
        fontFamily: UI_FONT,
        fontSize: '18px',
        color: '#7df9ff',
        stroke: '#0b0f1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.add
      .text(GAME_WIDTH / 2, 42, 'ELIGE UNA PUERTA DE SECCIÓN', {
        fontFamily: UI_FONT,
        fontSize: '8px',
        color: '#b45cff',
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.drawRingMap()
    this.drawSectionDoors()

    addTextButton(
      this,
      GAME_WIDTH / 2,
      250,
      '◀ VOLVER AL MENÚ',
      () => this.goBack(),
      { size: 9, color: '#cfe8ff' },
    )

    this.add
      .text(12, 258, '←/→: SECCIÓN · ENTER: ABRIR · ESC: VOLVER · M: SONIDO', {
        fontFamily: UI_FONT,
        fontSize: '7px',
        color: '#3d5578',
      })
      .setDepth(10)

    const keyboard = this.input.keyboard
    keyboard?.on('keydown-LEFT', () => this.moveFocus(-1))
    keyboard?.on('keydown-A', () => this.moveFocus(-1))
    keyboard?.on('keydown-RIGHT', () => this.moveFocus(1))
    keyboard?.on('keydown-D', () => this.moveFocus(1))
    keyboard?.on('keydown-ENTER', () => this.openFocusedSection())
    keyboard?.on('keydown-SPACE', () => this.openFocusedSection())
    keyboard?.on('keydown-ESC', () => this.goBack())
    keyboard?.on('keydown-M', () => {
      audio.resume()
      audio.toggleMute()
    })

    this.updateFocus()
  }

  update(_time: number, delta: number): void {
    this.background.drift(delta, 0.004, 0.01)
    this.background.advanceAmbient(delta)
  }

  private ellipsePoint(ringIndex: number, angleDeg: number): Phaser.Types.Math.Vector2Like {
    const rx = RING_RADII_X[ringIndex] ?? 36
    const ry = RING_RADII_Y[ringIndex] ?? 16
    const angle = Phaser.Math.DegToRad(angleDeg)
    return {
      x: MAP_CENTER_X + rx * Math.cos(angle),
      y: MAP_CENTER_Y + ry * Math.sin(angle),
    }
  }

  private drawEllipseArc(
    graphics: Phaser.GameObjects.Graphics,
    ringIndex: number,
    startDeg: number,
    endDeg: number,
    width: number,
    color: number,
    alpha: number,
  ): void {
    const segments = 48
    graphics.lineStyle(width, color, alpha)
    graphics.beginPath()
    for (let step = 0; step <= segments; step += 1) {
      const angle = startDeg + ((endDeg - startDeg) * step) / segments
      const point = this.ellipsePoint(ringIndex, angle)
      if (step === 0) graphics.moveTo(point.x, point.y)
      else graphics.lineTo(point.x, point.y)
    }
    graphics.strokePath()
  }

  private hash01(seed: number): number {
    const value = Math.sin(seed * 127.1) * 43758.5453
    return value - Math.floor(value)
  }

  private isNearAccess(angleDeg: number): boolean {
    return ACCESS_ANGLES.some((access) => {
      const diff = Math.abs(((angleDeg - access + 540) % 360) - 180)
      return diff < 13
    })
  }

  private drawRingMap(): void {
    const graphics = this.add.graphics().setDepth(4)
    const terraceFills = [0x111a30, 0x18223c, 0x141c30, 0x1b2440, 0x202b4a] as const

    graphics.fillStyle(0x05070d, 0.55)
    graphics.fillEllipse(MAP_CENTER_X, MAP_CENTER_Y + 10, 284, 142)

    SECTION_DEFINITIONS.forEach((_section, index) => {
      const rx = RING_RADII_X[index] ?? 36
      const ry = RING_RADII_Y[index] ?? 16
      graphics.fillStyle(terraceFills[index] ?? 0x202b4a, 1)
      graphics.fillEllipse(MAP_CENTER_X, MAP_CENTER_Y, rx * 2, ry * 2)
    })

    // Avenidas radiales entre anillos; la frontal derecha es la ruta principal.
    for (const angleDeg of ACCESS_ANGLES) {
      const isMain = angleDeg === MAIN_ACCESS_ANGLE
      const outer = this.ellipsePoint(0, angleDeg)
      const outerExtension = {
        x: MAP_CENTER_X + (outer.x - MAP_CENTER_X) * 1.08,
        y: MAP_CENTER_Y + (outer.y - MAP_CENTER_Y) * 1.08,
      }
      let previous = outerExtension

      for (let ring = 0; ring < SECTION_DEFINITIONS.length; ring += 1) {
        const point = this.ellipsePoint(ring, angleDeg)
        const availableSegment = isMain && ring === 0
        graphics.lineStyle(isMain ? 3 : 2, availableSegment ? 0x7df9ff : 0x3a6f9c, availableSegment ? 0.95 : 0.55)
        graphics.lineBetween(previous.x, previous.y, point.x, point.y)
        previous = point
      }

      graphics.lineStyle(2, isMain ? 0x7df9ff : 0x3a6f9c, isMain ? 0.75 : 0.4)
      graphics.lineBetween(previous.x, previous.y, MAP_CENTER_X, MAP_CENTER_Y + 8)
    }

    // Bordes posteriores más finos y tenues; frontales más gruesos y luminosos.
    SECTION_DEFINITIONS.forEach((section, index) => {
      const available = section.available
      this.drawEllipseArc(graphics, index, 180, 360, 1, available ? 0x2aa9bd : 0x2a3550, 0.65)
      this.drawEllipseArc(graphics, index, 0, 180, available ? 3 : 2, available ? 0x7df9ff : 0x3d5a80, available ? 0.95 : 0.8)
    })

    // Edificios diminutos sobre cada anillo, con escala por perspectiva.
    SECTION_DEFINITIONS.forEach((section, ringIndex) => {
      const count = 9
      for (let i = 0; i < count; i += 1) {
        const angleDeg = (i / count) * 360 + ringIndex * 14 + 6
        if (this.isNearAccess(angleDeg)) continue

        const point = this.ellipsePoint(ringIndex, angleDeg)
        const frontness = (Math.sin(Phaser.Math.DegToRad(angleDeg)) + 1) / 2
        const scale = 0.72 + frontness * 0.45
        const seed = ringIndex * 100 + i * 17 + 3
        const width = Math.max(3, (4 + this.hash01(seed) * 3) * scale)
        const height = (7 + this.hash01(seed + 1) * 8) * scale
        const x = point.x - width / 2
        const y = point.y - height

        graphics.fillStyle(section.available ? 0x2b3245 : 0x1c2742, 1)
        graphics.fillRect(x, y, width, height)
        graphics.fillStyle(section.available ? 0x7df9ff : 0x3d5578, 0.9)
        graphics.fillRect(x, y, width, 1)

        if (this.hash01(seed + 2) > 0.45) {
          const windowColor = this.hash01(seed + 3) > 0.72 ? 0xffd479 : 0x7df9ff
          graphics.fillStyle(windowColor, section.available ? 0.95 : 0.5)
          graphics.fillRect(x + width * 0.3, y + height * 0.35, 2, 2)
        }
      }
    })

    // Puertas sobre la ruta principal, entre anillo y anillo.
    SECTION_DEFINITIONS.forEach((section, index) => {
      const point = this.ellipsePoint(index, MAIN_ACCESS_ANGLE)
      this.gatePositions.set(section.id, point)

      graphics.fillStyle(section.available ? 0x7df9ff : 0x2a3550, 1)
      graphics.fillCircle(point.x, point.y, section.available ? 5 : 4)
      graphics.fillStyle(section.available ? 0x0b0f1a : 0xff6b6b, 1)
      graphics.fillCircle(point.x, point.y, 2)

      this.add
        .text(point.x + 8, point.y - 4, `S${section.id}`, {
          fontFamily: UI_FONT,
          fontSize: '8px',
          color: section.available ? '#7df9ff' : '#5c7ba8',
        })
        .setDepth(10)
    })

    // Spire elevada en el centro del anfiteatro urbano.
    graphics.fillStyle(0x26345a, 1)
    graphics.fillEllipse(MAP_CENTER_X, MAP_CENTER_Y + 10, 62, 20)
    graphics.fillRect(MAP_CENTER_X - 8, MAP_CENTER_Y - 16, 16, 28)
    graphics.fillTriangle(
      MAP_CENTER_X - 11,
      MAP_CENTER_Y - 16,
      MAP_CENTER_X + 11,
      MAP_CENTER_Y - 16,
      MAP_CENTER_X,
      MAP_CENTER_Y - 30,
    )
    graphics.fillStyle(0x7df9ff, 1)
    graphics.fillRect(MAP_CENTER_X - 1, MAP_CENTER_Y - 36, 2, 6)
    graphics.fillCircle(MAP_CENTER_X, MAP_CENTER_Y - 38, 2)

    this.add
      .text(MAP_CENTER_X, MAP_CENTER_Y + 24, 'SPIRE', {
        fontFamily: UI_FONT,
        fontSize: '8px',
        color: '#b45cff',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.focusGraphics = this.add.graphics().setDepth(12)
  }

  private drawSectionDoors(): void {
    const save = loadSave()
    const progress = getSectionProgress(getSection1Slots(), CAMPAIGN_LEVELS, save)

    SECTION_DEFINITIONS.forEach((section, index) => {
      const y = 72 + index * 34
      const row = this.add
        .rectangle(382, y, 176, 29, 0x121a30, section.available ? 0.82 : 0.48)
        .setStrokeStyle(1, section.available ? 0x2aa9bd : 0x2a3550)
        .setDepth(5)
      this.doorRows.push(row)

      const label = this.add
        .text(302, y - 8, section.shortLabel, {
          fontFamily: UI_FONT,
          fontSize: '9px',
          color: section.available ? '#eafeff' : '#5c7ba8',
        })
        .setDepth(10)
      this.doorLabels.push(label)

      const statusText = section.id === 1
        ? `ABIERTO · ${progress.completed}/${progress.existingTotal}`
        : 'BLOQUEADA'
      const status = this.add
        .text(462, y + 5, statusText, {
          fontFamily: UI_FONT,
          fontSize: '7px',
          color: section.available ? '#7df9ff' : '#3d5578',
          align: 'right',
        })
        .setOrigin(1, 0)
        .setDepth(10)
      this.doorStatuses.push(status)

      row.setInteractive({ useHandCursor: section.available })
      row.on('pointerover', () => {
        this.focusedSectionIndex = index
        this.updateFocus()
      })
      row.on('pointerdown', () => {
        this.focusedSectionIndex = index
        this.updateFocus()
        this.openSection(section)
      })
    })
  }

  private moveFocus(direction: number): void {
    if (this.started) return
    const count = SECTION_DEFINITIONS.length
    this.focusedSectionIndex = (this.focusedSectionIndex + direction + count) % count
    this.updateFocus()
    audio.resume()
    audio.select()
  }

  private updateFocus(): void {
    if (this.focusGraphics) {
      const section = SECTION_DEFINITIONS[this.focusedSectionIndex]
      const rx = RING_RADII_X[this.focusedSectionIndex] ?? 36
      const ry = RING_RADII_Y[this.focusedSectionIndex] ?? 16
      const gate = section ? this.gatePositions.get(section.id) : undefined

      this.focusGraphics.clear()
      this.focusGraphics.lineStyle(2, 0xffd479, 0.95)
      this.focusGraphics.strokeEllipse(MAP_CENTER_X, MAP_CENTER_Y, rx * 2, ry * 2)
      if (gate) {
        this.focusGraphics.lineStyle(2, 0xffd479, 1)
        this.focusGraphics.strokeCircle(gate.x, gate.y, 9)
      }
    }

    this.doorRows.forEach((row, index) => {
      const section = SECTION_DEFINITIONS[index]
      const focused = index === this.focusedSectionIndex
      row.setFillStyle(focused ? 0x1b2947 : 0x121a30, focused ? 0.9 : section.available ? 0.82 : 0.48)
      row.setStrokeStyle(focused ? 2 : 1, focused ? 0x7df9ff : section.available ? 0x2aa9bd : 0x2a3550)
      this.doorLabels[index]?.setColor(focused ? '#eafeff' : section.available ? '#eafeff' : '#5c7ba8')
      this.doorStatuses[index]?.setColor(focused ? '#ffd479' : section.available ? '#7df9ff' : '#3d5578')
    })
  }

  private openFocusedSection(): void {
    const section = SECTION_DEFINITIONS[this.focusedSectionIndex]
    if (section) this.openSection(section)
  }

  private openSection(section: SectionDefinition): void {
    if (this.started || !section.available) return
    this.started = true
    audio.resume()
    audio.select()
    this.cameras.main.fadeOut(200, 5, 7, 13)
    this.time.delayedCall(200, () => {
      this.scene.start('SectionHallScene', { sectionId: section.id })
    })
  }

  private goBack(): void {
    if (this.started) return
    this.started = true
    audio.select()
    this.scene.start('MenuScene')
  }
}
