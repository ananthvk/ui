// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import { applyLook } from './looks.js'
import type { Design, Spaces, ThemeColour } from './types.js'
import { scaleOf, scales, sizesFor } from './scales.js'

export { scales, sizesFor }

export const densities: { name: string; space: Spaces }[] = [
  { name: 'Compact', space: { gap: 12, row: 8, section: 28, gutter: 24, card: 16 } },
  { name: 'Balanced', space: { gap: 16, row: 12, section: 40, gutter: 40, card: 24 } },
  { name: 'Spacious', space: { gap: 24, row: 16, section: 56, gutter: 64, card: 32 } },
]
export const speeds = [
  { name: 'None', motion: { quick: 0, move: 0 } },
  { name: 'Quick', motion: { quick: 120, move: 200 } },
  { name: 'Gentle', motion: { quick: 200, move: 320 } },
]

/** What a kind of project starts with. Choosing one only fills in these values, and each can still be changed. */
export const kinds: Record<Design['kind'], { name: string; /** Which of the quiet scales. */ scale: number; density: number }> = {
  site: { name: 'Blog or docs', scale: 1, density: 1 },
  app: { name: 'App or dashboard', scale: 0, density: 0 },
  portfolio: { name: 'Portfolio', scale: 3, density: 2 },
  game: { name: 'Game', scale: 2, density: 1 },
}
export const kindValues = (kind: Design['kind'], d: Pick<Design, 'body' | 'sizes'>): Pick<Design, 'kind' | 'sizes' | 'space'> => ({
  kind,
  sizes: scaleOf(d)?.loud ? d.sizes : sizesFor(d.body, scales[kinds[kind].scale]!),
  space: { ...densities[kinds[kind].density]!.space },
})

const colour = (): ThemeColour => ({
  seed: '#70CFFF', harmony: 'neighboursOpposite', own: [], pick: 0, angle: null, fill: 'readable', status: 'calm', background: 'default', text: 'neutral', tone: 'grey', panel: 5, line: 16, dim: 65, over: {},
})

/** What the site opens with: its maker's own design, which is the Drawn look with their pen drawings and faint background. CHANGES.md explains each choice. It has no name, and a plain symbol stands in for the visitor's own mark. */
export const defaults = (): Design => ({ ...applyLook(earlier(), 'drawn'), layout: 'offset', hand: true, backdrop: { style: 'drawings', strength: 'faint' } })

/** What the site opened with up to version 1.1. Designs saved then are read on top of it, so they keep their look. */
export const earlier = (): Design => ({
  version: 7,
  name: '',
  kind: 'site',
  sizes: sizesFor(16, scales[1]!),
  space: { ...densities[1]!.space },
  mark: { svg: '', ink: 'text', symbol: 'quarter' },
  themes: 'both',
  start: 'dark',
  linked: true,
  colour: [colour(), colour()],
  accentOn: 'actions',
  accents: [],
  fonts: { display: { family: 'Plus Jakarta Sans', own: false }, text: { family: 'IBM Plex Sans', own: false }, article: { family: 'IBM Plex Sans', own: false }, code: { family: 'Commit Mono', own: false } },
  headingWeight: 600,
  headingWidth: 100,
  headingLeading: 1.3,
  headingTracking: -0.01,
  headingPhone: 1,
  body: 16,
  leading: 1.7,
  measure: 56,
  small: 14,
  article: { size: 16, leading: 1.7, width: 56 },
  codeSize: 15,
  codeLeading: 1.6,
  ligatures: false,
  syntax: 'accent',
  unit: 4,
  layout: 'even',
  radius: 6,
  radiusPanel: 6,
  radiusSmall: 4,
  surfaces: 'flat',
  ring: 2,
  ringGap: 3,
  ringColour: 'accent',
  divider: 1,
  button: { base: 2, height: 44, padding: 20, text: 15, weight: 500, off: 'fill' },
  field: { style: 'set', line: 1, height: 48, padding: 14 },
  nav: 'bar',
  dialog: { style: 'sheet', width: 420 },
  toast: { place: 'bar', seconds: 6 },
  table: 'rows',
  chart: { fill: 'auto', strength: 18, line: 2.5, colour: 'accent', bars: 'solid', way: 'across', end: false },
  loading: { style: 'shapes', delay: 300 },
  empty: 'drawing',
  icon: { style: 'line', size: 22, stroke: 1.75 },
  art: { style: 'outline', stroke: 5, width: 820 },
  hand: false,
  backdrop: { style: 'plain', strength: 'normal' },
  motion: { quick: 120, move: 200 },
  game: { opening: true, ease: 1600, title: 72, button: 60, radius: 12, base: 5, board: 'squares' },
  notes: {},
})
