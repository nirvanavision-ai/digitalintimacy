/**
 * Every scene on the site is a point in the field shader's parameter
 * space. Nothing figurative, nothing filmed: silk, smoke, water-light,
 * embers — form and implication only.
 */

import { P, PARAM_COUNT } from './engine'

interface SceneSpec {
  stretch?: [number, number]
  flow?: [number, number]
  warp?: number
  ridge?: number
  bands?: number
  bandDir?: [number, number]
  contrast?: number
  colA?: [number, number, number]
  colB?: [number, number, number]
  colC?: [number, number, number]
  accent?: number
  grain?: number
  vignette?: number
  lightY?: number
  speed?: number
  seed?: number
}

const ROOM: [number, number, number] = [0.055, 0.048, 0.033]
const DUSK: [number, number, number] = [0.17, 0.16, 0.2]
const LUME: [number, number, number] = [0.596, 0.655, 1.0]
const GILT: [number, number, number] = [0.788, 0.663, 0.38]
const BONE: [number, number, number] = [0.93, 0.9, 0.84]

export function scene(spec: SceneSpec): Float32Array {
  const a = new Float32Array(PARAM_COUNT)
  const [sx, sy] = spec.stretch ?? [1.6, 1.0]
  const [fx, fy] = spec.flow ?? [0.004, -0.016]
  const [bx, by] = spec.bandDir ?? [1.2, 0.2]
  const colA = spec.colA ?? ROOM
  const colB = spec.colB ?? DUSK
  const colC = spec.colC ?? LUME
  a[P.stretchX] = sx; a[P.stretchY] = sy
  a[P.flowX] = fx; a[P.flowY] = fy
  a[P.warp] = spec.warp ?? 1.0
  a[P.ridge] = spec.ridge ?? 0.0
  a[P.bands] = spec.bands ?? 0.0
  a[P.bandDirX] = bx; a[P.bandDirY] = by
  a[P.contrast] = spec.contrast ?? 1.4
  a.set(colA, P.colA); a.set(colB, P.colB); a.set(colC, P.colC)
  a[P.accent] = spec.accent ?? 0.5
  a[P.grain] = spec.grain ?? 0.05
  a[P.vignette] = spec.vignette ?? 0.55
  a[P.lightY] = spec.lightY ?? 0.1
  a[P.speed] = spec.speed ?? 0.55
  a[P.seed] = spec.seed ?? 0
  return a
}

/** The threshold — slow silk, mostly shadow. */
export const GATE = scene({
  stretch: [2.1, 0.75], warp: 1.15, ridge: 0.1, bands: 0.26,
  bandDir: [1.35, 0.22], contrast: 1.4, accent: 0.5,
  vignette: 0.62, lightY: 0.18, speed: 0.45, seed: 3.7,
})

/** Front of house — the same silk, slightly lit. */
export const HERO = scene({
  stretch: [2.5, 0.7], warp: 1.0, ridge: 0.1, bands: 0.34,
  bandDir: [1.5, 0.2], contrast: 1.3, colB: [0.21, 0.2, 0.25],
  accent: 0.68, vignette: 0.5, lightY: 0.22, speed: 0.6, seed: 8.2,
})

/** The doors teaser section, deep and quiet. */
export const DOORS_TEASE = scene({
  stretch: [1.4, 1.2], warp: 1.5, contrast: 2.0,
  colB: [0.12, 0.12, 0.17], accent: 0.55, vignette: 0.8,
  speed: 0.4, seed: 12.5,
})

