import Phaser from 'phaser'
import { audio } from '../game/audio'
import type { GameScene } from './GameScene'

export class UIScene extends Phaser.Scene {
  private gs!: GameScene
  private distanceText!: Phaser.GameObjects.Text
  private orbText!: Phaser.GameObjects.Text
  private recordText!: Phaser.GameObjects.Text
  private muteText!: Phaser.GameObjects.Text
  private hasTouch = false

  constructor() {
    super('UIScene')
  }

  create(): void {
    this.gs = this.scene.get('GameScene') as GameScene

    this.add
      .rectangle(0, 0, 480, 24, 0x05070d, 0.35)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(5)

    const style: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'monospace',
      fontSize: '9px',
    }

    this.distanceText = this.add
      .text(8, 6, 'DISTANCIA 000 m', { ...style, color: '#7df9ff' })
      .setScrollFactor(0)
      .setDepth(10)

    this.orbText = this.add
      .text(8, 17, 'ORBES 00', { ...style, color: '#ffd479' })
      .setScrollFactor(0)
      .setDepth(10)

    this.recordText = this.add
      .text(472, 6, 'RÉCORD 0 m', { ...style, color: '#5c7ba8' })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10)

    this.muteText = this.add
      .text(472, 17, 'SONIDO ON', { ...style, fontSize: '8px', color: '#7df9ff' })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10)
      .setInteractive({ useHandCursor: true })

    this.muteText.on('pointerdown', () => {
      audio.resume()
      this.gs.toggleMute()
    })

    const forceTouch = new URLSearchParams(window.location.search).has('touch')

    this.hasTouch =
      forceTouch ||
      this.sys.game.device.input.touch ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)

    if (this.hasTouch) {
      this.createTouchControls()
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      const game = this.scene.get('GameScene') as GameScene | undefined
      if (!game) return
      game.setTouchLeft(false)
      game.setTouchRight(false)
      game.releaseTouchJump()
    })
  }

  update(): void {
    if (!this.gs || !this.gs.hud) return

    const hud = this.gs.hud
    this.distanceText.setText(`DISTANCIA ${String(hud.distance).padStart(3, '0')} m`)
    this.orbText.setText(`ORBES ${String(hud.orbs).padStart(2, '0')}`)
    this.recordText.setText(`RÉCORD ${hud.record} m`)

    if (hud.muted) {
      this.muteText.setText('SONIDO OFF').setColor('#5c7ba8')
    } else {
      this.muteText.setText('SONIDO ON').setColor('#7df9ff')
    }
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
      () => this.gs.setTouchLeft(true),
      () => this.gs.setTouchLeft(false),
    )

    this.bindHold(
      right,
      () => this.gs.setTouchRight(true),
      () => this.gs.setTouchRight(false),
    )

    this.bindHold(
      jump,
      () => this.gs.pressTouchJump(),
      () => this.gs.releaseTouchJump(),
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
