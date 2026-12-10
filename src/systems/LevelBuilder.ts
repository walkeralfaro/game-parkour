import Phaser from 'phaser'
import type {
  ChunkType,
  EnemySpawn,
  FixedLayout,
  HintTrigger,
  LevelDefinition,
} from '../game/levels/types'

const TILE = 16
export const GROUND_Y = 232

export interface BuiltLevel {
  platforms: Phaser.Physics.Arcade.StaticGroup
  orbs: Phaser.GameObjects.Group
  cores: Phaser.GameObjects.Group
  checkpoints: Phaser.Physics.Arcade.StaticGroup
  goal: Phaser.Physics.Arcade.Image
  enemySpawns: EnemySpawn[]
  orbTotal: number
  coreTotal: number
  start: { x: number; y: number }
  finishX: number
  chase: boolean
  hints: HintTrigger[]
}

export class LevelBuilder {
  private readonly scene: Phaser.Scene
  private readonly definition: LevelDefinition
  private readonly rng: Phaser.Math.RandomDataGenerator
  private readonly platforms: Phaser.Physics.Arcade.StaticGroup
  private readonly orbs: Phaser.GameObjects.Group
  private readonly cores: Phaser.GameObjects.Group
  private readonly checkpoints: Phaser.Physics.Arcade.StaticGroup
  private readonly enemySpawns: EnemySpawn[] = []

  private cursorX = 0
  private orbTotal = 0
  private coreTotal = 0
  private goal: Phaser.Physics.Arcade.Image | null = null
  private chase = false

  constructor(scene: Phaser.Scene, definition: LevelDefinition) {
    this.scene = scene
    this.definition = definition
    this.rng = new Phaser.Math.RandomDataGenerator([String(definition.seed)])
    this.platforms = scene.physics.add.staticGroup()
    this.orbs = scene.add.group()
    this.cores = scene.add.group()
    this.checkpoints = scene.physics.add.staticGroup()
  }

  build(): BuiltLevel {
    const fixed = this.definition.fixed

    if (fixed) {
      this.buildFixed(fixed)
    } else {
      this.buildProcedural()
    }

    if (!this.goal) {
      if (fixed) {
        this.placeBeacon(fixed.length - 32)
      } else {
        this.buildFinish('beacon')
      }
    }

    return {
      platforms: this.platforms,
      orbs: this.orbs,
      cores: this.cores,
      checkpoints: this.checkpoints,
      goal: this.goal as Phaser.Physics.Arcade.Image,
      enemySpawns: this.enemySpawns,
      orbTotal: this.orbTotal,
      coreTotal: this.coreTotal,
      start: { x: 60, y: GROUND_Y - 10 },
      finishX: fixed ? fixed.length : this.cursorX,
      chase: this.chase,
      hints: fixed ? fixed.hints : [],
    }
  }

  private buildProcedural(): void {
    this.addGround(0, 10)
    this.addOrb(96, GROUND_Y - 20)
    this.cursorX = 10 * TILE

    for (const beat of this.definition.beats ?? []) {
      switch (beat.kind) {
        case 'chunks':
          for (const chunk of beat.chunks) {
            this.cursorX += this.buildChunk(chunk, this.cursorX)
          }
          if (beat.core) this.addCoreReward()
          break

        case 'filler':
          for (let i = 0; i < beat.count; i += 1) {
            this.cursorX += this.buildChunk(this.rng.pick(beat.pool), this.cursorX)
          }
          if (beat.core) this.addCoreReward()
          break

        case 'checkpoint':
          this.buildCheckpoint()
          break

        case 'enemy':
          for (const chunk of beat.chunksBefore ?? ['flat']) {
            this.cursorX += this.buildChunk(chunk, this.cursorX)
          }
          this.addEnemy(beat.type, beat.mode ?? 'patrol')
          break

        case 'finish':
          this.buildFinish(beat.type)
          break
      }
    }
  }

