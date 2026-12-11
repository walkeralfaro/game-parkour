import Phaser from 'phaser'
import { GROUND_Y } from '../../systems/PlatformFactory'
import type { FinishType } from '../../game/levels/types'

export const EXIT_GATE_REACHED = 'exit-gate-reached'

export class ExitGate extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody

  public reached = false
  readonly mode: FinishType

  constructor(scene: Phaser.Scene, x: number, mode: FinishType = 'beacon', groundY = GROUND_Y) {
    super(scene, x, groundY - 36, 'beacon')
    this.mode = mode
    scene.add.existing(this)
    scene.physics.add.existing(this, true)
    this.setDepth(7)
    this.body.setSize(28, 64)
    this.body.setOffset(6, 4)
    if (this.anims.exists('exit-gate')) this.play('exit-gate')
  }

  reach(): boolean {
    if (this.reached || !this.active) return false

    this.reached = true
    if (this.anims.exists('exit-gate-open')) this.play('exit-gate-open')
    else this.setTexture('beacon-open')
    this.scene.events.emit(EXIT_GATE_REACHED, this)
    return true
  }
}
