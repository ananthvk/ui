'use client'
import { Dialog as Base } from '@base-ui/react/dialog'
import { useRef, useState, type ReactElement, type ReactNode } from 'react'
import { CloseIcon } from './icons.js'
import { useLayer } from './ThemeArea.js'

export interface DialogProps {
  /** Says what it is for, such as "Add a service". */
  title: string
  /** One or two lines below the title. */
  text?: ReactNode
  /** The button that opens it. */
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** 'wide' has room for two columns. */
  size?: 'normal' | 'wide'
  /** A press outside doesn't close it, for forms with a lot to type. Escape and the cross still do. */
  hold?: boolean
  /** The buttons at the end. Given as a function, it gets one that closes the dialog. */
  buttons?: ReactNode | ((close: () => void) => ReactNode)
  children?: ReactNode | ((close: () => void) => ReactNode)
}
/** A short task without leaving the page. A sheet on phones and a box in the middle on computers. To ask before something is deleted, use ask(). */
export function Dialog({ title, text, trigger, open, onOpenChange, size = 'normal', hold, buttons, children }: DialogProps) {
  const layer = useLayer()
  const box = useRef<HTMLDivElement>(null)
  const [own, setOwn] = useState(false)
  const put = (o: boolean) => { setOwn(o); onOpenChange?.(o) }
  const close = () => put(false)
  const body = typeof children === 'function' ? children(close) : children
  const end = typeof buttons === 'function' ? buttons(close) : buttons
  return (
    <Base.Root open={open ?? own} onOpenChange={(o) => put(o)} disablePointerDismissal={hold}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal container={layer}>
        <Base.Backdrop className="av-dim" />
        <Base.Viewport className="av-dialog-place">
          {/* The first thing to fill in, or the dialog itself when there is nothing. On a phone that would open the keyboard over it, so there it is always the dialog. */}
          <Base.Popup ref={box} className="av-dialog av-dialog-task" data-size={size} initialFocus={(how) => (how === 'touch' ? box.current : box.current?.querySelector<HTMLElement>('.av-dialog-body :is(input, textarea, [role=combobox]):not([type=hidden], [aria-hidden=true])') ?? box.current)}>
            <div className="av-dialog-head"><Base.Title className="av-dialog-title">{title}</Base.Title><Base.Close className="av-dots" aria-label="Close"><CloseIcon /></Base.Close></div>
            {text && <Base.Description className="av-dialog-text" render={<div />}>{text}</Base.Description>}
            {body && <div className="av-dialog-body">{body}</div>}
            {end && <div className="av-dialog-buttons">{end}</div>}
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  )
}