  private buildFixed(layout: FixedLayout): void {
    for (const piece of layout.pieces) {
      switch (piece.kind) {
        case 'ground':
          this.addGround(piece.x, piece.tiles)
          break
        case 'platform':
          this.addPlatformSlices(piece.x, GROUND_Y - piece.rise, piece.tiles)
          break
        case 'wall':
          this.addWall(piece.x, piece.rise ?? 0)
          break
        case 'orb':
          this.addOrb(piece.x, piece.y)
          break
        case 'core':
          this.placeCore(piece.x, piece.y)
          break
        case 'checkpoint':
          this.placeCheckpoint(piece.x)
          break
        case 'beacon':
          this.placeBeacon(piece.x)
          break
      }
    }

    this.cursorX = layout.length
  }

  private buildChunk(type: ChunkType, startX: number): number {
    switch (type) {
      case 'gap':
        return this.chunkGap(startX)
      case 'stairs':
        return this.chunkStairs(startX)
      case 'pillars':
        return this.chunkPillars(startX)
      case 'wall':
        return this.chunkWall(startX)
      case 'bridge':
        return this.chunkBridge(startX)
      default:
        return this.chunkFlat(startX)
    }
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

  private chunkGap(startX: number): number {
    const left = 3
    const gap = 2 + Math.floor(this.definition.difficulty * 3)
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

  private addCoreReward(): void {
    const platformX = this.cursorX - 56
    this.addPlatform(platformX, GROUND_Y - 64, 2)
    this.placeCore(platformX + 16, GROUND_Y - 84)

    this.addOrb(platformX + 8, GROUND_Y - 40)
    this.addOrb(platformX + 24, GROUND_Y - 40)
  }

  private placeCore(x: number, y: number): void {
    const core = this.scene.physics.add.staticImage(x, y, 'core') as Phaser.Physics.Arcade.Image
    core.setDepth(9)
    this.cores.add(core)
    this.coreTotal += 1
  }

  private buildCheckpoint(): void {
    const width = 6 * TILE
    this.addGround(this.cursorX, 6)
    this.placeCheckpoint(this.cursorX + width / 2)
    this.cursorX += width
  }

  private placeCheckpoint(x: number): void {
    const flag = this.checkpoints.create(
      x,
      GROUND_Y - 16,
      'checkpoint',
    ) as Phaser.Physics.Arcade.Image
    flag.setDepth(7)
    const body = flag.body as Phaser.Physics.Arcade.StaticBody
    body.setSize(14, 30)
  }

  private addEnemy(type: 'sweeper' | 'sentry', mode: 'patrol' | 'chase'): void {
    const x = this.cursorX - 72
    const y = type === 'sweeper' ? GROUND_Y - 6 : GROUND_Y - 58
    this.enemySpawns.push({ type, mode, x, y })
  }

  private buildFinish(type: 'beacon' | 'chase'): void {
    const width = 8 * TILE
    this.addGround(this.cursorX, 8)
    this.placeBeacon(this.cursorX + width / 2)
    this.chase = type === 'chase'
    this.cursorX += width
  }

  private placeBeacon(x: number): void {
    const beacon = this.scene.physics.add.staticImage(
      x,
      GROUND_Y - 24,
      'beacon',
    ) as Phaser.Physics.Arcade.Image
    beacon.setDepth(7)
    const body = beacon.body as Phaser.Physics.Arcade.StaticBody
    body.setSize(18, 46)
    this.goal = beacon
  }

  private addGround(x: number, tiles: number): void {
    this.addPlatformSlices(x, GROUND_Y, tiles)
  }

  private addPlatformSlices(x: number, y: number, tiles: number): void {
    let remaining = tiles
    let cursor = x

    while (remaining > 0) {
      const chunk = Math.min(20, remaining)
      this.addPlatform(cursor, y, chunk)
      cursor += chunk * TILE
      remaining -= chunk
    }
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

    return platform
  }

  private addWall(x: number, rise = 0): void {
    const wall = this.platforms.create(
      x + 8,
      GROUND_Y - 24 - rise,
      'wall',
    ) as Phaser.Physics.Arcade.Image

    wall.setDepth(5)
  }

  private addOrb(x: number, y: number): void {
    const orb = this.scene.physics.add.staticImage(x, y, 'orb') as Phaser.Physics.Arcade.Image
    orb.setDepth(8)
    this.orbs.add(orb)
    this.orbTotal += 1
  }
}
