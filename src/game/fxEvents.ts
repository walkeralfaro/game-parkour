export const FX_EVENT = {
  land: 'fx-land',
  jump: 'fx-jump',
  doubleJump: 'fx-doublejump',
  wallJump: 'fx-walljump',
  dash: 'fx-dash',
  jetpack: 'fx-jetpack',
  jetpackStart: 'fx-jetpack-start',
} as const

export type FxEventName = (typeof FX_EVENT)[keyof typeof FX_EVENT]

export interface FxPositionPayload {
  x: number
  y: number
}
