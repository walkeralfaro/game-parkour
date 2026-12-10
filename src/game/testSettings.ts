import type { BackgroundId } from './backgrounds'
import { DEFAULT_BACKGROUND_ID } from './backgrounds'
import { DEFAULT_GRAVITY_Y } from './gravity'
import type { ChunkType } from './levels/types'
import type { PlayableCharacterId } from './save'

export type TestCollectibles = 'both' | 'orbs' | 'cores' | 'none'
export type TestEnemies = 'both' | 'sweeper' | 'sentry' | 'none'
export type DisplayZoom = 'auto' | 2 | 3 | 4

export interface TestSettings {
  characterId: PlayableCharacterId
  backgroundId: BackgroundId
  collectibles: TestCollectibles
  enemies: TestEnemies
  chunkTypes: ChunkType[]
  seed: string
  gravityY: number
  displayZoom: DisplayZoom
}

export const TEST_SEEDS = ['test-lab', 'neon-001', 'athena', 'void-9'] as const

export const testSettings: TestSettings = {
  characterId: 'runner',
  backgroundId: DEFAULT_BACKGROUND_ID,
  collectibles: 'both',
  enemies: 'both',
  chunkTypes: ['flat', 'gap', 'stairs', 'pillars', 'wall', 'bridge'],
  seed: TEST_SEEDS[0],
  gravityY: DEFAULT_GRAVITY_Y,
  displayZoom: 'auto',
}
