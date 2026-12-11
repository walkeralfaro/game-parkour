import Phaser from 'phaser'
import type { ChunkType, EnemyType } from '../game/levels/types'
import type { Enemy } from '../objects/enemies/Enemy'
import { createEnemy } from '../objects/enemies/enemyFactory'
import { buildChunk as buildSharedChunk } from './ChunkLibrary'
import { LevelBuildContext } from './LevelBuildContext'

const TILE = 16
const GROUND_Y = 232

export interface LevelGeneratorOptions {
  seed?: string
  collectibles?: 'both' | 'orbs' | 'cores' | 'none'
  enemies?: 'both' | 'sweeper' | 'sentry' | 'none'
  chunkTypes?: readonly ChunkType[]
}

interface ChunkRecord {
  endX: number
  objects: Phaser.GameObjects.GameObject[]
}

export class LevelGenerator {
  private readonly context: LevelBuildContext
  private readonly options: Required<LevelGeneratorOptions>
  private cursorX = 0
  private chunks: ChunkRecord[] = []

  constructor(scene: Phaser.Scene, options: LevelGeneratorOptions = {}) {
    this.options = {
      seed: options.seed ?? 'neon-parkour-endless',
      collectibles: options.collectibles ?? 'both',
      enemies: options.enemies ?? 'none',
      chunkTypes: options.chunkTypes ?? ['flat', 'gap', 'stairs', 'pillars', 'wall', 'bridge'],
    }
    this.context = new LevelBuildContext(scene, this.options.seed, {
      trackCreatedObjects: true,
    })
  }

  get platforms(): Phaser.Physics.Arcade.StaticGroup {
    return this.context.platforms
  }

  get orbGroup(): Phaser.GameObjects.Group {
    return this.context.orbGroup
  }

  get coreGroup(): Phaser.GameObjects.Group {
    return this.context.coreGroup
  }

  get enemyGroup(): Phaser.GameObjects.Group {
    return this.context.enemyGroup
  }

  generateInitial(startX: number): void {
    this.cursorX = 0
    this.beginChunk()

    // Pista segura de inicio.
    this.addGround(0, 20)
    this.addPlatform(startX + 68, GROUND_Y - 56, 3)
    this.addOrb(startX + 92, GROUND_Y - 72)
    this.addOrb(startX + 140, GROUND_Y - 20)

    this.cursorX = 20 * TILE
    this.endChunk()
  }

  ensureAhead(playerX: number): void {
    const target = playerX + 680

    while (this.cursorX < target) {
      this.generateChunk(this.cursorX)
    }
  }

  cleanup(cameraLeft: number): void {
    while (this.chunks.length > 0 && this.chunks[0].endX < cameraLeft - 260) {
      const chunk = this.chunks.shift()
      if (!chunk) break

      for (const object of chunk.objects) {
        if (object.active) {
          object.destroy()
        }
      }
    }
  }

  private generateChunk(startX: number): void {
    const difficulty = Phaser.Math.Clamp((startX - 280) / 5200, 0, 1)
    this.beginChunk()

    let bag: ChunkType[]
    if (difficulty < 0.2) {
      bag = ['flat', 'flat', 'gap', 'stairs', 'pillars', 'bridge']
    } else if (difficulty < 0.55) {
      bag = ['flat', 'gap', 'gap', 'stairs', 'pillars', 'wall', 'bridge']
    } else {
      bag = ['gap', 'gap', 'stairs', 'pillars', 'pillars', 'wall', 'wall', 'bridge', 'bridge']
    }
    bag = bag.filter((type) => this.options.chunkTypes.includes(type))
    if (bag.length === 0) bag = ['flat']

    const type = this.context.rng.pick(bag)
    const width = buildSharedChunk(this.context, type, startX, difficulty, (x, y) =>
      this.addOrb(x, y),
    )

    this.cursorX = startX + width
    this.maybeSpawnCore(startX, width)
    this.maybeSpawnEnemy(startX, width, type)
    this.endChunk()
  }

  private beginChunk(): void {
    this.context.clearCreatedObjects()
  }

  private endChunk(): void {
    this.chunks.push({ endX: this.cursorX, objects: this.context.createdObjectChunk() })
    this.context.clearCreatedObjects()
  }

  private addGround(x: number, tiles: number): void {
    this.context.platformFactory.createGround(x, tiles, GROUND_Y)
  }

  private addPlatform(x: number, y: number, tiles: number): Phaser.Physics.Arcade.Image {
    return this.context.platformFactory.createPlatform(x, y, tiles)
  }

  private addOrb(x: number, y: number): void {
    this.context.spawnOrb(
      x,
      y,
      this.options.collectibles === 'both' || this.options.collectibles === 'orbs',
    )
  }

  private addCore(x: number, y: number): void {
    this.context.spawnCore(
      x,
      y,
      this.options.collectibles === 'both' || this.options.collectibles === 'cores',
    )
  }

  private maybeSpawnCore(startX: number, width: number): void {
    if (this.options.collectibles !== 'both' && this.options.collectibles !== 'cores') return
    if (this.context.rng.frac() > 0.45) return
    this.addCore(startX + Math.max(24, width / 2), GROUND_Y - 76)
  }

  private maybeSpawnEnemy(startX: number, width: number, chunkType: ChunkType): void {
    if (this.options.enemies === 'none') return
    if (this.context.rng.frac() > 0.4) return

    const setting = this.options.enemies
    let enemyType: EnemyType
    if (setting === 'both') {
      enemyType = this.context.rng.frac() < 0.5 ? 'sweeper' : 'sentry'
    } else {
      enemyType = setting
    }
    // El barredor necesita suelo continuo bajo su patrulla.
    if (enemyType === 'sweeper' && chunkType !== 'flat') return

    const x = startX + Math.max(48, width / 2)
    const y = enemyType === 'sweeper' ? GROUND_Y - 6 : GROUND_Y - 58
    const enemy: Enemy = createEnemy(this.context.scene, { type: enemyType, mode: 'patrol', x, y })

    if (enemy.requiresPlatformCollider()) {
      this.context.scene.physics.add.collider(enemy, this.platforms)
    }
    this.enemyGroup.add(enemy)
    this.context.registerCreated(enemy)
  }
}
