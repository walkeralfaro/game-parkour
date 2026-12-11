import Phaser from 'phaser'
import { DEFAULT_GRAVITY_Y } from './gravity'
import { BootScene } from '../scenes/BootScene'
import { MenuScene } from '../scenes/MenuScene'
import { GameScene } from '../scenes/GameScene'
import { UIScene } from '../scenes/UIScene'
import { LevelSelectScene } from '../scenes/LevelSelectScene'
import { SectionHallScene } from '../scenes/SectionHallScene'
import { ResultsScene } from '../scenes/ResultsScene'
import { TestMenuScene } from '../scenes/TestMenuScene'

export const GAME_WIDTH = 480
export const GAME_HEIGHT = 270

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#0b0f1a',
  render: {
    pixelArt: true,
    roundPixels: true,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: DEFAULT_GRAVITY_Y },
      debug: false,
    },
  },
  input: {
    activePointers: 3,
    gamepad: true,
  },
  scene: [
    BootScene,
    MenuScene,
    LevelSelectScene,
    SectionHallScene,
    GameScene,
    UIScene,
    ResultsScene,
    TestMenuScene,
  ],
}
