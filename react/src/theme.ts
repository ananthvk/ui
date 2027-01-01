import { defaults } from './system/defaults.js'
import { usedFamilies } from './system/fonts.js'
import { applyLook, lookParts, type LookPart } from './system/looks.js'
import { readDesign } from './system/read.js'
import { resetCSS } from './system/reset.js'
import { applyChanges } from './system/schema.js'
import { tokens } from './system/tokens.js'
import type { Design, LookId, Theme, ThemeColour } from './system/types.js'

export type { Design } from './system/types.js'
export type Look = 'drawn' | 'fullColour' | 'annotated' | 'quiet'
/** One look, or a different one for each part. */
export type LookChoice = Look | Partial<Record<LookPart, Look>>
type Some<T> = T extends readonly unknown[] ? T : T extends object ? { [K in keyof T]?: Some<T[K]> | undefined } : T

/** Any part of a design. Leave out what should stay as the look has it. */
export interface DesignOptions extends Some<Omit<Design, 'version' | 'colour' | 'fonts'>> {
  look?: LookChoice
  /** The one accent colour, as #rrggbb. Everything else is worked out from it and stays readable. */
  accent?: string
  /** Colour choices for both themes, or for one of them. */
  colour?: Some<ThemeColour> & { light?: Some<ThemeColour>; dark?: Some<ThemeColour> }
  /** Family names. A family that isn't in the package has to be loaded by the site. */
  fonts?: { display?: string; text?: string; article?: string; code?: string }
  /** A file saved on design.ananthvk.com with Project JSON. The other options change it further. */
  from?: unknown
}

const ids: Record<Look, LookId> = { drawn: 'drawn', fullColour: 'fullColour', annotated: 'annotated', quiet: 'earlier' }

/** The design for these options, and what couldn't be used because it isn't a setting or is out of range. */
export function readOptions(options: DesignOptions = {}): { design: Design; ignored: string[] } {
  const { from, look, accent, ...rest } = options
  const ignored: string[] = []
  // The pen drawings and the background belong to the design site, so they never come along.
  let design: Design = { ...(from ? readDesign(from) : defaults()), hand: false, backdrop: { style: 'plain', strength: 'normal' } }
  const parts = Object.keys(lookParts) as LookPart[]
  const wanted = typeof look === 'string' ? Object.fromEntries(parts.map((p) => [p, look])) : (look ?? {})
  for (const [part, name] of Object.entries(wanted)) {
    if (parts.includes(part as LookPart) && name && Object.hasOwn(ids, name)) design = applyLook(design, ids[name], [part as LookPart])
    else ignored.push(`look${typeof look === 'string' ? '' : `.${part}`}`)
  }
  const result = applyChanges(design, { ...rest, ...(accent === undefined ? {} : { colour: { seed: accent, ...rest.colour } }) })
  return { design: result.design, ignored: [...new Set([...ignored, ...result.ignored])] }
}

/** The design for these options. Anything it can't use is left out, and said in the console. */
export function createDesign(options: DesignOptions = {}): Design {
  const { design, ignored } = readOptions(options)
  if (ignored.length) console.warn(`@ananthvk/ui: these settings are not valid and were left out: ${ignored.join(', ')}`)
  return design
}

const px = (n: number) => `${n}px`
/** Choices that aren't a single value in the system, as values the parts can use. */
const choices = (d: Design): Record<string, string> => {
  const sheet = d.dialog.style === 'sheet'
  return {
    '--field-borders': d.field.style === 'under' ? `0 0 ${px(d.field.line)}` : px(d.field.line),
    '--sheet-place': sheet ? 'end' : 'center',
    '--sheet-edge': sheet ? '0px' : '20px',
    '--sheet-radius': sheet ? `${px(d.radiusPanel)} ${px(d.radiusPanel)} 0 0` : px(d.radiusPanel),
    '--toast-top': d.toast.place === 'top' ? '20px' : 'auto',
    '--toast-bottom': d.toast.place === 'top' ? 'auto' : '20px',
  }
}
// Text follows the size its reader set in the browser. Everything else stays in px.
const text = /^--(body|small|h[1-6]|article-size|code-size|button-size|game-title)$/
const rem = (v: string) => v.replaceAll('cqw', 'vw').replace(/([\d.]+)px/g, (_, n: string) => `${Number((Number(n) / 16).toFixed(4))}rem`)
const values = (d: Design, t: Theme): Record<string, string> => ({
  'color-scheme': t ? 'dark' : 'light',
  ...Object.fromEntries(Object.entries({ ...tokens(d, t), ...choices(d) }).map(([k, v]) => [k, text.test(k) ? rem(v as string) : (v as string)])),
})
const block = (selector: string, v: Record<string, string>) => `${selector} {\n${Object.entries(v).map(([k, x]) => `  ${k}: ${x};`).join('\n')}\n}`
const names = ['light', 'dark'] as const

/**
 * The design as CSS variables. data-theme="light" or "dark" on the element, or on anything inside it, picks the theme.
 * Without it the design's own start is used, and with start 'device' the setting of the device.
 */
export function themeCSS(design: Design, scope = ':root'): string {
  const shown: Theme[] = design.themes === 'both' ? [0, 1] : [design.themes === 'dark' ? 1 : 0]
  const first: Theme = shown.length === 1 ? shown[0]! : design.start === 'dark' ? 1 : 0
  const all = [values(design, 0), values(design, 1)] as const
  const own = (t: Theme) => (shown.length === 1 ? {} : Object.fromEntries(Object.entries(all[t]).filter(([k, v]) => all[t ? 0 : 1][k] !== v)))
  const out = [block(scope, all[first])]
  // A theme inside a theme has values of its own, so the outer one leaves it alone.
  const inside = (t: Theme) => `${scope}[data-theme="${names[t]}"], :where(${scope}) [data-theme="${names[t]}"]:not([data-design])`
  if (shown.length > 1) {
    if (design.start === 'device') out.push(`@media (prefers-color-scheme: dark) {\n${block(`${scope}:not([data-theme])`, own(1))}\n}`)
    for (const t of shown) out.push(block(inside(t), own(t)))
  }
  out.push(`@media (prefers-reduced-motion: reduce) {\n  ${scope} { --time-quick: 0ms; --time-move: 0ms; --game-ease: 0ms; }\n}`)
  return out.join('\n') + '\n'
}

/** The font files a design uses, as paths in this package. Import each one. */
export const fontFiles = (design: Design): string[] => usedFamilies(design).map((n) => `@ananthvk/ui/fonts/${n.toLowerCase().replaceAll(' ', '-')}.css`)
export { resetCSS }
