import type Phaser from 'phaser'
import type { HintId } from './levels/types'

export interface HudView {
  readonly mode: 'campaign' | 'endless'
  readonly levelId: string
  readonly levelName: string
  readonly districtName: string
  readonly distance: number
  readonly orbs: number
  readonly orbTotal: number
  readonly cores: number
  readonly coreTotal: number
  readonly signals: number
  readonly maxSignals: number
  readonly chain: number
  readonly timeMs: number
  readonly state: 'playing' | 'dead' | 'complete'
  readonly muted: boolean
  readonly paused: boolean
  readonly record: number
  readonly hint: HintId | null
  readonly hintX: number
  readonly hintY: number
  readonly specialMeter: number | null
  readonly testMode: boolean
}

export interface HudController {
  getHudView(): HudView
  getGameCamera(): Phaser.Cameras.Scene2D.Camera
  togglePause(): void
  toggleMute(): void
  toggleTestMenu(): void
  restartLevel(): void
  exitToMenu(): void
  setTouchLeft(value: boolean): void
  setTouchRight(value: boolean): void
  pressTouchJump(): void
  releaseTouchJump(): void
}
