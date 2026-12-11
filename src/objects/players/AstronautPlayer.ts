import Phaser from 'phaser'
import { FX_EVENT } from '../../game/fxEvents'
import { Player } from './Player'
import type { PlayerInput } from './Player'

export function registerAstronautAnimations(anims: Phaser.Animations.AnimationManager): void {
  if (!anims.exists('astro-idle')) {
    anims.create({
      key: 'astro-idle',
      repeat: -1,
      frames: [
        { key: 'astro-idle', duration: 950 },
        { key: 'astro-idle-breathe', duration: 750 },
        { key: 'astro-idle', duration: 950 },
        { key: 'astro-idle-blink', duration: 130 },
      ],
    })
  }

  if (!anims.exists('astro-run')) {
    anims.create({
      key: 'astro-run',
      repeat: -1,
      frameRate: 9,
      frames: [{ key: 'astro-run-0' }, { key: 'astro-run-1' }],
    })
  }
}

function approach(value: number, target: number, amount: number): number {
  if (value < target) return Math.min(value + amount, target)
  return Math.max(value - amount, target)
}

export class AstronautPlayer extends Player {
  private static readonly HOLD_TO_IGNITE_MS = 140
  private static readonly THRUST_VELOCITY = -185
  private static readonly DRAIN_PER_SECOND = 0.45
  private static readonly REFILL_PER_SECOND = 0.8

  public jetpackActive = false

  private holdMs = 0

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y)

    this.idleAnimationKey = 'astro-idle'
    this.runAnimationKey = 'astro-run'
    this.idleTextureKey = 'astro-idle'
    this.jumpTextureKey = 'astro-jump'
    this.wallTextureKey = 'astro-wall'
    this.allowDoubleJump = false
    this.jetpackFuel = 1
    this.setTexture('astro-idle')
  }

  override getSpecialMeter(): number | null {
    return this.jetpackFuel
  }

  override revive(x: number, y: number): void {
    super.revive(x, y)
    this.jetpackFuel = 1
    this.jetpackActive = false
    this.holdMs = 0
  }

  protected override getAirTextureKey(): string {
    return this.jetpackActive ? 'astro-jetpack' : this.jumpTextureKey
  }

  protected override updateSpecial(
    _time: number,
    delta: number,
    input: PlayerInput,
    grounded: boolean,
    wallDir: number,
    facing: number,
  ): void {
    const dt = Math.min(delta, 50) / 1000

    if (grounded || wallDir !== 0) {
      this.jetpackFuel = Math.min(
        1,
        (this.jetpackFuel ?? 0) + AstronautPlayer.REFILL_PER_SECOND * dt,
      )
      this.holdMs = 0
      this.jetpackActive = false
      return
    }

    if (!input.jumpDown) {
      this.holdMs = 0
      this.jetpackActive = false
      return
    }

    this.holdMs += delta
    const wasActive = this.jetpackActive
    this.jetpackActive =
      this.holdMs >= AstronautPlayer.HOLD_TO_IGNITE_MS && (this.jetpackFuel ?? 0) > 0

    if (!this.jetpackActive) return

    if (!wasActive) {
      this.scene.events.emit(FX_EVENT.jetpackStart, this.x, this.y + 10)
    }

    this.jetpackFuel = Math.max(
      0,
      (this.jetpackFuel ?? 0) - AstronautPlayer.DRAIN_PER_SECOND * dt,
    )
    this.body.velocity.y = approach(
      this.body.velocity.y,
      AstronautPlayer.THRUST_VELOCITY,
      3200 * dt,
    )
    this.scene.events.emit(FX_EVENT.jetpack, this.x - facing * 5, this.y + 9)

    if (this.jetpackFuel <= 0) {
      this.jetpackActive = false
    }
  }
}
