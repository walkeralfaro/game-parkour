export type ParallaxLayerGroup = 'far' | 'near' | 'rain'

export interface ParallaxLayerDefinition {
  id: string
  texture: string
  group: ParallaxLayerGroup
  parallaxX: number
  parallaxY: number
  depth: number
  alpha: number
  pulseAlpha?: { from: number; to: number; durationMs: number }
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
        id: 'near',
        texture: 'bg-near',
        group: 'near',
        parallaxX: 0.32,
        parallaxY: 0.12,
        depth: -10,
        alpha: 0.82,
      },
      {
        id: 'beacons-a',
        texture: 'bg-beacons-a',
        group: 'near',
        parallaxX: 0.32,
        parallaxY: 0.12,
        depth: -9,
        alpha: 0.15,
        pulseAlpha: { from: 0.15, to: 1, durationMs: 1800 },
      },
      {
        id: 'beacons-b',
        texture: 'bg-beacons-b',
        group: 'near',
        parallaxX: 0.32,
        parallaxY: 0.12,
        depth: -9,
        alpha: 1,
        pulseAlpha: { from: 1, to: 0.15, durationMs: 1800 },
      },
      {
        id: 'rain',
        texture: 'bg-rain',
        group: 'rain',
        parallaxX: 0.45,
        parallaxY: 0.2,
        depth: -5,
        alpha: 0.35,
        velocity: { x: 0.06, y: 0.28 },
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
