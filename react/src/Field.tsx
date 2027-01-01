'use client'
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { Field as Base } from '@base-ui/react/field'
import { Select as BaseSelect } from '@base-ui/react/select'
import { Switch as BaseSwitch } from '@base-ui/react/switch'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { CheckIcon, DownIcon, ErrorIcon, MinusIcon } from './icons.js'
import { useLayer } from './ThemeArea.js'

export interface FieldWords {
  label: ReactNode
  /** Help that stays visible, below the field. */
  hint?: ReactNode
  /** What is wrong and how to fix it. While it is set, the field is marked as wrong. */
  error?: ReactNode
  /** Says "optional" after the label. */
  optional?: boolean
  className?: string
}
export const Words = ({ label, optional }: Pick<FieldWords, 'label' | 'optional'>) => <>{label}{optional && <span className="av-optional"> (optional)</span>}</>
export function Below({ hint, error }: Pick<FieldWords, 'hint' | 'error'>) {
  return <>
    {hint && <Base.Description className="av-hint">{hint}</Base.Description>}
    {/* The box is always there, so that a screen reader says a message that appears in it. */}
    <div className="av-problem-box" aria-live="polite">{error && <Base.Error match className="av-problem"><ErrorIcon /><span>{error}</span></Base.Error>}</div>
  </>
}
export const field = (className?: string) => `av-field${className ? ` ${className}` : ''}`

type Input = Omit<ComponentPropsWithRef<'input'>, 'className' | 'children' | 'defaultValue' | 'value'>
export interface TextFieldProps extends FieldWords, Input {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Stands inside the field, before the text. */
  icon?: ReactNode
  /** A unit or ending inside the field, such as "MB". */
  after?: ReactNode
  /** How many lines high. More than one makes it a text area. */
  lines?: number
}
export function TextField({ label, hint, error, optional, className, icon, after, lines, onValueChange, disabled, name, ...rest }: TextFieldProps) {
  return (
    <Base.Root className={field(className)} invalid={!!error} disabled={disabled} name={name}>
      <Base.Label className="av-label"><Words label={label} optional={optional} /></Base.Label>
      <div className="av-control" data-icon={icon ? '' : undefined}>
        {icon && <span className="av-before" aria-hidden="true">{icon}</span>}
        <Base.Control {...rest} className="av-input" onValueChange={onValueChange && ((v: string) => onValueChange(v))} {...(lines && lines > 1 ? { render: <textarea rows={lines} /> } : {})} />
        {after && <span className="av-after">{after}</span>}
      </div>
      <Below hint={hint} error={error} />
    </Base.Root>
  )
}

export interface Option<V extends string = string> { value: V; label: string; icon?: ReactNode; disabled?: boolean }
export interface SelectFieldProps<V extends string> extends FieldWords {
  options: readonly Option<V>[]
  value?: V | null
  defaultValue?: V
  onValueChange?: (value: V) => void
  /** Shown until something is chosen. */
  placeholder?: string
  name?: string
  disabled?: boolean
  required?: boolean
}
export function SelectField<V extends string>({ label, hint, error, optional, className, options, value, defaultValue, onValueChange, placeholder = 'Choose one', name, disabled, required }: SelectFieldProps<V>) {
  const layer = useLayer()
  return (
    <Base.Root className={field(className)} invalid={!!error} disabled={disabled} name={name}>
      <BaseSelect.Root items={options} value={value} defaultValue={defaultValue ?? null} onValueChange={(v) => { if (v !== null) onValueChange?.(v as V) }} required={required} modal={false}>
        <BaseSelect.Label className="av-label"><Words label={label} optional={optional} /></BaseSelect.Label>
        <BaseSelect.Trigger className="av-input av-select">
          <BaseSelect.Value placeholder={placeholder} />
          <BaseSelect.Icon className="av-caret"><DownIcon /></BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal container={layer}>
          <BaseSelect.Positioner className="av-place" sideOffset={6} align="start" collisionPadding={12} alignItemWithTrigger={false}>
            <BaseSelect.Popup className="av-menu av-options">
              <BaseSelect.List>
                {options.map((o) => (
                  <BaseSelect.Item key={o.value} value={o.value} disabled={o.disabled} className="av-item">
                    {o.icon}
                    <BaseSelect.ItemText className="av-item-words">{o.label}</BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="av-item-mark"><CheckIcon /></BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
      <Below hint={hint} error={error} />
    </Base.Root>
  )
}

export interface CheckProps extends Omit<FieldWords, 'optional'> {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  name?: string
  value?: string
  disabled?: boolean
  required?: boolean
}
export function Checkbox({ label, hint, error, className, name, disabled, onCheckedChange, some, ...rest }: CheckProps & { /** Some of the things below it are on. */ some?: boolean }) {
  return (
    <Base.Root className={field(className)} invalid={!!error} disabled={disabled} name={name}>
      <Base.Label className="av-check">
        <BaseCheckbox.Root {...rest} indeterminate={some} onCheckedChange={(v) => onCheckedChange?.(v)} className="av-box"><BaseCheckbox.Indicator>{some ? <MinusIcon /> : <CheckIcon />}</BaseCheckbox.Indicator></BaseCheckbox.Root>
        <span>{label}</span>
      </Base.Label>
      <Below hint={hint} error={error} />
    </Base.Root>
  )
}
/** For something that is on or off right away. In a form that is sent later, use a Checkbox. */
export function Switch({ label, hint, error, className, name, disabled, onCheckedChange, ...rest }: CheckProps) {
  return (
    <Base.Root className={field(className)} invalid={!!error} disabled={disabled} name={name}>
      <Base.Label className="av-check">
        <BaseSwitch.Root {...rest} onCheckedChange={(v) => onCheckedChange?.(v)} className="av-switch"><BaseSwitch.Thumb className="av-thumb" /></BaseSwitch.Root>
        <span>{label}</span>
      </Base.Label>
      <Below hint={hint} error={error} />
    </Base.Root>
  )
}
