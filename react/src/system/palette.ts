// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import { blend, fit, hueGap, lch, luminance, onColour, ratio, rgb, tooClose, wrap, type Hex } from './color.js'
import { chosenAccent, isStartColour } from './harmony.js'
import type { Design, PerTheme, Theme, ThemeColour } from './types.js'

/** The colours the whole system was drawn with, light first. */
export const home = {
  seed: '#70CFFF',
  background: ['#FAF6EF', '#0B0B11'],
  ink: ['#302D28', '#EAE6DF'],
  muted: ['#655F56', '#AAA8B0'],
  heading: ['#25231F', '#F5F5F5'],
} as const

/** A page background that is never so mid toned that text can't work on it. */
export function background(c: ThemeColour, t: Theme): Hex {
  if (c.background === 'default') return home.background[t]
  if (c.background === 'deep') {
    if (!t) return home.background[0]
    const a = chosenAccent(c)
    // Warm hues turn muddy sooner, so they get less.
    const most = 0.05 - 0.018 * Math.max(0, 1 - hueGap(a.hue, 65) / 50)
    return rgb(0.27, lch(a.pair[1])[1] < 0.035 ? 0 : most, a.hue)
  }
  if (c.background === 'tint') {
    const a = chosenAccent(c)
    return rgb(t ? 0.165 : 0.972, lch(a.pair[t])[1] < 0.035 ? 0 : t ? 0.022 : 0.012, a.hue)
  }
  const [l, k, h] = lch(c.background)
  if (t) return l > 0.32 ? rgb(0.32, Math.min(k, 0.06), h) : c.background
  return l < 0.9 ? rgb(0.9, Math.min(k, 0.05), h) : c.background
}

/** Neutrals were drawn for the default backgrounds. On another one they take its tint and follow its lightness. */
export function tint(hex: Hex, c: ThemeColour, t: Theme, move = true): Hex {
  const bg = background(c, t)
  if (bg === home.background[t]) return hex
  const to = lch(bg)
  const from = lch(home.background[t])
  const [l, k] = lch(hex)
  return rgb(Math.min(1, Math.max(0, l + (move ? to[0] - from[0] : 0))), Math.min(0.04, (k * to[1]) / from[1]), to[2])
}

/** What panels are mixed from. On a dark page it's the text, which already follows the page. */
export function panelInk(c: ThemeColour, t: Theme): Hex {
  const plain = tint(home.ink[t], c, t, false)
  if (t || c.tone === 'grey') return plain
  if (c.tone === 'warm') return tint('#8C6A1D', c, t, false)
  const a = chosenAccent(c)
  return rgb(0.5, Math.min(0.16, lch(a.pair[1])[1] * 1.3), a.hue)
}
/** What dividers are mixed from. Above half strength they turn into the text colour. */
export function line(c: ThemeColour, t: Theme, p: Palette): Hex {
  if (t || c.tone === 'grey' || c.line > 60) return blend(c.line > 60 ? p.heading : p.ink, p.background, c.line / 100)
  return blend(c.tone === 'warm' ? tint('#5D4516', c, t, false) : panelInk(c, t), p.background, c.line / 100)
}

/** A filled shape in this colour, moved only as far as the words on it need. */
function solid(hex: Hex, bg: Hex): Hex {
  const label = onColour(hex, bg)
  return ratio(hex, label) < 4.5 ? fit(hex, [label], 4.5, luminance(label) < 0.2) : hex
}

