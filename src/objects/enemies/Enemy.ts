import Phaser from 'phaser'
import type { EnemyType } from '../../game/levels/types'
import type { Player } from '../players/Player'

export abstract class Enemy extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body

  readonly enemyKind: EnemyType
  readonly spawnX: number
  readonly baseY: number

  protected t = 0

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    kind: EnemyType,
  ) {
    super(scene, x, y, texture)
    this.enemyKind = kind
    this.spawnX = x
    this.baseY = y

    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setDepth(15)
    this.body.setAllowGravity(false)
  }

  abstract updateEnemy(time: number, delta: number, player: Player): void

  resetEnemy(): void {
    this.body.reset(this.spawnX, this.baseY)
    this.body.setAllowGravity(this.enemyKind === 'sweeper')
    this.setActive(true)
    this.setVisible(true)
    this.setAlpha(1)
    this.t = 0
  }
}
