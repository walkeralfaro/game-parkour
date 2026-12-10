import Phaser from 'phaser'
import { createTextures } from '../game/textures'

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  create(): void {
    createTextures(this)

    if (!this.anims.exists('player-idle')) {
      this.anims.create({
        key: 'player-idle',
        repeat: -1,
        frames: [
          { key: 'player-idle', duration: 950 },
          { key: 'player-idle-breathe', duration: 750 },
          { key: 'player-idle', duration: 950 },
          { key: 'player-idle-blink', duration: 130 },
        ],
      })
    }

    this.scene.start('MenuScene')
  }
}
