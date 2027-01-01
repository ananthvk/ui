'use client'
import { Tooltip } from '@base-ui/react/tooltip'
import type { ReactElement, ReactNode } from 'react'
import { useLayer } from './ThemeArea.js'

/** A few words on hover and on keyboard focus. There is no hover on a phone, so never the only place something is said. */
export function Tip({ words, side = 'top', children }: { words: ReactNode; side?: 'top' | 'bottom' | 'left' | 'right'; /** One button or link. */ children: ReactElement }) {
  const layer = useLayer()
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} delay={400} />
      <Tooltip.Portal container={layer}>
        <Tooltip.Positioner className="av-place" side={side} sideOffset={8} collisionPadding={12}><Tooltip.Popup className="av-tip">{words}</Tooltip.Popup></Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
