import Phaser from 'phaser'
import { FX_EVENT } from '../../game/fxEvents'

export interface PlayerInput {
  left: boolean
  right: boolean
  jumpDown: boolean
  jumpPressed: boolean
  dashPressed: boolean
}

function approach(value: number, target: number, amount: number): number {
  if (value < target) return Math.min(value + amount, target)
  return Math.max(value - amount, target)
}

export function registerRunnerAnimations(anims: Phaser.Animations.AnimationManager): void {
  if (!anims.exists('runner-idle')) {
    anims.create({
      key: 'runner-idle',
      repeat: -1,
      frames: [
        { key: 'player-idle', duration: 950 },
        { key: 'player-idle-breathe', duration: 750 },
        { key: 'player-idle', duration: 950 },
        { key: 'player-idle-blink', duration: 130 },
      ],
    })
  }

  if (!anims.exists('runner-run')) {
    anims.create({
      key: 'runner-run',
      repeat: -1,
      frameRate: 9,
      frames: [{ key: 'player-run-0' }, { key: 'player-run-1' }],
    })
  }
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body

  private readonly moveSpeed = 125
  private readonly groundAccel = 1200
  private readonly airAccel = 850
  private readonly groundFriction = 1500
  private readonly airFriction = 500
  private readonly jumpSpeed = 330
  private readonly doubleJumpSpeed = 283
  private readonly coyoteMs = 100
  private readonly bufferMs = 120

  private jumpsUsed = 0
  private lastGroundedAt = -9999
  private jumpBufferedAt = -9999
  private wasGrounded = false
  private wallDir = 0
  private wallJumpLockUntil = 0
  private facing = 1
  private invulnUntil = 0
  private airDashUsed = false
  private airDashUnlocked = false

  protected idleAnimationKey = 'runner-idle'
  protected runAnimationKey = 'runner-run'
  protected idleTextureKey = 'player-idle'
  protected jumpTextureKey = 'player-jump'
  protected wallTextureKey = 'player-wall'
  protected allowDoubleJump = true

  public alive = true
  public jetpackFuel: number | null = null

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player-idle')

    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setDepth(20)
    this.body.setSize(9, 18)
    this.body.setOffset(1, 2)
    this.body.setMaxVelocity(260, 620)
  }

  setAirDashUnlocked(value: boolean): void {
    this.airDashUnlocked = value
  }

  getSpecialMeter(): number | null {
    return null
  }

  isInvulnerable(time: number): boolean {
    return time < this.invulnUntil
  }

  grantInvulnerability(ms: number): void {
    this.invulnUntil = this.scene.time.now + ms
  }

  knockback(direction: number): void {
    this.body.setVelocity(direction * 165, -215)
    this.grantInvulnerability(1000)
  }

  update(time: number, delta: number, input: PlayerInput): void {
    if (!this.alive) return

    const dt = Math.min(delta, 50) / 1000

    const grounded = this.body.blocked.down || this.body.touching.down

    if (grounded) {
      if (!this.wasGrounded) {
        this.scene.events.emit(FX_EVENT.land, this.x, this.y + 10)
      }
      this.lastGroundedAt = time
      this.jumpsUsed = 0
    }

    const touchingLeft = this.body.blocked.left || this.body.touching.left
    const touchingRight = this.body.blocked.right || this.body.touching.right
    this.wallDir = !grounded && (touchingLeft || touchingRight) ? (touchingLeft ? -1 : 1) : 0

    if (grounded || this.wallDir !== 0) {
      this.airDashUsed = false
    }

    if (input.jumpPressed) {
      this.jumpBufferedAt = time
    }

    const wantsJump = time - this.jumpBufferedAt <= this.bufferMs
    const canCoyote = time - this.lastGroundedAt <= this.coyoteMs

    if (wantsJump) {
      if (this.wallDir !== 0) {
        this.wallJump(time)
      } else if (grounded || canCoyote) {
        this.jump(-this.jumpSpeed)
        this.jumpsUsed = 1
        this.lastGroundedAt = -9999
      } else if (this.allowDoubleJump && this.jumpsUsed < 2) {
        this.jump(-this.doubleJumpSpeed)
        this.jumpsUsed = 2
        this.scene.events.emit(FX_EVENT.doubleJump, this.x, this.y)
      }
    }

    // Salto de altura variable: soltar antes corta el impulso.
    if (!input.jumpDown && this.body.velocity.y < -140) {
      this.body.velocity.y = -140
    }

    // Impulso aéreo: dash horizontal corto, una vez por estancia en el aire.
    if (
      input.dashPressed &&
      this.airDashUnlocked &&
      !grounded &&
      this.wallDir === 0 &&
      !this.airDashUsed
    ) {
      this.airDashUsed = true
      this.body.velocity.x = this.facing * 255
      if (this.body.velocity.y > 0) this.body.velocity.y = -40
      this.scene.events.emit(FX_EVENT.dash, this.x, this.y)
    }

    // Deslizamiento por pared.
    const pressingIntoWall =
      (this.wallDir === -1 && input.left) || (this.wallDir === 1 && input.right)

    if (this.wallDir !== 0 && !grounded && pressingIntoWall && this.body.velocity.y > 70) {
      this.body.velocity.y = 70
    }

    let dir = 0
    if (input.left) dir -= 1
    if (input.right) dir += 1

    if (time < this.wallJumpLockUntil) {
      // Momentum del salto de pared, sin control inmediato.
    } else if (dir !== 0) {
      const accel = grounded ? this.groundAccel : this.airAccel
      this.body.velocity.x = approach(this.body.velocity.x, dir * this.moveSpeed, accel * dt)
      this.facing = dir
    } else {
      const friction = grounded ? this.groundFriction : this.airFriction
      this.body.velocity.x = approach(this.body.velocity.x, 0, friction * dt)
    }

    if (this.wallDir !== 0 && !grounded) {
      this.setFlipX(this.wallDir < 0)
    } else {
      this.setFlipX(this.facing < 0)
    }

    this.updateSpecial(time, delta, input, grounded, this.wallDir, this.facing)
    this.updateTexture(grounded, dir)

    // Parpadeo de invulnerabilidad.
    if (this.invulnUntil > time) {
      this.setAlpha(Math.floor(time / 70) % 2 === 0 ? 0.35 : 1)
    } else {
      this.setAlpha(1)
    }

    this.wasGrounded = grounded
  }

  private jump(velocity: number): void {
    this.body.velocity.y = velocity
    this.jumpBufferedAt = -9999
    this.scene.events.emit(FX_EVENT.jump, this.x, this.y + 10)
  }

  private wallJump(time: number): void {
    this.body.velocity.y = -this.jumpSpeed * 0.96
    this.body.velocity.x = -this.wallDir * 175
    this.facing = -this.wallDir
    this.jumpsUsed = 1
    this.wallJumpLockUntil = time + 150
    this.jumpBufferedAt = -9999
    this.scene.events.emit(FX_EVENT.wallJump, this.x, this.y)
  }

  protected stopAnimation(): void {
    if (this.anims.isPlaying) {
      this.anims.stop()
    }
  }

  protected getAirTextureKey(): string {
    return this.jumpTextureKey
  }

  protected updateSpecial(
    _time: number,
    _delta: number,
    _input: PlayerInput,
    _grounded: boolean,
    _wallDir: number,
    _facing: number,
  ): void {
    // El runner no tiene habilidad especial; AstronautPlayer sí (jetpack).
  }

  private updateTexture(grounded: boolean, dir: number): void {
    if (!grounded) {
      this.stopAnimation()
      this.setTexture(this.wallDir !== 0 ? this.wallTextureKey : this.getAirTextureKey())
      return
    }

    if (dir !== 0) {
      this.anims.play(this.runAnimationKey, true)
    } else {
      this.anims.play(this.idleAnimationKey, true)
    }
  }

  die(): void {
    if (!this.alive) return

    this.alive = false
    this.stopAnimation()
    this.setTexture(this.jumpTextureKey)
    this.setTint(0xff5555)
    this.body.setVelocity(0, 0)
    this.body.setAllowGravity(false)
  }

  revive(x: number, y: number): void {
    this.alive = true
    this.wasGrounded = false
    this.wallDir = 0
    this.wallJumpLockUntil = 0
    this.jumpBufferedAt = -9999
    this.jumpsUsed = 0
    this.airDashUsed = false
    this.body.setAllowGravity(true)
    this.body.reset(x, y)
    this.body.setVelocity(0, 0)
    this.clearTint()
    this.setAlpha(1)
    this.stopAnimation()
    this.setTexture(this.idleTextureKey)
    this.grantInvulnerability(950)
  }
}
