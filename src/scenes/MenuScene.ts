import Phaser from 'phaser'
import { audio } from '../game/audio'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'

const RECORD_KEY = 'neon-parkour-record'

export class MenuScene extends Phaser.Scene {
  private started = false
  private bgFar!: Phaser.GameObjects.TileSprite
  private bgNear!: Phaser.GameObjects.TileSprite

  constructor() {
    super('MenuScene')
  }

  create(): void {
    audio.init(this)
    this.started = false
    this.cameras.main.fadeIn(350, 5, 7, 13)

    this.bgFar = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg-far')
      .setOrigin(0)
      .setDepth(-20)

    this.bgNear = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg-near')
      .setOrigin(0)
      .setDepth(-10)
      .setAlpha(0.8)

    const shade = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05070d, 0.28).setOrigin(0)

    this.add
      .text(GAME_WIDTH / 2, 66, 'NEON\nPARKOUR', {
        fontFamily: 'monospace',
        fontSize: '38px',
        color: '#7df9ff',
        align: 'center',
        stroke: '#0b0f1a',
        strokeThickness: 6,
        lineSpacing: -8,
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.add
      .text(GAME_WIDTH / 2, 110, 'corre, salta y no mires abajo', {
        fontFamily: 'monospace',
        fontSize: '9px',
        color: '#b45cff',
      })
      .setOrigin(0.5)
      .setDepth(10)

    const runner = this.add
      .image(GAME_WIDTH / 2, 154, 'player-run-0')
      .setScale(3)
      .setDepth(10)

    this.tweens.add({
      targets: runner,
      y: 147,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    const prompt = this.add
      .text(GAME_WIDTH / 2, 214, 'TOCA O PULSA ESPACIO PARA JUGAR', {
        fontFamily: 'monospace',
        fontSize: '9px',
        color: '#ffd479',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.tweens.add({
      targets: prompt,
      alpha: { from: 1, to: 0.35 },
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    this.add
      .text(GAME_WIDTH / 2, 238, 'A/D MOVER   ESPACIO: SALTO / DOBLE   M: SONIDO', {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: '#5c7ba8',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10)

    this.add
      .text(GAME_WIDTH / 2, 252, 'PARED: SALTA PEGADO   MOVIL: BOTONES', {
        fontFamily: 'monospace',
        fontSize: '7px',
        color: '#3d5578',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10)

    let record = 0
    try {
      record = Number(localStorage.getItem(RECORD_KEY) ?? 0) || 0
    } catch {
      record = 0
    }

    if (record > 0) {
      this.add
        .text(GAME_WIDTH / 2, 190, `RÉCORD: ${record} m`, {
          fontFamily: 'monospace',
          fontSize: '9px',
          color: '#cfe8ff',
        })
        .setOrigin(0.5)
        .setDepth(10)
    }

    this.tweens.add({
      targets: shade,
      alpha: { from: 0.28, to: 0.4 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
    })

    this.input.keyboard?.on('keydown-SPACE', this.startGame, this)
    this.input.keyboard?.on('keydown-ENTER', this.startGame, this)
    this.input.on('pointerdown', this.startGame, this)
  }

  update(_time: number, delta: number): void {
    this.bgFar.tilePositionX += delta * 0.006
    this.bgNear.tilePositionX += delta * 0.014
  }

  private startGame(): void {
    if (this.started) return
    this.started = true

    audio.resume()
    audio.start()

    this.input.keyboard?.off('keydown-SPACE', this.startGame, this)
    this.input.keyboard?.off('keydown-ENTER', this.startGame, this)
    this.input.off('pointerdown', this.startGame, this)

    this.cameras.main.fadeOut(220, 5, 7, 13)
    this.time.delayedCall(220, () => {
      this.scene.start('GameScene')
    })
  }
}
