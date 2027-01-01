'use client'
import { useEffect, useState, type ReactNode } from 'react'

export interface LoadingProps {
  /** What is loading, for screen readers. */
  label?: string
  /** About as many lines as there will be. */
  lines?: number
  /** Shapes of your own, out of <i className="av-shape" style={{ height: 200 }} />. */
  children?: ReactNode
  /** Said when it takes long. */
  slow?: ReactNode
  /** After how many seconds that is. */
  slowAfter?: number
  /** A way out then, such as a button that cancels. */
  action?: ReactNode
}
/** In place of something that is still loading. It stays away for the first moments, so a quick answer never flickers, and says so when it takes long. The design decides between shapes, a bar and a ring. */
export function Loading({ label = 'Loading', lines = 3, children, slow = 'Still loading. This takes longer than usual.', slowAfter = 10, action }: LoadingProps) {
  const [long, setLong] = useState(slowAfter <= 0)
  useEffect(() => { const t = setTimeout(() => setLong(true), slowAfter * 1000); return () => clearTimeout(t) }, [slowAfter])
  return (
    <div className="av-loading">
      <span className="av-hidden" role="status">{label}</span>
      <div className="av-loading-shapes" aria-hidden="true">{children ?? Array.from({ length: lines }, (_, i) => <div key={i}><i className="av-shape" style={{ width: `${[46, 58, 40][i % 3]}%` }} /><i className="av-shape" style={{ width: `${[26, 20, 30][i % 3]}%` }} /></div>)}</div>
      <div className="av-loading-bar" aria-hidden="true"><i /></div>
      <div className="av-loading-ring" aria-hidden="true"><i />{label}</div>
      <div className="av-loading-slow" role="status">{long && <p>{slow}</p>}</div>
      {long && action}
    </div>
  )
}

export interface EmptyProps {
  /** What is missing, such as "No backups yet". */
  title: string
  /** When something will be here, or how to get there. */
  text?: ReactNode
  /** One button. */
  action?: ReactNode
  level?: 1 | 2 | 3 | 4
  /** A drawing of your own. */
  art?: ReactNode
  /** What a few lines will look like, for a design that shows an example. */
  example?: readonly string[]
  /** Only words, for a small place. */
  small?: boolean
}
/** A screen with nothing in it yet. The design decides between dotted outlines, a drawing, an example and words alone. */
export function Empty({ title, text, action, level = 2, art, example, small }: EmptyProps) {
  const Title = `h${level}` as const
  return (
    <div className="av-empty">
      {!small && (art ?? <>
        <svg className="av-empty-dotted" viewBox="0 0 200 114" aria-hidden="true"><rect x="6" y="62" width="188" height="46" rx="9" /><rect x="6" y="6" width="188" height="46" rx="9" /></svg>
        <svg className="av-empty-drawing" viewBox="0 0 160 120" aria-hidden="true"><path className="av-empty-box" d="M30 52h100v46a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8z" /><path d="M30 52 14 32h48l18 20 18-20h48l-16 20" /><path className="av-empty-hot" d="M80 8v22M70 20l10 10 10-10" /></svg>
      </>)}
      {!small && !art && example && <div className="av-empty-example" aria-hidden="true">{example.map((e) => <div key={e}>{e}</div>)}</div>}
      <Title>{title}</Title>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}
