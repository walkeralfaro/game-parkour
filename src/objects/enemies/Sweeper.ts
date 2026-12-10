import Phaser from 'phaser'
import { Enemy } from './Enemy'

export class Sweeper extends Enemy {
  private dir = 1
  private readonly patrolRange = 52

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'sweeper', 'sweeper')

    this.body.setSize(14, 10)
    this.body.setOffset(1, 2)
    this.body.setAllowGravity(true)
    this.body.setVelocityX(42)
  }

  updateEnemy(_time: number, _delta: number, _player: unknown): void {
    if (this.body.blocked.left || this.x <= this.spawnX - this.patrolRange) {
      this.dir = 1
    }
    if (this.body.blocked.right || this.x >= this.spawnX + this.patrolRange) {
      this.dir = -1
    }

    this.setVelocityX(this.dir * 42)
    this.setFlipX(this.dir < 0)
  }

  override resetEnemy(): void {
    super.resetEnemy()
    this.dir = 1
    this.body.setVelocityX(42)
    this.setFlipX(false)
  }
}
