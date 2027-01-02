// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import { densities, earlier } from './defaults.js'
import { scales, sizesFor } from './scales.js'
import type { Design, LookId, ThemeColour } from './types.js'

// A look fills in many settings at once. Every one of them can still be changed, and the three parts can come from different looks.
export const lookParts = { colour: 'Colour', lettering: 'Lettering', shape: 'Shapes and lines' } as const
export type LookPart = keyof typeof lookParts
type Shade = Pick<ThemeColour, 'fill' | 'status' | 'background' | 'text' | 'tone' | 'panel' | 'line'>
type Lettering = Pick<Design, 'headingWeight' | 'headingWidth' | 'headingLeading' | 'headingTracking' | 'headingPhone' | 'body' | 'leading' | 'measure' | 'small' | 'sizes' | 'article' | 'codeSize'> & { display: string; text: string; read: string }
type Shape = Pick<Design, 'space' | 'radius' | 'radiusPanel' | 'radiusSmall' | 'surfaces' | 'ring' | 'ringGap' | 'ringColour' | 'divider' | 'button' | 'field' | 'chart' | 'empty' | 'icon' | 'art' | 'game'>
interface Look { name: string; about: string; colour: () => { accentOn: Design['accentOn']; syntax: Design['syntax']; light: Shade; dark: Shade }; lettering: () => Lettering; shape: () => Shape }

const pair = (shared: Omit<Shade, 'background'>, light: string, dark: string) => ({ light: { ...shared, background: light }, dark: { ...shared, background: dark } })
const reading = { size: 19, leading: 1.6, width: 65 }

