import Phaser from 'phaser'
import { audio } from './game/audio'
import { gameConfig } from './game/config'
import './style.css'

const game = new Phaser.Game(gameConfig)

if (import.meta.env.DEV) {
  const debugWindow = window as unknown as {
    __neonGame: Phaser.Game
    __neonAudio: typeof audio
  }
  debugWindow.__neonGame = game
  debugWindow.__neonAudio = audio
}
