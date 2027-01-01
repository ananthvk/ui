'use client'
import { Button as Base } from '@base-ui/react/button'
import { useRender } from '@base-ui/react/use-render'
import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react'
import { Tip } from './Tip.js'

interface Shared {
  /** 'main' is the one thing to do on a screen. 'danger' only deletes. 'quiet' looks like a link. */
  kind?: 'plain' | 'main' | 'danger' | 'quiet'
  /** Any icon, such as <FloppyDisk weight="bold" /> from Phosphor. It comes before the words. */
  icon?: ReactNode
  /** As large as the buttons of a game, and as wide as their place. */
  big?: boolean
  className?: string
}
export interface ButtonProps extends Shared, Omit<ComponentPropsWithRef<'button'>, 'className'> {
  /** Shows only the icon. The children are still its name, for screen readers and in a Tip on hover and focus. */
  iconOnly?: boolean
  /** It is working. It can't be pressed again, and it keeps the focus. */
  busy?: boolean
  /** What it says while it works, such as "Saving". */
  busyLabel?: string
}
export interface ButtonLinkProps extends Shared, Omit<ComponentPropsWithRef<'a'>, 'className'> {
  /** The link of a router, such as <Link to="/start" />. */
  render?: ReactElement
}
export const buttonClass = (kind: Shared['kind'] = 'plain', more?: string) => [kind === 'quiet' ? 'av-link' : 'av-button', kind === 'main' && 'av-main', kind === 'danger' && 'av-danger', more].filter(Boolean).join(' ')

export function Button({ kind, icon, iconOnly, big, busy, busyLabel, className, children, disabled, type = 'button', ...rest }: ButtonProps) {
  const button = (
    <Base {...rest} type={type} disabled={disabled || busy} focusableWhenDisabled={busy ?? false} aria-busy={busy || undefined} className={buttonClass(kind, [iconOnly && 'av-icon-only', big && 'av-big', busy && 'av-busy', className].filter(Boolean).join(' '))}>
      {busy ? <span className="av-ring" aria-hidden="true" /> : icon}
      <span className={iconOnly ? 'av-hidden' : undefined}>{busy && busyLabel ? busyLabel : children}</span>
    </Base>
  )
  return iconOnly ? <Tip words={children}>{button}</Tip> : button
}

/** Goes somewhere, and looks like a button. It is a real link, so it opens in a new tab too. */
export function ButtonLink({ kind, icon, big, className, children, render, ...rest }: ButtonLinkProps) {
  return useRender({ defaultTagName: 'a', render, props: { ...rest, className: buttonClass(kind, [big && 'av-big', className].filter(Boolean).join(' ')), children: <>{icon}<span>{children}</span></> } })
}
