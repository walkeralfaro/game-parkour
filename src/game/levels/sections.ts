import type { LevelResult, SaveData } from '../save'
import type { LevelDefinition } from './types'

export type SectionTramo = 'A' | 'B' | 'C'

export interface SectionDefinition {
  id: number
  name: string
  shortLabel: string
  ringLabel: string
  theme: string
  available: boolean
}

export interface SectionLevelSlot {
  levelId: string
  slot: number
  tramo: SectionTramo
  label: string
  exists: boolean
}

export const SECTION_DEFINITIONS: readonly SectionDefinition[] = [
  {
    id: 1,
    name: 'Distrito Neón',
    shortLabel: 'SECCIÓN 1 · NEÓN',
    ringLabel: 'Anillo exterior',
    theme: 'Azoteas y carteles',
    available: true,
  },
  {
    id: 2,
    name: 'Azoteas Rotas',
    shortLabel: 'SECCIÓN 2 · ANTENAS',
    ringLabel: 'Anillo de antenas',
    theme: 'Antenas y viento',
    available: false,
  },
  {
    id: 3,
    name: 'Mercado Interno',
    shortLabel: 'SECCIÓN 3 · MERCADO',
    ringLabel: 'Anillo comercial',
    theme: 'Mercado y galerías',
    available: false,
  },
  {
    id: 4,
    name: 'Planta de Datos',
    shortLabel: 'SECCIÓN 4 · PLANTA',
    ringLabel: 'Anillo industrial',
    theme: 'Fábrica de datos',
    available: false,
  },
  {
    id: 5,
    name: 'Núcleo Spire',
    shortLabel: 'SECCIÓN 5 · SPIRE',
    ringLabel: 'Núcleo',
    theme: 'Torre Spire',
    available: false,
  },
]

export function getSectionDefinition(id: number): SectionDefinition | undefined {
  return SECTION_DEFINITIONS.find((section) => section.id === id)
}

export type SectionSlotStatusKind = 'coming-soon' | 'locked' | 'available' | 'completed'

export interface SectionSlotStatus {
  kind: SectionSlotStatusKind
  level?: LevelDefinition
  result?: LevelResult
  complete100: boolean
}

export interface SectionProgress {
  completed: number
  existingTotal: number
  cores: number
  respect: number
}

export function getSectionSlotStatus(
  slot: SectionLevelSlot,
  levels: readonly LevelDefinition[],
  save: SaveData,
): SectionSlotStatus {
  if (!slot.exists) return { kind: 'coming-soon', complete100: false }

  const level = levels.find((candidate) => candidate.id === slot.levelId)
  if (!level) return { kind: 'coming-soon', complete100: false }

  const result = save.results[slot.levelId]
  const kind: SectionSlotStatusKind = result
    ? 'completed'
    : save.unlocked.includes(slot.levelId)
      ? 'available'
      : 'locked'

  return {
    kind,
    level,
    result,
    complete100: result
      ? result.orbs === result.orbTotal && result.cores === result.coreTotal
      : false,
  }
}

export function isSlotLaunchable(status: SectionSlotStatus): boolean {
  return status.kind === 'available' || status.kind === 'completed'
}

export function getSectionProgress(
  slots: readonly SectionLevelSlot[],
  levels: readonly LevelDefinition[],
  save: SaveData,
): SectionProgress {
  let completed = 0
  let existingTotal = 0
  let cores = 0

  for (const slot of slots) {
    const status = getSectionSlotStatus(slot, levels, save)
    if (!slot.exists) continue
    existingTotal += 1
    if (status.kind === 'completed') completed += 1
    cores += status.result?.cores ?? 0
  }

  return { completed, existingTotal, cores, respect: cores }
}

export function buildSection1Slots(
  levels: readonly LevelDefinition[],
): SectionLevelSlot[] {
  return Array.from({ length: 12 }, (_, index) => {
    const slot = index + 1
    const levelId = `1-${slot}`
    const existing = levels.find((level) => level.id === levelId)

    return {
      levelId,
      slot,
      tramo: slot <= 4 ? 'A' : slot <= 8 ? 'B' : 'C',
      label: existing ? existing.name : 'PRÓXIMAMENTE',
      exists: existing !== undefined,
    }
  })
}
