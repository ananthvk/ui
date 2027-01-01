// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import { hueGap, hueName, lch, rgb, wrap, type Hex } from './color.js'
import type { HarmonyId, PerTheme, ThemeColour } from './types.js'

export interface Harmony { name: string; turns: number[] }
/** Each relationship is a list of angles from the start colour on the OKLCH wheel. */
export const harmonies: Record<HarmonyId, Harmony> = {
  neighboursOpposite: { name: 'Neighbours and opposite', turns: [0, -40, 40, 80, 180] },
  complement: { name: 'Complement', turns: [0, 180] },
  split: { name: 'Split complement', turns: [0, 150, 210] },
  triad: { name: 'Triad', turns: [0, 120, 240] },
  square: { name: 'Square', turns: [0, 90, 180, 270] },
  rectangle: { name: 'Rectangle', turns: [0, 60, 180, 240] },
  analogous: { name: 'Analogous', turns: [0, -30, 30] },
  wide: { name: 'Wide neighbours', turns: [0, -60, 60] },
  close: { name: 'Close neighbours', turns: [0, -50, -25, 25, 50] },
  analogousOpposite: { name: 'Analogous and complement', turns: [0, -30, 30, 180] },
  aroundOpposite: { name: 'Around the opposite', turns: [0, 150, 180, 210] },
  doubleSplit: { name: 'Double split', turns: [0, -30, 30, 150, 210] },
  pentagon: { name: 'Pentagon', turns: [0, 72, 144, 216, 288] },
  hexagon: { name: 'Hexagon', turns: [0, 60, 120, 180, 240, 300] },
  single: { name: 'Just this colour', turns: [0] },
  own: { name: 'Picked by hand', turns: [0] },
}

export interface RelatedColour { turn: number; hue: number; pair: PerTheme<Hex>; name: string }
const wantedChroma = (c: number) => Math.min(0.16, Math.max(0.045, c * 0.78))
const pairLightness = [0.516, 0.814] as const

/** The strongest chroma every hue can reach at this lightness, so no colour is louder than the others. */
function evenChroma(L: number, hues: number[], want: number): number {
  let c = want
  while (c > 0.02 && hues.some((h) => lch(rgb(L, c, h))[1] < c - 0.003)) c -= 0.002
  return c
}

/** How many colours can be picked by hand. */
export const mostOwn = 6
const turnTo = (hue: number, from: number) => Math.round(wrap(hue - from) > 180 ? -hueGap(hue, from) : hueGap(hue, from))

/** The start colour and every colour related to it. A grey has no direction on the wheel, so it stands alone unless the others are picked by hand. */
export function related(c: Pick<ThemeColour, 'seed' | 'harmony'> & { own?: Hex[] }): RelatedColour[] {
  const [, chroma, hue] = lch(c.seed)
  if (c.harmony === 'own') {
    return [c.seed, ...(c.own ?? [])].map((hex, i) => {
      const h = lch(hex)[2]
      return { turn: i ? turnTo(h, hue) : 0, hue: h, pair: [hex, hex], name: hueName(hex) }
    })
  }
  const turns = chroma < 0.035 ? [0] : harmonies[c.harmony].turns
  const hues = turns.slice(1).map((t) => wrap(hue + t))
  const strengths = pairLightness.map((L) => evenChroma(L, hues, wantedChroma(chroma))) as [number, number]
  return turns.map((turn, i) => {
    const h = i ? (hues[i - 1] ?? hue) : hue
    const pair: PerTheme<Hex> = i ? [rgb(pairLightness[0], strengths[0], h), rgb(pairLightness[1], strengths[1], h)] : [c.seed, c.seed]
    return { turn, hue: h, pair, name: hueName(pair[1]) }
  })
}

export function chosenAccent(c: ThemeColour): RelatedColour {
  if (c.angle === null) {
    const all = related(c)
    return all[Math.min(c.pick, all.length - 1)]!
  }
  const [, chroma, h] = lch(c.seed)
  const hue = wrap(h + c.angle)
  const want = wantedChroma(chroma)
  const pair: PerTheme<Hex> = [rgb(pairLightness[0], want, hue), rgb(pairLightness[1], want, hue)]
  return { turn: c.angle, hue, pair, name: hueName(pair[1]) }
}
export const isStartColour = (c: ThemeColour) => (c.angle === null ? Math.min(c.pick, related(c).length - 1) === 0 : c.angle === 0)
