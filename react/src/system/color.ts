// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
// Colour maths. Everything is worked out in OKLCH, where equal lightness looks equal.
export type Hex = string
export type Lch = [lightness: number, chroma: number, hue: number]

const channels = (hex: Hex): [number, number, number] => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255) as [number, number, number]
const toLinear = (n: number) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
const fromLinear = (n: number) => (n <= 0.0031308 ? 12.92 * n : 1.055 * n ** (1 / 2.4) - 0.055)
const radians = (h: number) => (h * Math.PI) / 180
export const wrap = (h: number) => ((h % 360) + 360) % 360
export const isHex = (v: unknown): v is Hex => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)

/** Reads what people type: #abc, abc, AABBCC. */
export function readHex(text: string): Hex | null {
  const m = text.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(m)) return ('#' + [...m].map((c) => c + c).join('')).toUpperCase()
  return /^[0-9a-f]{6}$/i.test(m) ? '#' + m.toUpperCase() : null
}

/** Reads a hex colour or the CSS form, such as oklch(81% 0.11 229). */
export function readAnyColour(text: string): Hex | null {
  const m = /^\s*(?:oklch\()?\s*([\d.]+)(%?)[\s,]+([\d.]+)(%?)[\s,]+(-?[\d.]+)(?:deg|°)?\s*\)?\s*$/i.exec(text)
  if (!m) return readHex(text)
  const L = Number(m[1]) / (m[2] || Number(m[1]) > 1 ? 100 : 1)
  const C = m[4] ? (Number(m[3]) / 100) * 0.4 : Number(m[3])
  const H = Number(m[5])
  return [L, C, H].every(Number.isFinite) && L <= 1 && C <= 0.5 ? rgb(L, C, wrap(H)).toUpperCase() : null
}
export function oklchText(hex: Hex): string {
  const [l, c, h] = lch(hex)
  return `oklch(${Number((l * 100).toFixed(1))}% ${Number(c.toFixed(3))} ${c < 0.002 ? 0 : Number(h.toFixed(1))})`
}

export function lch(hex: Hex): Lch {
  const [r, g, b] = channels(hex).map(toLinear) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const z = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, z), wrap((Math.atan2(z, a) * 180) / Math.PI)]
}

function linear(L: number, C: number, H: number): [number, number, number] {
  const a = C * Math.cos(radians(H))
  const b = C * Math.sin(radians(H))
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}
const inGamut = (c: [number, number, number]) => c.every((n) => n >= -1e-6 && n <= 1 + 1e-6)

/** The strongest chroma a screen can show at this lightness and hue. */
export function maxChroma(L: number, H: number, limit = 0.4): number {
  let lo = 0
  let hi = limit
  for (let i = 0; i < 18; i++) {
    const c = (lo + hi) / 2
    if (inGamut(linear(L, c, H))) lo = c
    else hi = c
  }
  return lo
}

export const rgb255 = (L: number, C: number, H: number) =>
  linear(L, C, H).map((n) => Math.round(255 * fromLinear(Math.min(1, Math.max(0, n))))) as [number, number, number]

/** OKLCH to hex. Colours a screen can't show lose strength, never hue. */
export function rgb(L: number, C: number, H: number): Hex {
  const c = inGamut(linear(L, C, H)) ? C : maxChroma(L, H, C)
  return '#' + rgb255(L, c, H).map((n) => n.toString(16).padStart(2, '0')).join('')
}

export function luminance(hex: Hex): number {
  const [r, g, b] = channels(hex).map(toLinear) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function ratio(a: Hex, b: Hex): number {
  const x = luminance(a) + 0.05
  const y = luminance(b) + 0.05
  return Math.max(x / y, y / x)
}
/** t of a over b. */
export const blend = (a: Hex, b: Hex, t: number): Hex =>
  '#' + [1, 3, 5].map((k) => Math.round(parseInt(a.slice(k, k + 2), 16) * t + parseInt(b.slice(k, k + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('')

/** The closest lightness that reaches the contrast target on every background. Hue stays the same. */
export function fit(hex: Hex, backgrounds: Hex[], target: number, dark: boolean): Hex {
  if (backgrounds.every((b) => ratio(hex, b) >= target)) return hex
  const [l, c, h] = lch(hex)
  for (let n = dark ? l : Math.min(l, 0.68); n >= 0 && n <= 1; n += dark ? 0.002 : -0.002) {
    const col = rgb(n, c, h)
    if (backgrounds.every((b) => ratio(col, b) >= target)) return col
  }
  return dark ? '#ffffff' : '#000000'
}

export const hueGap = (a: number, b: number) => Math.abs(wrap(a - b + 180) - 180)
export function distance(a: Hex, b: Hex): number {
  const p = lch(a)
  const q = lch(b)
  return Math.hypot(p[0] - q[0], p[1] * Math.cos(radians(p[2])) - q[1] * Math.cos(radians(q[2])), p[1] * Math.sin(radians(p[2])) - q[1] * Math.sin(radians(q[2])))
}
export function tooClose(a: Hex, b: Hex): boolean {
  const p = lch(a)
  const q = lch(b)
  return (p[1] > 0.035 && q[1] > 0.035 && hueGap(p[2], q[2]) < 24) || distance(a, b) < 0.055
}

/** Text for a filled button: the page colour if it reads well, otherwise near black or white. */
export function onColour(fill: Hex, background: Hex): Hex {
  if (ratio(fill, background) >= 4.5) return background
  return ratio(fill, '#0B0B11') >= ratio(fill, '#FFFFFF') ? '#0B0B11' : '#FFFFFF'
}

const names: [number, string][] = [[10, 'Pink'], [35, 'Red'], [70, 'Orange'], [108, 'Yellow'], [132, 'Lime'], [170, 'Green'], [210, 'Teal'], [255, 'Blue'], [292, 'Indigo'], [332, 'Violet'], [361, 'Pink']]
/** The name people would use. A dark orange or yellow is brown to them, and a dark lime is olive. */
export function hueName(hex: Hex): string {
  const [l, c, h] = lch(hex)
  if (c >= 0.035 && l < 0.55 && h >= 35 && h < 132 && c < 0.14) return h < 100 ? 'Brown' : 'Olive'
  return c < 0.035 ? 'Grey' : (names.find(([to]) => h < to)?.[1] ?? 'Pink')
}

export const rampSteps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const
export function ramp(hex: Hex): Hex[] {
  const [, c, h] = lch(hex)
  const strength = [0.25, 0.45, 0.67, 0.86, 1, 1.1, 1.06, 0.96, 0.81, 0.63, 0.4]
  return [0.975, 0.94, 0.88, 0.8, 0.72, 0.64, 0.55, 0.46, 0.37, 0.28, 0.19].map((l, i) => rgb(l, c * (strength[i] ?? 1), h))
}
