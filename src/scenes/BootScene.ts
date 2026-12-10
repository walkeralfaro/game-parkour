import Phaser from 'phaser'
import { createTextures } from '../game/textures'
import { registerRunnerAnimations } from '../objects/players/Player'
import { registerAstronautAnimations } from '../objects/players/AstronautPlayer'

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  create(): void {
    createTextures(this)
    registerRunnerAnimations(this.anims)
    registerAstronautAnimations(this.anims)

    this.scene.start('MenuScene')
  }
}
