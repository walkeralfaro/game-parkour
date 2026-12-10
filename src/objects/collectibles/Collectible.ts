import Phaser from 'phaser'

export interface CollectibleConfig {
  texture: string
  depth: number
  pulseScale: number
  pulseDurationMs: number
  captureScale: number
  captureDurationMs: number
  ringTint: number
  ringDurationMs: number
}

export abstract class Collectible extends Phaser.Physics.Arcade.Image {
  public collected = false

  private readonly config: CollectibleConfig
  private pulse: Phaser.Tweens.Tween

  constructor(scene: Phaser.Scene, x: number, y: number, config: CollectibleConfig) {
    super(scene, x, y, config.texture)
    this.config = config

    scene.add.existing(this)
    scene.physics.add.existing(this, true)
    this.setDepth(config.depth)

    this.pulse = scene.tweens.add({
      targets: this,
      scaleX: config.pulseScale,
      scaleY: config.pulseScale,
      duration: config.pulseDurationMs,
      delay: (Math.round(x / 16) % 8) * 90,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  collect(): void {
    if (this.collected) return
    this.collected = true

    this.pulse.stop()
    this.disableBody(false, false)

    const ring = this.scene.add.image(this.x, this.y, 'fx-ring')
    ring.setDepth(22)
    ring.setScale(0.5)
    ring.setAlpha(0.6)
    ring.setTint(this.config.ringTint)
    this.scene.tweens.add({
      targets: ring,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: this.config.ringDurationMs,
      ease: 'Sine.easeOut',
      onComplete: () => ring.destroy(),
    })

    this.scene.tweens.add({
      targets: this,
      scaleX: this.config.captureScale,
      scaleY: this.config.captureScale,
      alpha: 0,
      duration: this.config.captureDurationMs,
      ease: 'Sine.easeOut',
      onComplete: () => this.destroy(),
    })
  }
}
