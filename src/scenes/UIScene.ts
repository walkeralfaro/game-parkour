import Phaser from 'phaser'
import { audio } from '../game/audio'
import { GAME_WIDTH } from '../game/config'
import { HINT_COPY, HINT_ICONS } from '../game/hints'
import type { ControlScheme, HintIcon } from '../game/hints'
import type { HintId } from '../game/levels/types'
import { addTextButton, UI_FONT } from '../game/ui'
import type { HudController } from '../game/hud'

const HINT_HEIGHT = 52
const HINT_HALF_WIDTH = 106
const HUD_BOTTOM = 34

export class UIScene extends Phaser.Scene {
  private hudController!: HudController
  private levelText!: Phaser.GameObjects.Text
  private primaryText!: Phaser.GameObjects.Text
  private secondaryText!: Phaser.GameObjects.Text
  private tertiaryText!: Phaser.GameObjects.Text
  private timeText!: Phaser.GameObjects.Text
  private chainText!: Phaser.GameObjects.Text
  private muteText!: Phaser.GameObjects.Text
  private pauseText!: Phaser.GameObjects.Text
  private jetpackLabel!: Phaser.GameObjects.Text
  private jetpackBarBg!: Phaser.GameObjects.Rectangle
  private jetpackBarFill!: Phaser.GameObjects.Rectangle
  private testButton!: Phaser.GameObjects.Text
  private pauseOverlay!: Phaser.GameObjects.Container
  private hintPanel!: Phaser.GameObjects.Container
  private hintIcons!: Phaser.GameObjects.Container
  private hintTitle!: Phaser.GameObjects.Text
  private hintText!: Phaser.GameObjects.Text
  private currentHint: HintId | null = null
  private hintTween: Phaser.Tweens.Tween | null = null
  private controlScheme: ControlScheme = 'keyboard'
  private padWasActive = false
  private hasTouch = false

  constructor() {
    super('UIScene')
  }

  create(): void {
    this.hudController = this.scene.get('GameScene') as unknown as HudController

    this.add
      .rectangle(0, 0, 480, 32, 0x05070d, 0.42)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(5)

    const style: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: UI_FONT,
      fontSize: '8px',
    }

    this.levelText = this.add
      .text(8, 5, '', { ...style, fontSize: '9px', color: '#7df9ff' })
      .setScrollFactor(0)
      .setDepth(10)

    this.primaryText = this.add
      .text(8, 17, '', { ...style, color: '#ffd479' })
      .setScrollFactor(0)
      .setDepth(10)

    this.secondaryText = this.add
      .text(96, 17, '', { ...style, color: '#cfe8ff' })
      .setScrollFactor(0)
      .setDepth(10)

    this.tertiaryText = this.add
      .text(200, 17, '', { ...style, color: '#b45cff' })
      .setScrollFactor(0)
      .setDepth(10)

