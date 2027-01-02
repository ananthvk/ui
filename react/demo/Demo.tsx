import { Moon, SlidersHorizontal, Sun } from '@phosphor-icons/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Dialog, Messages, Search, Segments, Shortcuts, SliderField, Theme, useShortcuts, type DesignOptions, type Look, type SearchItem } from '@ananthvk/ui'
import { createDesign } from '@ananthvk/ui/theme'
import { Around } from './Around'
import { Days } from './Days'
import { Fields } from './Fields'
import { Play } from './Play'
import { Data, Reading, Says } from './Show'
import { TroublePage } from './Trouble'
import { looks as all, offered } from '../src/system/looks'
import { nextAccent } from '../src/system/palette'

// A look that isn't offered still opens with ?look=, which the tests use.
const askedLook = Object.values(all).find((l) => l.key === new URLSearchParams(location.search).get('look'))
const looks = [...new Set([...offered, ...(askedLook ? [askedLook] : [])])].map((l) => ({ value: l.key as Look, label: l.name }))
const accents = [['#70CFFF', 'Ice blue'], ['#ADBFFF', 'Indigo'], ['#FEA1CA', 'Pink'], ['#F2B566', 'Amber'], ['#84D99C', 'Green'], ['#4CDBD6', 'Teal']] as const
const pages = { around: ['Around', 'App frame, Site header, Search, Keyboard shortcuts, Tabs, Steps, Breadcrumbs, Pages'], fields: ['Fields', 'Text field, Select, Checkbox, Switch, Time zone search, Number, Slider, One of a few, File, Colour, Button, Menu'], calendar: ['Calendar', 'Calendar, Date field, Two dates'], data: ['Data', 'Table, Line chart, Bar chart, Meters'], messages: ['Messages', 'Note, Message, Question, Dialog, Tip, Label, Progress, Loading, Empty screen'], trouble: ['When it fails', 'Nothing yet, Slow loading, Couldn’t load, Offline, No access, Not found, Signed out, Saving that fails, A part that breaks'], reading: ['Reading', 'Article, Code, Quote, Keys, Questions, Panel'], game: ['Game', 'Game menu'] } as const
type Page = keyof typeof pages
export type Kind = 'side' | 'box' | 'strip'

export function Demo() {
  const asked = new URLSearchParams(location.search)
  const [look, setLook] = useState<Look>((askedLook?.key as Look) ?? 'drawn')
  const [accent, setAccent] = useState(asked.get('accent') ?? '#70CFFF')
  const [mode, setMode] = useState<'light' | 'dark'>((asked.get('mode') as 'light') ?? 'light')
  const [page, setPage] = useState<Page>(asked.get('page')! in pages ? (asked.get('page') as Page) : 'around')
  const [own, setOwn] = useState<DesignOptions>(() => { try { return JSON.parse(asked.get('set') ?? '{}') as DesignOptions } catch { return {} } })
  const design = useMemo(() => ({ ...own, look, accent }), [own, look, accent])
  useEffect(() => {
    try { const q = new URLSearchParams(location.search); for (const [k, v] of Object.entries({ look, accent, mode, page })) q.set(k, v); history.replaceState(null, '', `?${q}`) } catch { /* Not allowed in every frame. */ }
  }, [look, accent, mode, page])
  const nav = useRef<HTMLElement>(null)
  useEffect(() => { const bar = nav.current, now = bar?.querySelector<HTMLElement>('[aria-current]'); if (bar && now) bar.scrollLeft = now.offsetLeft - (bar.clientWidth - now.clientWidth) / 2 }, [page])
  const go = (p: Page) => { setPage(p); scrollTo({ top: 0, behavior: 'instant' }) }
  const [list, setList] = useState<Kind>((['box', 'strip'] as const).find((k) => k === asked.get('keys')) ?? 'side')
  useShortcuts([{ keys: 'D', title: mode === 'light' ? 'Switch to dark' : 'Switch to light', group: 'Anywhere', run: () => setMode(mode === 'light' ? 'dark' : 'light') }])
  const find: SearchItem[] = [
    ...Object.entries(pages).flatMap(([id, [name, parts]]) => [{ title: name, hint: 'Page', first: true, run: () => go(id as Page) }, ...parts.split(', ').map((title) => ({ title, hint: name, run: () => go(id as Page) }))]),
    ...looks.map((l) => ({ title: `Use the look ${l.label}`, hint: 'Action', words: 'theme style', run: () => setLook(l.value) })),
    { title: mode === 'light' ? 'Switch to dark' : 'Switch to light', hint: 'Action', words: 'theme mode', run: () => setMode(mode === 'light' ? 'dark' : 'light') },
  ]
  return (
    <Theme design={design} mode={mode} className="demo">
      <header className="top">
        <div className="bar">
          <strong>@ananthvk/ui</strong>
          <div className="row">
            <Search items={find} placeholder="Find a component" />
            <Button iconOnly icon={mode === 'light' ? <Moon weight="bold" /> : <Sun weight="bold" />} onClick={() => setMode(mode === 'light' ? 'dark' : 'light')}>{mode === 'light' ? 'Switch to dark' : 'Switch to light'}</Button>
            <More look={look} accent={accent} own={own} setOwn={setOwn} />
          </div>
        </div>
        <div className="bar">
          <Segments label="Look" hideLabel value={look} onValueChange={(l) => { setLook(l); setOwn({}) }} options={looks} />
          <div className="accents" role="group" aria-label="Accent">
            {accents.map(([c, n]) => <button key={c} type="button" aria-label={n} title={n} aria-pressed={accent.toUpperCase() === c} onClick={() => setAccent(c)}><i style={{ background: c }} /></button>)}
            <label title="Any colour"><input type="color" aria-label="Any colour" value={accent.toLowerCase()} onChange={(e) => setAccent(e.target.value.toUpperCase())} /></label>
          </div>
        </div>
      </header>
      <nav ref={nav} className="pages" aria-label="Components">{Object.entries(pages).map(([id, [name]]) => <button key={id} type="button" aria-current={page === id ? 'page' : undefined} onClick={() => go(id as Page)}>{name}</button>)}</nav>
      <main key={page}>{{ around: <Around find={find} list={list} setList={setList} />, fields: <Fields />, calendar: <Days />, data: <Data />, messages: <Says />, trouble: <TroublePage />, reading: <Reading />, game: <Play /> }[page]}</main>
      <Messages />
      <Shortcuts kind={list} button="none" />
    </Theme>
  )
}

