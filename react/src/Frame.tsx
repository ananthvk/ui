'use client'
import { useRef, type ReactNode } from 'react'
import { useKeyState, useShortcuts } from './keys.js'
import { Go, type MakeLink } from './Navigate.js'
import { useDesign } from './ThemeArea.js'

export interface NavLink { href: string; label: string }
export interface AppLink extends NavLink {
  /** Duotone, such as <House weight="duotone" />. */
  icon: ReactNode
  /** The same icon filled, shown on the page that is open. */
  iconOn?: ReactNode
  /** Something waits there. */
  count?: number
  /** The letter to press after G, such as "S". Without it, that is the number of the link. */
  letter?: string
}
/** The first thing Tab reaches. AppFrame has it already. */
export const SkipLink = ({ to = 'content', children = 'Skip to content' }: { to?: string; children?: ReactNode }) => <a className="av-button av-skip" href={`#${to}`}>{children}</a>

interface Around<L> {
  /** The name of the site or app, as text. */
  name: ReactNode
  /** The mark before the name. */
  mark?: ReactNode
  links: readonly L[]
  /** The href of the page that is open. */
  current?: string | undefined
  link?: MakeLink
  /** What the links are, for screen readers. */
  label?: string
}
export interface AppFrameProps extends Around<AppLink> {
  /** 'bar' is a bar at the bottom on phones and a sidebar on computers. 'top' is a row of words above the page. 'none' leaves moving around to the page. The design decides when left out. */
  nav?: 'bar' | 'top' | 'none'
  /** Stands at the end of the sidebar, such as a Search button. Phones don't show it, so it has to be reachable in another way. */
  end?: ReactNode
  /** The id of the main part, for the skip link. */
  id?: string
  /** It is only a part of a page, such as an example. Its height then comes from what is around it. */
  inside?: boolean
  /** G and then a number or letter opens a link, once <Shortcuts /> is on the page. After G the links show which. On, except in an example. */
  keys?: boolean
  children: ReactNode
}
/** The frame of an app: its navigation, and the page. Three to five links. */
export function AppFrame({ name, mark, links, current, link, label = 'Main', nav, end, id = 'content', inside, keys = !inside, children }: AppFrameProps) {
  const bar = useRef<HTMLElement>(null)
  const design = useDesign()
  const kind = nav ?? design?.nav ?? 'bar'
  const Main = inside ? 'div' : 'main'
  const after = (l: AppLink, i: number) => l.letter ?? String(i + 1)
  useShortcuts(keys && kind !== 'none' ? links.slice(0, 9).map((l, i) => ({ keys: `G ${after(l, i)}`, title: l.label, group: 'Go to', run: () => bar.current?.querySelectorAll('a')[i]?.click() })) : [])
  const asked = useKeyState().first === 'g' && keys
  return (
    <div className="av-app-box" data-inside={inside || undefined} data-nav={kind}>
      <div className="av-app" data-nav={kind}>
        {!inside && <SkipLink to={id} />}
        {kind !== 'none' && (
          <div className="av-app-side">
            <div className="av-name">{mark}<span>{name}</span></div>
            <nav ref={bar} aria-label={label}>{links.map((l, i) => <Go key={l.href} href={l.href} link={link} aria-current={l.href === current ? 'page' : undefined}><span className="av-app-icon" aria-hidden="true">{l.href === current ? (l.iconOn ?? l.icon) : l.icon}</span>{asked && i < 9 && <kbd className="av-app-key" aria-hidden="true">{after(l, i).toUpperCase()}</kbd>}<span>{l.label}</span>{l.count ? <small>{l.count}<span className="av-hidden"> waiting</span></small> : null}</Go>)}</nav>
            {end && <div className="av-app-end">{end}</div>}
          </div>
        )}
        <Main id={id} tabIndex={-1} className="av-app-main">{children}</Main>
      </div>
    </div>
  )
}

export interface SiteHeaderProps extends Around<NavLink> {
  home?: string
  /** At the right, after the links, such as Search or the theme switch. */
  end?: ReactNode
}
/** The top of a website: the mark and name on the left, and two to four links on the right. No menu button. With no links it is only the name and the end. */
export const SiteHeader = ({ name, mark, links, current, link, label = 'Main', home = '/', end }: SiteHeaderProps) => (
  <header className="av-site-top">
    <Go href={home} link={link} className="av-name">{mark}<span>{name}</span></Go>
    <div className="av-site-end">{links.length > 0 && <nav aria-label={label}>{links.map((l) => <Go key={l.href} href={l.href} link={link} aria-current={l.href === current ? 'page' : undefined}>{l.label}</Go>)}</nav>}{end}</div>
  </header>
)
