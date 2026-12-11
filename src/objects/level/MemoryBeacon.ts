import Phaser from 'phaser'
import { GROUND_Y } from '../../systems/PlatformFactory'
import type { SpawnPoint } from '../../game/levels/types'

export const MEMORY_BEACON_ACTIVATED = 'memory-beacon-activated'

export class MemoryBeacon extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody

  public activated = false

  private readonly respawnPoint: SpawnPoint

  constructor(scene: Phaser.Scene, x: number, groundY = GROUND_Y) {
    super(scene, x, groundY - 16, 'checkpoint')
    scene.add.existing(this)
    scene.physics.add.existing(this, true)
    this.setDepth(7)
    this.body.setSize(16, 26)
    this.body.setOffset(4, 3)
    this.respawnPoint = { x, y: groundY - 12 }
    if (this.anims.exists('memory-portal')) this.play('memory-portal')
  }

  activate(): boolean {
    if (this.activated || !this.active) return false

    this.activated = true
    if (this.anims.exists('memory-portal-on')) this.play('memory-portal-on')
    else this.setTexture('checkpoint-on')
    Phaser.Actions.AddEffectShine(this, {
      duration: 2200,
      repeatDelay: 650,
      yoyo: true,
      ease: 'Sine.easeInOut',
      direction: Math.PI / 4,
      scale: 1.4,
      radius: 0.35,
      colorFactor: [0.55, 1.25, 0.9, 1],
    })
    this.scene.events.emit(MEMORY_BEACON_ACTIVATED, this)
    return true
  }

  getRespawnPoint(): SpawnPoint {
    return this.respawnPoint
  }
}
