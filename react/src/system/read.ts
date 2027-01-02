// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import { isHex } from './color.js'
import { defaults, densities, earlier, scales, sizesFor, speeds } from './defaults.js'
import { family, monoFamilies, safeFontName } from './fonts.js'
import { harmonies, mostOwn } from './harmony.js'
import { cleanSVG, symbols } from './svg.js'
import { jobs, overrideNames, ruleIds, type Design, type FontRole, type HarmonyId, type JobId, type MoreAccent, type OverrideKey, type SymbolId, type Theme, type ThemeColour } from './types.js'

type Raw = Record<string, unknown>
const object = (v: unknown): Raw => (v && typeof v === 'object' ? (v as Raw) : {})
const number = (v: unknown, lo: number, hi: number, or: number) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : or)
const oneOf = <T extends string>(v: unknown, options: readonly T[], or: T): T => (options.includes(v as T) ? (v as T) : or)

/** The range each number can take. The controls use the same ranges. */
export const limits = {
  panel: [0, 20], line: [0, 100], dim: [20, 90], divider: [1, 5],
  headingWeight: [400, 800], headingWidth: [62, 125], headingPhone: [0.3, 1], articleSize: [14, 26], articleLeading: [1.2, 2.2], articleWidth: [40, 100], headingLeading: [0.9, 1.8], headingTracking: [-0.08, 0.08], body: [12, 24], leading: [1.1, 2.2], measure: [30, 100], small: [10, 18],
  size: [8, 140], codeSize: [10, 22], codeLeading: [1, 2.2], unit: [2, 8],
  gap: [0, 60], row: [0, 40], section: [0, 140], gutter: [0, 140], card: [0, 60],
  radius: [0, 32], radiusPanel: [0, 48], radiusSmall: [0, 16], ring: [1, 4], ringGap: [0, 6],
  buttonBase: [0, 8], buttonHeight: [32, 72], buttonPadding: [8, 40], buttonText: [12, 20], buttonWeight: [400, 700], fieldLine: [1, 5],
  fieldHeight: [36, 64], fieldPadding: [8, 24], dialogWidth: [280, 640], toastSeconds: [2, 15],
  chartStrength: [5, 100], chartLine: [1, 8], loadingDelay: [0, 1000], iconSize: [16, 32], iconStroke: [1, 3], artStroke: [2, 12], artWidth: [240, 960],
  quick: [0, 600], move: [0, 1000],
  gameEase: [200, 5000], gameTitle: [32, 120], gameButton: [44, 88], gameRadius: [0, 32], gameBase: [0, 10],
} as const satisfies Record<string, readonly [number, number]>
type Limit = keyof typeof limits
const within = (v: unknown, k: Limit, or: number) => number(v, limits[k][0], limits[k][1], or)

function readColour(raw: unknown, or: ThemeColour): ThemeColour {
  const r = object(raw)
  const over = object(r.over)
  const own = (Array.isArray(r.own) ? r.own : []).filter(isHex).slice(0, mostOwn)
  const harmony = oneOf(r.harmony, Object.keys(harmonies) as HarmonyId[], or.harmony)
  return {
    seed: isHex(r.seed) ? r.seed : or.seed,
    harmony,
    own,
    pick: Number.isInteger(r.pick) ? number(r.pick, 0, harmony === 'own' ? own.length : harmonies[harmony].turns.length - 1, 0) : or.pick,
    angle: typeof r.angle === 'number' ? number(r.angle, -180, 180, 0) : null,
    fill: oneOf(r.fill, ['readable', 'vivid', 'ink'], or.fill),
    status: oneOf(r.status, ['calm', 'strong'], or.status),
    background: isHex(r.background) ? r.background : oneOf(r.background, ['default', 'tint', 'deep'], or.background as 'default'),
    text: oneOf(r.text, ['neutral', 'accent'], or.text),
    tone: oneOf(r.tone, ['grey', 'warm', 'accent'], or.tone),
    panel: within(r.panel, 'panel', or.panel),
    line: within(r.line, 'line', or.line),
    dim: within(r.dim, 'dim', or.dim),
    over: Object.fromEntries((Object.keys(overrideNames) as OverrideKey[]).filter((k) => isHex(over[k])).map((k) => [k, over[k]])),
  }
}

/** Before version 6 the pen drawings and the background were off, so a design that doesn't mention them stays without. */
const before6 = (r: Raw) => typeof r.version === 'number' && r.version < 6

