import type { ChunkType } from '../game/levels/types'
import type { LevelBuildContext } from './LevelBuildContext'
import { GROUND_Y, TILE } from './PlatformFactory'

export type OrbPlacer = (x: number, y: number) => void

export function buildChunk(
  context: LevelBuildContext,
  type: ChunkType,
  startX: number,
  difficulty: number,
  placeOrb: OrbPlacer,
): number {
  switch (type) {
    case 'gap':
      return chunkGap(context, startX, difficulty, placeOrb)
    case 'stairs':
      return chunkStairs(context, startX, placeOrb)
    case 'pillars':
      return chunkPillars(context, startX, placeOrb)
    case 'wall':
      return chunkWall(context, startX, placeOrb)
    case 'bridge':
      return chunkBridge(context, startX, placeOrb)
    default:
      return chunkFlat(context, startX, placeOrb)
  }
}

function chunkFlat(context: LevelBuildContext, startX: number, placeOrb: OrbPlacer): number {
  const width = 8 * TILE
  context.platformFactory.createGround(startX, 8, GROUND_Y)

  if (context.rng.frac() < 0.7) {
    context.platformFactory.createPlatform(startX + 40, GROUND_Y - 56, 3)
    placeOrb(startX + 64, GROUND_Y - 72)
  }

  placeOrb(startX + 112, GROUND_Y - 20)
  return width
}

function chunkGap(
  context: LevelBuildContext,
  startX: number,
  difficulty: number,
  placeOrb: OrbPlacer,
): number {
  const left = 3
  const gap = 2 + Math.floor(difficulty * 3)
  const right = 4
  const width = (left + gap + right) * TILE

  context.platformFactory.createGround(startX, left, GROUND_Y)
  context.platformFactory.createGround(startX + (left + gap) * TILE, right, GROUND_Y)

  if (gap >= 3) {
    const stoneX = startX + (left + Math.floor(gap / 2)) * TILE
    context.platformFactory.createPlatform(stoneX, GROUND_Y - 52, 2)
    placeOrb(stoneX + 16, GROUND_Y - 70)
  } else {
    placeOrb(startX + (left + 1) * TILE, GROUND_Y - 44)
  }

  return width
}

function chunkStairs(context: LevelBuildContext, startX: number, placeOrb: OrbPlacer): number {
  const width = 13 * TILE
  context.platformFactory.createGround(startX, 13, GROUND_Y)

  for (let i = 0; i < 3; i += 1) {
    const x = startX + (3 + i * 3) * TILE
    const y = GROUND_Y - 34 - i * 30
    context.platformFactory.createPlatform(x, y, 3)
    placeOrb(x + 24, y - 16)
  }

  return width
}

function chunkPillars(context: LevelBuildContext, startX: number, placeOrb: OrbPlacer): number {
  const width = 13 * TILE
  context.platformFactory.createGround(startX, 13, GROUND_Y)

  const pillars = [
    { x: startX + 24, y: GROUND_Y - 42, tiles: 2 },
    { x: startX + 72, y: GROUND_Y - 74, tiles: 2 },
    { x: startX + 120, y: GROUND_Y - 42, tiles: 3 },
  ]

  for (const pillar of pillars) {
    context.platformFactory.createPlatform(pillar.x, pillar.y, pillar.tiles)
    placeOrb(pillar.x + pillar.tiles * 8, pillar.y - 18)
  }

  return width
}

function chunkWall(context: LevelBuildContext, startX: number, placeOrb: OrbPlacer): number {
  const width = 10 * TILE
  context.platformFactory.createGround(startX, 10, GROUND_Y)

  const wallX = startX + 64
  context.platformFactory.createWall(wallX, 0, GROUND_Y)
  placeOrb(wallX + 8, GROUND_Y - 72)
  context.platformFactory.createPlatform(startX + 108, GROUND_Y - 58, 2)
  placeOrb(startX + 124, GROUND_Y - 76)

  return width
}

function chunkBridge(context: LevelBuildContext, startX: number, placeOrb: OrbPlacer): number {
  const width = 16 * TILE
  const platformY = GROUND_Y - 30
  context.platformFactory.createGround(startX, 3, GROUND_Y)

  for (let i = 0; i < 3; i += 1) {
    const x = startX + (3 + i * 3) * TILE
    context.platformFactory.createPlatform(x, platformY, 2)
    placeOrb(x + 16, platformY - 20)
  }

  context.platformFactory.createGround(startX + 12 * TILE, 4, GROUND_Y)
  return width
}
