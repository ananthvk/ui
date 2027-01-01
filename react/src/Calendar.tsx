'use client'
import { Field as Base } from '@base-ui/react/field'
import { Popover } from '@base-ui/react/popover'
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { addDays, addMonths, monthNames, monthOf, readDay, sayDay, showDay, showMonth, today, weekday, weekdayNames, weeksOf, type Day } from './days.js'
import { Below, field, TextField, Words, type FieldWords } from './Field.js'
import { CalendarIcon, ErrorIcon, LeftIcon, RightIcon } from './icons.js'
import { useLayer } from './ThemeArea.js'

const never = () => () => {}
// The server can't know which day it is for the visitor, so it says nothing until the page runs.
const useToday = () => useSyncExternalStore(never, today, () => '')
const TOUCH = '(pointer: coarse)'
const useTouch = () => useSyncExternalStore((on) => { const m = matchMedia(TOUCH); m.addEventListener('change', on); return () => m.removeEventListener('change', on) }, () => matchMedia(TOUCH).matches, () => false)
function useValue<V>(value: V | undefined, first: V, tell?: (v: V) => void) {
  const [own, setOwn] = useState(first)
  return [value === undefined ? own : value, (v: V) => { setOwn(v); tell?.(v) }] as const
}

export interface DayRules {
  /** The first and last day that can be chosen, as 2027-01-04. */
  min?: Day
  max?: Day
  /** Days that can't be chosen, such as full ones. */
  off?: (day: Day) => boolean
  /** The language of names and the order of typed numbers. British English without it: 4 Jan 2027. */
  locale?: string
  /** 1 is Monday, the default, and 0 is Sunday. */
  weekStart?: number
}
const allowed = (day: Day, { min, max, off }: DayRules) => !(min && day < min) && !(max && day > max) && !off?.(day)

