import { loadSave } from '../save'
import { DISTRICT1_LEVELS } from './district1'
import { buildSection1Slots, type SectionLevelSlot } from './sections'
import type { LevelDefinition } from './types'

export {
  buildSection1Slots,
  getSectionDefinition,
  getSectionProgress,
  getSectionSlotStatus,
  isSlotLaunchable,
  SECTION_DEFINITIONS,
  type SectionDefinition,
  type SectionLevelSlot,
  type SectionProgress,
  type SectionSlotStatus,
  type SectionSlotStatusKind,
  type SectionTramo,
} from './sections'

export const CAMPAIGN_LEVELS: readonly LevelDefinition[] = DISTRICT1_LEVELS

export function getSection1Slots(): SectionLevelSlot[] {
  return buildSection1Slots(CAMPAIGN_LEVELS)
}

export function getFirstLevelId(): string {
  return CAMPAIGN_LEVELS[0]?.id ?? '1-1'
}

export function getLevel(id: string): LevelDefinition {
  return CAMPAIGN_LEVELS.find((level) => level.id === id) ?? CAMPAIGN_LEVELS[0]
}

export function getNextLevelId(id: string): string | null {
  const index = CAMPAIGN_LEVELS.findIndex((level) => level.id === id)
  if (index < 0) return null
  return CAMPAIGN_LEVELS[index + 1]?.id ?? null
}

export function getContinueLevelId(): string {
  const save = loadSave()
  const pending = CAMPAIGN_LEVELS.find((level) => !save.results[level.id])
  return (pending ?? CAMPAIGN_LEVELS[CAMPAIGN_LEVELS.length - 1])?.id ?? getFirstLevelId()
}
