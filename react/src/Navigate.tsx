'use client'
import { Tabs as Base } from '@base-ui/react/tabs'
import { useRender } from '@base-ui/react/use-render'
import type { MouseEvent, ReactElement, ReactNode } from 'react'
import { CheckIcon, LeftIcon, RightIcon } from './icons.js'

/** Makes the link of a router, such as (href) => <Link to={href} />. Without it, links are plain ones. */
export type MakeLink = (href: string) => ReactElement
interface GoProps { href: string; link?: MakeLink | undefined; className?: string | undefined; 'aria-current'?: 'page' | undefined; 'aria-label'?: string | undefined; onClick?: ((e: MouseEvent) => void) | undefined; children: ReactNode }
export const Go = ({ href, link, ...rest }: GoProps) => useRender({ defaultTagName: 'a', render: link?.(href), props: { ...(link ? {} : { href }), ...rest } })

export interface TabItem { id: string; label: string; icon?: ReactNode; /** How many things are in it. */ count?: number; content: ReactNode; disabled?: boolean }
export interface TabsProps {
  /** What the tabs are about, for screen readers. */
  label: string
  tabs: readonly TabItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** 'line' marks the open tab on a line. 'folder' joins it to what it shows, like a paper folder. 'solid' fills it. */
  kind?: 'line' | 'folder' | 'solid'
  className?: string
}
/** Parts of one thing, of which one shows. For pages of their own, use links. */
export function Tabs({ label, tabs, value, defaultValue, onValueChange, kind = 'line', className }: TabsProps) {
  return (
    <Base.Root className={`av-tabs${className ? ` ${className}` : ''}`} data-kind={kind} {...(value === undefined ? { defaultValue: defaultValue ?? tabs[0]?.id } : { value })} onValueChange={(v) => onValueChange?.(v as string)}>
      <Base.List className="av-tab-list" aria-label={label} activateOnFocus>
        {tabs.map((t) => <Base.Tab key={t.id} value={t.id} disabled={t.disabled} className="av-tab">{t.icon}<span>{t.label}</span>{t.count !== undefined && <small>{t.count}</small>}</Base.Tab>)}
      </Base.List>
      {tabs.map((t) => <Base.Panel key={t.id} value={t.id} className="av-tab-panel">{t.content}</Base.Panel>)}
    </Base.Root>
  )
}

/** The way back up. The last one is the page itself, and not a link. */
export function Crumbs({ items, link, label = 'Breadcrumb' }: { items: readonly { label: string; href?: string }[]; link?: MakeLink; label?: string }) {
  return <nav className="av-crumbs" aria-label={label}><ol>{items.map((c, i) => <li key={c.label}>{c.href && i < items.length - 1 ? <Go href={c.href} link={link}>{c.label}</Go> : <span aria-current={i === items.length - 1 ? 'page' : undefined}>{c.label}</span>}</li>)}</ol></nav>
}

export interface PagesProps {
  page: number
  pages: number
  onPage?: (page: number) => void
  /** Gives each page an address, such as (n) => `?page=${n}`. Better for anything search engines should find. */
  href?: (page: number) => string
  link?: MakeLink
  label?: string
}
/** Numbered pages of a long list. A Table has its own. */
export function Pages({ page, pages, onPage, href, link, label = 'Pages' }: PagesProps) {
  const near = [...new Set([1, page - 1, page, page + 1, pages, ...(page < 4 ? [2, 3, 4] : []), ...(page > pages - 3 ? [pages - 3, pages - 2, pages - 1] : [])])].filter((n) => n > 0 && n <= pages).sort((a, b) => a - b)
  const to = (n: number, children: ReactNode, name?: string) => {
    const current = n === page && !name ? 'page' as const : undefined
    if (n < 1 || n > pages) return <button type="button" aria-label={name} aria-disabled="true">{children}</button>
    return href
      ? <Go href={href(n)} link={link} aria-label={name} aria-current={current} onClick={onPage && ((e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); onPage(n) })}>{children}</Go>
      : <button type="button" aria-label={name} aria-current={current} onClick={() => onPage?.(n)}>{children}</button>
  }
  return (
    <div className="av-pager-box"><nav className="av-pager" aria-label={label}>
      {to(page - 1, <LeftIcon />, 'Previous page')}
      {near.map((n, i) => <span key={n}>{i > 0 && n - near[i - 1]! > 1 && <i aria-hidden="true">…</i>}{to(n, n)}</span>)}
      {to(page + 1, <RightIcon />, 'Next page')}
    </nav></div>
  )
}

export interface StepsProps {
  steps: readonly (string | { label: string; hint?: ReactNode })[]
  /** The step people are on, counted from 0. One more than the last means all are done. */
  current: number
  /** 'list' goes down the page. 'line' goes across it on one drawn line. 'short' is one line of text with a bar, for a small place. */
  kind?: 'list' | 'line' | 'short'
  /** Lets people go back to a step that is done. */
  onStep?: (step: number) => void
  label?: string
}
/** How far along people are in something with a fixed order. */
export function Steps({ steps, current, kind = 'list', onStep, label = 'Steps' }: StepsProps) {
  const words = steps.map((s) => (typeof s === 'string' ? { label: s } : s))
  if (kind === 'short') {
    const at = Math.min(current, words.length - 1), done = current >= words.length
    return (
      <div className="av-steps-short" role="group" aria-label={label}>
        <p><strong>{done ? 'All done' : words[at]?.label}</strong><small>{done ? `${words.length} steps` : `Step ${at + 1} of ${words.length}`}</small></p>
        <span aria-hidden="true">{words.map((s, i) => <i key={s.label} data-state={i < current ? 'done' : i === current ? 'now' : undefined} />)}</span>
      </div>
    )
  }
  return (
    <ol className="av-steps" data-kind={kind} aria-label={label}>
      {words.map((s, i) => {
        const done = i < current
        const inside = <><span className="av-step-mark" aria-hidden="true">{done ? <CheckIcon /> : i + 1}</span><span className="av-step-words">{s.label}{done && <span className="av-hidden">, done</span>}{s.hint && <small>{s.hint}</small>}</span></>
        return <li key={s.label} data-state={done ? 'done' : i === current ? 'now' : undefined} aria-current={i === current ? 'step' : undefined}>{done && onStep ? <button type="button" onClick={() => onStep(i)}>{inside}</button> : <div>{inside}</div>}</li>
      })}
    </ol>
  )
}
