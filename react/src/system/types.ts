// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import type { Hex } from './color.js'

/** 0 is light and 1 is dark, everywhere. */
export type Theme = 0 | 1
export type PerTheme<T> = [light: T, dark: T]

export const overrideNames = {
  background: 'Background',
  heading: 'Headings',
  ink: 'Body text',
  muted: 'Quiet text',
  accent: 'Accent',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
} as const
export type OverrideKey = keyof typeof overrideNames

export interface ThemeColour {
  /** The colour everything starts from. */
  seed: Hex
  harmony: HarmonyId
  /** Related colours picked by hand, used when harmony is 'own'. */
  own: Hex[]
  /** Which colour of the relationship is the accent. 0 is the start colour itself. */
  pick: number
  /** A hand set angle from the start colour. It replaces harmony and pick. */
  angle: number | null
  /** Main buttons: the accent, its bright version, or the text colour. */
  fill: 'readable' | 'vivid' | 'ink'
  status: 'calm' | 'strong'
  /** 'deep' is a dark page in a deep shade of the accent. On a light page it means the same as 'default'. */
  background: 'default' | 'tint' | 'deep' | Hex
  /** 'accent' is a near black shade of the accent on light pages and cream on dark ones. */
  text: 'neutral' | 'accent'
  /** What panels and dividers are made of on a light page. */
  tone: 'grey' | 'warm' | 'accent'
  /** Percentages of the text colour. */
  panel: number
  line: number
  /** How much the page behind a dialog darkens, in percent. */
  dim: number
  /** Exact colours that replace the worked out ones. */
  over: Partial<Record<OverrideKey, Hex>>
}

/** What another accent can take over. Buttons, switches and the focus line always keep the first. */
export const jobs = { links: 'Links', current: 'The current page', charts: 'Charts', drawings: 'Drawings and notes', areas: 'Whole areas' } as const
export type JobId = keyof typeof jobs
/** An accent besides the first, for both themes, and the jobs it has. Without a job it is only there as variables. */
export interface MoreAccent { colour: Hex; for: JobId[] }

export type HarmonyId =
  | 'neighboursOpposite' | 'complement' | 'split' | 'triad' | 'square' | 'rectangle' | 'analogous' | 'wide' | 'close'
  | 'analogousOpposite' | 'aroundOpposite' | 'doubleSplit' | 'pentagon' | 'hexagon' | 'single' | 'own'

export type SymbolId = 'quarter' | 'rings' | 'steps' | 'petal' | 'gate' | 'pair'

export interface Spaces { gap: number; row: number; section: number; gutter: number; card: number }
export type Sizes = [number, number, number, number, number, number]
export type FontRole = 'display' | 'text' | 'article' | 'code'
export type LookId = 'drawn' | 'fullColour' | 'annotated' | 'earlier'

export const ruleIds = ['colour', 'type', 'mark', 'layout', 'controls', 'navigation', 'messages', 'data', 'waiting', 'drawing', 'games', 'avoid', 'extra'] as const
export type RuleId = (typeof ruleIds)[number]

export interface Design {
  version: 7
  name: string
  kind: 'site' | 'app' | 'portfolio' | 'game'
  /** An uploaded SVG, or one of the built in symbols while there is none. */
  mark: { svg: string; ink: 'text' | 'own'; symbol: SymbolId }

  themes: 'both' | 'dark' | 'light'
  start: 'dark' | 'light' | 'device'
  /** While linked, changing one theme's colour choices changes the other. */
  linked: boolean
  colour: PerTheme<ThemeColour>
  /** What the accent is for: things to press and the current page, only things to press, whole areas, or notes that point at things. */
  accentOn: 'actions' | 'press' | 'fields' | 'notes'

  /** Up to two more accents. Most designs need none. */
  accents: MoreAccent[]

  fonts: Record<FontRole, { family: string; own: boolean }>
  headingWeight: number
  /** In percent, for fonts that have more than one width. */
  headingWidth: number
  headingLeading: number
  headingTracking: number
  /** How much of the difference between sizes is left on a phone. 1 keeps every size. */
  headingPhone: number
  body: number
  leading: number
  measure: number
  small: number
  sizes: Sizes
  /** Long text, such as a blog post. */
  article: { size: number; leading: number; width: number }
  codeSize: number
  codeLeading: number
  ligatures: boolean
  /** Colours in code: from the accent's neighbours and opposite, the accent alone, or none. */
  syntax: 'related' | 'accent' | 'plain'

  unit: number
  space: Spaces
  /** Where things stand on a page: in equal columns, or off centre, with one part much bigger than the rest. */
  layout: 'offset' | 'even'

  radius: number
  radiusPanel: number
  radiusSmall: number
  surfaces: 'flat' | 'border' | 'shadow'
  ring: number
  ringGap: number
  /** mixed is halfway between the accent and the text colour. */
  ringColour: 'accent' | 'mixed' | 'text'
  /** Thickness of the lines between things. */
  divider: number

  button: { base: number; height: number; padding: number; text: number; weight: number; off: 'fill' | 'line' }
  field: { style: 'outline' | 'set' | 'soft' | 'under'; line: number; height: number; padding: number }

  nav: 'bar' | 'top' | 'none'
  dialog: { style: 'sheet' | 'box'; width: number }
  toast: { place: 'bar' | 'top' | 'inline'; seconds: number }

  table: 'rows' | 'scroll' | 'labels'
  chart: { fill: 'auto' | 'always' | 'never'; strength: number; line: number; colour: 'accent' | 'text'; bars: 'outline' | 'solid'; way: 'up' | 'across'; end: boolean }
  loading: { style: 'shapes' | 'bar' | 'ring'; delay: number }
  empty: 'dotted' | 'drawing' | 'words' | 'example'

  icon: { /** Phosphor in a weight that follows the job, or one plain line. */ style: 'phosphor' | 'line'; size: number; /** Only for the plain line. */ stroke: number }
  /** width is the widest a page's main drawing gets, in px. */
  art: { style: 'outline' | 'filled'; stroke: number; width: number }
  /** The drawings as their maker drew them with a pen, as flat pictures, instead of the plain shapes. */
  hand: boolean
  /** What lies faintly behind a page. Words on it sit on the page colour. */
  backdrop: { style: 'plain' | 'drawings' | 'paper' | 'hatching'; strength: 'faint' | 'soft' | 'normal' | 'strong' }
  motion: { quick: number; move: number }

  game: { opening: boolean; ease: number; title: number; button: number; radius: number; base: number; board: 'lines' | 'squares' }

  /** Written rules someone has changed. Anything missing uses the standard words. */
  notes: Partial<Record<RuleId, string>>
}
