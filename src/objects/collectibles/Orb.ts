import Phaser from 'phaser'
import { Collectible } from './Collectible'

export class Orb extends Collectible {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, {
      texture: 'orb',
      depth: 8,
      pulseScale: 1.15,
      pulseDurationMs: 700,
      captureScale: 1.5,
      captureDurationMs: 120,
      ringTint: 0x7df9ff,
      ringDurationMs: 180,
    })
  }
}
