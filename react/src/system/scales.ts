// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import type { Design, Sizes } from './types.js'

/** Heading sizes as multiples of the body text, from h1 to h6. Loud scales belong to a look, so a project type leaves them alone. */
export interface Scale { name: string; steps: number[]; loud?: true }
const even = (name: string, ratio: number): Scale => ({ name, steps: [4, 3, 2, 1, 0, -1].map((n) => ratio ** n) })
const loud = (name: string, body: number, sizes: number[]): Scale => ({ name, steps: sizes.map((s) => s / body), loud: true })
export const scales: Scale[] = [
  even('Major second', 1.125),
  even('Minor third', 1.2),
  even('Major third', 1.25),
  even('Perfect fourth', 4 / 3),
  loud('Drawn', 18, [74, 38, 24, 18, 18, 15]),
  loud('Full colour', 17, [114, 58, 36, 24, 18, 15]),
  loud('Annotated', 17, [62, 32, 20, 18, 17, 15]),
]
export const sizesFor = (body: number, scale: Scale): Sizes => scale.steps.map((n) => Math.min(140, Math.max(14, Math.round(body * n)))) as Sizes
export const scaleOf = (d: Pick<Design, 'body' | 'sizes'>): Scale | undefined => scales.find((s) => sizesFor(d.body, s).every((v, i) => v === d.sizes[i]))
