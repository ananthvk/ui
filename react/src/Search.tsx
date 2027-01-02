'use client'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { Dialog } from '@base-ui/react/dialog'
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Button } from './Button.js'
import { SearchIcon } from './icons.js'
import { inFront, isMac, keysWork, showShortcuts, useShortcuts } from './keys.js'
import { useLayer } from './ThemeArea.js'

export interface SearchItem {
  title: string
  /** Shown at the right, such as "Page", "Action" or its section. */
  hint?: string
  /** More words that find it. */
  words?: string
  icon?: ReactNode
  /** Goes to this address. */
  href?: string
  /** Does something. With href too, this runs instead, such as the navigate of a router. */
  run?: () => void
  /** Also listed before anything is typed. */
  first?: boolean
}
export interface SearchProps {
  /** What can be found, or a function that gets it. It is called each time the search opens. */
  items: readonly SearchItem[] | (() => readonly SearchItem[] | Promise<readonly SearchItem[]>)
  placeholder?: string
  /** The button that opens it. Phones have no Ctrl key, so leave it out only when another button opens it. */
  button?: 'words' | 'icon' | 'none'
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Turns Ctrl K off, for a second search on a page. */
  noKeys?: boolean
}
const never = () => () => undefined
const wordsOf = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean)

/** The best matches first: a title that starts with it, then one that has it, then anything else. */
export function findItems(items: readonly SearchItem[], query: string, most = 8): SearchItem[] {
  const words = wordsOf(query)
  if (!words.length) return items.filter((x) => x.first)
  const score = (x: SearchItem) => {
    const title = x.title.toLowerCase(), all = `${title} ${x.hint ?? ''} ${x.words ?? ''}`.toLowerCase()
    return !words.every((w) => all.includes(w)) ? 0 : title.startsWith(words[0]!) ? 3 : words.every((w) => title.includes(w)) ? 2 : 1
  }
  return items.map((x) => [score(x), x] as const).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, most).map(([, x]) => x)
}

/** Finds pages and does things, with Ctrl K or its button. Worth it from about ten pages or actions. */
export function Search({ items, placeholder = 'Search', button = 'words', open, onOpenChange, noKeys }: SearchProps) {
  const layer = useLayer()
  const input = useRef<HTMLInputElement>(null)
  const mac = useSyncExternalStore(never, isMac, () => false)
  const [own, setOwn] = useState(false)
  const [all, setAll] = useState<readonly SearchItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [tries, setTries] = useState(0)
  const shown = open ?? own
  const put = (o: boolean) => { setOwn(o); onOpenChange?.(o) }

  useEffect(() => {
    if (!shown) return
    let old = false
    if (!failed) setQuery('')
    setFailed(false)
    Promise.resolve().then(() => (typeof items === 'function' ? items() : items)).then((x) => { if (!old) setAll(keysWork() && matchMedia('(any-hover: hover)').matches ? [...x, { title: 'Keyboard shortcuts', hint: 'Help', words: 'keys hotkeys', run: showShortcuts }] : x) }, () => { if (!old) setFailed(true) })
    return () => { old = true }
    // The list is read once each time it opens, so that it doesn't change under someone's hands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, tries])
  const toggle = useRef(() => put(!shown))
  toggle.current = () => put(!shown)
  const isOpen = useRef(shown)
  isOpen.current = shown
  // With <Shortcuts /> on the page, / opens it too and both are in the list.
  useShortcuts(noKeys ? [] : [{ keys: 'Ctrl K', title: 'Search', group: 'Anywhere' }, { keys: '/', title: 'Search', group: 'Anywhere', run: () => put(true) }])
  useEffect(() => {
    if (noKeys) return
    const key = (e: KeyboardEvent) => {
      // A text editor that already used Ctrl K keeps it, and another open dialog stays in front.
      if (e.key.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.defaultPrevented) return
      // A message counts as a dialog too, but nothing is behind it. One that is closing is still in the page for a moment, and is in nobody's way.
      if (!isOpen.current && inFront()) return
      e.preventDefault()
      toggle.current()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [noKeys])

  const found = findItems(all ?? [], query)
  const status = failed ? 'Search couldn’t load. Check your connection.' : !all ? 'Loading' : !wordsOf(query).length ? 'Type to search' : found.length ? `${found.length} ${found.length === 1 ? 'result' : 'results'}` : `Nothing matches “${query}”. Try fewer letters.`
  const keys = mac ? '⌘ K' : 'Ctrl K'
  return (
    <Dialog.Root open={shown} onOpenChange={put}>
      {button !== 'none' && <Dialog.Trigger render={<Button icon={<SearchIcon />} iconOnly={button === 'icon'} aria-keyshortcuts={noKeys ? undefined : 'Control+K Meta+K'}>{button === 'icon' ? 'Search' : <>Search{!noKeys && <kbd className="av-find-keys" aria-hidden="true">{keys}</kbd>}</>}</Button>} />}
      <Dialog.Portal container={layer}>
        <Dialog.Backdrop className="av-dim" />
        <Dialog.Viewport className="av-find-place">
          <Dialog.Popup className="av-find" aria-label="Search" initialFocus={input}>
            <Autocomplete.Root open inline mode="none" items={found} value={query} onValueChange={setQuery} itemToStringValue={(x: SearchItem) => x.title} autoHighlight="always" keepHighlight>
              <div className="av-find-top">
                <div className="av-control" data-icon=""><span className="av-before" aria-hidden="true"><SearchIcon /></span><Autocomplete.Input ref={input} className="av-input" aria-label={placeholder} placeholder={placeholder} spellCheck={false} enterKeyHint="go" /></div>
                <Dialog.Close className="av-button">Close</Dialog.Close>
              </div>
              <Autocomplete.List className="av-find-list" aria-label="Results">
                {(x: SearchItem) => (
                  <Autocomplete.Item key={`${x.hint}-${x.title}-${x.href}`} value={x} className="av-item" render={x.href ? <a href={x.href} /> : undefined} onClick={(e) => {
                    if (x.href && (e.ctrlKey || e.metaKey)) return
                    if (x.run) { e.preventDefault(); put(false); x.run() } else put(false)
                  }}>{x.icon}<span className="av-item-words">{x.title}</span>{x.hint && <span className="av-find-hint">{x.hint}</span>}</Autocomplete.Item>
                )}
              </Autocomplete.List>
            </Autocomplete.Root>
            <p role="status" className="av-find-says">{status}</p>
            {failed && <Button className="av-find-again" onClick={() => { setTries(tries + 1); input.current?.focus() }}>Try again</Button>}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