    this.chainText = this.add
      .text(398, 17, '', { ...style, color: '#7df9ff' })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10)

    this.timeText = this.add
      .text(472, 5, '', { ...style, fontSize: '9px', color: '#cfe8ff' })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10)

    this.pauseText = this.add
      .text(440, 17, 'II', { ...style, fontSize: '9px', color: '#7df9ff' })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10)
      .setInteractive({ useHandCursor: true })

    this.pauseText.on('pointerdown', () => {
      audio.resume()
      this.hudController.togglePause()
    })

    this.muteText = this.add
      .text(390, 5, 'SONIDO ON', { ...style, color: '#7df9ff' })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10)
      .setInteractive({ useHandCursor: true })

    this.muteText.on('pointerdown', () => {
      audio.resume()
      this.hudController.toggleMute()
    })

    this.jetpackLabel = this.add
      .text(8, 34, 'JETPACK', { ...style, fontSize: '7px', color: '#7df9ff' })
      .setScrollFactor(0)
      .setDepth(10)
      .setVisible(false)

    this.jetpackBarBg = this.add
      .rectangle(54, 37, 92, 5, 0x101a30, 0.85)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(9)
      .setVisible(false)

    this.jetpackBarFill = this.add
      .rectangle(54, 37, 92, 5, 0x7df9ff, 0.95)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(10)
      .setVisible(false)

    this.testButton = this.add
      .text(472, 34, 'LAB [T]', { ...style, fontSize: '8px', color: '#ffd479' })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10)
      .setInteractive({ useHandCursor: true })
      .setVisible(false)

    this.testButton.on('pointerdown', () => {
      audio.resume()
      this.hudController.toggleTestMenu()
    })

    const forceTouch = new URLSearchParams(window.location.search).has('touch')

    this.hasTouch =
      forceTouch ||
      this.sys.game.device.input.touch ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)

    if (this.hasTouch) {
      this.controlScheme = 'touch'
      this.createTouchControls()
    }

    this.createHintPanel()

    this.input.keyboard?.off('keydown', this.onKeyDown)
    this.input.keyboard?.on('keydown', this.onKeyDown)

    this.createPauseOverlay()

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.off('keydown', this.onKeyDown)
      this.hintTween?.remove()
      this.hintTween = null

      this.hudController.setTouchLeft(false)
      this.hudController.setTouchRight(false)
      this.hudController.releaseTouchJump()
    })
  }

  update(): void {
    if (!this.hudController) return

    const hud = this.hudController.getHudView()

    // El HUD se adapta al modo.
    if (hud.mode === 'campaign') {
      this.levelText.setText(`${hud.levelId}  ${hud.levelName.toUpperCase()}`)
      this.primaryText.setText(
        `SEÑALES ${'●'.repeat(hud.signals)}${'○'.repeat(Math.max(0, hud.maxSignals - hud.signals))}`,
      )
      this.secondaryText.setText(
        `FRAG ${String(hud.orbs).padStart(2, '0')}/${String(hud.orbTotal).padStart(2, '0')}`,
      )
      this.tertiaryText.setText(`NÚCLEOS ${hud.cores}/${hud.coreTotal}`)
      this.chainText.setText(`CADENA x${hud.chain}`)
      this.chainText.setColor(hud.chain > 1 ? '#ffd479' : '#5c7ba8')
      this.timeText.setText(this.formatTime(hud.timeMs))
    } else {
      this.levelText.setText('CARRERA LIBRE')
      this.primaryText.setText(`DISTANCIA ${String(hud.distance).padStart(3, '0')} m`)
      this.secondaryText.setText(`ORBES ${String(hud.orbs).padStart(2, '0')}`)
      this.tertiaryText.setText('')
      this.chainText.setText(`RÉCORD ${hud.record} m`).setColor('#5c7ba8')
      this.timeText.setText('')
    }

    this.testButton.setVisible(hud.testMode)

    const jetpackVisible = hud.specialMeter !== null
    this.jetpackLabel.setVisible(jetpackVisible)
    this.jetpackBarBg.setVisible(jetpackVisible)
    this.jetpackBarFill.setVisible(jetpackVisible)
    if (hud.specialMeter !== null) {
      const pct = Phaser.Math.Clamp(hud.specialMeter, 0, 1)
      this.jetpackBarFill.setScale(pct, 1)
      this.jetpackBarFill.setFillStyle(pct < 0.25 ? 0xff6b6b : 0x7df9ff, 0.95)
    }

    if (hud.muted) {
      this.muteText.setText('SONIDO OFF').setColor('#5c7ba8')
    } else {
      this.muteText.setText('SONIDO ON').setColor('#7df9ff')
    }

    this.pauseOverlay.setVisible(hud.paused)

    this.detectGamepadScheme()
    this.refreshHint(hud.hint)
    this.updateHintPosition()
  }

  private refreshHint(hint: HintId | null): void {
    if (hint === this.currentHint) return
    this.currentHint = hint

    if (!hint) {
      this.hideHint()
      return
    }

    this.renderHint(hint)
  }

  private renderHint(hint: HintId): void {
    const copy = HINT_COPY[hint]
    this.hintTitle.setText(copy.title).setColor(copy.color)
    this.hintText.setText(copy.text)
    this.hintIcons.removeAll(true)
    this.drawHintIcon(HINT_ICONS[hint][this.controlScheme], this.hintIcons, 0, -44)

    this.hintTween?.remove()
    const wasVisible = this.hintPanel.visible && this.hintPanel.alpha > 0.5
    this.hintPanel.setVisible(true)

    if (wasVisible) {
      this.hintPanel.setAlpha(0.92)
    } else {
      this.hintPanel.setAlpha(0)
      this.hintTween = this.tweens.add({
        targets: this.hintPanel,
        alpha: 0.92,
        duration: 160,
      })
    }
  }

  private hideHint(): void {
    this.hintTween?.remove()
    if (!this.hintPanel.visible) return

    this.hintTween = this.tweens.add({
      targets: this.hintPanel,
      alpha: 0,
      duration: 140,
      onComplete: () => {
        this.hintPanel.setVisible(false)
        this.hintTween = null
      },
    })
  }

  private updateHintPosition(): void {
    if (!this.currentHint) return

    const camera = this.hudController.getGameCamera()
    const hud = this.hudController.getHudView()
    const bob = Math.sin(this.time.now / 420) * 2
    const x = hud.hintX - camera.scrollX
    const y = hud.hintY - camera.scrollY + bob

    this.hintPanel.setPosition(
      Phaser.Math.Clamp(x, HINT_HALF_WIDTH + 6, GAME_WIDTH - HINT_HALF_WIDTH - 6),
      Math.max(y, HUD_BOTTOM + HINT_HEIGHT),
    )
  }

  private drawHintIcon(
    icon: HintIcon,
    target: Phaser.GameObjects.Container,
    x: number,
    y: number,
  ): void {
    if (icon.kind === 'combo') {
      for (const part of icon.parts) {
        this.drawHintIcon(part.icon, target, x + part.dx, y)
      }
      return
    }

    if (icon.kind === 'keycap') {
      const label = this.add
        .text(x, y, icon.label, {
          fontFamily: UI_FONT,
          fontSize: '7px',
          color: '#eafeff',
          stroke: '#05070d',
          strokeThickness: 2,
        })
        .setOrigin(0.5)

      target.add(label)
      return
    }

    const count = icon.repeat ?? 1
    const gap = 24
    const startX = x - ((count - 1) * gap) / 2

    for (let i = 0; i < count; i += 1) {
      target.add(this.add.image(startX + i * gap, y, icon.key).setScale(icon.scale))
    }
  }

  private setControlScheme(scheme: ControlScheme): void {
    if (this.controlScheme === scheme) return
    this.controlScheme = scheme
    if (this.currentHint) this.renderHint(this.currentHint)
  }

  private readonly onKeyDown = (): void => {
    this.setControlScheme('keyboard')
  }

  private detectGamepadScheme(): void {
    const pad = this.input.gamepad?.pad1
    if (!pad) return

    const active =
      pad.A ||
      pad.B ||
      pad.X ||
      pad.Y ||
      pad.left ||
      pad.right ||
      pad.up ||
      pad.down ||
      (pad.buttons[9]?.pressed ?? false) ||
      Math.abs(pad.leftStick.x) > 0.4 ||
      Math.abs(pad.leftStick.y) > 0.4

    if (active !== this.padWasActive) {
      this.padWasActive = active
      if (active) this.setControlScheme('gamepad')
    }
  }

  private createHintPanel(): void {
    this.hintTitle = this.add
      .text(0, -22, '', {
        fontFamily: UI_FONT,
        fontSize: '8px',
        color: '#7df9ff',
        stroke: '#05070d',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 1)

    this.hintText = this.add
      .text(0, -8, '', {
        fontFamily: UI_FONT,
        fontSize: '7px',
        color: '#cfe8ff',
        align: 'center',
        wordWrap: { width: 210 },
        stroke: '#05070d',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 1)

    this.hintIcons = this.add.container(0, 0)

    this.hintPanel = this.add
      .container(0, 0, [this.hintText, this.hintTitle, this.hintIcons])
      .setDepth(15)
      .setScrollFactor(0)
      .setAlpha(0)
      .setVisible(false)
  }

  private formatTime(timeMs: number): string {
    const total = Math.max(0, Math.floor(timeMs / 1000))
    const minutes = Math.floor(total / 60)
    const seconds = String(total % 60).padStart(2, '0')
    return `${minutes}:${seconds}`
  }

  private createPauseOverlay(): void {
    const background = this.add
      .rectangle(0, 0, 480, 270, 0x05070d, 0.84)
      .setOrigin(0)
      .setInteractive()

    const title = this.add
      .text(240, 72, 'PAUSA', {
        fontFamily: UI_FONT,
        fontSize: '26px',
        color: '#7df9ff',
        stroke: '#0b0f1a',
        strokeThickness: 5,
      })
      .setOrigin(0.5)

    const subtitle = this.add
      .text(240, 100, 'El distrito puede esperar', {
        fontFamily: UI_FONT,
        fontSize: '9px',
        color: '#5c7ba8',
      })
      .setOrigin(0.5)

    const resume = addTextButton(this, 240, 146, 'CONTINUAR', () => {
      audio.select()
      this.hudController.togglePause()
    })

    const restart = addTextButton(
      this,
      240,
      170,
      'REINICIAR NIVEL',
      () => {
        audio.select()
        this.hudController.restartLevel()
      },
      { color: '#ffd479' },
    )

    const exit = addTextButton(
      this,
      240,
      194,
      'SALIR AL MENÚ',
      () => {
        audio.select()
        this.hudController.exitToMenu()
      },
      { color: '#b45cff' },
    )

    const hint = this.add
      .text(240, 232, 'P / ESC PARA CONTINUAR', {
        fontFamily: UI_FONT,
        fontSize: '8px',
        color: '#3d5578',
      })
      .setOrigin(0.5)

    this.pauseOverlay = this.add
      .container(0, 0, [background, title, subtitle, resume, restart, exit, hint])
      .setDepth(60)
      .setScrollFactor(0)
      .setVisible(false)
  }

  private createTouchControls(): void {
    const left = this.add
      .image(30, 232, 'btn-left')
      .setScrollFactor(0)
      .setDepth(20)
      .setAlpha(0.72)
      .setInteractive({ useHandCursor: true })

    const right = this.add
      .image(74, 232, 'btn-right')
      .setScrollFactor(0)
      .setDepth(20)
      .setAlpha(0.72)
      .setInteractive({ useHandCursor: true })

    const jump = this.add
      .image(440, 230, 'btn-jump')
      .setScrollFactor(0)
      .setDepth(20)
      .setAlpha(0.72)
      .setInteractive({ useHandCursor: true })

    this.bindHold(
      left,
      () => this.hudController.setTouchLeft(true),
      () => this.hudController.setTouchLeft(false),
    )

    this.bindHold(
      right,
      () => this.hudController.setTouchRight(true),
      () => this.hudController.setTouchRight(false),
    )

    this.bindHold(
      jump,
      () => this.hudController.pressTouchJump(),
      () => this.hudController.releaseTouchJump(),
    )
  }

  private bindHold(
    button: Phaser.GameObjects.Image,
    onDown: () => void,
    onUp: () => void,
  ): void {
    let pointerId: number | null = null

    button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointerId = pointer.id
      button.setAlpha(1)
      this.setControlScheme('touch')
      onDown()
    })

    const release = (pointer: Phaser.Input.Pointer): void => {
      if (pointerId !== pointer.id) return
      pointerId = null
      button.setAlpha(0.72)
      onUp()
    }

    button.on('pointerup', release)
    button.on('pointerout', release)
  }
}
