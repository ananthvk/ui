import { defaults } from './system/defaults.js'
import { usedFamilies } from './system/fonts.js'
import { applyLook, findLook, lookParts, spacing as spaced, type LookPart, type Step } from './system/looks.js'
import { readDesign } from './system/read.js'
import { resetCSS } from './system/reset.js'
import { applyChanges } from './system/schema.js'
import { phoneGutter, tokens } from './system/tokens.js'
import type { Design, LookId, Theme, ThemeColour } from './system/types.js'

export type { Design } from './system/types.js'
/** Every look the design has, by the key it has there. `earlier` is the older name of `quiet` in saved files. */
export type Look = Exclude<LookId, 'earlier'> | 'quiet'
/** One look, or a different one for each part. */
export type LookChoice = Look | Partial<Record<LookPart, Look>>
type Some<T> = T extends readonly unknown[] ? T : T extends object ? { [K in keyof T]?: Some<T[K]> | undefined } : T

/** Any part of a design. Leave out what should stay as the look has it. */
export interface DesignOptions extends Some<Omit<Design, 'version' | 'colour' | 'fonts'>> {
  look?: LookChoice
  /** How much room things have: compact for dashboards, roomy for a portfolio. Without it, balanced. `space` sets each one. */
  spacing?: Step
  /** The accent colour, as #rrggbb. Everything else is worked out from it and stays readable. `accents` can add up to two more, each with its own jobs. */
  accent?: string
  /** Colour choices for both themes, or for one of them. */
  colour?: Some<ThemeColour> & { light?: Some<ThemeColour>; dark?: Some<ThemeColour> }
  /** Family names. A family that isn't in the package has to be loaded by the site. */
  fonts?: { display?: string; text?: string; article?: string; code?: string }
  /** A file saved on design.ananthvk.com with Project JSON. The other options change it further. */
  from?: unknown
}

