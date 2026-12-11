import Phaser from 'phaser'
import type { EnemyMode, EnemyType } from '../../game/levels/types'
import type { Player } from '../players/Player'

export abstract class Enemy extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body

  readonly enemyKind: EnemyType
  readonly mode: EnemyMode
  readonly spawnX: number
  readonly baseY: number

  protected t = 0

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    kind: EnemyType,
    mode: EnemyMode = 'patrol',
  ) {
    super(scene, x, y, texture)
    this.enemyKind = kind
    this.mode = mode
    this.spawnX = x
    this.baseY = y

    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setDepth(15)
    this.body.setAllowGravity(false)
  }

  abstract updateEnemy(time: number, delta: number, player: Player): void

  usesGravity(): boolean {
    return false
  }

  requiresPlatformCollider(): boolean {
    return this.usesGravity()
  }

  isStompable(): boolean {
    return false
  }

  isStompContact(player: Player): boolean {
    return (
      this.isStompable() &&
      player.body.velocity.y > 0 &&
      player.body.bottom < this.body.top + 12
    )
  }

  isLethalContact(): boolean {
    return this.mode === 'chase'
  }

  getHazardBounds(): Phaser.Geom.Rectangle | null {
    return null
  }

  resetEnemy(): void {
    this.body.reset(this.spawnX, this.baseY)
    this.body.setAllowGravity(this.usesGravity())
    this.setActive(true)
    this.setVisible(true)
    this.setAlpha(1)
    this.t = 0
  }
}
