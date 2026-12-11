import Phaser from 'phaser'
import cloudsUrl from '../assets/bg-clouds.svg?url&no-inline'
import { createTextures } from '../game/textures'
import { registerCharacterAnimations } from '../objects/players/characterRegistry'

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  preload(): void {
    this.load.svg('bg-clouds', cloudsUrl, { width: 480, height: 270 })
  }

  create(): void {
    createTextures(this)
    registerCharacterAnimations(this.anims)

    this.scene.start('MenuScene')
  }
}
