import Phaser from 'phaser'

export class Orb extends Phaser.Physics.Arcade.Image {
  public collected = false

  private pulse: Phaser.Tweens.Tween

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'orb')

    scene.add.existing(this)
    scene.physics.add.existing(this, true)
    this.setDepth(8)

    this.pulse = scene.tweens.add({
      targets: this,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 700,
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
    ring.setTint(0x7df9ff)
    this.scene.tweens.add({
      targets: ring,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: 180,
      ease: 'Sine.easeOut',
      onComplete: () => ring.destroy(),
    })

    this.scene.tweens.add({
      targets: this,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 120,
      ease: 'Sine.easeOut',
      onComplete: () => this.destroy(),
    })
  }
}
