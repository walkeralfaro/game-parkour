import type { BackgroundId } from '../backgrounds'

export type ChunkType = 'flat' | 'gap' | 'stairs' | 'pillars' | 'wall' | 'bridge'

export type EnemyType = 'sweeper' | 'sentry'

export type EnemyMode = 'patrol' | 'chase'

export type FinishType = 'beacon' | 'chase'

export type HintId =
  | 'move'
  | 'orb'
  | 'jump'
  | 'checkpoint'
  | 'doubleJump'
  | 'core'
  | 'wallJump'
  | 'goal'

export interface HintTrigger {
  id: HintId
  x: number
  width: number
  anchorX: number
  anchorY: number
}

export interface FixedLayout {
  length: number
  pieces: FixedPiece[]
  hints: HintTrigger[]
}

export type FixedPiece =
  | { kind: 'ground'; x: number; tiles: number }
  | { kind: 'platform'; x: number; rise: number; tiles: number }
  | { kind: 'wall'; x: number; rise?: number }
  | { kind: 'orb'; x: number; y: number }
  | { kind: 'core'; x: number; y: number }
  | { kind: 'checkpoint'; x: number }
  | { kind: 'memory-beacon'; x: number }
  | { kind: 'beacon'; x: number }
  | { kind: 'exit-gate'; x: number; mode: FinishType }
  | { kind: 'enemy'; spawn: EnemySpawn }

export type Beat =
  | { kind: 'chunks'; chunks: ChunkType[]; core?: boolean }
  | { kind: 'filler'; count: number; pool: ChunkType[]; core?: boolean }
  | { kind: 'checkpoint' }
  | {
      kind: 'enemy'
      type: EnemyType
      mode?: EnemyMode
      params?: EnemySpawnParams
      chunksBefore?: ChunkType[]
    }
  | { kind: 'finish'; type: FinishType }

export interface LevelDefinition {
  id: string
  district: number
  districtName: string
  backgroundId: BackgroundId
  name: string
  tagline: string
  seed: number
  difficulty: number
  parTimeSec: number
  start?: SpawnPoint
  unlocksAirDash?: boolean
  beats?: Beat[]
  fixed?: FixedLayout
}

export interface EnemySpawnParams {
  speed?: number
  patrolRange?: number
  range?: number
}

export interface EnemySpawn extends EnemySpawnParams {
  type: EnemyType
  mode: EnemyMode
  x: number
  y: number
}

export interface SpawnPoint {
  x: number
  y: number
}

/** Contratos futuros; todavía no tienen runtime en esta feature. */
export interface HazardSpawn {
  kind: 'hazard'
  hazardId: string
  x: number
  y: number
}

export interface PowerupCacheSpawn {
  kind: 'powerup-cache'
  powerupId: string
  x: number
  y: number
}

export type DeferredLevelSpawn = HazardSpawn | PowerupCacheSpawn