export const looks: Record<LookId, Look> = {
  drawn: {
    name: 'Drawn', about: 'The thick line of the drawings runs through the whole interface. A dark page is a deep shade of the accent, and only things you press are in the accent itself.',
    colour: () => ({ accentOn: 'press', syntax: 'related', ...pair({ fill: 'readable', status: 'strong', text: 'accent', tone: 'warm', panel: 10, line: 30 }, 'default', 'deep') }),
    lettering: () => ({ display: 'Gabarito', text: 'IBM Plex Sans', read: 'Source Serif 4', headingWeight: 600, headingWidth: 100, headingLeading: 1.04, headingTracking: -0.018, headingPhone: 0.55, body: 18, leading: 1.6, measure: 56, small: 15, sizes: sizesFor(18, scales[4]!), article: { ...reading }, codeSize: 15 }),
    shape: () => ({
      space: { gap: 20, row: 14, section: 64, gutter: 56, card: 22 }, radius: 13, radiusPanel: 13, radiusSmall: 8, surfaces: 'flat', ring: 3, ringGap: 0, ringColour: 'mixed', divider: 3,
      button: { base: 5, height: 53, padding: 22, text: 16, weight: 600, off: 'line' }, field: { style: 'outline', line: 2, height: 52, padding: 15 },
      chart: { fill: 'never', strength: 18, line: 5, colour: 'text', bars: 'outline', way: 'up', end: true }, empty: 'drawing', icon: { style: 'phosphor', size: 22, stroke: 2.25 }, art: { style: 'outline', stroke: 7, width: 560 },
      game: { opening: true, ease: 1600, title: 104, button: 67, radius: 13, base: 5, board: 'lines' },
    }),
  },
  fullColour: {
    name: 'Full colour', about: 'Huge condensed headings on flat areas of the accent. The accent is the page itself, so buttons are in the solid text colour. Square corners.',
    colour: () => ({ accentOn: 'fields', syntax: 'related', ...pair({ fill: 'ink', status: 'strong', text: 'neutral', tone: 'warm', panel: 10, line: 100 }, 'default', '#1B1A1C') }),
    lettering: () => ({ display: 'Archivo', text: 'Archivo', read: 'Archivo', headingWeight: 800, headingWidth: 62, headingLeading: 0.9, headingTracking: -0.004, headingPhone: 0.62, body: 17, leading: 1.6, measure: 56, small: 15, sizes: sizesFor(17, scales[5]!), article: { size: 18, leading: 1.6, width: 64 }, codeSize: 15 }),
    shape: () => ({
      space: { gap: 20, row: 20, section: 64, gutter: 52, card: 24 }, radius: 0, radiusPanel: 0, radiusSmall: 0, surfaces: 'flat', ring: 4, ringGap: 3, ringColour: 'text', divider: 4,
      button: { base: 0, height: 56, padding: 26, text: 18, weight: 700, off: 'line' }, field: { style: 'under', line: 4, height: 56, padding: 15 },
      chart: { fill: 'always', strength: 100, line: 4, colour: 'accent', bars: 'solid', way: 'up', end: false }, empty: 'words', icon: { style: 'phosphor', size: 24, stroke: 3 }, art: { style: 'outline', stroke: 10, width: 680 },
      game: { opening: true, ease: 1600, title: 120, button: 64, radius: 0, base: 0, board: 'lines' },
    }),
  },
  annotated: {
    name: 'Annotated', about: 'Quiet pages with no colour and the sturdy lettering of old manuals. The accent is a pen that points at one thing and explains it.',
    colour: () => ({ accentOn: 'notes', syntax: 'plain', ...pair({ fill: 'ink', status: 'strong', text: 'neutral', tone: 'warm', panel: 8, line: 36 }, 'default', '#303032') }),
    lettering: () => ({ display: 'Besley', text: 'IBM Plex Sans', read: 'IBM Plex Sans', headingWeight: 600, headingWidth: 100, headingLeading: 1.12, headingTracking: -0.022, headingPhone: 0.5, body: 17, leading: 1.6, measure: 56, small: 15, sizes: sizesFor(17, scales[6]!), article: { size: 17, leading: 1.6, width: 56 }, codeSize: 15 }),
    shape: () => ({
      space: { gap: 20, row: 13, section: 56, gutter: 52, card: 20 }, radius: 4, radiusPanel: 4, radiusSmall: 3, surfaces: 'flat', ring: 3, ringGap: 3, ringColour: 'text', divider: 1,
      button: { base: 2, height: 50, padding: 22, text: 16, weight: 600, off: 'line' }, field: { style: 'outline', line: 1.5, height: 52, padding: 15 },
      chart: { fill: 'never', strength: 18, line: 2.5, colour: 'text', bars: 'solid', way: 'up', end: false }, empty: 'dotted', icon: { style: 'phosphor', size: 22, stroke: 1.75 }, art: { style: 'outline', stroke: 2.5, width: 620 },
      game: { opening: false, ease: 1600, title: 76, button: 52, radius: 4, base: 2, board: 'lines' },
    }),
  },
  earlier: {
    name: 'Quiet', about: 'The first look of this system: plain grotesque headings, thin lines, soft corners and a near black dark page.',
    colour: () => { const { fill, status, text, tone, panel, line } = earlier().colour[0]; return { accentOn: 'actions', syntax: 'accent', ...pair({ fill, status, text, tone, panel, line }, 'default', 'default') } },
    lettering: () => { const e = earlier(); return { display: e.fonts.display.family, text: e.fonts.text.family, read: e.fonts.article.family, headingWeight: e.headingWeight, headingWidth: e.headingWidth, headingLeading: e.headingLeading, headingTracking: e.headingTracking, headingPhone: e.headingPhone, body: e.body, leading: e.leading, measure: e.measure, small: e.small, sizes: e.sizes, article: e.article, codeSize: e.codeSize } },
    shape: () => { const e = earlier(); return { space: { ...densities[1]!.space }, radius: e.radius, radiusPanel: e.radiusPanel, radiusSmall: e.radiusSmall, surfaces: e.surfaces, ring: e.ring, ringGap: e.ringGap, ringColour: e.ringColour, divider: e.divider, button: e.button, field: e.field, chart: e.chart, empty: e.empty, icon: e.icon, art: e.art, game: e.game } },
  },
}
export const lookIds = Object.keys(looks) as LookId[]

/** Takes some or all parts of a look. The start colour, name, mark, themes and written rules stay as they are. */
export function applyLook(d: Design, id: LookId, parts: readonly LookPart[] = ['colour', 'lettering', 'shape']): Design {
  const look = looks[id]
  let next = d
  if (parts.includes('colour')) {
    const { accentOn, syntax, light, dark } = look.colour()
    // Exact colours belong to the look they were chosen on.
    next = { ...next, accentOn, syntax, colour: [{ ...next.colour[0], ...light, over: {} }, { ...next.colour[1], ...dark, over: {} }] }
  }
  if (parts.includes('lettering')) {
    const { display, text, read, ...rest } = look.lettering()
    const font = (family: string) => ({ family, own: false })
    next = { ...next, ...rest, fonts: { ...next.fonts, display: font(display), text: font(text), article: font(read) } }
  }
  if (parts.includes('shape')) next = { ...next, ...look.shape() }
  return next
}

const order = (v: unknown): unknown => (Array.isArray(v) ? v.map(order) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, order(x)])) : v)
/** Which look a part is exactly like. A project type changes only the spacing, so that doesn't count. */
export function lookOf(d: Design, parts: readonly LookPart[] = ['colour', 'lettering', 'shape']): LookId | null {
  const key = (x: Design) => JSON.stringify(order({ ...x, space: null }))
  const now = key(d)
  return lookIds.find((id) => key(applyLook(d, id, parts)) === now) ?? null
}
