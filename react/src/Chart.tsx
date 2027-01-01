'use client'
import { Progress as BaseProgress } from '@base-ui/react/progress'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useDesign } from './ThemeArea.js'
import { Status } from './Table.js'

/** The width of the place a chart is in. 0 until it is known, so nothing is drawn at a wrong size first. */
function useWidth() {
  const ref = useRef<HTMLElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!ref.current) return
    const watch = new ResizeObserver(([e]) => setWidth(Math.round(e!.contentRect.width)))
    watch.observe(ref.current)
    return () => watch.disconnect()
  }, [])
  return [ref, width] as const
}
/** Round numbers for a scale that holds all values. */
export function scaleFor(values: readonly number[], from?: number, to?: number): { from: number; to: number; ticks: number[] } {
  const real = values.filter(Number.isFinite), low = from ?? Math.min(0, ...real), high = to ?? Math.max(...real, low)
  const rough = (high - low || 1) / 4, size = 10 ** Math.floor(Math.log10(rough))
  const step = ([1, 2, 2.5, 5, 10].find((n) => n * size >= rough * 0.999) ?? 10) * size
  const start = from ?? Math.floor(low / step) * step, end = to ?? (Math.ceil(high / step) * step || step)
  const ticks: number[] = []
  for (let i = 0; start + i * step <= end + step / 1e6; i++) ticks.push(Number((start + i * step).toPrecision(12)))
  return { from: start, to: end, ticks }
}
const H = 220, TOP = 16, FOOT = 188
const wide = (words: string[]) => Math.max(...words.map((w) => w.length)) * 8.2
type Show = (value: number) => string
const plain: Show = (v) => v.toLocaleString()
const real = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v)
/** A chart without numbers says so, and keeps its title. An empty scale would look like a fault. */
const None = ({ title, className, children }: { title: string; className?: string | undefined; children: ReactNode }) => <figure className={`av-chart${className ? ` ${className}` : ''}`}><figcaption><b>{title}</b></figcaption><p className="av-chart-none">{children}</p></figure>

