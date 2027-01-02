// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import { densities, kindValues, kinds } from './defaults.js'
import { applyLook, findLook, looks, shownLooks } from './looks.js'
import { families, monoFamilies, family } from './fonts.js'
import { harmonies, mostOwn } from './harmony.js'
import { limits, mostAccents, readDesign } from './read.js'
import { symbols } from './svg.js'
import { jobs, overrideNames, ruleIds, type Design } from './types.js'

// Describes every setting, for LLMs and agents. A test checks it against the design itself.
export interface Setting {
  type?: 'object' | 'string' | 'number' | 'integer' | 'boolean' | 'array' | ('number' | 'null')[] | ('string' | 'null')[]
  description?: string
  enum?: readonly (string | number)[]
  minimum?: number
  maximum?: number
  pattern?: string
  maxLength?: number
  items?: Setting
  minItems?: number
  maxItems?: number
  properties?: Record<string, Setting>
  additionalProperties?: false
}
const hex = '^#[0-9a-fA-F]{6}$'
const size = (k: keyof typeof limits, description: string): Setting => ({ type: 'number', minimum: limits[k][0], maximum: limits[k][1], description })
const one = (options: readonly string[], description: string): Setting => ({ type: 'string', enum: options, description })
const group = (properties: Record<string, Setting>, description = ''): Setting => ({ type: 'object', ...(description && { description }), properties, additionalProperties: false })
const colour = (description: string): Setting => ({ type: 'string', pattern: hex, description })

const themeColour: Record<string, Setting> = {
  seed: colour('The colour everything starts from, as hex.'),
  harmony: one(Object.keys(harmonies), 'How the related colours sit around the OKLCH wheel from the start colour. "own" uses the list in own.'),
  own: { type: 'array', items: colour('A related colour.'), maxItems: mostOwn, description: 'Related colours picked by hand. Used when harmony is "own".' },
  pick: { type: 'integer', minimum: 0, maximum: mostOwn, description: 'Which of the related colours is the one accent. 0 is the start colour itself.' },
  angle: { type: ['number', 'null'], minimum: -180, maximum: 180, description: 'An exact angle from the start colour for the accent. It replaces harmony and pick. null turns it off.' },
  fill: one(['readable', 'vivid', 'ink'], 'Main buttons use the accent, always its bright version, or the solid text colour.'),
  status: one(['calm', 'strong'], 'How strong success, warning and error look.'),
  background: { type: 'string', description: '"default" is cream in light and near black in dark, "tint" has a hint of the accent, "deep" is a deep shade of the accent in dark and cream in light. Or a hex colour, set for one theme.' },
  text: one(['neutral', 'accent'], 'Text in neutral colours, or a near black shade of the accent in light and cream in dark.'),
  tone: one(['grey', 'warm', 'accent'], 'What panels, code blocks and dividers are mixed from in light: the text colour, a warm neutral, or the accent.'),
  panel: size('panel', 'Panel strength in percent.'),
  line: size('line', 'Divider strength in percent.'),
  dim: size('dim', 'How dark the page behind a dialog gets, in percent.'),
  over: group(Object.fromEntries(Object.entries(overrideNames).map(([k, n]) => [k, { type: ['string', 'null'], pattern: hex, description: `Exact colour for ${n.toLowerCase()}. null goes back to the worked out colour.` } as Setting])), 'Exact colours that replace the worked out ones. Used as they are, so check the contrast.'),
}
const font = (names: readonly string[], what: string): Setting => ({ type: 'string', description: `Font for ${what}. Included: ${names.join(', ')}. Any other name works if the project loads that font.` })

/** Not stored in a design. It fills in many settings at once. */
export const lookSetting: Setting = one(shownLooks.map((k) => looks[k].key), `Fills in colour, lettering and shape settings at once, before anything else in the same change. ${shownLooks.map((k) => `${looks[k].key} is ${looks[k].name}`).join(', ')}.`)

