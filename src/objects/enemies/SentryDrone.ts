import Phaser from 'phaser'
import { audio } from '../../game/audio'
import type { EnemyMode } from '../../game/levels/types'
import type { Player } from '../players/Player'
import { Enemy } from './Enemy'

type SentryState = 'idle' | 'charge' | 'fire' | 'cool'

export class SentryDrone extends Enemy {
  private readonly mode: EnemyMode
  private readonly range = 150
  private readonly telegraph: Phaser.GameObjects.Rectangle
  private readonly beam: Phaser.GameObjects.Rectangle

  private attackState: SentryState = 'idle'
  private attackStateUntil = 0
  private facing = -1
  private beamActive = false

  constructor(scene: Phaser.Scene, x: number, y: number, mode: EnemyMode = 'patrol') {
    super(scene, x, y, 'sentry', 'sentry')

    this.mode = mode
    this.body.setSize(16, 10)
    this.body.setOffset(1, 2)

    this.telegraph = scene.add
      .rectangle(x, y, this.range, 2, 0xff6b6b, 0.22)
      .setOrigin(0, 0.5)
      .setDepth(14)
      .setVisible(false)

    this.beam = scene.add
      .rectangle(x, y, this.range, 3, 0xff4d6d, 0.9)
      .setOrigin(0, 0.5)
      .setDepth(16)
      .setVisible(false)

    if (this.mode === 'chase') {
      this.setTint(0xff9f1c)
      this.body.setVelocityX(92)
    }

    this.attackStateUntil = scene.time.now + 900
  }

  updateEnemy(time: number, delta: number, player: Player): void {
    this.t += delta

    if (this.mode === 'chase') {
      this.setVelocityX(92)
      this.y = this.baseY + Math.sin(this.t / 240) * 5
      this.setFlipX(true)
      return
    }

    this.y = this.baseY + Math.sin(this.t / 380) * 4

    if (Math.abs(player.x - this.x) > 300) {
      this.cancelAttack()
      return
    }

    if (this.attackState === 'idle' || this.attackState === 'cool') {
      if (time >= this.attackStateUntil) {
        this.facing = player.x < this.x ? -1 : 1
        this.attackState = 'charge'
        this.attackStateUntil = time + 800
        this.showTelegraph()
        audio.laserCharge()
      }
      return
    }

    if (this.attackState === 'charge') {
      this.updateRectangles()
      if (time >= this.attackStateUntil) {
        this.attackState = 'fire'
        this.attackStateUntil = time + 340
        this.telegraph.setVisible(false)
        this.beam.setVisible(true)
        this.beamActive = true
        audio.laserFire()
      }
      return
    }

    this.updateRectangles()
    if (time >= this.attackStateUntil) {
      this.attackState = 'cool'
      this.attackStateUntil = time + 1300
      this.beamActive = false
      this.beam.setVisible(false)
    }
  }

  isBeamActive(): boolean {
    return this.beamActive
  }

  getBeamBounds(): Phaser.Geom.Rectangle {
    return this.beam.getBounds()
  }

  override resetEnemy(): void {
    super.resetEnemy()
    this.attackState = 'idle'
    this.attackStateUntil = this.scene.time.now + 700
    this.facing = -1
    this.beamActive = false
    this.telegraph.setVisible(false)
    this.beam.setVisible(false)
    this.clearTint()
    if (this.mode === 'chase') {
      this.setTint(0xff9f1c)
      this.body.setVelocityX(92)
    }
  }

  override destroy(fromScene?: boolean): void {
    this.telegraph.destroy()
    this.beam.destroy()
    super.destroy(fromScene)
  }

  private cancelAttack(): void {
    if (this.attackState === 'idle') return
    this.attackState = 'idle'
    this.attackStateUntil = this.scene.time.now + 600
    this.beamActive = false
    this.telegraph.setVisible(false)
    this.beam.setVisible(false)
  }

  private showTelegraph(): void {
    this.updateRectangles()
    this.telegraph.setVisible(true)
  }

  private updateRectangles(): void {
    const originX = this.facing < 0 ? 1 : 0
    this.telegraph.setOrigin(originX, 0.5).setPosition(this.x, this.y)
    this.beam.setOrigin(originX, 0.5).setPosition(this.x, this.y)
  }
}
