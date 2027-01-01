// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import type { Design, FontRole } from './types.js'

export interface FontFamily { name: string; /** Has narrow and wide forms, from 62 to 125 percent. */ widths?: true; generic: 'sans-serif' | 'serif' | 'monospace'; weights: number[]; source: string }
const sans = 'sans-serif' as const
const mono = 'monospace' as const
const serif = 'serif' as const
const google = 'Google Fonts'
const npm = (id: string) => `the @fontsource/${id} package`

/** Every family that comes inside the site. Any of them can be used for headings or text. */
export const families: FontFamily[] = [
  { name: 'Gabarito', generic: sans, weights: [400, 500, 600, 700, 800], source: google },
  { name: 'Plus Jakarta Sans', generic: sans, weights: [400, 500, 600, 700, 800], source: google },
  { name: 'IBM Plex Sans', generic: sans, weights: [400, 500, 600, 700], source: google },
  { name: 'Figtree', generic: sans, weights: [400, 500, 600, 700], source: google },
  { name: 'Nunito', generic: sans, weights: [400, 500, 600, 700], source: google },
  { name: 'Archivo', widths: true, generic: sans, weights: [400, 500, 600, 700, 800], source: 'Google Fonts, with its width axis' },
  { name: 'Source Serif 4', generic: serif, weights: [400, 500, 600, 700], source: google },
  { name: 'Newsreader', generic: serif, weights: [400, 500, 600, 700, 800], source: google },
  { name: 'Literata', generic: serif, weights: [400, 500, 600, 700, 800], source: google },
  { name: 'Besley', generic: serif, weights: [400, 500, 600, 700, 800], source: google },
  { name: 'Bitter', generic: serif, weights: [400, 500, 600, 700], source: google },
  { name: 'Pixelify Sans', generic: sans, weights: [400, 600], source: google },
  { name: 'Commit Mono', generic: mono, weights: [400], source: npm('commit-mono') },
  { name: 'IBM Plex Mono', generic: mono, weights: [400], source: google },
  { name: 'JetBrains Mono', generic: mono, weights: [400], source: google },
  { name: 'Iosevka', generic: mono, weights: [400], source: npm('iosevka') },
  { name: 'Recursive Mono', generic: mono, weights: [400], source: 'Google Fonts, as Recursive with its MONO axis at 1' },
  { name: 'Monaspace Neon', generic: mono, weights: [400], source: npm('monaspace-neon') },
  { name: 'Source Code Pro', generic: mono, weights: [400], source: google },
  { name: 'Fira Code', generic: mono, weights: [400], source: google },
]
export const family = (name: string): FontFamily | undefined => families.find((f) => f.name === name)
export const monoFamilies = families.filter((f) => f.generic === mono)
/** Sizes that make long text in each font look equally big. Anything else uses the body text size. */
export const articleFits: Record<string, { size: number; leading: number }> = {
  'Source Serif 4': { size: 19, leading: 1.6 }, Newsreader: { size: 20.5, leading: 1.55 }, Literata: { size: 18, leading: 1.65 }, 'IBM Plex Sans': { size: 17, leading: 1.7 },
}
/** A typed font name can only hold letters, numbers, spaces, _ and -. */
export const safeFontName = (s: string) => s.replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 60)

export function stack(d: Design, role: FontRole): string {
  const f = d.fonts[role]
  const fallback = role === 'code' ? 'monospace' : 'sans-serif'
  return f.own ? (f.family.trim() ? `'${f.family.trim()}', ${fallback}` : fallback) : `'${f.family}', ${family(f.family)?.generic ?? fallback}`
}
/** Family names the site carries that this design uses. */
export const usedFamilies = (d: Design): string[] => [...new Set((['display', 'text', 'article', 'code'] as const).filter((r) => !d.fonts[r].own).map((r) => d.fonts[r].family))]
export const headingWeights = (d: Design): number[] => (d.fonts.display.own ? [400, 500, 600, 700, 800] : (family(d.fonts.display.family)?.weights ?? [400, 600]))