export const settings: Setting = group({
  name: { type: 'string', maxLength: 60, description: 'Name used in the exports.' },
  kind: one(Object.keys(kinds), `What it is for: ${Object.entries(kinds).map(([k, v]) => `${k} is ${v.name.toLowerCase()}`).join(', ')}. Setting it also fills in space, and heading sizes unless the look has its own.`),
  mark: group({ svg: { type: 'string', description: 'SVG source of the mark. It is cleaned first. Empty uses the symbol.' }, ink: one(['text', 'own'], 'Colour the mark like headings, or keep its own colours.'), symbol: one(Object.keys(symbols), 'Stand in symbol.') }),
  themes: one(['both', 'dark', 'light'], 'Which themes the design has.'),
  start: one(['dark', 'light', 'device'], 'Which theme opens first.'),
  linked: { type: 'boolean', description: 'Both themes share their colour choices.' },
  accentOn: one(['actions', 'press', 'fields', 'notes'], 'What the accent is for: actions and the current page, only things you press, whole areas, or notes that point at things.'),
  accents: { type: 'array', maxItems: mostAccents, items: group({ colour: colour('The accent, as hex. It is made readable in both themes.'), for: { type: 'array', items: one(Object.keys(jobs), 'A job.'), description: 'The jobs it takes over from the first accent.' } }), description: `Up to ${mostAccents} more accents, as a list such as [{"colour": "#F09A5B", "for": ["charts"]}]. The jobs are ${Object.keys(jobs).join(', ')}, and each belongs to one accent. Main buttons keep the first. An empty list means one accent, which is enough for most designs.` },
  colour: group({ ...themeColour, light: group(themeColour, 'Values for the light theme only.'), dark: group(themeColour, 'Values for the dark theme only.') }, 'Values here go to both themes. Use light or dark inside it to change one.'),
  fonts: group({ display: font(families.map((f) => f.name), 'headings'), text: font(families.map((f) => f.name), 'the interface and short text'), article: font(families.map((f) => f.name), 'long articles'), code: font(monoFamilies.map((f) => f.name), 'code') }),
  headingWeight: size('headingWeight', 'Heading weight.'),
  headingWidth: size('headingWidth', 'Heading width in percent. Only fonts with several widths follow it, such as Archivo.'),
  headingPhone: size('headingPhone', 'How much of the difference between heading sizes is left on a phone. 1 keeps the sizes.'),
  headingLeading: size('headingLeading', 'Heading line height.'),
  headingTracking: size('headingTracking', 'Heading letter space in em.'),
  body: size('body', 'Body text in px.'),
  leading: size('leading', 'Body line height.'),
  measure: size('measure', 'Widest line of text in ch.'),
  small: size('small', 'Small text in px.'),
  sizes: { type: 'array', items: size('size', 'px'), minItems: 6, maxItems: 6, description: 'Heading sizes from h1 to h6 in px.' },
  article: group({ size: size('articleSize', 'px'), leading: size('articleLeading', 'Line height.'), width: size('articleWidth', 'Widest line in ch.') }, 'Long text, such as a blog post. Headings, interface and code keep their own fonts.'),
  codeSize: size('codeSize', 'Code in px.'),
  codeLeading: size('codeLeading', 'Code line height.'),
  ligatures: { type: 'boolean', description: 'Joined symbols in code.' },
  syntax: one(['related', 'accent', 'plain'], 'Colours in code: the neighbours and the opposite of the accent on the wheel, the accent for keywords only, or no colours.'),
  unit: size('unit', 'Base of the nine space steps in px.'),
  space: group({ gap: size('gap', 'Between elements in px.'), row: size('row', 'List rows in px.'), section: size('section', 'Between sections in px.'), gutter: size('gutter', 'Page edges in px.'), card: size('card', 'Inside panels in px.') }, `Presets: ${densities.map((d) => `${d.name} ${JSON.stringify(d.space)}`).join(', ')}.`),
  radius: size('radius', 'Corners of controls in px.'),
  radiusPanel: size('radiusPanel', 'Corners of panels in px.'),
  layout: one(['offset', 'even'], 'Where things stand on a page: off centre, with one part much bigger than the rest, or in equal columns.'),
  radiusSmall: size('radiusSmall', 'Corners of small parts in px.'),
  surfaces: one(['flat', 'border', 'shadow'], 'How panels look.'),
  ring: size('ring', 'Focus ring width in px.'),
  ringGap: size('ringGap', 'Focus ring gap in px.'),
  ringColour: one(['accent', 'mixed', 'text'], 'Focus ring colour. mixed is halfway between the other two.'),
  divider: size('divider', 'Thickness of dividers in px.'),
  button: group({ base: size('buttonBase', 'Flat bottom edge in px. 0 is a flat button.'), height: size('buttonHeight', 'px'), padding: size('buttonPadding', 'Side space in px.'), text: size('buttonText', 'Label in px.'), weight: size('buttonWeight', 'Label weight.'), off: one(['fill', 'line'], 'Buttons that can’t be used: a faint fill, or only a thin outline.') }),
  field: group({ style: one(['outline', 'set', 'soft', 'under'], 'A drawn outline, set in with a thin outline, a soft fill, or a fill with a line under it.'), line: size('fieldLine', 'Outline thickness in px.'), height: size('fieldHeight', 'px'), padding: size('fieldPadding', 'Side space in px.') }),
  nav: one(['bar', 'top', 'none'], 'App navigation: bottom bar with a sidebar on computers, text links at the top, or none.'),
  dialog: group({ style: one(['sheet', 'box'], 'Confirmations on phones: a sheet from the bottom, or a box. Computers always get a box.'), width: size('dialogWidth', 'Box width in px.') }),
  toast: group({ place: one(['bar', 'top', 'inline'], 'Short messages above the navigation, at the top, or in the page.'), seconds: size('toastSeconds', 'How long they stay.') }),
  table: one(['rows', 'scroll', 'labels'], 'Tables on phones: two line rows, sliding sideways, or labels and values.'),
  chart: group({ fill: one(['auto', 'always', 'never'], 'Fill under a line.'), strength: size('chartStrength', 'Fill strength in percent.'), line: size('chartLine', 'Line width in px.'), colour: one(['accent', 'text'], 'Colour of the first series.'), bars: one(['outline', 'solid'], 'Outlined bars with the current one solid, or all solid.'), way: one(['up', 'across'], 'Bars that stand up, or run across.'), end: { type: 'boolean', description: 'A dot on the latest point of a line.' } }),
  loading: group({ style: one(['shapes', 'bar', 'ring'], 'Grey shapes, a thin bar or a small ring.'), delay: size('loadingDelay', 'Milliseconds with nothing shown first.') }),
  empty: one(['dotted', 'drawing', 'words', 'example'], 'Empty screens: dotted outlines of what is missing, a drawing, words alone, or a faint example.'),
  icon: group({ style: one(['phosphor', 'line'], 'Phosphor icons, in Duotone, Fill or Bold by what the icon does, or plain line icons in one thickness.'), size: size('iconSize', 'px'), stroke: size('iconStroke', 'Thickness of the plain line in px.') }),
  art: group({ style: one(['outline', 'filled'], 'Drawings.'), stroke: size('artStroke', 'Line width.'), width: size('artWidth', 'Widest the main drawing of a page gets, in px. Other drawings get at most half.') }),
  hand: { type: 'boolean', description: 'Drawings as their maker drew them with a pen, used as flat pictures. They belong to the design the site opens with. Any change makes the design your own version, where this is always off and drawings, notes and lines under links are plain.' },
  backdrop: group({ style: one(['plain', 'drawings', 'paper', 'hatching'], 'What lies faintly behind a page: nothing, small drawings, paper grain, or patches of pen lines.'), strength: one(['faint', 'soft', 'normal', 'strong'], 'How clearly it shows.') }, 'Optional, for home pages, game starts and empty screens. Leave it plain for long articles and busy screens.'),
  motion: group({ quick: size('quick', 'Presses in ms.'), move: size('move', 'Things that move, in ms.') }),
  game: group({ opening: { type: 'boolean', description: 'The start screen is all accent colour until the first press.' }, ease: size('gameEase', 'Milliseconds from full colour to normal.'), title: size('gameTitle', 'px'), button: size('gameButton', 'Height in px.'), radius: size('gameRadius', 'px'), base: size('gameBase', 'px'), board: one(['lines', 'squares'], 'Example board: drawn lines, or filled squares.') }, 'The interface around a game.'),
  notes: group(Object.fromEntries(ruleIds.map((k) => [k, { type: ['string', 'null'], description: `Written rules about ${k}, one to a line. null goes back to the standard words.` } as Setting])), 'Rules that go into the guide and the LLM instructions.'),
})

