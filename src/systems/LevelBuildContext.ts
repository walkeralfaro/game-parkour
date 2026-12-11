import Phaser from 'phaser'
import type { EnemySpawn, HintTrigger, SpawnPoint } from '../game/levels/types'
import { Core } from '../objects/collectibles/Core'
import { Orb } from '../objects/collectibles/Orb'
import type { ExitGate } from '../objects/level/ExitGate'
import { PlatformFactory } from './PlatformFactory'

export interface LevelBuildContextOptions {
  start?: SpawnPoint
  trackCreatedObjects?: boolean
}

export class LevelBuildContext {
  readonly scene: Phaser.Scene
  readonly rng: Phaser.Math.RandomDataGenerator
  readonly platforms: Phaser.Physics.Arcade.StaticGroup
  readonly orbGroup: Phaser.GameObjects.Group
  readonly coreGroup: Phaser.GameObjects.Group
  readonly memoryBeaconGroup: Phaser.GameObjects.Group
  readonly enemyGroup: Phaser.GameObjects.Group
  readonly platformFactory: PlatformFactory
  readonly enemySpawns: EnemySpawn[] = []
  readonly start: SpawnPoint

  hints: HintTrigger[] = []
  exitGate: ExitGate | null = null
  orbTotal = 0
  coreTotal = 0

  private readonly trackCreatedObjects: boolean
  private readonly createdObjects: Phaser.GameObjects.GameObject[] = []

  constructor(scene: Phaser.Scene, seed: string | number, options: LevelBuildContextOptions = {}) {
    this.scene = scene
    this.rng = new Phaser.Math.RandomDataGenerator([String(seed)])
    this.platforms = scene.physics.add.staticGroup()
    this.orbGroup = scene.add.group()
    this.coreGroup = scene.add.group()
    this.memoryBeaconGroup = scene.add.group()
    this.enemyGroup = scene.add.group()
    this.platformFactory = new PlatformFactory(this.platforms, (object) =>
      this.registerCreated(object),
    )
    this.start = options.start ?? { x: 60, y: 222 }
    this.trackCreatedObjects = options.trackCreatedObjects ?? false
  }

  registerCreated(object: Phaser.GameObjects.GameObject): void {
    if (this.trackCreatedObjects) this.createdObjects.push(object)
  }

  createdObjectChunk(): Phaser.GameObjects.GameObject[] {
    return this.trackCreatedObjects ? [...this.createdObjects] : []
  }

  clearCreatedObjects(): void {
    this.createdObjects.length = 0
  }

  addEnemySpawn(spawn: EnemySpawn): void {
    this.enemySpawns.push(spawn)
  }

  noteOrbCreated(): void {
    this.orbTotal += 1
  }

  noteCoreCreated(): void {
    this.coreTotal += 1
  }

  spawnOrb(x: number, y: number, enabled = true): Orb | null {
    if (!enabled) return null

    const orb = new Orb(this.scene, x, y)
    this.orbGroup.add(orb)
    this.registerCreated(orb)
    this.noteOrbCreated()
    return orb
  }

  spawnCore(x: number, y: number, enabled = true): Core | null {
    if (!enabled) return null

    const core = new Core(this.scene, x, y)
    this.coreGroup.add(core)
    this.registerCreated(core)
    this.noteCoreCreated()
    return core
  }
}
