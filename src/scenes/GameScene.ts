import Phaser from 'phaser'
import { audio } from '../game/audio'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'
import { Player } from '../objects/Player'
import type { PlayerInput } from '../objects/Player'
import { LevelGenerator } from '../systems/LevelGenerator'

const STORAGE_KEY = 'neon-parkour-record'
const START_X = 60

interface GameKeys {
  left: Phaser.Input.Keyboard.Key
  right: Phaser.Input.Keyboard.Key
  jump: Phaser.Input.Keyboard.Key
  jumpW: Phaser.Input.Keyboard.Key
  jumpUp: Phaser.Input.Keyboard.Key
  leftArrow: Phaser.Input.Keyboard.Key
  rightArrow: Phaser.Input.Keyboard.Key
  restart: Phaser.Input.Keyboard.Key
  mute: Phaser.Input.Keyboard.Key
}

export interface HudData {
  distance: number
  orbs: number
  record: number
  state: 'playing' | 'dead'
  muted: boolean
}

export class GameScene extends Phaser.Scene {
  player!: Player
  level!: LevelGenerator
  hud: HudData = { distance: 0, orbs: 0, record: 0, state: 'playing', muted: false }

  private keys!: GameKeys
  private bgFar!: Phaser.GameObjects.TileSprite
  private bgNear!: Phaser.GameObjects.TileSprite
  private dust!: Phaser.GameObjects.Particles.ParticleEmitter
  private burst!: Phaser.GameObjects.Particles.ParticleEmitter
  private overlay!: Phaser.GameObjects.Container
  private overlayDistance!: Phaser.GameObjects.Text
  private overlayRecord!: Phaser.GameObjects.Text

  private record = 0
  private maxX = START_X
  private dead = false
  private canRestartAt = 0
  private restartQueued = false

  private touchLeft = false
  private touchRight = false
  private touchJumpHeld = false
  private jumpQueued = false

  constructor() {
    super('GameScene')
  }