export interface Range { from: Day | null; to: Day | null }
/** What lasts all day first, then by time. */
const inOrder = (entries: readonly CalendarEntry[] = []) => [...entries].sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''))
interface DaysProps extends DayRules {
  value?: Day | null
  range?: Range
  onPick: (day: Day) => void
  months?: number
  entries?: readonly CalendarEntry[]
}
/** One or two months of days. Arrows move by day, Page up and down by month, with Shift by year. */
function Days({ value, range, onPick, months = 1, entries, locale = 'en-GB', weekStart = 1, ...rules }: DaysProps) {
  const now = useToday()
  const start = value ?? range?.from ?? (now || null)
  const [at, setAt] = useState<Day | null>(null)
  const [shown, setShown] = useState<string | null>(null)
  const [over, setOver] = useState<Day | null>(null)
  const [names, setNames] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const follow = useRef(false)
  const title = useId()
  const month = shown ?? monthOf(start ?? '2027-01-01')
  const list = Array.from({ length: months }, (_, i) => monthOf(addMonths(`${month}-01`, i)))
  const inView = (d: Day | null | undefined): d is Day => !!d && list.includes(monthOf(d))
  // One day can be reached with Tab: the last one visited, the chosen one, today, or the first.
  const stop = [at, value, range?.from, now].find(inView) ?? `${month}-01`
  const byDay = useMemo(() => { const m = new Map<Day, CalendarEntry[]>(); for (const e of inOrder(entries)) m.set(e.day, [...(m.get(e.day) ?? []), e]); return m }, [entries])

  // A value that came from elsewhere, such as typing, turns the page to it.
  useEffect(() => { if (value) { setShown((s) => (s && list.includes(monthOf(value)) ? s : monthOf(value))); setAt(null) } }, [value])
  useEffect(() => { if (follow.current) { follow.current = false; box.current?.querySelector<HTMLElement>(`[data-day="${stop}"]`)?.focus() } })
  const go = (day: Day) => { if (day < '1000-01-01' || day > '9999-12-31') return; follow.current = true; setAt(day); if (!list.includes(monthOf(day))) setShown(day < `${month}-01` ? monthOf(day) : monthOf(addMonths(`${monthOf(day)}-01`, 1 - months))) }
  const turn = (n: number) => { setShown(monthOf(addMonths(`${month}-01`, n))); setAt(null) }
  const keys = (e: KeyboardEvent, day: Day) => {
    const back = (weekday(day) - weekStart + 7) % 7
    const to = { ArrowLeft: () => addDays(day, -1), ArrowRight: () => addDays(day, 1), ArrowUp: () => addDays(day, -7), ArrowDown: () => addDays(day, 7), Home: () => addDays(day, -back), End: () => addDays(day, 6 - back), PageUp: () => addMonths(day, e.shiftKey ? -12 : -1), PageDown: () => addMonths(day, e.shiftKey ? 12 : 1) }[e.key]
    if (to) { e.preventDefault(); go(to()) }
  }
  const end = range?.to ?? (range?.from ? over : null)
  const [a, b] = range?.from && end ? (end < range.from ? [end, range.from] : [range.from, end]) : [range?.from, range?.from]
  const before = !!rules.min && addDays(`${month}-01`, -1) < rules.min, after = !!rules.max && `${monthOf(addMonths(`${month}-01`, months))}-01` > rules.max
  const year = Number(month.slice(0, 4))

  return (
    <div ref={box} className="av-days" data-months={months} data-large={entries ? '' : undefined} style={start || shown ? undefined : { visibility: 'hidden' }}>
      <div className="av-days-head">
        <button type="button" className="av-days-turn" aria-label={names ? 'Year before' : 'Month before'} disabled={!names && before} onClick={() => turn(names ? -12 : -1)}><LeftIcon /></button>
        <div className="av-days-titles" aria-live="polite">
          {names ? <b id={title}>{year}</b> : list.map((m, i) => i ? <b key="second" id={`${title}-${i}`}>{showMonth(m, locale)}</b> : <button key="first" type="button" id={`${title}-0`} className="av-days-title" title="Choose a month" onClick={() => setNames(true)}>{showMonth(m, locale)}</button>)}
        </div>
        {!names && now && !list.includes(monthOf(now)) && allowed(now, rules) && <button type="button" className="av-link" onClick={() => go(now)}>Today</button>}
        <button type="button" className="av-days-turn" aria-label={names ? 'Year after' : 'Month after'} disabled={!names && after} onClick={() => turn(names ? 12 : 1)}><RightIcon /></button>
      </div>
      {names ? (
        <div className="av-months" role="group" aria-labelledby={title}>
          {monthNames(locale).map((name, i) => { const m = `${month.slice(0, 4)}-${String(i + 1).padStart(2, '0')}`; return (
            <button key={name} type="button" aria-label={showMonth(m, locale)} aria-pressed={m === month} disabled={(!!rules.min && m < monthOf(rules.min)) || (!!rules.max && m > monthOf(rules.max))} onClick={() => { setNames(false); setShown(m); setAt(`${m}-01`); follow.current = true }}>{name}</button>
          ) })}
        </div>
      ) : (
        <div className="av-days-months" onPointerLeave={() => setOver(null)}>
          {list.map((m, i) => (
            <table key={i} role="grid" aria-labelledby={`${title}-${i}`}>
              <thead><tr>{weekdayNames(locale, weekStart).map((n) => <th key={n.long} scope="col" abbr={n.long}>{n.short}</th>)}</tr></thead>
              <tbody>{weeksOf(m, weekStart).map((week, w) => <tr key={w}>{week.map((day, d) => {
                if (!day) return <td key={d} />
                const can = allowed(day, rules), own = byDay.get(day), on = day === value || day === range?.from || day === range?.to
                const isIn = !!a && !!b && a !== b && day >= a && day <= b
                return (
                  <td key={d} role="gridcell" aria-selected={on || isIn} data-in={isIn ? (day === a ? 'from' : day === b ? 'to' : 'mid') : undefined}>
                    <button type="button" data-day={day} tabIndex={day === stop ? 0 : -1} aria-current={day === now ? 'date' : undefined} aria-disabled={!can || undefined} data-on={on ? '' : undefined}
                      onClick={() => { setAt(day); if (can) { setShown(month); onPick(day) } }} onPointerEnter={() => range && setOver(day)} onFocus={() => range && setOver(day)} onKeyDown={(e) => keys(e, day)}>
                      <span className="av-hidden">{sayDay(day, locale)}{own && `, ${own.length === 1 ? own[0]!.title : `${own.length} entries`}`}</span><span className="av-day" aria-hidden="true">{Number(day.slice(8))}</span>
                      {own && <span className="av-day-has" aria-hidden="true">{own.slice(0, own.length > 3 ? 2 : 3).map((e, k) => <i key={k} data-tone={e.tone}>{e.tone === 'error' && <ErrorIcon />}<span>{e.title}</span></i>)}{own.length > 3 && <em>{own.length - 2} more</em>}</span>}
                    </button>
                  </td>
                )
              })}</tr>)}</tbody>
            </table>
          ))}
        </div>
      )}
    </div>
  )
}

