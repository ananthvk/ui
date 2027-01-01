// Days as 2027-01-04, the way a date input writes them. No time and no time zone, so a day never slips to the one before.
export type Day = string
const MS = 864e5
const utc = (day: Day) => Date.parse(`${day}T00:00:00Z`)
const write = (ms: number): Day => new Date(ms).toISOString().slice(0, 10)
const two = (n: number) => String(n).padStart(2, '0')

/** The day it is where the person is. */
export const today = (): Day => { const d = new Date(); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}` }
export const addDays = (day: Day, n: number) => write(utc(day) + n * MS)
/** The same day in another month, or its last one when that month is shorter. */
export function addMonths(day: Day, n: number): Day {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number]
  const first = new Date(Date.UTC(y, m - 1 + n, 1))
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  return write(first.getTime() + (Math.min(d, last) - 1) * MS)
}
export const monthOf = (day: Day) => day.slice(0, 7)
/** 0 is Sunday. */
export const weekday = (day: Day) => new Date(utc(day)).getUTCDay()
/** The weeks of a month. A place without a day is null. */
export function weeksOf(month: string, weekStart: number): (Day | null)[][] {
  const first = `${month}-01`, before = (weekday(first) - weekStart + 7) % 7
  const days: (Day | null)[] = Array(before).fill(null)
  for (let d = first; monthOf(d) === month; d = addDays(d, 1)) days.push(d)
  while (days.length % 7) days.push(null)
  return Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7))
}
const made = new Map<string, Intl.DateTimeFormat>()
const format = (locale: string, kind: string, options: Intl.DateTimeFormatOptions) => {
  const key = `${locale} ${kind}`
  if (!made.has(key)) made.set(key, new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }))
  return made.get(key)!
}
/** 4 Jan 2027 */
export const showDay = (day: Day, locale: string) => format(locale, 'short', { day: 'numeric', month: 'short', year: 'numeric' }).format(utc(day))
/** Monday 4 January 2027 */
export const sayDay = (day: Day, locale: string) => format(locale, 'long', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(utc(day))
export const showMonth = (month: string, locale: string) => format(locale, 'month', { month: 'long', year: 'numeric' }).format(utc(`${month}-01`))
export const monthNames = (locale: string, kind: 'short' | 'long' = 'short') => Array.from({ length: 12 }, (_, i) => format(locale, `names ${kind}`, { month: kind }).format(Date.UTC(2027, i, 1)))
/** From the first day of the week. 3 January 2027 is a Sunday. */
export const weekdayNames = (locale: string, weekStart: number) => Array.from({ length: 7 }, (_, i) => { const at = Date.UTC(2027, 0, 3 + ((weekStart + i) % 7)); return { short: format(locale, 'day short', { weekday: 'short' }).format(at), long: format(locale, 'day long', { weekday: 'long' }).format(at) } })

const real = (y: number, m: number, d: number): Day | null => {
  const day = `${String(y).padStart(4, '0')}-${two(m)}-${two(d)}`
  return y > 999 && y < 10000 && !Number.isNaN(utc(day)) && write(utc(day)) === day ? day : null
}
/** Reads what people type: 4 jan, Jan 4 2027, 4/1/27, 2027-01-04, tomorrow. Null when it isn't a day. */
export function readDay(text: string, locale: string, now: Day = today()): Day | null {
  const t = text.trim().toLowerCase()
  const near = { yesterday: -1, today: 0, tomorrow: 1 }[t]
  if (near !== undefined) return addDays(now, near)
  const parts = t.match(/\d+|\p{L}+/gu) ?? []
  const year = (s?: string) => (s === undefined ? Number(now.slice(0, 4)) : s.length === 2 ? 2000 + Number(s) : Number(s))
  const numbers = parts.filter((p) => /^\d/.test(p))
  const words = parts.filter((p) => p.length > 2 && !/^\d/.test(p))
  const month = words.map((w) => { for (const l of [locale, 'en-GB']) { const long = monthNames(l, 'long'), short = monthNames(l); const i = long.findIndex((n, k) => n.toLowerCase().startsWith(w) || short[k]!.toLowerCase().startsWith(w)); if (i >= 0) return i + 1 } return 0 }).find(Boolean)
  if (month) {
    const [a, b] = numbers
    if (!a || numbers.length > 2) return null
    return a.length === 4 && b ? real(Number(a), month, Number(b)) : real(year(b), month, Number(a))
  }
  if (words.length || numbers.length < 2 || numbers.length > 3) return null
  const [a, b, c] = numbers as [string, string, string?]
  if (a.length === 4) return c ? real(Number(a), Number(b), Number(c)) : null
  const order = format(locale, 'numbers', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(0).filter((p) => p.type === 'day' || p.type === 'month')
  return order[0]!.type === 'month' ? real(year(c), Number(a), Number(b)) : real(year(c), Number(b), Number(a))
}
