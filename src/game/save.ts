export type Rank = 'S' | 'A' | 'B' | 'C'

export type PlayableCharacterId = 'runner' | 'astronaut'

export interface LevelResult {
  levelId: string
  timeMs: number
  orbs: number
  orbTotal: number
  cores: number
  coreTotal: number
  deaths: number
  maxChain: number
  rank: Rank
}

export interface SaveData {
  version: number
  unlocked: string[]
  results: Record<string, LevelResult>
  endlessRecord: number
  airDashUnlocked: boolean
  characterId: PlayableCharacterId
}

const SAVE_KEY = 'neon-parkour-save'
const LEGACY_RECORD_KEY = 'neon-parkour-record'
const DEFAULT_UNLOCKED = '1-1'

const RANK_VALUE: Record<Rank, number> = { C: 1, B: 2, A: 3, S: 4 }

function readLegacyRecord(): number {
  try {
    return Number(localStorage.getItem(LEGACY_RECORD_KEY) ?? 0) || 0
  } catch {
    return 0
  }
}

function writeSave(save: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save))
  } catch {
    // Sin almacenamiento: el progreso dura la sesión.
  }
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>
      return {
        version: 1,
        unlocked:
          Array.isArray(parsed.unlocked) && parsed.unlocked.length > 0
            ? parsed.unlocked
            : [DEFAULT_UNLOCKED],
        results:
          parsed.results && typeof parsed.results === 'object'
            ? parsed.results
            : {},
        endlessRecord:
          typeof parsed.endlessRecord === 'number'
            ? parsed.endlessRecord
            : readLegacyRecord(),
        airDashUnlocked: parsed.airDashUnlocked === true,
        characterId: parsed.characterId === 'astronaut' ? 'astronaut' : 'runner',
      }
    }
  } catch {
    // Datos corruptos: se genera un guardado limpio.
  }

  return {
    version: 1,
    unlocked: [DEFAULT_UNLOCKED],
    results: {},
    endlessRecord: readLegacyRecord(),
    airDashUnlocked: false,
    characterId: 'runner',
  }
}

function isBetterResult(next: LevelResult, previous: LevelResult): boolean {
  if (RANK_VALUE[next.rank] !== RANK_VALUE[previous.rank]) {
    return RANK_VALUE[next.rank] > RANK_VALUE[previous.rank]
  }
  if (next.timeMs !== previous.timeMs) return next.timeMs < previous.timeMs
  return next.orbs > previous.orbs
}

export function recordLevelResult(result: LevelResult, nextLevelId: string | null): SaveData {
  const save = loadSave()
  const previous = save.results[result.levelId]
  if (!previous || isBetterResult(result, previous)) {
    save.results[result.levelId] = result
  }

  if (!save.unlocked.includes(result.levelId)) {
    save.unlocked.push(result.levelId)
  }

  if (nextLevelId && !save.unlocked.includes(nextLevelId)) {
    save.unlocked.push(nextLevelId)
  }

  writeSave(save)
  return save
}

export function isLevelUnlocked(levelId: string): boolean {
  return loadSave().unlocked.includes(levelId)
}

export function getLevelResult(levelId: string): LevelResult | undefined {
  return loadSave().results[levelId]
}

export function setEndlessRecord(distance: number): void {
  const save = loadSave()
  if (distance <= save.endlessRecord) return
  save.endlessRecord = distance
  writeSave(save)
}

export function getEndlessRecord(): number {
  return loadSave().endlessRecord
}

export function hasAirDash(): boolean {
  return loadSave().airDashUnlocked
}

export function saveAirDashUnlocked(): void {
  const save = loadSave()
  if (save.airDashUnlocked) return
  save.airDashUnlocked = true
  writeSave(save)
}

export function getSelectedCharacterId(): PlayableCharacterId {
  return loadSave().characterId
}

export function setSelectedCharacterId(characterId: PlayableCharacterId): void {
  const save = loadSave()
  if (save.characterId === characterId) return
  save.characterId = characterId
  writeSave(save)
}