export interface CalendarEntry {
  day: Day
  title: string
  /** Shown before the title in the list of the day, such as 14:00. */
  time?: string
  href?: string
  /** `main` is the one thing to notice, `error` what went wrong. */
  tone?: 'main' | 'error'
}
export interface CalendarProps extends DayRules {
  value?: Day | null
  defaultValue?: Day
  onValueChange?: (day: Day) => void
  /** What happens on which day. With it, the calendar is large and lists the chosen day beside it, or below it on a phone. */
  entries?: readonly CalendarEntry[]
  /** More for the chosen day, such as a button to add something. */
  children?: (day: Day) => ReactNode
  className?: string
}
/** A month that stays on the page. To ask for a date in a form, use DateField. */
export function Calendar({ value, defaultValue, onValueChange, entries, children, className, ...rules }: CalendarProps) {
  const [day, setDay] = useValue<Day | null>(value, defaultValue ?? null, (d) => d && onValueChange?.(d))
  const now = useToday()
  const open = day ?? now, { locale = 'en-GB' } = rules
  const own = entries && inOrder(entries).filter((e) => e.day === open)
  return (
    <div className={`av-calendar${className ? ` ${className}` : ''}`}><div className="av-calendar-row">
      <Days {...rules} value={day} onPick={setDay} entries={entries} />
      {entries && open && (
        <div className="av-calendar-day" role="status">
          <p className="av-calendar-name">{sayDay(open, locale)}</p>
          {own!.length ? <ul>{own!.map((e, i) => <li key={i} data-tone={e.tone}>{e.time && <span>{e.time}</span>}<b>{e.tone === 'error' && <ErrorIcon />}{e.href ? <a href={e.href}>{e.title}</a> : e.title}</b></li>)}</ul> : <p>Nothing on this day.</p>}
          {children?.(open)}
        </div>
      )}
    </div></div>
  )
}