/** One line for each setting, for llms.txt. */
export function settingLines(s: Setting = settings, path = ''): string[] {
  return Object.entries(s.properties ?? {}).filter(([k]) => !(path === 'colour.' && (k === 'light' || k === 'dark'))).flatMap(([k, v]) => {
    if (v.properties) return [...(v.description ? [`- \`${path}${k}\`: ${v.description}`] : []), ...settingLines(v, `${path}${k}.`)]
    const range = v.enum ? ` One of ${v.enum.join(', ')}.` : v.minimum !== undefined ? ` From ${v.minimum} to ${v.maximum}.` : v.type === 'boolean' ? ' true or false.' : ''
    return [`- \`${path}${k}\`: ${v.description}${range}`]
  })
}

type Raw = Record<string, unknown>
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v)
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const get = (o: unknown, path: string[]) => path.reduce<unknown>((x, k) => (x as Raw | undefined)?.[k], o)
const put = (o: unknown, path: string[], value: unknown): void => {
  const last = path[path.length - 1]!
  const at = get(o, path.slice(0, -1)) as Raw
  if (value === null && (path.includes('over') || path.includes('notes'))) delete at[last]
  else at[last] = value
}

export interface Change { design: Design; changed: string[]; ignored: string[] }
/** Applies part of a design. Each value is checked by itself, so one bad value never spoils the rest. */
export function applyChanges(from: Design, changes: unknown): Change {
  let design = from
  const changed: string[] = []
  const ignored: string[] = []
  const attempt = (name: string, paths: string[][], value: unknown, ok: (got: unknown) => boolean = (got) => same(got, value) || (value === null && got == null)) => {
    const next = structuredClone(design)
    for (const p of paths) put(next, p, value)
    const read = readDesign(next)
    if (paths.every((p) => ok(get(read, p)))) { design = read; changed.push(name) } else ignored.push(name)
  }
  if (!isObject(changes)) return { design, changed, ignored: ['(not an object)'] }
  const known = settings.properties!
  if (Object.hasOwn(changes, 'look')) {
    const id = findLook(changes.look)
    if (id) { design = applyLook(design, id); changed.push('look') } else ignored.push('look')
  }
  // A project type fills in sizes and spacing, so anything set by hand has to come after it.
  const order = (k: string) => (k === 'kind' ? 0 : k === 'themes' ? 1 : 2)
  for (const [k, v] of Object.entries(changes).sort(([a], [b]) => order(a) - order(b))) {
    if (k === 'version' || k === 'look') continue
    if (!Object.hasOwn(known, k)) { ignored.push(k); continue }
    if (k === 'kind') {
      if (typeof v === 'string' && Object.hasOwn(kinds, v)) { design = { ...design, ...kindValues(v as Design['kind'], design) }; changed.push(k) } else ignored.push(k)
    } else if (k === 'colour') {
      const blocks: [string, string[], unknown][] = Array.isArray(v) ? [['colour.light', ['0'], v[0]], ['colour.dark', ['1'], v[1]]] : isObject(v) ? [['colour', ['0', '1'], Object.fromEntries(Object.entries(v).filter(([n]) => n !== 'light' && n !== 'dark'))], ['colour.light', ['0'], v.light], ['colour.dark', ['1'], v.dark]] : []
      if (!blocks.length) ignored.push(k)
      for (const [name, themes, values] of blocks) {
        if (values === undefined) continue
        if (!isObject(values)) { ignored.push(name); continue }
        // What can be picked depends on the relationship, and that can depend on the hand picked list.
        const first = ['own', 'harmony']
        for (const [n, x] of Object.entries(values).sort(([a], [b]) => (first.indexOf(b) - first.indexOf(a)))) {
          if (n === 'over' && isObject(x)) for (const [o, c] of Object.entries(x)) Object.hasOwn(overrideNames, o) ? attempt(`${name}.over.${o}`, themes.map((t) => ['colour', t, 'over', o]), c) : ignored.push(`${name}.over.${o}`)
          else if (!Object.hasOwn(themeColour, n)) ignored.push(`${name}.${n}`)
          else attempt(`${name}.${n}`, themes.map((t) => ['colour', t, n]), x)
        }
      }
    } else if (k === 'fonts' && isObject(v)) {
      for (const [role, x] of Object.entries(v)) {
        const name = isObject(x) ? x.family : x
        if (!Object.hasOwn(known.fonts!.properties!, role) || typeof name !== 'string' || !name.trim()) { ignored.push(`fonts.${role}`); continue }
        const included = family(name)
        const own = !included || (role === 'code' && !monoFamilies.includes(included))
        attempt(`fonts.${role}`, [['fonts', role]], { family: name, own }, (got) => (got as { family: string }).family === name)
      }
    } else if (known[k]!.properties && isObject(v)) {
      for (const [n, x] of Object.entries(v)) {
        if (!Object.hasOwn(known[k]!.properties!, n)) ignored.push(`${k}.${n}`)
        else attempt(`${k}.${n}`, [[k, n]], x, k === 'mark' && n === 'svg' && x ? (got) => got !== '' : undefined)
      }
    } else if (k === 'accents') {
      // Written out in the order it is read, and without jobs it has none.
      attempt(k, [[k]], v, (got) => Array.isArray(v) && same(got, v.map((a) => (isObject(a) ? { colour: a.colour, for: a.for ?? [] } : a))))
    } else attempt(k, [[k]], v)
  }
  // Themes that no longer share their choices can't stay linked.
  const shared = ({ background: _b, over: _o, ...rest }: Design['colour'][0]) => rest
  if (design.linked && !same(shared(design.colour[0]), shared(design.colour[1]))) design = { ...design, linked: false }
  return { design, changed, ignored }
}
