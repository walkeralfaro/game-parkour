import Phaser from 'phaser'
import { createTextures } from '../game/textures'
import { registerCharacterAnimations } from '../objects/players/characterRegistry'

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  create(): void {
    createTextures(this)
    registerCharacterAnimations(this.anims)

    this.scene.start('MenuScene')
  }
}