/** How many accents there can be besides the first. More than three in all and none of them stands for anything. */
export const mostAccents = 2
/** Each job belongs to one accent, so the first that asks for it gets it. */
function readAccents(v: unknown): MoreAccent[] {
  const taken = new Set<unknown>()
  return (Array.isArray(v) ? v : []).map(object).filter((a) => isHex(a.colour)).slice(0, mostAccents).map((a) => ({
    colour: a.colour as string,
    for: (Array.isArray(a.for) ? a.for : []).filter((j): j is JobId => typeof j === 'string' && Object.hasOwn(jobs, j) && !taken.has(j) && !!taken.add(j)),
  }))
}

/** Before version 5 the width came from how the accent is used. */
const widthBefore = (accentOn: unknown) => (accentOn === 'fields' ? 680 : accentOn === 'notes' ? 620 : 820)

/** Takes only known values, of the right kind and inside their limits, from a saved or opened file. */
export function readDesign(input: unknown): Design {
  const r = object(input)
  if (r.design) return readDesign(r.design)
  if (r.project) return readDesign(r.project)
  if (r.version === 1) return fromVersion1(r)
  // Version 2 was saved before looks existed. What it doesn't say has to stay as it looked then.
  const old = r.version === 2
  const z = old ? earlier() : defaults()
  const mark = object(r.mark), colour = Array.isArray(r.colour) ? r.colour : [], fonts = object(r.fonts), space = object(r.space)
  const button = object(r.button), field = object(r.field), dialog = object(r.dialog), toast = object(r.toast), chart = object(r.chart)
  const loading = object(r.loading), icon = object(r.icon), art = object(r.art), backdrop = object(r.backdrop), motion = object(r.motion), game = object(r.game), notes = object(r.notes)
  const font = (k: FontRole) => {
    const f = object(fonts[k])
    if (typeof f.family !== 'string') return z.fonts[k]
    if (f.own === true) return { family: safeFontName(f.family), own: true }
    const known = family(f.family)
    return known && (k !== 'code' || monoFamilies.includes(known)) ? { family: known.name, own: false } : z.fonts[k]
  }
  const article = object(r.article)
  const text = { display: font('display'), text: font('text'), code: font('code') }
  const body = within(r.body, 'body', z.body)
  const sizes = Array.isArray(r.sizes) && r.sizes.length === 6 ? r.sizes : []
  return {
    version: 7,
    name: typeof r.name === 'string' ? r.name.slice(0, 60) : z.name,
    kind: oneOf(r.kind, ['site', 'app', 'portfolio', 'game'], z.kind),
    mark: { svg: cleanSVG(mark.svg), ink: oneOf(mark.ink, ['text', 'own'], z.mark.ink), symbol: oneOf(mark.symbol, Object.keys(symbols) as SymbolId[], z.mark.symbol) },
    themes: oneOf(r.themes, ['both', 'dark', 'light'], z.themes),
    start: oneOf(r.start, ['dark', 'light', 'device'], z.start),
    linked: r.linked !== false,
    colour: [readColour(colour[0], z.colour[0]), readColour(colour[1], z.colour[1])],
    accentOn: oneOf(r.accentOn, ['actions', 'press', 'fields', 'notes'], z.accentOn),
    accents: readAccents(r.accents),
    fonts: { ...text, article: old && !fonts.article ? { ...text.text } : font('article') },
    headingWeight: within(r.headingWeight, 'headingWeight', z.headingWeight),
    headingWidth: within(r.headingWidth, 'headingWidth', z.headingWidth),
    headingPhone: within(r.headingPhone, 'headingPhone', z.headingPhone),
    headingLeading: within(r.headingLeading, 'headingLeading', z.headingLeading),
    headingTracking: within(r.headingTracking, 'headingTracking', z.headingTracking),
    body,
    article: {
      size: within(article.size, 'articleSize', old ? Math.max(14, body) : z.article.size),
      leading: within(article.leading, 'articleLeading', old ? Math.max(1.2, within(r.leading, 'leading', z.leading)) : z.article.leading),
      width: within(article.width, 'articleWidth', old ? Math.max(40, within(r.measure, 'measure', z.measure)) : z.article.width),
    },
    leading: within(r.leading, 'leading', z.leading),
    measure: within(r.measure, 'measure', z.measure),
    small: within(r.small, 'small', z.small),
    sizes: z.sizes.map((v, i) => within(sizes[i], 'size', v)) as Design['sizes'],
    codeSize: within(r.codeSize, 'codeSize', z.codeSize),
    codeLeading: within(r.codeLeading, 'codeLeading', z.codeLeading),
    ligatures: r.ligatures === true,
    syntax: oneOf(r.syntax, ['related', 'accent', 'plain'], z.syntax),
    unit: within(r.unit, 'unit', z.unit),
    space: {
      gap: within(space.gap, 'gap', z.space.gap), row: within(space.row, 'row', z.space.row), section: within(space.section, 'section', z.space.section),
      gutter: within(space.gutter, 'gutter', z.space.gutter), card: within(space.card, 'card', z.space.card),
    },
    // Before 1.8 everything stood in equal columns, so a saved design that doesn't say keeps them.
    layout: oneOf(r.layout, ['offset', 'even'], typeof r.version === 'number' ? 'even' : z.layout),
    radius: within(r.radius, 'radius', z.radius),
    radiusPanel: within(r.radiusPanel, 'radiusPanel', z.radiusPanel),
    radiusSmall: within(r.radiusSmall, 'radiusSmall', z.radiusSmall),
    surfaces: oneOf(r.surfaces, ['flat', 'border', 'shadow'], z.surfaces),
    ring: within(r.ring, 'ring', z.ring),
    ringGap: within(r.ringGap, 'ringGap', z.ringGap),
    ringColour: oneOf(r.ringColour, ['accent', 'mixed', 'text'], z.ringColour),
    divider: within(r.divider, 'divider', z.divider),
    button: {
      base: within(button.base, 'buttonBase', z.button.base), height: within(button.height, 'buttonHeight', z.button.height), padding: within(button.padding, 'buttonPadding', z.button.padding),
      text: within(button.text, 'buttonText', z.button.text), weight: within(button.weight, 'buttonWeight', z.button.weight),
      off: oneOf(button.off, ['fill', 'line'], z.button.off),
    },
    field: { style: oneOf(field.style, ['outline', 'set', 'soft', 'under'], z.field.style), line: within(field.line, 'fieldLine', z.field.line), height: within(field.height, 'fieldHeight', z.field.height), padding: within(field.padding, 'fieldPadding', z.field.padding) },
    nav: oneOf(r.nav, ['bar', 'top', 'none'], z.nav),
    dialog: { style: oneOf(dialog.style, ['sheet', 'box'], z.dialog.style), width: within(dialog.width, 'dialogWidth', z.dialog.width) },
    toast: { place: oneOf(toast.place, ['bar', 'top', 'inline'], z.toast.place), seconds: within(toast.seconds, 'toastSeconds', z.toast.seconds) },
    table: oneOf(r.table, ['rows', 'scroll', 'labels'], z.table),
    chart: { fill: oneOf(chart.fill, ['auto', 'always', 'never'], z.chart.fill), strength: within(chart.strength, 'chartStrength', z.chart.strength), line: within(chart.line, 'chartLine', z.chart.line), colour: oneOf(chart.colour, ['accent', 'text'], z.chart.colour), bars: oneOf(chart.bars, ['outline', 'solid'], z.chart.bars), way: oneOf(chart.way, ['up', 'across'], z.chart.way), end: typeof chart.end === 'boolean' ? chart.end : z.chart.end },
    loading: { style: oneOf(loading.style, ['shapes', 'bar', 'ring'], z.loading.style), delay: within(loading.delay, 'loadingDelay', z.loading.delay) },
    empty: oneOf(r.empty, ['dotted', 'drawing', 'words', 'example'], z.empty),
    icon: { style: oneOf(icon.style, ['phosphor', 'line'], typeof r.version === 'number' ? 'line' : z.icon.style), size: within(icon.size, 'iconSize', z.icon.size), stroke: within(icon.stroke, 'iconStroke', z.icon.stroke) },
    art: { style: oneOf(art.style, ['outline', 'filled'], z.art.style), stroke: within(art.stroke, 'artStroke', z.art.stroke), width: within(art.width, 'artWidth', typeof r.version === 'number' && r.version < 5 ? widthBefore(r.accentOn) : z.art.width) },
    hand: typeof r.hand === 'boolean' ? r.hand : !before6(r) && z.hand,
    backdrop: { style: oneOf(backdrop.style, ['plain', 'drawings', 'paper', 'hatching'], before6(r) ? 'plain' : z.backdrop.style), strength: oneOf(backdrop.strength, ['faint', 'soft', 'normal', 'strong'], before6(r) ? 'normal' : z.backdrop.strength) },
    motion: { quick: within(motion.quick, 'quick', z.motion.quick), move: within(motion.move, 'move', z.motion.move) },
    game: {
      opening: game.opening !== false, ease: within(game.ease, 'gameEase', z.game.ease), title: within(game.title, 'gameTitle', z.game.title),
      button: within(game.button, 'gameButton', z.game.button), radius: within(game.radius, 'gameRadius', z.game.radius), base: within(game.base, 'gameBase', z.game.base), board: oneOf(game.board, ['lines', 'squares'], z.game.board),
    },
    notes: Object.fromEntries(ruleIds.filter((k) => typeof notes[k] === 'string').map((k) => [k, (notes[k] as string).slice(0, 4000)])),
  }
}

