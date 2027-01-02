'use client'
import { Fragment, useId, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { Button } from './Button.js'
import { useDesign } from './ThemeArea.js'
import { ErrorIcon, CloseIcon, DownIcon, LeftIcon, RightIcon, SearchIcon, SortIcon, UpIcon, WarningIcon, CheckIcon, MinusIcon, SuccessIcon } from './icons.js'

type Value = string | number | boolean | Date | null | undefined
/** Where a column goes on a phone: the title, the line under it, the right side, the line under that, or hidden until the row is opened. */
export type PhonePlace = 'title' | 'under' | 'right' | 'rightUnder' | 'more'
export interface Column<R> {
  /** A name for this column. Without value, it is also the property of the row that is shown. */
  key: string
  label: string
  /** What is sorted and searched. */
  value?: (row: R) => Value
  /** What is shown, when that is more than the value. */
  cell?: (row: R) => ReactNode
  /** Lines up at the right, with figures of one width. Found out from the first row when left out. */
  number?: boolean
  /** Turns sorting off for this column. */
  sort?: false
  /** Any CSS width, such as "30%". */
  width?: string
  phone?: PhonePlace
  /** A total, shown in a last row. */
  total?: ReactNode | ((rows: R[]) => ReactNode)
}
export interface SortBy { key: string; down: boolean }
export interface Filter<R> { label: string; keep: (row: R) => boolean }

export interface TableProps<R> {
  /** Says what the table holds. It is shown above it. */
  title: string
  /** Keeps the title for screen readers only, when a heading above already says it. */
  hideTitle?: boolean
  /** Where the title stands in the headings of the page. 2 when left out. */
  level?: 2 | 3 | 4
  columns: Column<R>[]
  rows: R[]
  /** What makes a row different from every other, such as its id. */
  rowKey: (row: R) => string
  /** What a row is called, for the names of its buttons. The first column when left out. */
  rowName?: (row: R) => string

  defaultSort?: SortBy
  /** With onSortChange, the order is kept outside, such as in the address. */
  sort?: SortBy | null
  onSortChange?: (sort: SortBy | null) => void
  /** Shows a search field. The text says what can be found, such as "Name or address". */
  search?: string
  query?: string
  onQueryChange?: (query: string) => void
  /** A few ways to narrow the rows. "All" is added in front. */
  filters?: Filter<R>[]
  /** The rows come sorted, searched and cut into pages from a server. */
  ready?: boolean

  /** Shows boxes to pick rows, and these actions once something is picked. */
  picked?: (rows: R[], clear: () => void) => ReactNode
  /** A small picture of a row, before its first column. On a phone it stands beside both lines. Hide it from screen readers when the row already says what it shows. */
  picture?: (row: R) => ReactNode
  /** The actions of one row, usually a <Menu dots label={`Actions for ${row.name}`}>. */
  actions?: (row: R) => ReactNode
  /** More about a row, shown below it after a press. */
  details?: (row: R) => ReactNode
  /** Draws attention to a row. Say why in one of its cells too. */
  attention?: (row: R) => 'warning' | 'error' | undefined | false
  /** At the right of the title, such as the button that adds a row. */
  extra?: ReactNode

  /** Rows on a page. Without it, all are shown. */
  pageSize?: number
  /** Less space between rows, for long lists people work in all day. */
  dense?: boolean
  /** In a narrow place: 'rows' are two lines that open with a press, 'labels' show everything with its name, and 'scroll' stays a table that moves sideways. The design decides when left out. */
  narrow?: 'rows' | 'labels' | 'scroll'
  /** Keeps the head in view in a table that scrolls. Any CSS length, such as "60vh". */
  maxHeight?: string
  loading?: boolean
  /** Said when loading failed. Rows that are already there stay below it. */
  error?: ReactNode
  onRetry?: () => void
  /** What to say when there is nothing yet, with one thing to do. */
  empty?: ReactNode
  className?: string
}

const words = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
const order = (a: Value, b: Value): number => (typeof a === 'string' && typeof b === 'string' ? words.compare(a, b) : Number(a) - Number(b))
const blank = (v: Value) => v === null || v === undefined || v === '' || Number.isNaN(v)
const plain = (v: Value): ReactNode => (v instanceof Date ? v.toLocaleDateString() : typeof v === 'number' ? v.toLocaleString() : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : v)

/** A box to pick rows with. A real checkbox, so Space and a screen reader work as everywhere else. */
function Pick({ name, on, some, onChange }: { name: string; on: boolean; some?: boolean; onChange: () => void }) {
  return <label className="av-pick"><input type="checkbox" aria-label={name} checked={on} ref={(el) => { if (el) el.indeterminate = !!some }} onChange={onChange} /><span className="av-box" aria-hidden="true">{some ? <MinusIcon /> : on && <CheckIcon />}</span></label>
}

/**
 * Rows of things, with what people need to work with them: order, search, filters, picking, actions, details, totals and pages.
 * In a narrow place, each row turns into two lines and the rest opens with a press. It is one table the whole time, so nothing is lost for a screen reader.
 */
export function Table<R>(p: TableProps<R>) {
  const { columns, rows, rowKey, dense, details, actions, picked, attention, picture } = p
  const id = useId()
  const design = useDesign()
  const narrow = p.narrow ?? design?.table ?? 'rows'
  const Title = `h${p.level ?? 2}` as const
  const [ownSort, setOwnSort] = useState<SortBy | null>(p.defaultSort ?? null)
  const sort = p.sort === undefined ? ownSort : p.sort
  const setSort = (s: SortBy | null) => { setOwnSort(s); p.onSortChange?.(s); setPage(0) }
  const [ownQuery, setOwnQuery] = useState('')
  const query = p.query ?? ownQuery
  const setQuery = (q: string) => { setOwnQuery(q); p.onQueryChange?.(q); setPage(0) }
  const [filter, setFilter] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [on, setOn] = useState<ReadonlySet<string>>(new Set())
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set())
  const flip = (set: ReadonlySet<string>, key: string) => { const next = new Set(set); if (!next.delete(key)) next.add(key); return next }

  const valueOf = (c: Column<R>, row: R): Value => (c.value ? c.value(row) : (row as Record<string, Value>)[c.key])
  const isNumber = useMemo(() => new Map(columns.map((c) => [c.key, c.number ?? typeof rows.map((r) => valueOf(c, r)).find((v) => !blank(v)) === 'number'])), [columns, rows])
  const places = useMemo(() => {
    const taken = new Set(columns.map((c) => c.phone).filter(Boolean))
    const take = (place: PhonePlace) => (taken.has(place) ? null : (taken.add(place), place))
    return new Map(columns.map((c) => [c.key, c.phone ?? take('title') ?? (isNumber.get(c.key) ? take('right') ?? take('rightUnder') : take('under')) ?? 'more'] as const))
  }, [columns, isNumber])
  const nameOf = p.rowName ?? ((r: R) => String(valueOf(columns[0]!, r)))

  const active = p.filters?.find((f) => f.label === filter)
  const searched = useMemo(() => {
    if (p.ready || !query.trim()) return rows
    const parts = query.toLowerCase().split(/\s+/).filter(Boolean)
    return rows.filter((r) => { const text = columns.map((c) => String(valueOf(c, r) ?? '')).join(' ').toLowerCase(); return parts.every((w) => text.includes(w)) })
  }, [rows, query, columns, p.ready])
  const found = useMemo(() => {
    const kept = active ? searched.filter(active.keep) : searched
    const by = columns.find((c) => c.key === sort?.key)
    if (p.ready || !by || !sort) return kept
    // What is missing goes last, whichever way the rest is sorted.
    return [...kept].sort((a, b) => { const x = valueOf(by, a), y = valueOf(by, b); return blank(x) || blank(y) ? Number(blank(x)) - Number(blank(y)) : order(x, y) * (sort.down ? -1 : 1) })
  }, [searched, active, columns, sort, p.ready])
  const pages = p.pageSize ? Math.max(1, Math.ceil(found.length / p.pageSize)) : 1
  const at = Math.min(page, pages - 1)
  const shown = p.pageSize ? found.slice(at * p.pageSize, (at + 1) * p.pageSize) : found
  const chosen = rows.filter((r) => on.has(rowKey(r)))
  const allOn = shown.length > 0 && shown.every((r) => on.has(rowKey(r)))
  const someOn = !allOn && shown.some((r) => on.has(rowKey(r)))

  // With nothing to open there is no arrow, and the actions stand in its place on a phone.
  const more = columns.some((c) => places.get(c.key) === 'more')
  const opens = (more && narrow === 'rows') || !!details
  const width = columns.length + (picked ? 1 : 0) + (picture ? 1 : 0) + (details ? 1 : 0) + (actions ? 1 : 0)
  const press = (c: Column<R>) => {
    const first = isNumber.get(c.key) ?? false // Most people look for the largest number first, and for A before Z.
    if (sort?.key !== c.key) setSort({ key: c.key, down: first })
    else if (sort.down === first) setSort({ key: c.key, down: !first })
    else setSort(p.defaultSort ?? null)
  }
  const status = p.loading ? 'Loading' : query || active ? `${found.length} of ${rows.length}` : ''
  // What is already there stays while it is loaded again, and when that fails. Old rows are worth more than none.
  const old = rows.length > 0 || !!query || !!active, ghosts = p.loading && !old, lost = !!p.error && !p.loading && !old
  const nothing = !ghosts && !lost && found.length === 0 && !(p.loading && !rows.length)
  const totals = columns.some((c) => c.total !== undefined) && !nothing && !ghosts && !lost

  return (
    <section className={`av-table${p.className ? ` ${p.className}` : ''}`} data-narrow={narrow} data-dense={dense || undefined} data-more={more || undefined} data-opens={opens || undefined} data-picks={picked ? '' : undefined} data-pictures={picture ? '' : undefined} aria-labelledby={`${id}t`} aria-busy={p.loading || undefined}>
      <div className={p.hideTitle && !p.extra ? 'av-hidden' : 'av-table-top'}>
        <Title id={`${id}t`} className={p.hideTitle ? 'av-hidden' : 'av-table-title'}>{p.title}</Title>
        {p.extra}
      </div>
      {(p.search || p.filters) && (
        <div className="av-table-tools">
          {p.search && <div className="av-control av-table-search" data-icon=""><span className="av-before" aria-hidden="true"><SearchIcon /></span><input className="av-input" type="search" aria-label={`Search ${p.title}`} placeholder={p.search} value={query} onChange={(e) => setQuery(e.target.value)} /></div>}
          {p.filters && (
            <div className="av-segments" role="group" aria-label="Show">
              {[{ label: 'All', keep: undefined }, ...p.filters].map((f) => <button key={f.label} type="button" aria-pressed={(active?.label ?? 'All') === f.label} onClick={() => { setFilter(f.keep ? f.label : null); setPage(0) }}>{f.label}<small>{f.keep ? searched.filter(f.keep).length : searched.length}</small></button>)}
            </div>
          )}
        </div>
      )}
      <span className="av-hidden" role="status">{status}</span>
      {p.error && !lost && !p.loading && <div className="av-table-old" role="alert"><p className="av-problem"><ErrorIcon /><span>{p.error} {rows.length > 0 && 'These are the last ones we have.'}</span></p>{p.onRetry && <Button kind="quiet" onClick={p.onRetry}>Try again</Button>}</div>}
      <div className="av-table-box" style={p.maxHeight ? ({ maxHeight: p.maxHeight, overflowY: 'auto' } as CSSProperties) : undefined} {...(p.maxHeight || narrow === 'scroll' ? { tabIndex: 0, role: 'group', 'aria-labelledby': `${id}t` } : {})}>
        {/* The roles are written out, because browsers forget what a table is once its rows are laid out in another way. */}
        <table role="table" aria-labelledby={`${id}t`}>
          <thead role="rowgroup">
            <tr role="row">
              {picked && <th role="columnheader" scope="col" className="av-pick-cell"><Pick name="Pick all rows shown" on={allOn} some={someOn} onChange={() => setOn((was) => { const next = new Set(was); for (const r of shown) if (allOn) next.delete(rowKey(r)); else next.add(rowKey(r)); return next })} /></th>}
              {picture && <th role="columnheader" scope="col" className="av-picture"><span className="av-hidden">Picture</span></th>}
              {columns.map((c) => {
                const now = sort?.key === c.key
                return (
                  <th key={c.key} role="columnheader" scope="col" className={isNumber.get(c.key) ? 'av-n' : undefined} style={c.width ? { width: c.width } : undefined} aria-sort={now ? (sort.down ? 'descending' : 'ascending') : undefined}>
                    {c.sort === false ? c.label : <button type="button" className="av-sort" data-on={now || undefined} data-down={(now && sort.down) || undefined} onClick={() => press(c)}><span>{c.label}</span>{now ? <UpIcon /> : <SortIcon />}</button>}
                  </th>
                )
              })}
              {details && <th role="columnheader" scope="col" className="av-open-cell"><span className="av-hidden">Details</span></th>}
              {actions && <th role="columnheader" scope="col" className="av-actions"><span className="av-hidden">Actions</span></th>}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {ghosts && Array.from({ length: Math.min(p.pageSize ?? 5, 5) }, (_, i) => <tr key={i} role="row" className="av-ghost" aria-hidden="true">{picked && <td className="av-pick-cell" />}{picture && <td className="av-picture"><i style={{ width: 40, height: 40 }} /></td>}{columns.map((c, k) => <td key={c.key} className={isNumber.get(c.key) ? 'av-n' : undefined} data-place={places.get(c.key)}><i style={{ width: `${[58, 42, 50, 36][(i + k) % 4]}%` }} /></td>)}{details && <td className="av-open-cell" />}{actions && <td className="av-actions" />}</tr>)}
            {lost && <tr role="row" className="av-says"><td role="cell" colSpan={width}><p className="av-problem"><ErrorIcon /><span>{p.error}</span></p>{p.onRetry && <Button onClick={p.onRetry}>Try again</Button>}</td></tr>}
            {nothing && <tr role="row" className="av-says"><td role="cell" colSpan={width}>{rows.length ? <><p>{query ? <>Nothing matches “{query}”{active ? ` in ${active.label}` : ''}.</> : <>Nothing in {active?.label}.</>}</p><Button onClick={() => { setQuery(''); setFilter(null) }}>Show all {rows.length}</Button></> : (p.empty ?? <p>Nothing here yet.</p>)}</td></tr>}
            {!ghosts && !lost && shown.map((r) => {
              const key = rowKey(r), name = nameOf(r), isOpen = open.has(key), look = attention?.(r) || undefined
              return (
                <Fragment key={key}>
                  <tr role="row" data-on={on.has(key) || undefined} data-open={isOpen || undefined} data-attention={look}>
                    {picked && <td role="cell" className="av-pick-cell"><Pick name={`Pick ${name}`} on={on.has(key)} onChange={() => setOn(flip(on, key))} /></td>}
                    {picture && <td role="cell" className="av-picture">{picture(r)}</td>}
                    {columns.map((c, i) => {
                      const inside = c.cell ? c.cell(r) : plain(valueOf(c, r))
                      const shared = { className: isNumber.get(c.key) ? 'av-n' : undefined, 'data-place': places.get(c.key), 'data-label': c.label, children: blank(inside as Value) ? <span className="av-none">None</span> : inside }
                      return i === 0 ? <th key={c.key} role="rowheader" scope="row" {...shared} /> : <td key={c.key} role="cell" {...shared} />
                    })}
                    {opens && <td role="cell" className={`av-open-cell${details ? '' : ' av-narrow-only'}`}><button type="button" className="av-dots" aria-expanded={isOpen} aria-label={`More about ${name}`} onClick={() => setOpen(flip(open, key))}><DownIcon /></button></td>}
                    {actions && <td role="cell" className="av-actions" data-label="Actions">{actions(r)}</td>}
                  </tr>
                  {details && isOpen && <tr role="row" className="av-details"><td role="cell" colSpan={width}>{details(r)}</td></tr>}
                </Fragment>
              )
            })}
          </tbody>
          {totals && (
            <tfoot role="rowgroup"><tr role="row">
              {picked && <td role="cell" className="av-pick-cell" />}{picture && <td role="cell" className="av-picture" />}
              {columns.map((c, i) => { const t = typeof c.total === 'function' ? c.total(found) : c.total; const cls = isNumber.get(c.key) ? 'av-n' : undefined; return i === 0 ? <th key={c.key} role="rowheader" scope="row" className={cls}>{t ?? 'Total'}</th> : <td key={c.key} role="cell" className={cls} data-label={c.label} data-empty={t === undefined || undefined}>{t}</td> })}
              {details && <td role="cell" />}{actions && <td role="cell" />}
            </tr></tfoot>
          )}
        </table>
      </div>
      {pages > 1 && !p.loading && !p.error && (
        <nav className="av-pages" aria-label={`Pages of ${p.title}`}>
          <span>{at * p.pageSize! + 1} to {Math.min(found.length, (at + 1) * p.pageSize!)} of {found.length}</span>
          <button type="button" className="av-dots" aria-label="Previous page" aria-disabled={at === 0 || undefined} onClick={() => setPage(Math.max(0, at - 1))}><LeftIcon /></button>
          <button type="button" className="av-dots" aria-label="Next page" aria-disabled={at === pages - 1 || undefined} onClick={() => setPage(Math.min(pages - 1, at + 1))}><RightIcon /></button>
        </nav>
      )}
      {picked && chosen.length > 0 && (
        <div className="av-picked" role="region" aria-label="Picked rows">
          <span role="status">{chosen.length} picked</span>
          <div className="av-picked-actions">{picked(chosen, () => setOn(new Set()))}</div>
          <button type="button" className="av-dots" aria-label="Pick nothing" onClick={() => setOn(new Set())}><CloseIcon /></button>
        </div>
      )}
    </section>
  )
}

/** A word for how something is. Healthy states stay quiet, and a problem gets its colour and a symbol. */
export function Status({ tone, children }: { tone?: 'success' | 'warning' | 'error' | undefined; children: ReactNode }) {
  return <span className={`av-status${tone ? ` av-${tone}` : ''}`}>{tone === 'warning' ? <WarningIcon /> : tone === 'error' ? <ErrorIcon /> : tone === 'success' ? <SuccessIcon /> : null}{children}</span>
}
/** How full something is, as a number with a bar. It takes the warning colour from 85% on and the error colour at 100%. */
export function Meter({ value, max, label }: { value: number; max: number; /** The value in words, such as "612 MB". */ label: string }) {
  const part = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  return <span className="av-meter" data-level={part >= 1 ? 'full' : part >= 0.85 ? 'near' : undefined}><span>{label}</span><i aria-hidden="true"><b style={{ width: `${part * 100}%` }} /></i></span>
}
