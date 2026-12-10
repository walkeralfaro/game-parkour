import Phaser from 'phaser'
import type { ChunkType, EnemyType } from '../game/levels/types'
import { Core } from '../objects/collectibles/Core'
import { Orb } from '../objects/collectibles/Orb'
import type { Enemy } from '../objects/enemies/Enemy'
import { createEnemy } from '../objects/enemies/enemyFactory'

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
  readonly platforms: Phaser.Physics.Arcade.StaticGroup
  readonly orbGroup: Phaser.GameObjects.Group
  readonly coreGroup: Phaser.GameObjects.Group
  readonly enemyGroup: Phaser.GameObjects.Group

  private readonly scene: Phaser.Scene
  private readonly rng: Phaser.Math.RandomDataGenerator
  private readonly options: Required<LevelGeneratorOptions>
  private cursorX = 0
  private chunkObjects: Phaser.GameObjects.GameObject[] = []
  private chunks: ChunkRecord[] = []

  constructor(scene: Phaser.Scene, options: LevelGeneratorOptions = {}) {
    this.scene = scene
    this.rng = new Phaser.Math.RandomDataGenerator([options.seed ?? 'neon-parkour-endless'])
    this.options = {
      seed: options.seed ?? 'neon-parkour-endless',
      collectibles: options.collectibles ?? 'both',
      enemies: options.enemies ?? 'none',
      chunkTypes: options.chunkTypes ?? ['flat', 'gap', 'stairs', 'pillars', 'wall', 'bridge'],
    }
    this.platforms = scene.physics.add.staticGroup()
    this.orbGroup = scene.add.group()
    this.coreGroup = scene.add.group()
    this.enemyGroup = scene.add.group()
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

    const type = this.rng.pick(bag)
    let width = 0

    switch (type) {
      case 'gap':
        width = this.chunkGap(startX, difficulty)
        break
      case 'stairs':
        width = this.chunkStairs(startX)
        break
      case 'pillars':
        width = this.chunkPillars(startX)
        break
      case 'wall':
        width = this.chunkWall(startX)
        break
      case 'bridge':
        width = this.chunkBridge(startX)
        break
      default:
        width = this.chunkFlat(startX)
        break
    }

    this.cursorX = startX + width
    this.maybeSpawnCore(startX, width)
    this.maybeSpawnEnemy(startX, width, type)
    this.endChunk()
  }

  private beginChunk(): void {
    this.chunkObjects = []
  }

  private endChunk(): void {
    this.chunks.push({ endX: this.cursorX, objects: this.chunkObjects })
    this.chunkObjects = []
  }

  private chunkFlat(startX: number): number {
    const width = 8 * TILE
    this.addGround(startX, 8)

    if (this.rng.frac() < 0.7) {
      this.addPlatform(startX + 40, GROUND_Y - 56, 3)
      this.addOrb(startX + 64, GROUND_Y - 72)
    }

    this.addOrb(startX + 112, GROUND_Y - 20)
    return width
  }

  private chunkGap(startX: number, difficulty: number): number {
    const left = 3
    const gap = 2 + Math.floor(difficulty * 3)
    const right = 4
    const width = (left + gap + right) * TILE

    this.addGround(startX, left)
    this.addGround(startX + (left + gap) * TILE, right)

    if (gap >= 3) {
      const stoneX = startX + (left + Math.floor(gap / 2)) * TILE
      this.addPlatform(stoneX, GROUND_Y - 52, 2)
      this.addOrb(stoneX + 16, GROUND_Y - 70)
    } else {
      this.addOrb(startX + (left + 1) * TILE, GROUND_Y - 44)
    }

    return width
  }

  private chunkStairs(startX: number): number {
    const width = 13 * TILE
    this.addGround(startX, 13)

    for (let i = 0; i < 3; i += 1) {
      const x = startX + (3 + i * 3) * TILE
      const y = GROUND_Y - 34 - i * 30
      this.addPlatform(x, y, 3)
      this.addOrb(x + 24, y - 16)
    }

    return width
  }

  private chunkPillars(startX: number): number {
    const width = 13 * TILE
    this.addGround(startX, 13)

    const pillars = [
      { x: startX + 24, y: GROUND_Y - 42, tiles: 2 },
      { x: startX + 72, y: GROUND_Y - 74, tiles: 2 },
      { x: startX + 120, y: GROUND_Y - 42, tiles: 3 },
    ]

    for (const pillar of pillars) {
      this.addPlatform(pillar.x, pillar.y, pillar.tiles)
      this.addOrb(pillar.x + pillar.tiles * 8, pillar.y - 18)
    }

    return width
  }

  private chunkWall(startX: number): number {
    const width = 10 * TILE
    this.addGround(startX, 10)

    const wallX = startX + 64
    this.addWall(wallX)
    this.addOrb(wallX + 8, GROUND_Y - 72)
    this.addPlatform(startX + 108, GROUND_Y - 58, 2)
    this.addOrb(startX + 124, GROUND_Y - 76)

    return width
  }

  private chunkBridge(startX: number): number {
    const width = 16 * TILE
    const platformY = GROUND_Y - 30

    this.addGround(startX, 3)

    for (let i = 0; i < 3; i += 1) {
      const x = startX + (3 + i * 3) * TILE
      this.addPlatform(x, platformY, 2)
      this.addOrb(x + 16, platformY - 20)
    }

    this.addGround(startX + 12 * TILE, 4)
    return width
  }

  private addGround(x: number, tiles: number): void {
    this.addPlatform(x, GROUND_Y, tiles)
  }

  private addPlatform(x: number, y: number, tiles: number): Phaser.Physics.Arcade.Image {
    const platform = this.platforms.create(
      x + (tiles * TILE) / 2,
      y + 8,
      `plat-${tiles}`,
    ) as Phaser.Physics.Arcade.Image

    platform.setDepth(5)

    const body = platform.body as Phaser.Physics.Arcade.StaticBody
    body.checkCollision.down = false
    body.checkCollision.left = false
    body.checkCollision.right = false

    this.chunkObjects.push(platform)
    return platform
  }

  private addWall(x: number): Phaser.Physics.Arcade.Image {
    const wall = this.platforms.create(x + 8, GROUND_Y - 24, 'wall') as Phaser.Physics.Arcade.Image

    wall.setDepth(5)
    this.chunkObjects.push(wall)
    return wall
  }

  private addOrb(x: number, y: number): void {
    if (this.options.collectibles !== 'both' && this.options.collectibles !== 'orbs') return
    const orb = new Orb(this.scene, x, y)

    this.orbGroup.add(orb)
    this.chunkObjects.push(orb)
  }

  private addCore(x: number, y: number): void {
    const core = new Core(this.scene, x, y)

    this.coreGroup.add(core)
    this.chunkObjects.push(core)
  }

  private maybeSpawnCore(startX: number, width: number): void {
    if (this.options.collectibles !== 'both' && this.options.collectibles !== 'cores') return
    if (this.rng.frac() > 0.45) return
    this.addCore(startX + Math.max(24, width / 2), GROUND_Y - 76)
  }

  private maybeSpawnEnemy(startX: number, width: number, chunkType: ChunkType): void {
    if (this.options.enemies === 'none') return
    if (this.rng.frac() > 0.4) return

    const setting = this.options.enemies
    let enemyType: EnemyType
    if (setting === 'both') {
      enemyType = this.rng.frac() < 0.5 ? 'sweeper' : 'sentry'
    } else {
      enemyType = setting
    }
    // El barredor necesita suelo continuo bajo su patrulla.
    if (enemyType === 'sweeper' && chunkType !== 'flat') return

    const x = startX + Math.max(48, width / 2)
    const y = enemyType === 'sweeper' ? GROUND_Y - 6 : GROUND_Y - 58
    const enemy: Enemy = createEnemy(this.scene, { type: enemyType, mode: 'patrol', x, y })

    if (enemyType === 'sweeper') {
      this.scene.physics.add.collider(enemy, this.platforms)
    }
    this.enemyGroup.add(enemy)
    this.chunkObjects.push(enemy)
  }
}