  create(): void {
    audio.init(this)

    this.dead = false
    this.restartQueued = false
    this.touchLeft = false
    this.touchRight = false
    this.touchJumpHeld = false
    this.jumpQueued = false
    this.maxX = START_X

    let record = 0
    try {
      record = Number(localStorage.getItem(STORAGE_KEY) ?? 0) || 0
    } catch {
      record = 0
    }
    this.record = record
    this.hud = { distance: 0, orbs: 0, record, state: 'playing', muted: audio.isMuted }

    this.cameras.main.fadeIn(250, 5, 7, 13)

    this.bgFar = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg-far')
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(-20)

    this.bgNear = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg-near')
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(-10)
      .setAlpha(0.82)

    this.createParticles()

    this.level = new LevelGenerator(this)
    this.level.generateInitial(START_X)

    this.player = new Player(this, START_X, 176)

    this.physics.add.collider(this.player, this.level.platforms)
    this.physics.add.overlap(this.player, this.level.orbGroup, this.collectOrb, undefined, this)

    const camera = this.cameras.main
    camera.startFollow(this.player, true, 0.16, 0.14)
    camera.setDeadzone(28, 42)

    this.createOverlay()
    this.createInput()

    this.registerFx()

    if (!this.scene.isActive('UIScene')) {
      this.scene.launch('UIScene')
    }
    this.scene.bringToTop('UIScene')

    audio.startMusic()

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off('pointerdown', this.handlePointerDown)
      audio.stopMusic()
    })
  }

  update(time: number, delta: number): void {
    this.updateBackground()

    if (Phaser.Input.Keyboard.JustDown(this.keys.mute)) {
      this.toggleMute()
    }

    if (this.dead) {
      const pressedRestart = Phaser.Input.Keyboard.JustDown(this.keys.restart)
      if (time > this.canRestartAt && (this.restartQueued || pressedRestart)) {
        this.restartQueued = false
        this.scene.restart()
      }
      return
    }

    const jumpPressed =
      this.jumpQueued ||
      Phaser.Input.Keyboard.JustDown(this.keys.jump) ||
      Phaser.Input.Keyboard.JustDown(this.keys.jumpW) ||
      Phaser.Input.Keyboard.JustDown(this.keys.jumpUp)

    this.jumpQueued = false

    const input: PlayerInput = {
      left:
        this.keys.left.isDown || this.keys.leftArrow.isDown || this.touchLeft,
      right:
        this.keys.right.isDown || this.keys.rightArrow.isDown || this.touchRight,
      jumpDown:
        this.keys.jump.isDown ||
        this.keys.jumpW.isDown ||
        this.keys.jumpUp.isDown ||
        this.touchJumpHeld,
      jumpPressed,
    }

    this.player.update(time, delta, input)

    this.level.ensureAhead(this.player.x)
    this.level.cleanup(this.cameras.main.scrollX)

    this.maxX = Math.max(this.maxX, this.player.x)
    this.hud.distance = Math.max(0, Math.floor((this.maxX - START_X) / 16))

    if (this.player.y > GAME_HEIGHT + 80) {
      this.die()
    }
  }

  setTouchLeft(value: boolean): void {
    this.touchLeft = value
  }

  setTouchRight(value: boolean): void {
    this.touchRight = value
  }

  pressTouchJump(): void {
    this.jumpQueued = true
    this.touchJumpHeld = true
  }

  releaseTouchJump(): void {
    this.touchJumpHeld = false
  }

  toggleMute(): void {
    const muted = audio.toggleMute()
    this.hud.muted = muted
    if (muted) {
      audio.stopMusic()
    } else if (!this.dead) {
      audio.startMusic()
    }
  }

  private updateBackground(): void {
    const camera = this.cameras.main
    this.bgFar.tilePositionX = camera.scrollX * 0.12
    this.bgFar.tilePositionY = camera.scrollY * 0.05
    this.bgNear.tilePositionX = camera.scrollX * 0.32
    this.bgNear.tilePositionY = camera.scrollY * 0.12
  }

  private createParticles(): void {
    this.dust = this.add
      .particles(0, 0, 'dust', {
        lifespan: { min: 220, max: 420 },
        speed: { min: 15, max: 70 },
        angle: { min: 195, max: 345 },
        gravityY: 320,
        scale: { start: 1, end: 0 },
        alpha: { start: 0.85, end: 0 },
        emitting: false,
      })
      .setDepth(19)

    this.burst = this.add
      .particles(0, 0, 'dust', {
        lifespan: { min: 280, max: 460 },
        speed: { min: 40, max: 130 },
        gravityY: 120,
        scale: { start: 1.4, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: 0x7df9ff,
        emitting: false,
      })
      .setDepth(21)
  }

  private registerFx(): void {
    this.events.off('fx-land', this.onLandFx)
    this.events.off('fx-jump', this.onJumpFx)
    this.events.off('fx-doublejump', this.onDoubleJumpFx)
    this.events.off('fx-walljump', this.onWallJumpFx)

    this.events.on('fx-land', this.onLandFx)
    this.events.on('fx-jump', this.onJumpFx)
    this.events.on('fx-doublejump', this.onDoubleJumpFx)
    this.events.on('fx-walljump', this.onWallJumpFx)
  }

  private onLandFx = (x: number, y: number): void => {
    this.dust.explode(6, x, y)
    audio.land()
  }

  private onJumpFx = (x: number, y: number): void => {
    this.dust.explode(3, x, y)
    audio.jump()
  }

  private onDoubleJumpFx = (x: number, y: number): void => {
    this.burst.explode(7, x, y)
    audio.doubleJump()
  }

  private onWallJumpFx = (x: number, y: number): void => {
    this.dust.explode(8, x, y)
    audio.wallJump()
  }

  private collectOrb: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (
    _player,
    orbObject,
  ) => {
    const orb = orbObject as unknown as Phaser.Physics.Arcade.Image
    if (!orb.active) return

    this.burst.explode(8, orb.x, orb.y)
    audio.orb(this.hud.orbs)
    orb.destroy()
    this.hud.orbs += 1
  }

  private createOverlay(): void {
    const background = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05070d, 0.74)
      .setOrigin(0)

    const title = this.add
      .text(GAME_WIDTH / 2, 84, 'GAME OVER', {
        fontFamily: 'monospace',
        fontSize: '26px',
        color: '#ff6b6b',
        align: 'center',
        stroke: '#0b0f1a',
        strokeThickness: 5,
      })
      .setOrigin(0.5)

    this.overlayDistance = this.add
      .text(GAME_WIDTH / 2, 126, '', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#cfe8ff',
      })
      .setOrigin(0.5)

    this.overlayRecord = this.add
      .text(GAME_WIDTH / 2, 146, '', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#7df9ff',
      })
      .setOrigin(0.5)

    const hint = this.add
      .text(GAME_WIDTH / 2, 190, 'PULSA R O TOCA PARA REINICIAR', {
        fontFamily: 'monospace',
        fontSize: '9px',
        color: '#ffd479',
      })
      .setOrigin(0.5)

    this.overlay = this.add
      .container(0, 0, [background, title, this.overlayDistance, this.overlayRecord, hint])
      .setDepth(100)
      .setScrollFactor(0)
      .setVisible(false)
  }

  private createInput(): void {
    const keyboard = this.input.keyboard
    if (!keyboard) return

    this.keys = keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      jumpW: Phaser.Input.Keyboard.KeyCodes.W,
      jumpUp: Phaser.Input.Keyboard.KeyCodes.UP,
      leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT,
      rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      restart: Phaser.Input.Keyboard.KeyCodes.R,
      mute: Phaser.Input.Keyboard.KeyCodes.M,
    }) as unknown as GameKeys

    this.input.off('pointerdown', this.handlePointerDown)
    this.input.on('pointerdown', this.handlePointerDown)
  }

  private handlePointerDown = (pointer: Phaser.Input.Pointer): void => {
    audio.resume()

    // La franja superior es el HUD: ahí vive el botón de sonido.
    if (pointer.y < 30) return

    if (this.dead && this.time.now > this.canRestartAt) {
      this.restartQueued = true
    }
  }

  private die(): void {
    if (this.dead) return

    this.dead = true
    this.hud.state = 'dead'
    this.player.die()
    audio.death()

    this.cameras.main.stopFollow()
    this.cameras.main.shake(180, 0.008)
    this.cameras.main.flash(120, 255, 70, 70)

    if (this.hud.distance > this.record) {
      this.record = this.hud.distance
      try {
        localStorage.setItem(STORAGE_KEY, String(this.record))
      } catch {
        // Sin almacenamiento disponible: el récord solo dura la sesión.
      }
    }
    this.hud.record = this.record

    this.canRestartAt = this.time.now + 900

    this.time.delayedCall(380, () => {
      this.overlayDistance.setText(`DISTANCIA  ${this.hud.distance} m`)
      this.overlayRecord.setText(`RÉCORD  ${this.record} m`)
      this.overlay.setVisible(true)
    })
  }
}
