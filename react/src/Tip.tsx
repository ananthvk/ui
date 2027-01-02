'use client'
import { Tooltip } from '@base-ui/react/tooltip'
import { Fragment, useSyncExternalStore, type ReactElement, type ReactNode } from 'react'
import { isMac, readKeys } from './keys.js'
import { useLayer } from './ThemeArea.js'

const noChange = () => () => undefined
const shown: Record<string, string> = { escape: 'Esc', ' ': 'Space', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→' }
/** The keys of a shortcut, as the person's own keyboard has them. */
export function ShortcutKeys({ keys }: { keys: string }) {
  const mac = useSyncExternalStore(noChange, isMac, () => false)
  return <span className="av-keys">{readKeys(keys).map((s, i) => (
    <Fragment key={i}>{i > 0 && ' then '}{[s.ctrl && (mac ? '⌘' : 'Ctrl'), s.shift && (mac ? '⇧' : 'Shift'), shown[s.key] ?? s.key[0]!.toUpperCase() + s.key.slice(1)].filter((k) => k !== false).map((k, n) => <Fragment key={k}>{n > 0 && ' '}<kbd>{k}</kbd></Fragment>)}</Fragment>
  ))}</span>
}

export interface TipProps {
  words?: ReactNode
  /** A shortcut, such as "Ctrl Enter", after the words. Button does this by itself. */
  keys?: string | undefined
  side?: 'top' | 'bottom' | 'left' | 'right'
  /** Shows nothing for now. */
  off?: boolean
  /** One button or link. */
  children: ReactElement
}
/** A few words on hover and on keyboard focus. There is no hover on a phone, so never the only place something is said. */
export function Tip({ words, keys, side = 'top', off, children }: TipProps) {
  const layer = useLayer()
  return (
    <Tooltip.Root disabled={off ?? false}>
      <Tooltip.Trigger render={children} delay={400} />
      <Tooltip.Portal container={layer}>
        <Tooltip.Positioner className="av-place" side={side} sideOffset={8} collisionPadding={12}><Tooltip.Popup className="av-tip">{words}{words && keys ? ' ' : null}{keys && <ShortcutKeys keys={keys} />}</Tooltip.Popup></Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
