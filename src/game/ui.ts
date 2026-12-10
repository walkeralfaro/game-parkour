import Phaser from 'phaser'

export const UI_FONT = 'monospace'

export interface ButtonOptions {
  color?: string
  hover?: string
  size?: number
}

export function addTextButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  options: ButtonOptions = {},
): Phaser.GameObjects.Text {
  const color = options.color ?? '#7df9ff'
  const hover = options.hover ?? '#eafeff'

  const text = scene.add
    .text(x, y, label, {
      fontFamily: UI_FONT,
      fontSize: `${options.size ?? 10}px`,
      color,
      align: 'center',
    })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true })

  text.on('pointerover', () => text.setColor(hover))
  text.on('pointerout', () => text.setColor(color))
  text.on('pointerdown', onClick)

  return text
}