/** The same numbers for anyone who can't use the drawing. */
const Numbers = ({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) => (
  <details className="av-chart-numbers">
    <summary>Show the numbers</summary>
    <div tabIndex={0} role="group" aria-label={`${title}, numbers`}><table><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map(([first, ...rest]) => <tr key={first}><th scope="row">{first}</th>{rest.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody></table></div>
  </details>
)
const arrows = (e: KeyboardEvent, at: number | null, last: number, put: (n: number) => void) => {
  const to = { ArrowLeft: (at ?? last + 1) - 1, ArrowRight: (at ?? last - 1) + 1, Home: 0, End: last }[e.key]
  if (to === undefined) return
  e.preventDefault()
  put(Math.min(last, Math.max(0, to)))
}

interface Shared {
  /** What is measured. */
  title: string
  /** In what, and over which time, such as "Per second, last 24 hours". */
  unit: string
  /** How a number is written. */
  format?: Show
  /** The ends of the scale, when it shouldn't be worked out. */
  from?: number
  to?: number
  className?: string
  /** Said when there are no numbers yet. */
  empty?: ReactNode
}
export interface LineChartProps extends Shared {
  /** One name for each value, such as the hour. */
  labels: readonly string[]
  /** The first one is what the chart is about. null is a gap, for a time nothing was measured. Up to two others are drawn quietly, for comparison. */
  series: readonly { name: string; values: readonly (number | null)[] }[]
  /** A few words about one point, which is given by its place in the values. */
  note?: { at: number; text: string }
}
/** How something changed over time. */
export function LineChart({ title, unit, labels, series, format = plain, from, to, note, empty = 'No numbers yet.', className }: LineChartProps) {
  const design = useDesign()
  const [ref, width] = useWidth()
  const [at, setAt] = useState<number | null>(null)
  const main = series[0] ?? { name: title, values: [] }, several = series.length > 1, last = main.values.length - 1
  const scale = scaleFor(series.flatMap((s) => s.values.filter(real)), design?.chart.fill === 'always' ? Math.min(0, from ?? 0) : from, to) // A filled area that doesn't start at zero would lie.
  const left = Math.ceil(wide(scale.ticks.map(format))) + 12
  const right = several ? Math.ceil(wide(series.map((s) => s.name))) + 20 : 8
  const X = (i: number) => left + (i / Math.max(1, last)) * (width - left - right)
  const Y = (v: number) => FOOT - ((v - scale.from) / (scale.to - scale.from)) * (FOOT - TOP)
  const least = Math.ceil(labels.length / Math.max(2, Math.floor((width - left - right) / (wide([...labels]) + 28))))
  // A few more apart when that way the last one gets its label too, so a day reads 0:00 to 24:00.
  const every = Array.from({ length: Math.floor(least / 2) + 1 }, (_, i) => least + i).find((n) => (labels.length - 1) % n === 0) ?? least
  const path = (v: readonly (number | null)[]) => v.map((n, i) => (real(n) ? `${real(v[i - 1]) ? 'L' : 'M'}${X(i)} ${Y(n)}` : '')).join('')
  // Each stretch between two gaps is filled by itself.
  const area = (v: readonly (number | null)[]) => v.map((n, i) => (real(n) ? `${real(v[i - 1]) ? 'L' : `M${X(i)} ${FOOT}L`}${X(i)} ${Y(n)}${real(v[i + 1]) ? '' : `L${X(i)} ${FOOT}z`}` : '')).join('')
  const end = (v: readonly (number | null)[]) => v.findLastIndex(real)
  const word = (v: number | null | undefined) => (real(v) ? format(v) : 'nothing measured')
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left
    setAt(Math.min(last, Math.max(0, Math.round(((x - left) / (width - left - right)) * last))))
  }
  // Names at the end of their lines keep a distance when the lines end close together.
  const names = series.map((s, i) => ({ i, y: Y(s.values[end(s.values)] ?? scale.from) })).sort((a, b) => a.y - b.y)
  names.forEach((n, i) => { if (i && n.y - names[i - 1]!.y < 20) n.y = names[i - 1]!.y + 20 })
  if (!main.values.some(real)) return <None title={title} className={className}>{empty}</None>
  return (
    <figure className={`av-chart${className ? ` ${className}` : ''}`} ref={ref}>
      <figcaption><b>{title}</b><span aria-live="polite">{at === null ? `${unit}, last value ${word(main.values[end(main.values)])}` : `${labels[at]}: ${series.map((s) => `${several ? `${s.name} ` : ''}${word(s.values[at])}`).join(', ')}`}</span></figcaption>
      <div className="av-chart-room">{width > 0 && (
        <svg width={width} height={H} role="img" tabIndex={0} aria-label={`${title}, line chart. The arrow keys read each value.`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} onKeyDown={(e) => arrows(e, at, last, setAt)}>
          {scale.ticks.map((t) => <g key={t}><line className="av-chart-grid" x1={left} x2={width - right} y1={Y(t)} y2={Y(t)} /><text x={left - 10} y={Y(t) + 5} textAnchor="end">{format(t)}</text></g>)}
          {labels.map((l, i) => i % every === 0 && <text key={i} x={X(i)} y={H - 6} textAnchor={i === 0 && wide([l]) > left * 2 ? 'start' : i === last && !several ? 'end' : 'middle'}>{l}</text>)}
          <path className="av-chart-area" data-one={(!several && scale.from === 0) || undefined} d={area(main.values)} />
          <line className="av-chart-base" x1={left} x2={width - right} y1={FOOT} y2={FOOT} />
          {at !== null && <line className="av-chart-cross" x1={X(at)} x2={X(at)} y1={TOP} y2={FOOT} />}
          {series.map((s, i) => ({ s, i })).reverse().map(({ s, i }) => (
            <g key={s.name} className={i ? undefined : 'av-chart-main'}>
              <path className="av-chart-line" d={path(s.values)} />
              {several && <text x={width - right + 14} y={names.find((n) => n.i === i)!.y + 5}>{s.name}</text>}
              {real(s.values[at ?? end(s.values)]) && <circle className={at === null ? 'av-chart-end' : undefined} cx={X(at ?? end(s.values))} cy={Y(s.values[at ?? end(s.values)]!)} r={i ? 4.5 : 7} />}
            </g>
          ))}
          {note && at === null && <g className="av-chart-note"><path d={`M${X(note.at)} ${Y(main.values[note.at] ?? scale.from) - 10}V${TOP - 8}h${note.at > last / 2 ? -10 : 10}`} /><text x={X(note.at) + (note.at > last / 2 ? -16 : 16)} y={TOP - 3} textAnchor={note.at > last / 2 ? 'end' : 'start'}>{note.text}</text></g>}
        </svg>
      )}</div>
      <Numbers title={title} head={['When', ...series.map((s) => s.name)]} rows={labels.map((l, i) => [l, ...series.map((s) => word(s.values[i]))])} />
    </figure>
  )
}

export interface BarChartProps extends Omit<Shared, 'from'> {
  rows: readonly { name: string; value: number; /** The one it is about, such as today. */ now?: boolean }[]
  /** 'across' suits long names. The design decides when left out. */
  way?: 'up' | 'across'
}
/** Amounts side by side. Bars always start at zero. */
export function BarChart({ title, unit, rows, format = plain, to, way, empty = 'No numbers yet.', className }: BarChartProps) {
  const design = useDesign()
  const [ref, width] = useWidth()
  const [at, setAt] = useState<number | null>(null)
  const scale = scaleFor(rows.map((r) => r.value), 0, to)
  const head = (now: string) => <figcaption><b>{title}</b><span aria-live="polite">{now}</span></figcaption>
  if (!rows.length) return <None title={title} className={className}>{empty}</None>
  const cls = `av-chart${className ? ` ${className}` : ''}`
  if ((way ?? design?.chart.way ?? 'up') === 'across') {
    return (
      <figure className={cls} ref={ref}>
        {head(unit)}
        <div className="av-bars" role="list" aria-label={title}>
          {rows.map((r) => <div key={r.name} role="listitem" data-now={r.now || undefined}><span>{r.name}</span><span className="av-bar"><i style={{ width: `${(r.value / scale.to) * 100}%` }} /></span><span>{format(r.value)}</span></div>)}
          <div className="av-bars-scale" aria-hidden="true"><span /><span><span>0</span><span>{format(scale.to / 2)}</span><span>{format(scale.to)}</span></span><span /></div>
        </div>
      </figure>
    )
  }
  const left = Math.ceil(wide(scale.ticks.map(format))) + 12
  const Y = (v: number) => FOOT - (v / scale.to) * (FOOT - TOP)
  const slot = (width - left) / rows.length, w = Math.min(44, slot * 0.68), q = Math.min(7, design?.radius ?? 7, w / 4)
  const every = Math.ceil((wide(rows.map((r) => r.name)) + 6) / Math.max(1, slot))
  return (
    <figure className={cls} ref={ref}>
      {head(at === null ? unit : `${rows[at]!.name}: ${format(rows[at]!.value)}`)}
      <div className="av-chart-room">{width > 0 && (
        <svg width={width} height={H} role="img" tabIndex={0} aria-label={`${title}, bar chart. The arrow keys read each value.`} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} onKeyDown={(e) => arrows(e, at, rows.length - 1, setAt)}>
          {scale.ticks.map((t) => <g key={t}><line className="av-chart-grid" x1={left} x2={width} y1={Y(t)} y2={Y(t)} /><text x={left - 10} y={Y(t) + 5} textAnchor="end">{format(t)}</text></g>)}
          {rows.map((r, i) => {
            const x = left + slot * (i + 0.5), h = FOOT - Y(r.value), c = Math.min(q, h)
            return (
              <g key={r.name} className="av-column" data-now={r.now || undefined} data-at={at === i || undefined} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}>
                <rect className="av-chart-hit" x={x - slot / 2} y={TOP} width={slot} height={H - TOP} />
                <path className="av-column-bar" d={`M${x - w / 2} ${FOOT}V${Y(r.value) + c}a${c} ${c} 0 0 1 ${c}-${c}h${w - 2 * c}a${c} ${c} 0 0 1 ${c} ${c}V${FOOT}`} />
                {(i % every === 0 || r.now) && <text x={x} y={H - 6} textAnchor="middle">{r.name}</text>}
              </g>
            )
          })}
          <line className="av-chart-base" x1={left} x2={width} y1={FOOT} y2={FOOT} />
        </svg>
      )}</div>
      <Numbers title={title} head={['Name', unit]} rows={rows.map((r) => [r.name, format(r.value)])} />
    </figure>
  )
}