// Projects saved before version 1.0 used numbers for choices. This turns one into the current shape.
const oldFonts = ['IBM Plex Sans', 'Plus Jakarta Sans', 'IBM Plex Mono', 'JetBrains Mono', 'Iosevka', 'Commit Mono', 'Recursive Mono', 'Monaspace Neon', 'Source Code Pro', 'Fira Code', 'Figtree', 'Nunito', 'Archivo', 'Source Serif 4', 'Bitter', 'Pixelify Sans']
const oldRelations: HarmonyId[] = ['neighboursOpposite', 'close', 'aroundOpposite', 'triad', 'square']
const oldScales = [1, 2, 3, 0]
function fromVersion1(r: Raw): Design {
  const at = <T,>(list: readonly T[], v: unknown, or: T): T => (typeof v === 'number' ? (list[v] ?? or) : or)
  const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
  const z = earlier()
  const kind = at(['site', 'app', 'portfolio', 'game'] as const, r.kind, 'site')
  const k = typeof r.kind === 'number' ? r.kind : 0
  const own = object(r.own)
  const font = (role: FontRole, old: string) => {
    const typed = own[old]
    if (typeof typed === 'string' && typed) return { family: typed, own: true }
    return { family: at(oldFonts, old === 'f' ? r.f : r[old], z.fonts[role].family), own: false }
  }
  const body = typeof r.body === 'number' ? r.body : 16
  const radius = typeof r.r === 'number' ? r.r : 6
  const colour = ([0, 1] as Theme[]).map((t) => ({
    seed: r.seed,
    harmony: at(oldRelations, r.relation, 'neighboursOpposite'),
    pick: r.role,
    angle: r.turn,
    fill: at(['readable', 'vivid'], r.fillMode, 'readable'),
    status: at(['calm', 'strong'], r.statusMode, 'calm'),
    background: list(r.bgs)[t] ?? 'default',
    panel: r.panelTint,
    line: r.line,
    dim: r.dim,
    over: list(r.over)[t],
  }))
  return readDesign({
    version: 2,
    name: r.name,
    kind,
    mark: { svg: r.markSVG, ink: at(['text', 'own'], r.markInk, 'text') },
    themes: at(['both', 'dark', 'light'], r.themes, 'both'),
    start: at(['device', 'dark', 'light'], r.start, 'dark'),
    colour,
    fonts: { display: font('display', 'display'), text: font('text', 'f'), code: font('code', 'mono') },
    headingWeight: list(r.weights)[k],
    headingLeading: r.hl,
    headingTracking: r.tracking,
    body: r.body,
    leading: r.leading,
    measure: r.measure,
    small: r.small,
    sizes: r.sizes ?? sizesFor(body, scales[at(oldScales, list(r.scales)[k], 1)]!),
    codeSize: r.codeSize,
    codeLeading: r.codeLeading,
    ligatures: r.lig,
    unit: r.unit,
    space: r.space ?? at(densities, list(r.density)[k], densities[1]!).space,
    radius,
    radiusPanel: r.rPanel ?? radius,
    radiusSmall: r.rSmall ?? Math.min(4, radius),
    surfaces: at(['flat', 'border', 'shadow'], r.depth, 'flat'),
    ring: r.ring,
    ringGap: r.ringGap,
    button: { base: r.base, height: r.btnH, padding: r.btnPad, text: r.btnText, weight: r.btnWeight },
    field: { style: at(['set', 'soft'], r.field, 'set'), height: r.fieldH, padding: r.fieldPad },
    nav: 'bar',
    dialog: { style: at(['sheet', 'box'], r.dialog, 'sheet'), width: r.dialogW },
    icon: { size: r.iconSize, stroke: r.icon },
    art: { style: at(['outline', 'filled'], r.art, 'outline'), stroke: r.artStroke },
    motion: Array.isArray(r.times) ? { quick: r.times[0], move: r.times[1] } : at(speeds, r.motion, speeds[1]!).motion,
  })
}
