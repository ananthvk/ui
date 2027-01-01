'use client'
import { Menu as Base } from '@base-ui/react/menu'
import type { ReactElement, ReactNode } from 'react'
import { buttonClass } from './Button.js'
import { CheckIcon, DotsIcon, DownIcon, RightIcon } from './icons.js'
import { useLayer } from './ThemeArea.js'

export interface MenuProps {
  /** The words on the button, or its name for screen readers when it shows three dots. */
  label: string
  /** Three dots instead of words, for a menu that belongs to one thing, such as a row in a table. */
  dots?: boolean
  icon?: ReactNode
  kind?: 'plain' | 'main'
  /** Another element to open it, such as an avatar. It has to be a button. */
  trigger?: ReactElement
  align?: 'start' | 'end'
  disabled?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}
export function Menu({ label, dots, icon, kind, trigger, align = dots ? 'end' : 'start', disabled, open, onOpenChange, children }: MenuProps) {
  const layer = useLayer()
  return (
    <Base.Root open={open} onOpenChange={onOpenChange && ((o) => onOpenChange(o))} disabled={disabled} modal={false}>
      {trigger ? <Base.Trigger render={trigger} /> : dots
        ? <Base.Trigger className="av-dots" aria-label={label} title={label}><DotsIcon /></Base.Trigger>
        : <Base.Trigger className={`${buttonClass(kind)} av-menu-button`}>{icon}<span>{label}</span><span className="av-caret"><DownIcon /></span></Base.Trigger>}
      <Base.Portal container={layer}>
        <Base.Positioner className="av-place" sideOffset={6} collisionPadding={12} align={align}>
          <Base.Popup className="av-menu">{children}</Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}

interface ItemProps {
  children: ReactNode
  icon?: ReactNode
  /** Shown at the right, such as "Ctrl S". The site has to listen for the keys itself. */
  keys?: string
  disabled?: boolean
}
const Inside = ({ icon, children, keys }: ItemProps) => <>{icon}<span className="av-item-words">{children}</span>{keys && <kbd>{keys}</kbd>}</>
/** Does something. With href it goes somewhere, and is a real link. */
export function MenuItem({ onClick, href, danger, ...p }: ItemProps & { onClick?: () => void; href?: string; /** Deletes something. Put it last, after a line. */ danger?: boolean }) {
  const className = `av-item${danger ? ' av-item-danger' : ''}`
  return href && !p.disabled
    ? <Base.LinkItem href={href} closeOnClick className={className} onClick={onClick}><Inside {...p} /></Base.LinkItem>
    : <Base.Item disabled={p.disabled} className={className} onClick={onClick}><Inside {...p} /></Base.Item>
}
export const MenuLine = () => <Base.Separator className="av-menu-line" />
export const MenuGroup = ({ label, children }: { label: string; children: ReactNode }) => <Base.Group><Base.GroupLabel className="av-menu-label">{label}</Base.GroupLabel>{children}</Base.Group>
/** On or off. The menu stays open, so several can be changed. */
export const MenuCheck = ({ checked, defaultChecked, onCheckedChange, ...p }: ItemProps & { checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void }) => (
  <Base.CheckboxItem checked={checked} defaultChecked={defaultChecked} onCheckedChange={(v) => onCheckedChange?.(v)} disabled={p.disabled} className="av-item"><Inside {...p} /><Base.CheckboxItemIndicator className="av-item-mark"><CheckIcon /></Base.CheckboxItemIndicator></Base.CheckboxItem>
)
/** One of a few. */
export const MenuChoice = <V extends string>({ label, value, onValueChange, options }: { label: string; value: V; onValueChange: (value: V) => void; options: readonly { value: V; label: string; icon?: ReactNode }[] }) => (
  <MenuGroup label={label}>
    <Base.RadioGroup value={value} onValueChange={(v) => onValueChange(v as V)}>
      {options.map((o) => <Base.RadioItem key={o.value} value={o.value} className="av-item"><Inside icon={o.icon}>{o.label}</Inside><Base.RadioItemIndicator className="av-item-mark"><CheckIcon /></Base.RadioItemIndicator></Base.RadioItem>)}
    </Base.RadioGroup>
  </MenuGroup>
)
/** A menu inside a menu. One level is enough. */
export function MenuMore({ label, icon, children }: { label: string; icon?: ReactNode; children: ReactNode }) {
  const layer = useLayer()
  return (
    <Base.SubmenuRoot>
      <Base.SubmenuTrigger className="av-item"><Inside icon={icon}>{label}</Inside><span className="av-item-mark"><RightIcon /></span></Base.SubmenuTrigger>
      <Base.Portal container={layer}><Base.Positioner className="av-place" sideOffset={4} alignOffset={-8} collisionPadding={12}><Base.Popup className="av-menu">{children}</Base.Popup></Base.Positioner></Base.Portal>
    </Base.SubmenuRoot>
  )
}