/** Some of the settings, live. Every other one in the design works the same way. */
function More({ look, accent, own, setOwn }: { look: Look; accent: string; own: DesignOptions; setOwn: (d: DesignOptions) => void }) {
  const d = createDesign({ ...own, look, accent })
  const put = (more: DesignOptions) => setOwn({ ...own, ...more })
  const of = <const O extends readonly (readonly [string, string])[]>(...o: O) => o.map(([value, label]) => ({ value: value as O[number][0], label }))
  return (
    <Dialog size="wide" title="Change the design" text="A few of the settings, to see that every component follows. Choosing another look clears them." trigger={<Button iconOnly icon={<SlidersHorizontal weight="bold" />}>Change the design</Button>} buttons={(close) => <><Button onClick={() => setOwn({})}>Back to the look</Button><Button kind="main" onClick={close}>Done</Button></>}>
      <div className="settings">
        <SliderField label="Corners" exact unit="px" max={32} value={d.radius} onValueChange={(v) => put({ radius: v, radiusPanel: v, radiusSmall: Math.round(v * 0.6) })} />
        <SliderField label="Lines" exact unit="px" min={1} max={6} value={d.divider} onValueChange={(v) => put({ divider: v })} />
        <SliderField label="Base of buttons" exact unit="px" max={10} value={d.button.base} onValueChange={(v) => put({ button: { ...own.button, base: v } })} />
        <SliderField label="Text size" exact unit="px" min={14} max={22} value={d.body} onValueChange={(v) => put({ body: v })} />
        <Segments wrap label="Second accent" value={d.accents[0]?.for[0] ?? 'none'} onValueChange={(job) => put({ accents: job === 'none' ? [] : [{ colour: nextAccent({ ...d, accents: [] }), for: [job] }] })} options={of(['none', 'None'], ['charts', 'For charts'], ['links', 'For links'], ['current', 'For the current page'])} />
        <Segments wrap label="Navigation" value={d.nav} onValueChange={(nav) => put({ nav })} options={of(['bar', 'Bar or sidebar'], ['top', 'Top'])} />
        <Segments wrap label="Fields" value={d.field.style} onValueChange={(style) => put({ field: { ...own.field, style } })} options={of(['outline', 'Outline'], ['set', 'Set in'], ['soft', 'Soft'], ['under', 'Line'])} />
        <Segments wrap label="Questions on a phone" value={d.dialog.style} onValueChange={(style) => put({ dialog: { ...own.dialog, style } })} options={of(['sheet', 'Sheet'], ['box', 'Box'])} />
        <Segments wrap label="Table on a phone" value={d.table} onValueChange={(table) => put({ table })} options={of(['rows', 'Two lines'], ['labels', 'All facts'], ['scroll', 'Sideways'])} />
        <Segments wrap label="Bars" value={d.chart.bars} onValueChange={(bars) => put({ chart: { ...own.chart, bars } })} options={of(['outline', 'Outline'], ['solid', 'Solid'])} />
        <Segments wrap label="Loading" value={d.loading.style} onValueChange={(style) => put({ loading: { ...own.loading, style } })} options={of(['shapes', 'Shapes'], ['bar', 'Bar'], ['ring', 'Ring'])} />
        <Segments wrap label="Empty screens" value={d.empty} onValueChange={(empty) => put({ empty })} options={of(['dotted', 'Dotted'], ['drawing', 'Drawing'], ['example', 'Example'], ['words', 'Words'])} />
        <Segments wrap label="Panels" value={d.surfaces} onValueChange={(surfaces) => put({ surfaces })} options={of(['flat', 'Flat'], ['border', 'Line'], ['shadow', 'Shadow'])} />
      </div>
    </Dialog>
  )
}
