import Phaser from 'phaser'
import { Collectible } from './Collectible'

export class Core extends Collectible {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, {
      texture: 'core',
      depth: 9,
      pulseScale: 1.12,
      pulseDurationMs: 950,
      captureScale: 1.7,
      captureDurationMs: 220,
      ringTint: 0xb45cff,
      ringDurationMs: 260,
    })
  }
}