/** Episode films for “Low Light”. */
export const FILMS: Record<string, Float32Array> = {
  hem: scene({
    // silk close-up: tall folds, bone light through them
    stretch: [3.0, 0.62], warp: 0.85, ridge: 0.08, bands: 0.42,
    bandDir: [1.6, 0.14], contrast: 1.25, colB: [0.34, 0.31, 0.28],
    colC: [0.75, 0.76, 0.92], accent: 0.6, vignette: 0.42,
    lightY: 0.05, speed: 0.62, seed: 21.4,
  }),
  static: scene({
    // warm smoke, signal barely resolving
    stretch: [1.25, 1.25], warp: 1.9, ridge: 0, bands: 0.06,
    contrast: 1.65, colB: [0.26, 0.23, 0.2], colC: [0.8, 0.72, 0.6],
    accent: 0.3, grain: 0.085, vignette: 0.55, speed: 0.85, seed: 5.9,
  }),
  threshold: scene({
    // the choice: near-dark, one cold pulse
    stretch: [1.1, 1.4], warp: 0.8, contrast: 2.3, bands: 0,
    colB: [0.1, 0.1, 0.15], accent: 0.5, grain: 0.075,
    vignette: 0.88, lightY: 0.35, speed: 0.32, seed: 30.3,
  }),
  cotton: scene({
    // path A: the pale film — daylight through weave
    stretch: [2.2, 0.9], warp: 0.9, ridge: 0.05, bands: 0.3,
    bandDir: [1.2, 0.35], contrast: 1.08, colA: [0.66, 0.62, 0.55],
    colB: BONE, colC: [0.45, 0.5, 0.85], accent: 0.32,
    grain: 0.05, vignette: 0.3, lightY: 0.1, speed: 0.5, seed: 44.1,
  }),
  slowHours: scene({
    // path A, deeper: lamp-warmth, honeyed
    stretch: [1.5, 1.0], warp: 1.3, bands: 0.16, contrast: 1.5,
    colA: [0.1, 0.075, 0.05], colB: [0.4, 0.29, 0.16], colC: GILT,
    accent: 0.82, vignette: 0.6, lightY: -0.05, speed: 0.4, seed: 52.8,
  }),
  lightsOff: scene({
    // path B: ridge-light in the dark, glints only
    stretch: [1.7, 1.1], warp: 1.1, ridge: 0.92, contrast: 2.5,
    colA: [0.03, 0.03, 0.045], colB: [0.12, 0.12, 0.19], colC: LUME,
    accent: 0.85, grain: 0.06, vignette: 0.72, lightY: 0.0,
    speed: 0.5, seed: 61.2,
  }),
  breath: scene({
    // path B, deeper: blue smoke, tidal
    stretch: [1.2, 1.5], warp: 2.1, bands: 0.08, contrast: 1.5,
    colA: [0.04, 0.05, 0.11], colB: [0.15, 0.19, 0.4], colC: [0.62, 0.68, 1],
    accent: 0.5, vignette: 0.6, lightY: 0.15, speed: 0.55, seed: 70.6,
  }),
  unmarked: scene({
    // path C: embers behind a door nobody labelled
    stretch: [1.6, 1.3], flow: [0.002, 0.05], warp: 1.2, ridge: 0.7,
    contrast: 2.1, colA: [0.07, 0.045, 0.035], colB: [0.3, 0.17, 0.09],
    colC: [0.88, 0.72, 0.42], accent: 0.9, grain: 0.06,
    vignette: 0.7, lightY: -0.1, speed: 0.7, seed: 83.3,
  }),
  after: scene({
    // path C, deeper: first light, blue giving way to warmth
    stretch: [1.9, 0.8], warp: 1.25, bands: 0.2, bandDir: [0.4, 1.3],
    contrast: 1.3, colA: [0.06, 0.07, 0.13], colB: [0.36, 0.34, 0.38],
    colC: [0.86, 0.73, 0.55], accent: 0.66, vignette: 0.5,
    lightY: -0.25, speed: 0.35, seed: 90.9,
  }),
  end: scene({
    // house lights, gently up
    stretch: [1.8, 0.8], warp: 1.0, bands: 0.2, contrast: 1.35,
    colB: [0.2, 0.19, 0.22], colC: [0.7, 0.72, 0.9], accent: 0.5,
    vignette: 0.6, lightY: 0.1, speed: 0.4, seed: 99.5,
  }),
}

/** A locked node shows through a veil: same film, dimmed and hushed. */
export function veiled(base: Float32Array): Float32Array {
  const v = new Float32Array(base)
  for (let i = 0; i < 3; i++) {
    v[P.colB + i] = v[P.colA + i] + (v[P.colB + i] - v[P.colA + i]) * 0.45
    v[P.colC + i] *= 0.7
  }
  v[P.accent] *= 0.45
  v[P.vignette] = Math.min(1, v[P.vignette] + 0.25)
  v[P.grain] += 0.03
  v[P.speed] *= 0.5
  return v
}
