export type ParallaxLayerGroup = 'far' | 'near'

export interface ParallaxLayerDefinition {
  id: string
  texture: string
  group: ParallaxLayerGroup
  parallaxX: number
  parallaxY: number
  depth: number
  alpha: number
  pulseAlpha?: { from: number; to: number; durationMs: number; delayMs?: number }
  velocity?: { x: number; y: number }
}

export interface ParallaxBackgroundDefinition {
  id: string
  layers: readonly ParallaxLayerDefinition[]
}

export const BACKGROUND_DEFINITIONS = {
  'district1-night': {
    id: 'district1-night',
    layers: [
      {
        id: 'halo',
        texture: 'bg-halo',
        group: 'far',
        parallaxX: 0.12,
        parallaxY: 0.05,
        depth: -21,
        alpha: 0.25,
        pulseAlpha: { from: 0.25, to: 0.45, durationMs: 2400 },
      },
      {
        id: 'far',
        texture: 'bg-far',
        group: 'far',
        parallaxX: 0.12,
        parallaxY: 0.05,
        depth: -20,
        alpha: 1,
      },
      {
        id: 'stars-a',
        texture: 'bg-stars-a',
        group: 'far',
        parallaxX: 0.12,
        parallaxY: 0.05,
        depth: -19,
        alpha: 0.35,
        pulseAlpha: { from: 0.35, to: 0.9, durationMs: 1600 },
      },
      {
        id: 'stars-b',
        texture: 'bg-stars-b',
        group: 'far',
        parallaxX: 0.12,
        parallaxY: 0.05,
        depth: -19,
        alpha: 0.9,
        pulseAlpha: { from: 0.9, to: 0.35, durationMs: 1600 },
      },
      {
        id: 'clouds',
        texture: 'bg-clouds',
        group: 'far',
        parallaxX: 0.18,
        parallaxY: 0.07,
        depth: -18,
        alpha: 0.55,
        velocity: { x: 0.012, y: 0 },
      },
      {
        id: 'near',
        texture: 'bg-near',
        group: 'near',
        parallaxX: 0.32,
        parallaxY: 0.12,
        depth: -10,
        alpha: 0.82,
      },
      {
        id: 'windows-a',
        texture: 'bg-windows-a',
        group: 'near',
        parallaxX: 0.32,
        parallaxY: 0.12,
        depth: -9,
        alpha: 0.12,
        pulseAlpha: { from: 0.12, to: 0.95, durationMs: 2600 },
      },
      {
        id: 'windows-b',
        texture: 'bg-windows-b',
        group: 'near',
        parallaxX: 0.32,
        parallaxY: 0.12,
        depth: -9,
        alpha: 0.12,
        pulseAlpha: { from: 0.12, to: 0.95, durationMs: 2600, delayMs: 900 },
      },
      {
        id: 'windows-c',
        texture: 'bg-windows-c',
        group: 'near',
        parallaxX: 0.32,
        parallaxY: 0.12,
        depth: -9,
        alpha: 0.12,
        pulseAlpha: { from: 0.12, to: 0.95, durationMs: 2600, delayMs: 1800 },
      },
      {
        id: 'beacons',
        texture: 'bg-beacons',
        group: 'near',
        parallaxX: 0.32,
        parallaxY: 0.12,
        depth: -8,
        alpha: 0.12,
        pulseAlpha: { from: 0.12, to: 1, durationMs: 900 },
      },
    ],
  },
} satisfies Record<string, ParallaxBackgroundDefinition>

export type BackgroundId = keyof typeof BACKGROUND_DEFINITIONS

export type BackgroundPresentation = 'game' | 'menu' | 'select' | 'results'

const NEAR_LAYER_ALPHA: Record<BackgroundPresentation, number | null> = {
  game: null,
  menu: 0.8,
  select: 0.72,
  results: 0.66,
}

export const DEFAULT_BACKGROUND_ID: BackgroundId = 'district1-night'

export function getBackgroundDefinition(
  id: BackgroundId,
  presentation: BackgroundPresentation = 'game',
): ParallaxBackgroundDefinition {
  const definition = BACKGROUND_DEFINITIONS[id]
  const nearAlpha = NEAR_LAYER_ALPHA[presentation]
  if (nearAlpha === null) return definition

  return {
    ...definition,
    layers: definition.layers.map((layer) =>
      layer.id === 'near' ? { ...layer, alpha: nearAlpha } : layer,
    ),
  }
}
