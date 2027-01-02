'use client'
import { Dialog as Base } from '@base-ui/react/dialog'
import { Fragment, useEffect, useRef, useSyncExternalStore } from 'react'
import { Button } from './Button.js'
import { Switch } from './Field.js'
import { CloseIcon, KeyboardIcon } from './icons.js'
import { isMac, openList, readKeys, setSingle, showShortcuts, startKeys, useKeyState, useShortcuts } from './keys.js'
import { ShortcutKeys } from './Tip.js'
import { useLayer } from './ThemeArea.js'

export interface ShortcutsProps {
  /** 'side' stands beside the page, which keeps working, so the keys can be tried. 'box' is in the middle, over the page. 'strip' runs along the bottom. On a phone each is a sheet. */
  kind?: 'side' | 'box' | 'strip'
  /** The button that opens the list. Use 'none' only when something else calls showShortcuts(), such as a Help menu. Phones don't show it. */
  button?: 'words' | 'icon' | 'none'
}
const noChange = () => () => undefined
const first = ['Anywhere', 'Go to']

/** Turns the shortcuts of the page on, and lists them all with ? or Ctrl /. Put it once on the page. */
export function Shortcuts({ kind = 'side', button = 'words' }: ShortcutsProps) {
  const layer = useLayer()
  const box = useRef<HTMLDivElement>(null)
  const mac = useSyncExternalStore(noChange, isMac, () => false)
  const { open, entries, single } = useKeyState()
  useEffect(startKeys, [])
  const turn = () => openList(!open)
  useShortcuts([{ keys: '?', title: 'Show or hide this list', group: 'Anywhere', run: turn }, { keys: 'Ctrl /', title: 'Show or hide this list', group: 'Anywhere', run: turn }])

  const groups = new Map<string, Map<string, string[]>>(first.map((g) => [g, new Map()]))
  for (const { keys, title, group = 'On this page' } of entries) {
    if (!single && !readKeys(keys)[0]!.ctrl) continue
    const rows = groups.get(group) ?? new Map<string, string[]>()
    groups.set(group, rows)
    const row = rows.get(title) ?? []
    if (!row.includes(keys)) rows.set(title, [...row, keys])
  }
  return (
    <Base.Root open={open} onOpenChange={openList} modal={kind === 'box'} disablePointerDismissal={kind !== 'box'}>
      {button !== 'none' && <Button kind={button === 'words' ? 'quiet' : 'plain'} icon={<KeyboardIcon />} iconOnly={button === 'icon'} className="av-shortcuts-open" aria-haspopup="dialog" onClick={showShortcuts}>Keyboard shortcuts</Button>}
      <Base.Portal container={layer}>
        {kind === 'box' && <Base.Backdrop className="av-dim" />}
        <Base.Viewport className="av-shortcuts-place" data-kind={kind}>
          <Base.Popup ref={box} initialFocus={box} className="av-shortcuts" data-kind={kind}>
            <div className="av-dialog-head"><Base.Title className="av-dialog-title">Keyboard shortcuts</Base.Title><Base.Close className="av-dots" aria-label="Close"><CloseIcon /></Base.Close></div>
            <div className="av-shortcuts-groups">
              {[...groups].filter(([, rows]) => rows.size).map(([group, rows]) => (
                <section key={group}>
                  <h3>{group}</h3>
                  <ul>{[...rows].map(([title, keys]) => <li key={title}><span>{title}</span><span className="av-shortcuts-keys">{keys.map((k, i) => <Fragment key={k}>{i > 0 && ' or '}<ShortcutKeys keys={k} /></Fragment>)}</span></li>)}</ul>
                </section>
              ))}
            </div>
            <Switch label={`Shortcuts without ${mac ? '⌘' : 'Ctrl'}`} hint="Turn them off if you speak to your computer, or press keys by accident." checked={single} onCheckedChange={setSingle} />
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  )
}
