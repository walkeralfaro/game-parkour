import type { HintId, HintTrigger } from './levels/types'

export type ControlScheme = 'keyboard' | 'touch' | 'gamepad'

export interface HintCopy {
  title: string
  text: string
  color: string
}

export type HintIcon =
  | { kind: 'keycap'; label: string }
  | { kind: 'texture'; key: string; scale: number; repeat?: number }
  | { kind: 'combo'; parts: { icon: HintIcon; dx: number }[] }

export interface HintIconSet {
  keyboard: HintIcon
  touch: HintIcon
  gamepad: HintIcon
}

export function findActiveHint(hints: readonly HintTrigger[], x: number): HintTrigger | null {
  return hints.find((hint) => x >= hint.x && x < hint.x + hint.width) ?? null
}

export const HINT_COPY: Record<HintId, HintCopy> = {
  move: {
    title: 'MOVERSE',
    text: 'Corre y explora la azotea',
    color: '#7df9ff',
  },
  orb: {
    title: 'FRAGMENTOS',
    text: 'Recógelos para subir el rango',
    color: '#ffd479',
  },
  jump: {
    title: 'SALTAR',
    text: 'Pulsa salto para cruzar el hueco',
    color: '#7df9ff',
  },
  checkpoint: {
    title: 'CHECKPOINT',
    text: 'Actívalo para reaparecer aquí',
    color: '#ffd479',
  },
  doubleJump: {
    title: 'DOBLE SALTO',
    text: 'Vuelve a pulsar salto en el aire',
    color: '#7df9ff',
  },
  core: {
    title: 'NÚCLEO',
    text: 'Ruta opcional de maestría',
    color: '#b45cff',
  },
  wallJump: {
    title: 'SALTO DE PARED',
    text: 'Cruza, salta pegado y repite salto',
    color: '#b45cff',
  },
  goal: {
    title: 'BALIZA',
    text: 'Llega a la baliza para completar el nivel',
    color: '#7df9ff',
  },
}

const wallIcon: HintIcon = { kind: 'texture', key: 'wall', scale: 0.32 }

export const HINT_ICONS: Record<HintId, HintIconSet> = {
  move: {
    keyboard: { kind: 'keycap', label: 'A D' },
    touch: {
      kind: 'combo',
      parts: [
        { icon: { kind: 'texture', key: 'hint-left', scale: 1 }, dx: -10 },
        { icon: { kind: 'texture', key: 'hint-right', scale: 1 }, dx: 10 },
      ],
    },
    gamepad: { kind: 'keycap', label: 'D-PAD' },
  },
  orb: {
    keyboard: { kind: 'texture', key: 'orb', scale: 1.2 },
    touch: { kind: 'texture', key: 'orb', scale: 1.2 },
    gamepad: { kind: 'texture', key: 'orb', scale: 1.2 },
  },
  jump: {
    keyboard: { kind: 'keycap', label: 'ESPACIO' },
    touch: { kind: 'texture', key: 'hint-jump', scale: 0.9 },
    gamepad: { kind: 'keycap', label: 'A' },
  },
  checkpoint: {
    keyboard: { kind: 'texture', key: 'checkpoint', scale: 0.48 },
    touch: { kind: 'texture', key: 'checkpoint', scale: 0.48 },
    gamepad: { kind: 'texture', key: 'checkpoint', scale: 0.48 },
  },
  doubleJump: {
    keyboard: { kind: 'keycap', label: 'ESPACIO x2' },
    touch: { kind: 'texture', key: 'hint-jump', scale: 0.9, repeat: 2 },
    gamepad: { kind: 'keycap', label: 'A x2' },
  },
  core: {
    keyboard: { kind: 'texture', key: 'core', scale: 0.85 },
    touch: { kind: 'texture', key: 'core', scale: 0.85 },
    gamepad: { kind: 'texture', key: 'core', scale: 0.85 },
  },
  wallJump: {
    keyboard: {
      kind: 'combo',
      parts: [
        { icon: wallIcon, dx: -14 },
        { icon: { kind: 'keycap', label: 'ESPACIO' }, dx: 10 },
      ],
    },
    touch: {
      kind: 'combo',
      parts: [
        { icon: wallIcon, dx: -14 },
        { icon: { kind: 'texture', key: 'hint-jump', scale: 0.9 }, dx: 8 },
      ],
    },
    gamepad: {
      kind: 'combo',
      parts: [
        { icon: wallIcon, dx: -14 },
        { icon: { kind: 'keycap', label: 'A' }, dx: 8 },
      ],
    },
  },
  goal: {
    keyboard: { kind: 'texture', key: 'beacon', scale: 0.33 },
    touch: { kind: 'texture', key: 'beacon', scale: 0.33 },
    gamepad: { kind: 'texture', key: 'beacon', scale: 0.33 },
  },
}
