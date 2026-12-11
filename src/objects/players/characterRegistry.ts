import Phaser from 'phaser'
import type { PlayableCharacterId } from '../../game/save'
import { AstronautPlayer, registerAstronautAnimations } from './AstronautPlayer'
import { Player, registerRunnerAnimations } from './Player'

export interface CharacterDefinition {
  id: PlayableCharacterId
  displayName: string
  menuTexture: string
  create: (scene: Phaser.Scene, x: number, y: number) => Player
  registerAnimations: (anims: Phaser.Animations.AnimationManager) => void
}

export const CHARACTER_DEFINITIONS: Record<PlayableCharacterId, CharacterDefinition> = {
  runner: {
    id: 'runner',
    displayName: 'RUNNER',
    menuTexture: 'player-run-0',
    create: (scene, x, y) => new Player(scene, x, y),
    registerAnimations: registerRunnerAnimations,
  },
  astronaut: {
    id: 'astronaut',
    displayName: 'ASTRONAUTA',
    menuTexture: 'astro-run-0',
    create: (scene, x, y) => new AstronautPlayer(scene, x, y),
    registerAnimations: registerAstronautAnimations,
  },
}

export const PLAYABLE_CHARACTER_IDS = Object.keys(
  CHARACTER_DEFINITIONS,
) as PlayableCharacterId[]

export function getCharacterDefinition(id: PlayableCharacterId): CharacterDefinition {
  return CHARACTER_DEFINITIONS[id]
}

export function createCharacter(
  id: PlayableCharacterId,
  scene: Phaser.Scene,
  x: number,
  y: number,
): Player {
  return getCharacterDefinition(id).create(scene, x, y)
}

export function registerCharacterAnimations(
  anims: Phaser.Animations.AnimationManager,
): void {
  for (const id of PLAYABLE_CHARACTER_IDS) {
    getCharacterDefinition(id).registerAnimations(anims)
  }
}

export function nextCharacterId(id: PlayableCharacterId): PlayableCharacterId {
  const index = PLAYABLE_CHARACTER_IDS.indexOf(id)
  return PLAYABLE_CHARACTER_IDS[(index + 1) % PLAYABLE_CHARACTER_IDS.length] ?? 'runner'
}
