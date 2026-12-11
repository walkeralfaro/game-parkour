import Phaser from 'phaser'
import type { EnemySpawnParams } from '../../game/levels/types'
import { Enemy } from './Enemy'

export class Sweeper extends Enemy {
  private dir = 1
  private readonly patrolRange: number
  private readonly speed: number

  constructor(scene: Phaser.Scene, x: number, y: number, config: EnemySpawnParams = {}) {
    super(scene, x, y, 'sweeper', 'sweeper')
    this.patrolRange = config.patrolRange ?? 52
    this.speed = config.speed ?? 42

    this.body.setSize(14, 10)
    this.body.setOffset(1, 2)
    this.body.setAllowGravity(true)
    this.body.setVelocityX(this.speed)
  }

  override usesGravity(): boolean {
    return true
  }

  override isStompable(): boolean {
    return true
  }

  updateEnemy(_time: number, _delta: number, _player: unknown): void {
    if (this.body.blocked.left || this.x <= this.spawnX - this.patrolRange) {
      this.dir = 1
    }
    if (this.body.blocked.right || this.x >= this.spawnX + this.patrolRange) {
      this.dir = -1
    }

    this.setVelocityX(this.dir * this.speed)
    this.setFlipX(this.dir < 0)
  }

  override resetEnemy(): void {
    super.resetEnemy()
    this.dir = 1
    this.body.setVelocityX(this.speed)
    this.setFlipX(false)
  }
}