/** The design for these options, and what couldn't be used because it isn't a setting or is out of range. */
export function readOptions(options: DesignOptions = {}): { design: Design; ignored: string[] } {
  const { from, look, spacing, accent, ...rest } = options
  const ignored: string[] = []
  // The pen drawings and the background belong to the design site, so they never come along.
  let design: Design = { ...(from ? readDesign(from) : defaults()), hand: false, backdrop: { style: 'plain', strength: 'normal' } }
  const parts = Object.keys(lookParts) as LookPart[]
  const wanted = typeof look === 'string' ? Object.fromEntries(parts.map((p) => [p, look])) : (look ?? {})
  for (const [part, name] of Object.entries(wanted)) {
    const id = findLook(name)
    if (parts.includes(part as LookPart) && id) design = applyLook(design, id, [part as LookPart])
    else ignored.push(`look${typeof look === 'string' ? '' : `.${part}`}`)
  }
  if (spacing && ['compact', 'balanced', 'roomy'].includes(spacing)) design = { ...design, space: spaced(design, spacing) }
  else if (spacing !== undefined) ignored.push('spacing')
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
const choices = (d: Design, v: Record<string, string>): Record<string, string> => {
  const sheet = d.dialog.style === 'sheet', drawn = d.chart.bars === 'outline', line = d.icon.style === 'line'
  const when = (yes: boolean, as = 'block') => (yes ? as : 'none')
  return {
    '--field-borders': d.field.style === 'under' ? `0 0 ${px(d.field.line)}` : px(d.field.line),
    '--sheet-place': sheet ? 'end' : 'center',
    '--sheet-edge': sheet ? '0px' : '20px',
    '--sheet-radius': sheet ? `${px(d.radiusPanel)} ${px(d.radiusPanel)} 0 0` : px(d.radiusPanel),
    '--toast-top': d.toast.place === 'top' ? '20px' : 'auto',
    '--toast-bottom': d.toast.place === 'top' ? 'auto' : '20px',
    '--icon-solid': when(!line, 'inline'),
    '--icon-line': when(line, 'inline'),
    '--loading-shapes': when(d.loading.style === 'shapes'),
    '--loading-bar': when(d.loading.style === 'bar'),
    '--loading-ring': when(d.loading.style === 'ring', 'flex'),
    '--trouble-art': when(d.empty !== 'words'),
    '--empty-dotted': when(d.empty === 'dotted'),
    '--empty-drawing': when(d.empty === 'drawing'),
    '--empty-example': when(d.empty === 'example'),
    '--art-fill': d.art.style === 'filled' ? v['--heading']! : 'none',
    '--chart-bar': drawn ? v['--bg']! : v['--chart-rest']!,
    '--chart-bar-line': drawn ? `clamp(2px, ${px(d.chart.line - 1)}, 6px)` : '0px',
    '--chart-base': drawn ? v['--chart']! : v['--chart-grid']!,
    '--chart-end': when(d.chart.end, 'inline'),
    // 'auto' fills only under one line that starts at zero. The chart knows that, and the stylesheet what to do with it.
    '--chart-area-one': when(d.chart.fill !== 'never', 'inline'),
    '--chart-area-any': when(d.chart.fill === 'always', 'inline'),
    // Where the line under the tabs is as dark as the mark on it, the mark is thicker.
    '--tab-mark': px(v['--line'] === v['--heading'] ? d.divider + 4 : Math.max(3, d.divider)),
    '--meter-height': drawn ? '24px' : '12px',
    '--meter-line': drawn ? `clamp(2px, ${px(d.chart.line - 1)}, 5px)` : '0px',
    '--meter-gap': drawn ? '3px' : '0px',
    '--meter-back': drawn ? 'transparent' : v['--surface-2']!,
  }
}
// Text follows the size its reader set in the browser. Everything else stays in px.
const text = /^--(body|small|h[1-6]|article-size|code-size|button-size|game-title)$/
const rem = (v: string, inside: boolean) => (inside ? v : v.replaceAll('cqw', 'vw')).replace(/([\d.]+)px/g, (_, n: string) => `${Number((Number(n) / 16).toFixed(4))}rem`)
const values = (d: Design, t: Theme, inside: boolean): Record<string, string> => ({
  'color-scheme': t ? 'dark' : 'light',
  ...Object.fromEntries(Object.entries({ ...tokens(d, t), ...choices(d, tokens(d, t) as Record<string, string>) }).map(([k, v]) => [k, text.test(k) ? rem(v as string, inside) : (v as string)])),
})
const block = (selector: string, v: Record<string, string>) => `${selector} {\n${Object.entries(v).map(([k, x]) => `  ${k}: ${x};`).join('\n')}\n}`
const names = ['light', 'dark'] as const

/**
 * The design as CSS variables. data-theme="light" or "dark" on the element, or on anything inside it, picks the theme.
 * Without it the design's own start is used, and with start 'device' the setting of the device.
 * inside is for a part of a page that stands for a whole screen: its large text follows the width of that part, which has to be a container.
 */
export function themeCSS(design: Design, scope = ':root', inside = false): string {
  const shown: Theme[] = design.themes === 'both' ? [0, 1] : [design.themes === 'dark' ? 1 : 0]
  const first: Theme = shown.length === 1 ? shown[0]! : design.start === 'dark' ? 1 : 0
  const all = [values(design, 0, inside), values(design, 1, inside)] as const
  const own = (t: Theme) => (shown.length === 1 ? {} : Object.fromEntries(Object.entries(all[t]).filter(([k, v]) => all[t ? 0 : 1][k] !== v)))
  const out = [block(scope, all[first])]
  // A theme inside a theme has values of its own, so the outer one leaves it alone.
  const within = (t: Theme) => `${scope}[data-theme="${names[t]}"], :where(${scope}) [data-theme="${names[t]}"]:not([data-design])`
  if (shown.length > 1) {
    if (design.start === 'device') out.push(`@media (prefers-color-scheme: dark) {\n${block(`${scope}:not([data-theme])`, own(1))}\n}`)
    for (const t of shown) out.push(block(within(t), own(t)))
  }
  const edge = `{ --gutter: ${phoneGutter(design)}; }`
  out.push(inside ? `@container av-inside (max-width: 719px) {\n  ${scope} > * ${edge}\n}` : `@media (max-width: 719px) {\n  ${scope} ${edge}\n}`)
  out.push(`@media (prefers-reduced-motion: reduce) {\n  ${scope} { --time-quick: 0ms; --time-move: 0ms; --game-ease: 0ms; }\n}`)
  return out.join('\n') + '\n'
}

/** Choices that change what a part is made of, so a stylesheet can't make them. A Theme passes them on by itself. Next to a theme file, they are given as props. */
export const propsFor = (d: Design): string[] => [
  ...(d.nav === 'bar' ? [] : [`<AppFrame nav="${d.nav}">`]), ...(d.table === 'rows' ? [] : [`<Table narrow="${d.table}">`]),
  ...(d.chart.way === 'up' ? [] : ['<BarChart way="across">']), ...(d.game.opening ? [] : ['<GameScreen opening={false}>']),
  ...(d.toast.place === 'inline' ? ['<Messages place="inline">'] : []),
]

/** The font files a design uses, as paths in this package. Import each one. */
export const fontFiles = (design: Design): string[] => usedFamilies(design).map((n) => `@ananthvk/ui/fonts/${n.toLowerCase().replaceAll(' ', '-')}.css`)
export { resetCSS }
