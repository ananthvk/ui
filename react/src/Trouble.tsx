'use client'
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Button } from './Button.js'
import { ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from './icons.js'

const watch = (run: () => void) => { addEventListener('online', run); addEventListener('offline', run); return () => { removeEventListener('online', run); removeEventListener('offline', run) } }
/** Whether the device has a connection. False is certain. True only means there is a network, so a request can still fail. */
export const useOnline = (): boolean => useSyncExternalStore(watch, () => navigator.onLine, () => true)

export type TroubleKind = 'failed' | 'offline' | 'denied' | 'ended' | 'missing' | 'broken'
const big = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** What is said when nothing better is known: what happened, then what to do. */
export const troubleWords: Record<TroubleKind, (what?: string) => { title: string; text: string }> = {
  failed: (w) => ({ title: `${big(w ?? 'this')} couldn’t load`, text: 'The connection or the server didn’t answer. Try again in a moment.' }),
  offline: (w) => ({ title: 'You’re offline', text: `${big(w ?? 'this')} will load once you’re connected again.` }),
  denied: (w) => ({ title: `You don’t have access to ${w ?? 'this page'}`, text: 'Ask the person who runs it to let you in, or sign in with another account.' }),
  ended: () => ({ title: 'You’ve been signed out', text: 'Sign in again to go on from here.' }),
  missing: (w) => ({ title: `We can’t find ${w ?? 'this page'}`, text: 'It may have moved or been deleted, or the address has a typo.' }),
  broken: (w) => ({ title: `${big(w ?? 'this part')} stopped working`, text: 'The rest of the page still works. Try again, and reload the page if it happens twice.' }),
}
const cable = <><path d="M6 78h34a14 14 0 0 0 14-14V50" /><path d="M40 28h28v10a14 14 0 0 1-28 0zM47 28V16M61 28V16" /><path className="av-trouble-hot" d="M84 50l12-10M88 66h14M84 82l12 8" /><path d="M118 52h20v28h-20zM138 66h16" /></>
const lock = <><path className="av-trouble-box" d="M8 50h72v50H8z" /><path d="M22 50V36a22 22 0 0 1 44 0v14" /><path className="av-trouble-hot" d="M44 68v14" /></>
const gap = <><path className="av-trouble-box" d="M10 20h38v76H10zM112 20h38v76h-38z" /><path className="av-trouble-hot av-trouble-dots" d="M62 20h36v76H62z" /></>
const crack = <><path className="av-trouble-box" d="M74 18H16v80h46l10-22-12-16 14-20z" /><path d="M94 18h50v80H82l12-24-12-16 12-20z" /></>
const drawings: Record<TroubleKind, ReactNode> = { failed: cable, offline: cable, denied: lock, ended: lock, missing: gap, broken: crack }

export interface TroubleProps {
  /** 'failed' turns into 'offline' by itself while the device has no connection. */
  kind?: TroubleKind
  /** What is missing, in the middle of a sentence, such as "the services". */
  what?: string
  /** Words of your own, when you know more about what happened. */
  title?: string
  text?: ReactNode
  /** Shows "Try again". It also runs by itself when the connection is back. */
  onRetry?: () => unknown
  /** Another way on, such as a link home or a button to sign in. */
  action?: ReactNode
  /** What someone who helps would ask for, such as a request number. Closed at first. */
  details?: string
  level?: 1 | 2 | 3 | 4
  /** Only words, for a small place. */
  small?: boolean
}
/** In place of something that can't be shown. It says what happened in plain words, and what to do next. */
export function Trouble({ kind = 'failed', what, title, text, onRetry, action, details, level = 2, small }: TroubleProps) {
  const online = useOnline()
  const now = kind === 'failed' && !online ? 'offline' : kind
  const words = troubleWords[now](what), Title = `h${level}` as const
  const [busy, setBusy] = useState(false)
  const here = useRef(true)
  useEffect(() => { here.current = true; return () => { here.current = false } }, [])
  // If it fails again this stays, and whoever asked already knows why.
  const again = async () => { setBusy(true); try { await onRetry?.() } catch { /* Still in trouble. */ } finally { if (here.current) setBusy(false) } }
  const latest = useRef(again)
  latest.current = again
  const waits = !!onRetry && (kind === 'failed' || kind === 'offline')
  useEffect(() => {
    if (!waits) return
    const back = () => void latest.current()
    addEventListener('online', back)
    return () => removeEventListener('online', back)
  }, [waits])
  return (
    <div className="av-empty av-trouble" role="alert">
      {!small && <svg className="av-trouble-art" viewBox="0 0 160 112" aria-hidden="true">{drawings[now]}</svg>}
      <Title>{title ?? words.title}</Title>
      <p>{text ?? words.text}</p>
      {(onRetry || action) && <div className="av-trouble-do">{onRetry && <Button kind={small ? 'plain' : 'main'} busy={busy} busyLabel="Trying again" onClick={again}>Try again</Button>}{action}</div>}
      {details && <details className="av-trouble-more"><summary>Details for support</summary><code>{details}</code></details>}
    </div>
  )
}

export interface GuardProps {
  children: ReactNode
  /** What is inside, such as "the chart". */
  what?: string
  /** To report it. Nothing is sent anywhere by itself. */
  onError?: (error: unknown) => void
  /** Clears the trouble when it changes, such as the address of the page. */
  resetKey?: string | number
  small?: boolean
  level?: 1 | 2 | 3 | 4
}
/** Around a part that could break, such as a chart or one page of an app. If it does, only that part is replaced and the rest goes on working. */
export class Guard extends Component<GuardProps, { broken: boolean }> {
  override state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  override componentDidCatch(error: unknown) { this.props.onError?.(error) }
  override componentDidUpdate(before: GuardProps) { if (this.state.broken && before.resetKey !== this.props.resetKey) this.setState({ broken: false }) }
  override render() {
    const { children, what, small, level = 2 } = this.props
    return this.state.broken ? <Trouble kind="broken" {...(what ? { what } : {})} {...(small ? { small } : {})} level={level} onRetry={() => this.setState({ broken: false })} /> : children
  }
}

/** A line at the top of an app while there is no connection, and a short word when it is back. Put it once, above the page. */
export function Offline({ children = 'You’re offline. What you see may be out of date.', back = 'You’re back online.', offline }: { /** What still works, or what waits, such as "You’re offline. 2 changes are kept here." */ children?: ReactNode; back?: ReactNode; /** When the app knows better than the device. */ offline?: boolean }) {
  const online = useOnline(), off = offline ?? !online
  const [was, setWas] = useState(false)
  useEffect(() => {
    if (off) return setWas(true)
    const t = setTimeout(() => setWas(false), 4000)
    return () => clearTimeout(t)
  }, [off])
  // The element is always there, or a screen reader would miss its first words.
  return <div className="av-offline" role="status">{off ? <div data-off=""><WarningIcon /><span>{children}</span></div> : was && <div><SuccessIcon /><span>{back}</span></div>}</div>
}

/** How saving went, for something that saves by itself. Put it beside what is saved. */
export function Saved({ state, at, onRetry }: { /** 'kept' is on this device only, until there is a connection. */ state: 'saving' | 'saved' | 'kept' | 'failed'; at?: Date; onRetry?: () => void }) {
  return (
    <span className="av-saved" role="status" data-state={state}>
      {state === 'saving' ? 'Saving' : state === 'saved' ? <><SuccessIcon />Saved{at && ` at ${at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}</> : state === 'kept' ? <><InfoIcon />Kept on this device</> : <><ErrorIcon />Not saved{onRetry && <Button kind="quiet" onClick={onRetry}>Try again</Button>}</>}
    </span>
  )
}

const read = (key: string) => { try { return localStorage.getItem(key) } catch { return null } }
/**
 * Text that outlives a failed send, a reload and a closed tab. It stays on this device until clear() is called, which you do once it is sent.
 * Never for passwords, card numbers or codes.
 */
export function useDraft(key: string, initial = ''): { value: string; set: (value: string) => void; clear: () => void; /** It was typed earlier and brought back. */ restored: boolean } {
  const at = `draft:${key}`
  const [value, put] = useState(initial)
  const [restored, setRestored] = useState(false)
  useEffect(() => { const kept = read(at); put(kept ?? initial); setRestored(kept !== null && kept !== initial) }, [at]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = useCallback((text: string) => { put(text); try { localStorage.setItem(at, text) } catch { /* Full or not allowed. It is still on the page. */ } }, [at])
  const clear = useCallback(() => { put(initial); setRestored(false); try { localStorage.removeItem(at) } catch { /* Nothing was kept. */ } }, [at, initial])
  return { value, set, clear, restored }
}
