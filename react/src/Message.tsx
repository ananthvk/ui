'use client'
import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Toast } from '@base-ui/react/toast'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from './Button.js'
import { CloseIcon, ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from './icons.js'
import { useDesign, useLayer } from './ThemeArea.js'

export type Tone = 'info' | 'success' | 'warning' | 'error'
const icons = { info: <InfoIcon />, success: <SuccessIcon />, warning: <WarningIcon />, error: <ErrorIcon /> }

/** A message that stays on the page, beside what it is about. */
export function Note({ tone = 'info', title, children, action, onClose, className }: { tone?: Tone; title?: ReactNode; children?: ReactNode; /** One button or link that fixes it. */ action?: ReactNode; onClose?: () => void; className?: string }) {
  return (
    <div className={`av-note av-${tone}${className ? ` ${className}` : ''}`} role={tone === 'error' ? 'alert' : 'note'}>
      {icons[tone]}
      <div className="av-note-words">{title && <strong>{title}</strong>}{children && <div>{children}</div>}{action && <div className="av-note-action">{action}</div>}</div>
      {onClose && <button type="button" className="av-dots av-note-close" aria-label="Close" onClick={onClose}><CloseIcon /></button>}
    </div>
  )
}

export interface ConfirmWords {
  /** A question that names the action, such as "Delete this backup?" */
  title: string
  /** What will be gone, and whether it can come back. */
  text?: ReactNode
  /** The same verb as in the title, such as "Delete". */
  action: string
  /** The safe choice. It comes first and has the focus. */
  safe?: string
  /** Set it to false when nothing is deleted. */
  danger?: boolean
}
export interface ConfirmProps extends ConfirmWords {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** May take a while. The question stays open until it is done, and also when it fails. */
  onConfirm: () => void | Promise<void>
}
/** Asks before something that can't be undone. A sheet on phones and a box in the middle on computers. */
export function Confirm({ open, onOpenChange, onConfirm, title, text, action, safe = 'Cancel', danger = true }: ConfirmProps) {
  const layer = useLayer()
  const first = useRef<HTMLButtonElement>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => { if (open) setFailed(false) }, [open])
  const yes = async () => {
    setBusy(true)
    setFailed(false)
    try { await onConfirm(); onOpenChange(false) } catch { setFailed(true) } finally { setBusy(false) }
  }
  return (
    <AlertDialog.Root open={open} onOpenChange={(o) => { if (!busy) onOpenChange(o) }}>
      <AlertDialog.Portal container={layer}>
        {/* A press outside is the safe choice too. */}
        <AlertDialog.Backdrop className="av-dim" onClick={() => { if (!busy) onOpenChange(false) }} />
        <AlertDialog.Viewport className="av-dialog-place">
          <AlertDialog.Popup className="av-dialog" initialFocus={first}>
            <AlertDialog.Title className="av-dialog-title">{title}</AlertDialog.Title>
            {text && <AlertDialog.Description className="av-dialog-text" render={<div />}>{text}</AlertDialog.Description>}
            <div aria-live="polite">{failed && <p className="av-problem"><ErrorIcon /><span>That didn’t work. Check your connection and try again.</span></p>}</div>
            <div className="av-dialog-buttons"><Button ref={first} onClick={() => onOpenChange(false)} disabled={busy}>{safe}</Button><Button kind={danger ? 'danger' : 'main'} busy={busy} onClick={yes}>{action}</Button></div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

export interface SayOptions {
  tone?: Tone
  /** Takes back what was just done. Shows an Undo button. */
  undo?: () => void
  /** Another button, such as "Open". */
  action?: { label: string; run: () => void }
  /** Seconds. 0 stays until it is closed. Errors stay by themselves. */
  seconds?: number
}
type Asked = ConfirmWords & { answer: (yes: boolean) => void }
type Say = (words: ReactNode, options?: SayOptions) => () => void
type Ask = (words: ConfirmWords) => Promise<boolean>
export interface MessagesProps {
  /** 'inline' shows messages where this stands in the page, and not over it. The design decides when left out. */
  place?: 'inline' | 'over'
  /** What screen readers call the place where they show. Only needed when a page has more than one. */
  label?: string
}

function Shown() {
  const { toasts } = Toast.useToastManager<{ tone?: Tone }>()
  return toasts.map((t) => (
    <Toast.Root key={t.id} toast={t} swipeDirection={['down', 'left']} className="av-toast">
      <Toast.Content className="av-toast-inside">
        {t.data?.tone && t.data.tone !== 'info' && icons[t.data.tone]}
        <Toast.Title className="av-toast-words" render={<div />} />
        {t.actionProps && <Toast.Action className="av-toast-button" />}
        {(t.timeout === 0 || !t.actionProps) && <Toast.Close className="av-toast-button av-toast-close" aria-label="Close" aria-hidden={false}><CloseIcon /></Toast.Close>}
      </Toast.Content>
    </Toast.Root>
  ))
}

/**
 * A say, an ask and a Messages that belong together, and hear nothing from the others. For a page with two areas that
 * each show their own messages, such as an editor and its preview. Most sites need only the ready ones.
 */
export function createMessages(): { say: Say; ask: Ask; Messages: (props: MessagesProps) => ReactNode } {
  const manager = Toast.createToastManager<{ tone?: Tone }>()
  let show: ((q: Asked) => void) | undefined
  const say: Say = (words, { tone, undo, action, seconds } = {}) => {
    const button = undo ? { label: 'Undo', run: undo } : action
    const timeout = seconds === undefined ? (tone === 'error' ? 0 : undefined) : seconds * 1000
    const id: string = manager.add({
      title: words, data: { tone }, priority: tone === 'error' ? 'high' : 'low', ...(timeout === undefined ? {} : { timeout }),
      ...(button ? { actionProps: { children: button.label, onClick: () => { button.run(); manager.close(id) } } } : {}),
    })
    return () => manager.close(id)
  }
  const ask: Ask = (words) => new Promise((answer) => {
    if (show) return show({ ...words, answer })
    console.error('@ananthvk/ui: ask() needs <Messages /> on the page. Nothing was asked, so the answer is no.')
    answer(false)
  })
  function Messages({ place, label }: MessagesProps) {
    const layer = useLayer()
    const design = useDesign()
    const [asked, setAsked] = useState<Asked | null>(null)
    const [open, setOpen] = useState(false)
    useEffect(() => {
      const mine = (q: Asked) => { setAsked((before) => { before?.answer(false); return q }); setOpen(true) }
      show = mine
      return () => { if (show === mine) show = undefined }
    }, [])
    const inline = (place ?? design?.toast.place) === 'inline'
    const view = <Toast.Viewport {...(label && { 'aria-label': label })} className="av-toasts" data-inline={inline || undefined}><Shown /></Toast.Viewport>
    return <>
      <Toast.Provider toastManager={manager} timeout={(design?.toast.seconds ?? 6) * 1000} limit={3}>
        {inline ? view : <Toast.Portal container={layer}>{view}</Toast.Portal>}
      </Toast.Provider>
      {asked && <Confirm {...asked} open={open} onOpenChange={(o) => { setOpen(o); if (!o) asked.answer(false) }} onConfirm={() => asked.answer(true)} />}
    </>
  }
  return { say, ask, Messages }
}

const ready = createMessages()
/** Shows a short message for a few seconds. It works anywhere in the code, as long as <Messages /> is on the page. Returns a function that takes it away. */
export const say = ready.say
/** Asks and waits: if (await ask({ title: 'Delete this backup?', action: 'Delete' })) … It needs <Messages /> on the page. */
export const ask = ready.ask
/** Put this once inside the Theme, or once on the page. say() and ask() show up here. */
export const Messages = ready.Messages