export interface Palette { background: Hex; surface: Hex; heading: Hex; ink: Hex; muted: Hex; accent: Hex; onAccent: Hex; fill: Hex; onFill: Hex; /** For screens and areas that are the accent itself. */ full: Hex; onFull: Hex }
export function palette(c: ThemeColour, t: Theme): Palette {
  const o = c.over
  const bg = o.background ?? background(c, t)
  const hue = chosenAccent(c).hue
  const grey = lch(chosenAccent(c).pair[t])[1] < 0.035
  const surface = blend(o.ink ?? panelInk(c, t), bg, c.panel / 100)
  const on = [bg, surface]
  const words = (k: 'ink' | 'muted' | 'heading'): Hex => {
    if (c.text === 'neutral') return tint(home[k][t], c, t, false)
    const k2 = grey ? 0 : 1
    if (k === 'muted') return rgb(t ? 0.8 : 0.45, k2 * (t ? 0.03 : 0.04), hue)
    return t ? '#F3ECDF' : rgb(0.27, k2 * 0.06, hue)
  }
  const text = (k: 'ink' | 'muted' | 'heading', target: number) => o[k] ?? fit(words(k), on, target, !!t)
  const accent = o.accent ?? fit(chosenAccent(c).pair[t], on, 4.6, !!t)
  let fill = accent
  if (c.fill === 'vivid' && !o.accent) {
    fill = solid(isStartColour(c) ? c.seed : chosenAccent(c).pair[1], bg)
  }
  // Solid buttons and areas of accent want the bright version, which carries dark words in both themes.
  const bright = o.accent ?? (isStartColour(c) ? c.seed : chosenAccent(c).pair[1])
  let full = fill
  if (c.fill === 'ink') {
    full = solid(bright, bg)
    fill = text('heading', 7)
  }
  return { background: bg, surface, heading: text('heading', 7), ink: text('ink', 7), muted: text('muted', 4.6), accent, onAccent: onColour(accent, bg), fill, onFill: onColour(fill, bg), full, onFull: onColour(full, bg) }
}

export interface AccentShades { /** For words, lines and marks. */ accent: Hex; onAccent: Hex; /** For filled shapes. */ full: Hex; onFull: Hex }
/** The accents besides the first, with the same contrast as the first. */
export function moreAccents(d: Design, t: Theme): AccentShades[] {
  if (!d.accents.length) return []
  const { background: bg, surface } = palette(d.colour[t], t)
  return d.accents.map(({ colour }) => {
    const accent = fit(colour, [bg, surface], 4.6, !!t), full = solid(colour, bg)
    return { accent, onAccent: onColour(accent, bg), full, onFull: onColour(full, bg) }
  })
}

/** Colours for code. Words and strings take the accent's neighbours and numbers its opposite, as strong as the accent, on a panel or the page. */
export function codeColours(d: Design, t: Theme): Record<'keyword' | 'string' | 'number' | 'name' | 'comment', Hex> {
  const p = palette(d.colour[t], t)
  const [l, c, h] = lch(p.accent)
  const plain = d.syntax === 'plain' || (d.syntax === 'related' && c < 0.035)
  const turned = (turn: number) => (plain || d.syntax === 'accent' ? p.ink : fit(rgb(l, Math.min(c, 0.12), h + turn), [p.background, p.surface], 4.6, !!t))
  return { keyword: d.syntax === 'accent' ? p.accent : turned(40), string: turned(-40), number: turned(180), name: p.heading, comment: p.muted }
}

// Status sits on the same wheel: equal 70 degree steps back from blue land on green, yellow and red.
// Each hue may slide a little inside its own range to stay clear of the accent.
export type StatusName = 'success' | 'warning' | 'error'
const ranges: Record<StatusName, [ideal: number, from: number, to: number]> = { success: [162.5, 142, 170], warning: [92.5, 80, 106], error: [22.5, 8, 34] }
const statusNames = ['success', 'warning', 'error'] as const
export interface StatusSet { colours: PerTheme<Record<StatusName, Hex>>; near: StatusName[] }

function statusHues(d: Design, themes: Theme[]): { hue: Record<StatusName, number>; near: StatusName[] } {
  const shades = themes.map((t) => {
    const c = d.colour[t]
    const p = palette(c, t)
    return { t, c, on: [p.background, p.surface], accents: [p.accent, ...(c.fill === 'ink' ? [] : [p.fill]), ...moreAccents(d, t).flatMap((a) => [a.accent, a.full])] }
  })
  const at = (h: number, s: (typeof shades)[number]) => fit(rgb(s.t ? 0.82 : 0.5, statusChroma(s.c, s.t), h), s.on, 4.6, !!s.t)
  const hue = {} as Record<StatusName, number>
  const near: StatusName[] = []
  for (const k of statusNames) {
    const [ideal, lo, hi] = ranges[k]
    const options = [ideal, ...Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)].sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal))
    const clear = options.find((h) => !shades.some((s) => s.accents.some((a) => tooClose(a, at(h, s)))))
    if (clear === undefined) {
      // As far away as its range allows, from every accent there is.
      const last = shades[shades.length - 1]!.accents, taken = (d.accents.length ? last : last.slice(0, 1)).map((a) => lch(a)[2])
      const room = (h: number) => Math.min(...taken.map((a) => hueGap(a, h)))
      hue[k] = d.accents.length ? options.reduce((a, b) => (room(b) > room(a) ? b : a)) : room(lo) > room(hi) ? lo : hi
      near.push(k)
    } else hue[k] = clear
  }
  return { hue, near }
}
const statusChroma = (c: ThemeColour, t: Theme) => (c.status === 'strong' ? [0.17, 0.15] : [0.125, 0.11])[t]!