export interface MeterRow { name: string; value: number; max: number; /** What to say about it. */ says?: string; tone?: 'warning' | 'error' }
/** How full each thing is, one below the other. It warns from 85% on, and for what has a tone. In a table, use Meter. */
export const Meters = ({ label, rows, format = plain, unit = '' }: { label: string; rows: readonly MeterRow[]; format?: Show; unit?: string }) => (
  <div className="av-meters-box"><ul className="av-meters" aria-label={label}>
    {rows.map((r) => {
      const part = r.max > 0 ? Math.min(1, Math.max(0, r.value / r.max)) : 0
      const level = r.tone ?? (part >= 1 ? 'error' : part >= 0.85 ? 'warning' : undefined)
      return <li key={r.name} data-level={level}><span><b>{r.name}</b>{r.says && <small><Status tone={level}>{r.says}</Status></small>}</span><span className="av-track" aria-hidden="true"><i style={{ width: `${part * 100}%` }} /></span><span className="av-amount">{format(r.value)} of {format(r.max)}{unit && ` ${unit}`}</span></li>
    })}
  </ul></div>
)
/** How far along something is that takes a while. Without a value, it only says that it is going on. */
export const Progress = ({ label, value = null, max = 100, says }: { label: string; value?: number | null; max?: number; /** In place of the percentage, such as "3 of 8 files". */ says?: string }) => (
  <BaseProgress.Root className="av-progress" value={value} max={max} getAriaValueText={says ? () => says : undefined}>
    <BaseProgress.Label>{label}</BaseProgress.Label>
    <span>{says ?? (value === null ? '' : `${Math.round((value / max) * 100)}%`)}</span>
    <BaseProgress.Track className="av-track"><BaseProgress.Indicator render={<i />} /></BaseProgress.Track>
  </BaseProgress.Root>
)
