import Phaser from 'phaser'
import type {
  ChunkType,
  EnemySpawn,
  EnemySpawnParams,
  FinishType,
  FixedLayout,
  HintTrigger,
  LevelDefinition,
} from '../game/levels/types'
import { ExitGate } from '../objects/level/ExitGate'
import { MemoryBeacon } from '../objects/level/MemoryBeacon'
import { buildChunk as buildSharedChunk } from './ChunkLibrary'
import { LevelBuildContext } from './LevelBuildContext'

const TILE = 16
export const GROUND_Y = 232

export interface BuiltLevel {
  platforms: Phaser.Physics.Arcade.StaticGroup
  orbs: Phaser.GameObjects.Group
  cores: Phaser.GameObjects.Group
  checkpoints: Phaser.GameObjects.Group
  goal: ExitGate
  enemySpawns: EnemySpawn[]
  orbTotal: number
  coreTotal: number
  start: { x: number; y: number }
  finishX: number
  hints: HintTrigger[]
}

export class LevelBuilder {
  private readonly definition: LevelDefinition
  private readonly context: LevelBuildContext

  private cursorX = 0

  constructor(scene: Phaser.Scene, definition: LevelDefinition) {
    this.definition = definition
    this.context = new LevelBuildContext(scene, definition.seed, {
      start: definition.start ?? { x: 60, y: GROUND_Y - 10 },
    })
  }

  build(): BuiltLevel {
    const fixed = this.definition.fixed

    if (fixed) {
      this.buildFixed(fixed)
    } else {
      this.buildProcedural()
    }

    if (!this.context.exitGate) {
      if (fixed) {
        this.placeBeacon(fixed.length - 32, 'beacon')
      } else {
        this.buildFinish('beacon')
      }
    }

    this.context.hints = fixed ? fixed.hints : []

    return {
      platforms: this.context.platforms,
      orbs: this.context.orbGroup,
      cores: this.context.coreGroup,
      checkpoints: this.context.memoryBeaconGroup,
      goal: this.context.exitGate as ExitGate,
      enemySpawns: this.context.enemySpawns,
      orbTotal: this.context.orbTotal,
      coreTotal: this.context.coreTotal,
      start: this.context.start,
      finishX: fixed ? fixed.length : this.cursorX,
      hints: this.context.hints,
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
            this.cursorX += this.buildChunk(this.context.rng.pick(beat.pool), this.cursorX)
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
          this.addEnemy(beat.type, beat.mode ?? 'patrol', beat.params)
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
        case 'memory-beacon':
          this.placeCheckpoint(piece.x)
          break
        case 'beacon':
          this.placeBeacon(piece.x, 'beacon')
          break
        case 'exit-gate':
          this.placeBeacon(piece.x, piece.mode)
          break
        case 'enemy':
          this.context.addEnemySpawn(piece.spawn)
          break
      }
    }

    this.cursorX = layout.length
  }

  private buildChunk(type: ChunkType, startX: number): number {
    return buildSharedChunk(
      this.context,
      type,
      startX,
      this.definition.difficulty,
      (x, y) => this.addOrb(x, y),
    )
  }

  private addCoreReward(): void {
    const platformX = this.cursorX - 56
    this.addPlatform(platformX, GROUND_Y - 64, 2)
    this.placeCore(platformX + 16, GROUND_Y - 84)

    this.addOrb(platformX + 8, GROUND_Y - 40)
    this.addOrb(platformX + 24, GROUND_Y - 40)
  }

  private placeCore(x: number, y: number): void {
    this.context.spawnCore(x, y)
  }

  private buildCheckpoint(): void {
    const width = 6 * TILE
    this.addGround(this.cursorX, 6)
    this.placeCheckpoint(this.cursorX + width / 2)
    this.cursorX += width
  }

  private placeCheckpoint(x: number): void {
    const beacon = new MemoryBeacon(this.context.scene, x, GROUND_Y)
    this.context.memoryBeaconGroup.add(beacon)
    this.context.registerCreated(beacon)
  }

  private addEnemy(
    type: 'sweeper' | 'sentry',
    mode: 'patrol' | 'chase',
    params?: EnemySpawnParams,
  ): void {
    const x = this.cursorX - 72
    const y = type === 'sweeper' ? GROUND_Y - 6 : GROUND_Y - 58
    this.context.addEnemySpawn({ type, mode, x, y, ...params })
  }

  private buildFinish(type: FinishType): void {
    const width = 8 * TILE
    this.addGround(this.cursorX, 8)
    this.placeBeacon(this.cursorX + width / 2, type)
    if (type === 'chase') {
      this.context.addEnemySpawn({
        type: 'sentry',
        mode: 'chase',
        x: Math.max(-160, this.context.start.x - 230),
        y: GROUND_Y - 18,
      })
    }
    this.cursorX += width
  }

  private placeBeacon(x: number, mode: FinishType): void {
    const gate = new ExitGate(this.context.scene, x, mode, GROUND_Y)
    this.context.exitGate = gate
    this.context.registerCreated(gate)
  }

  private addGround(x: number, tiles: number): void {
    this.context.platformFactory.createGround(x, tiles, GROUND_Y)
  }

  private addPlatformSlices(x: number, y: number, tiles: number): void {
    this.context.platformFactory.createSlices(x, y, tiles)
  }

  private addPlatform(x: number, y: number, tiles: number): Phaser.Physics.Arcade.Image {
    return this.context.platformFactory.createPlatform(x, y, tiles)
  }

  private addWall(x: number, rise = 0): void {
    this.context.platformFactory.createWall(x, rise, GROUND_Y)
  }

  private addOrb(x: number, y: number): void {
    this.context.spawnOrb(x, y)
  }
}
