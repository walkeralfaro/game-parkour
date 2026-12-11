import Phaser from 'phaser'
import { GROUND_Y } from '../../systems/PlatformFactory'
import type { SpawnPoint } from '../../game/levels/types'

export const MEMORY_BEACON_ACTIVATED = 'memory-beacon-activated'

export class MemoryBeacon extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody

  public activated = false

  private readonly respawnPoint: SpawnPoint

  constructor(scene: Phaser.Scene, x: number, groundY = GROUND_Y) {
    super(scene, x, groundY - 16, 'checkpoint')
    scene.add.existing(this)
    scene.physics.add.existing(this, true)
    this.setDepth(7)
    this.body.setSize(14, 30)
    this.respawnPoint = { x, y: groundY - 12 }
  }

  activate(): boolean {
    if (this.activated || !this.active) return false

    this.activated = true
    this.setTexture('checkpoint-on')
    this.scene.events.emit(MEMORY_BEACON_ACTIVATED, this)
    return true
  }

  getRespawnPoint(): SpawnPoint {
    return this.respawnPoint
  }
}