const shownThemes = (d: Design): Theme[] => (d.themes === 'both' ? [0, 1] : d.themes === 'dark' ? [1] : [0])
let cache: { key: string; set: StatusSet } | undefined
export function statusSet(d: Design): StatusSet {
  const key = JSON.stringify([d.colour, d.linked, d.themes, d.accents])
  if (cache?.key === key) return cache.set
  const shown = shownThemes(d)
  const joint = statusHues(d, d.linked ? shown : [shown[shown.length - 1]!])
  const each = ([0, 1] as const).map((t) => (d.linked || !shown.includes(t) ? joint : statusHues(d, [t])))
  const colours = ([0, 1] as const).map((t) => {
    const c = d.colour[t]
    const p = palette(c, t)
    return Object.fromEntries(statusNames.map((k) => [k, c.over[k] ?? fit(rgb(t ? (k === 'error' && c.status === 'strong' ? 0.74 : 0.82) : 0.5, statusChroma(c, t), each[t]!.hue[k]), [p.background, p.surface], 4.6, !!t)]))
  }) as PerTheme<Record<StatusName, Hex>>
  const set = { colours, near: [...new Set(shown.flatMap((t) => each[t]!.near))] }
  cache = { key, set }
  return set
}

/** What one accent is easily taken for: status colours, or another accent. 0 is the first accent. */
export function mixUps(d: Design, i: number): { status: StatusName[]; accent: boolean } {
  const set = statusSet(d)
  if (!d.accents.length) return { status: set.near, accent: false }
  const all = shownThemes(d).map((t) => ({ t, accents: [palette(d.colour[t], t).accent, ...moreAccents(d, t).map((a) => a.accent)] }))
  return {
    status: statusNames.filter((k) => all.some(({ t, accents }) => tooClose(accents[i]!, set.colours[t][k]))),
    accent: all.some(({ accents }) => accents.some((a, j) => j !== i && tooClose(a, accents[i]!))),
  }
}
const withAccent = (d: Design, i: number, colour: Hex): Design => ({ ...d, accents: d.accents.map((a, j) => (j === i ? { ...a, colour } : a)) })
const isClear = (d: Design, i: number) => { const m = mixUps(d, i + 1); return !m.status.length && !m.accent && !statusSet(d).near.length }
/** The nearest colour for one of the other accents that nothing else looks like. i counts from the second accent. */
export function clearAccent(d: Design, i: number): Hex {
  const [l, c, h] = lch(d.accents[i]!.colour)
  for (let n = 2; n <= 180; n += 2) for (const s of [n, -n]) {
    const colour = rgb(l, c, wrap(h + s)).toUpperCase()
    if (isClear(withAccent(d, i, colour), i)) return colour
  }
  return d.accents[i]!.colour
}
/** A good next accent: across the wheel from the first, or the closest to that which is free. */
export function nextAccent(d: Design): Hex {
  const h = chosenAccent(d.colour[1]).hue, i = d.accents.length
  const options = [180, 150, 210, 120, 240, 90, 270, 60, 300].map((turn) => rgb(0.81, 0.12, wrap(h + turn)).toUpperCase())
  return options.find((colour) => isClear({ ...d, accents: [...d.accents, { colour, for: [] }] }, i)) ?? options[0]!
}

/** The nearest start colour whose accent no status colour needs. */
export function clearSeed(d: Design, t: Theme): Hex {
  const a = chosenAccent(d.colour[t])
  const [l, c, h] = lch(a.pair[1])
  for (let n = 2; n <= 180; n += 2) {
    for (const s of [n, -n]) {
      const seed = rgb(l, c, wrap(h + s))
      const next = (k: ThemeColour): ThemeColour => {
        const over = { ...k.over }
        delete over.accent
        return { ...k, seed, pick: 0, angle: null, over }
      }
      const colour: PerTheme<ThemeColour> = [d.linked || t === 0 ? next(d.colour[0]) : d.colour[0], d.linked || t === 1 ? next(d.colour[1]) : d.colour[1]]
      if (!statusSet({ ...d, colour }).near.length) return seed
    }
  }
  return home.seed
}