interface PickShared extends DayRules {
  disabled?: boolean
  required?: boolean
  /** Phones and tablets open their own date picker, which people know. `never` shows this calendar there too. */
  native?: 'touch' | 'never'
}
function DayBox({ anchor, children, open, setOpen }: { anchor: RefObject<HTMLElement | null>; children: ReactNode; open: boolean; setOpen: (o: boolean) => void }) {
  const layer = useLayer(), popup = useRef<HTMLDivElement>(null)
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="av-date-open" aria-label="Open the calendar"><CalendarIcon /></Popover.Trigger>
      <Popover.Portal container={layer}>
        <Popover.Positioner className="av-place" anchor={anchor} align="start" sideOffset={6} collisionPadding={12}>
          <Popover.Popup ref={popup} className="av-menu av-date-box" aria-label="Calendar" initialFocus={() => popup.current?.querySelector<HTMLElement>('[data-day][tabindex="0"]') ?? true}>{children}</Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
const like = (locale: string) => `Write it like ${showDay('2027-01-04', locale)}.`
function why(day: Day, rules: DayRules, locale: string) {
  const { min, max } = rules
  if (min && max && (day < min || day > max)) return `Choose a day from ${showDay(min, locale)} to ${showDay(max, locale)}.`
  if (min && day < min) return `Choose ${showDay(min, locale)} or later.`
  if (max && day > max) return `Choose ${showDay(max, locale)} or earlier.`
  return 'This day can’t be chosen. Pick another one.'
}
/** The typed part of a date. Says what is wrong after leaving it, and keeps what was typed. */
function useTyped(value: Day | null, set: (d: Day | null) => void, rules: DayRules, locale: string) {
  const [typed, setTyped] = useState<string | null>(null)
  const [bad, setBad] = useState('')
  useEffect(() => { setTyped(null); setBad('') }, [value])
  const done = () => {
    if (typed === null) return
    if (!typed.trim()) { setTyped(null); setBad(''); return set(null) }
    const day = readDay(typed, locale)
    if (!day) return setBad(like(locale))
    if (!allowed(day, rules)) return setBad(why(day, rules, locale))
    setTyped(null); setBad(''); set(day)
  }
  return { bad, props: { value: typed ?? (value ? showDay(value, locale) : ''), onValueChange: (v: string) => { setTyped(v); if (bad) setBad('') }, onBlur: done, autoComplete: 'off', spellCheck: false }, done }
}

export interface DateFieldProps extends FieldWords, PickShared {
  /** As 2027-01-04, or null for none. The form sends the same. */
  value?: Day | null
  defaultValue?: Day
  onValueChange?: (day: Day | null) => void
  name?: string
}
/** A date that can be typed in many ways or picked from a calendar. */
export function DateField({ label, hint, error, optional, className, value, defaultValue, onValueChange, name, disabled, required, native = 'touch', ...rules }: DateFieldProps) {
  const { locale = 'en-GB' } = rules
  const [day, set] = useValue<Day | null>(value, defaultValue ?? null, onValueChange)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const typed = useTyped(day, set, rules, locale)
  const touch = useTouch() && native === 'touch'
  if (touch) return <TextField type="date" {...{ label, hint, error, optional, className, name, disabled, required }} min={rules.min} max={rules.max} value={day ?? ''} onValueChange={(v) => set(v || null)} />
  const wrong = error || typed.bad
  return (
    <Base.Root className={field(className)} invalid={!!wrong} disabled={disabled}>
      <Base.Label className="av-label"><Words label={label} optional={optional} /></Base.Label>
      <div ref={box} className="av-control av-date">
        <Base.Control {...typed.props} required={required} className="av-input" placeholder={`Such as ${showDay('2027-01-04', locale)}`} onKeyDown={(e: KeyboardEvent) => { if (e.key === 'ArrowDown') { e.preventDefault(); typed.done(); setOpen(true) } else if (e.key === 'Enter') typed.done() }} />
        {!disabled && <DayBox anchor={box} open={open} setOpen={setOpen}><Days {...rules} value={day} onPick={(d) => { set(d); setOpen(false) }} /></DayBox>}
      </div>
      {name && <input type="hidden" name={name} value={day ?? ''} disabled={disabled} />}
      <Below hint={hint} error={wrong} />
    </Base.Root>
  )
}

const none: Range = { from: null, to: null }
export interface DateRangeFieldProps extends FieldWords, PickShared {
  value?: Range
  defaultValue?: Range
  /** While someone picks, `to` is null until the second press. */
  onValueChange?: (range: Range) => void
  /** What the form sends the two days as. */
  names?: [from: string, to: string]
}
/** Two dates that belong together, picked with two presses in one calendar. */
export function DateRangeField({ label, hint, error, optional, className, value, defaultValue, onValueChange, names, disabled, required, native = 'touch', ...rules }: DateRangeFieldProps) {
  const { locale = 'en-GB' } = rules
  const [range, set] = useValue<Range>(value, defaultValue ?? none, onValueChange)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null), id = useId()
  const from = useTyped(range.from, (d) => set({ ...range, from: d }), rules, locale)
  const to = useTyped(range.to, (d) => set({ ...range, to: d }), rules, locale)
  const touch = useTouch() && native === 'touch'
  const wrong = error || from.bad || to.bad || (range.from && range.to && range.to < range.from && 'The last day is before the first one.')
  const pick = (d: Day) => {
    if (!range.from || range.to) return set({ from: d, to: null })
    set(d < range.from ? { from: d, to: range.from } : { from: range.from, to: d })
    setOpen(false)
  }
  const part = (end: 'from' | 'to', typed: typeof from) => {
    const day = range[end], about = { 'aria-labelledby': `${id} ${id}-${end}`, 'aria-describedby': wrong || hint ? `${id}-about` : undefined, 'aria-invalid': wrong ? true : undefined, required, disabled, className: 'av-input' }
    return <>
      <span id={`${id}-${end}`} className="av-date-end">{end === 'from' ? 'From' : 'To'}</span>
      {touch ? <input {...about} type="date" min={rules.min} max={rules.max} value={day ?? ''} onChange={(e) => set({ ...range, [end]: e.target.value || null })} />
        : <input {...about} type="text" value={typed.props.value} onChange={(e) => typed.props.onValueChange(e.target.value)} onBlur={typed.done} autoComplete="off" spellCheck={false} onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); typed.done(); setOpen(true) } else if (e.key === 'Enter') typed.done() }} />}
      {names && <input type="hidden" name={names[end === 'from' ? 0 : 1]} value={day ?? ''} disabled={disabled} />}
    </>
  }
  return (
    <div className={field(className)} role="group" aria-labelledby={id}>
      <span id={id} className="av-label"><Words label={label} optional={optional} /></span>
      <div ref={box} className="av-date av-date-range" data-touch={touch ? '' : undefined}>
        <div>{part('from', from)}</div><div>{part('to', to)}</div>
        {!touch && !disabled && <DayBox anchor={box} open={open} setOpen={setOpen}><Days {...rules} months={2} range={range} onPick={pick} /></DayBox>}
      </div>
      <div id={`${id}-about`}>
        {hint && <p className="av-hint">{hint}</p>}
        <div className="av-problem-box" aria-live="polite">{wrong && <p className="av-problem"><ErrorIcon /><span>{wrong}</span></p>}</div>
      </div>
    </div>
  )
}
