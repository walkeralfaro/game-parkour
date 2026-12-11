import Phaser from 'phaser'
import type { PlayerInput } from '../objects/players/Player'

interface GameKeys {
  left: Phaser.Input.Keyboard.Key
  right: Phaser.Input.Keyboard.Key
  jump: Phaser.Input.Keyboard.Key
  jumpW: Phaser.Input.Keyboard.Key
  jumpUp: Phaser.Input.Keyboard.Key
  leftArrow: Phaser.Input.Keyboard.Key
  rightArrow: Phaser.Input.Keyboard.Key
  restart: Phaser.Input.Keyboard.Key
  test: Phaser.Input.Keyboard.Key
  mute: Phaser.Input.Keyboard.Key
  pause: Phaser.Input.Keyboard.Key
  escape: Phaser.Input.Keyboard.Key
  dash: Phaser.Input.Keyboard.Key
}

export class InputProvider {
  private readonly scene: Phaser.Scene
  private readonly keys: GameKeys | null

  private touchLeft = false
  private touchRight = false
  private touchJumpHeld = false
  private jumpQueued = false
  private prevPadA = false
  private prevPadX = false
  private prevPadStart = false

  constructor(scene: Phaser.Scene) {
    this.scene = scene
    const keyboard = scene.input.keyboard

    if (keyboard) {
      this.keys = keyboard.addKeys({
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
        jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
        jumpW: Phaser.Input.Keyboard.KeyCodes.W,
        jumpUp: Phaser.Input.Keyboard.KeyCodes.UP,
        leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT,
        rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT,
        restart: Phaser.Input.Keyboard.KeyCodes.R,
        test: Phaser.Input.Keyboard.KeyCodes.T,
        mute: Phaser.Input.Keyboard.KeyCodes.M,
        pause: Phaser.Input.Keyboard.KeyCodes.P,
        escape: Phaser.Input.Keyboard.KeyCodes.ESC,
        dash: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      }) as unknown as GameKeys
    } else {
      this.keys = null
    }
  }

  getInput(): PlayerInput {
    const keys = this.keys
    const pad = this.scene.input.gamepad?.pad1 ?? null
    const padLeft = pad ? pad.left || pad.leftStick.x < -0.35 : false
    const padRight = pad ? pad.right || pad.leftStick.x > 0.35 : false
    const padA = pad ? pad.A : false
    const padX = pad ? pad.X : false

    const jumpPressed =
      this.jumpQueued ||
      (padA && !this.prevPadA) ||
      (keys
        ? Phaser.Input.Keyboard.JustDown(keys.jump) ||
          Phaser.Input.Keyboard.JustDown(keys.jumpW) ||
          Phaser.Input.Keyboard.JustDown(keys.jumpUp)
        : false)

    const dashPressed =
      (padX && !this.prevPadX) ||
      (keys ? Phaser.Input.Keyboard.JustDown(keys.dash) : false)

    this.jumpQueued = false
    this.prevPadA = padA
    this.prevPadX = padX

    return {
      left:
        (keys ? keys.left.isDown || keys.leftArrow.isDown : false) ||
        this.touchLeft ||
        padLeft,
      right:
        (keys ? keys.right.isDown || keys.rightArrow.isDown : false) ||
        this.touchRight ||
        padRight,
      jumpDown:
        (keys
          ? keys.jump.isDown || keys.jumpW.isDown || keys.jumpUp.isDown
          : false) ||
        this.touchJumpHeld ||
        padA,
      jumpPressed,
      dashPressed,
    }
  }

  wasTestPressed(): boolean {
    return this.keys ? Phaser.Input.Keyboard.JustDown(this.keys.test) : false
  }

  wasEscapePressed(): boolean {
    return this.keys ? Phaser.Input.Keyboard.JustDown(this.keys.escape) : false
  }

  wasMutePressed(): boolean {
    return this.keys ? Phaser.Input.Keyboard.JustDown(this.keys.mute) : false
  }

  wasPausePressed(): boolean {
    return this.keys
      ? Phaser.Input.Keyboard.JustDown(this.keys.pause) ||
          Phaser.Input.Keyboard.JustDown(this.keys.escape)
      : false
  }

  wasRestartPressed(): boolean {
    return this.keys ? Phaser.Input.Keyboard.JustDown(this.keys.restart) : false
  }

  wasStartPressed(): boolean {
    const padStart = this.scene.input.gamepad?.pad1?.buttons[9]?.pressed ?? false
    const pressed = padStart && !this.prevPadStart
    this.prevPadStart = padStart
    return pressed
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
}
