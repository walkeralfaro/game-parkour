import Phaser from 'phaser'
import { GAME_HEIGHT, GAME_WIDTH } from '../game/config'
import type {
  ParallaxBackgroundDefinition,
  ParallaxLayerDefinition,
} from '../game/backgrounds'

interface ParallaxBackgroundOptions {
  nearAlpha?: number
}

interface LayerRuntime {
  definition: ParallaxLayerDefinition
  sprite: Phaser.GameObjects.TileSprite
  ambientX: number
  ambientY: number
}

export class ParallaxBackground {
  private readonly layers: LayerRuntime[] = []
  private scrollX = 0
  private scrollY = 0
  private farOffset = 0
  private nearOffset = 0

  constructor(
    scene: Phaser.Scene,
    definition: ParallaxBackgroundDefinition,
    options: ParallaxBackgroundOptions = {},
  ) {
    for (const layer of definition.layers) {
      const alpha =
        layer.id === 'near' && options.nearAlpha !== undefined ? options.nearAlpha : layer.alpha
      const sprite = scene.add
        .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, layer.texture)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(layer.depth)
        .setAlpha(alpha)

      this.layers.push({ definition: layer, sprite, ambientX: 0, ambientY: 0 })

      if (layer.pulseAlpha) {
        scene.tweens.add({
          targets: sprite,
          alpha: { from: layer.pulseAlpha.from, to: layer.pulseAlpha.to },
          duration: layer.pulseAlpha.durationMs,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      }
    }
  }

  setScroll(scrollX: number, scrollY: number): void {
    this.scrollX = scrollX
    this.scrollY = scrollY
    this.applyAll()
  }

  drift(delta: number, farRate: number, nearRate: number): void {
    this.farOffset += delta * farRate
    this.nearOffset += delta * nearRate
    this.applyAll()
  }

  advanceAmbient(delta: number): void {
    for (const layer of this.layers) {
      if (!layer.definition.velocity) continue
      layer.ambientX += layer.definition.velocity.x * delta
      layer.ambientY += layer.definition.velocity.y * delta
      this.applyLayer(layer)
    }
  }

  private applyAll(): void {
    for (const layer of this.layers) {
      this.applyLayer(layer)
    }
  }

  private applyLayer(layer: LayerRuntime): void {
    const driftOffset =
      layer.definition.group === 'far'
        ? this.farOffset
        : layer.definition.group === 'near'
          ? this.nearOffset
          : 0
    layer.sprite.tilePositionX =
      this.scrollX * layer.definition.parallaxX + driftOffset + layer.ambientX
    layer.sprite.tilePositionY =
      this.scrollY * layer.definition.parallaxY + layer.ambientY
  }
}
