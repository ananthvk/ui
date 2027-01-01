'use client'
import { Combobox } from '@base-ui/react/combobox'
import { Field as Base } from '@base-ui/react/field'
import { Fieldset } from '@base-ui/react/fieldset'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { Below, field, Words, type FieldWords, type Option } from './Field.js'
import { CheckIcon, DownIcon } from './icons.js'
import { useLayer } from './ThemeArea.js'

interface Picking<V extends string> {
  value?: V | null
  defaultValue?: V
  onValueChange?: (value: V) => void
  name?: string
  disabled?: boolean
}
export interface RadioFieldProps<V extends string> extends FieldWords, Picking<V> {
  options: readonly (Option<V> & { /** What it means, below its name. */ hint?: ReactNode })[]
  /** 'list' is a plain list. 'boxes' gives each answer a frame, for answers with a hint. 'tiles' puts them side by side, with a large icon. */
  kind?: 'list' | 'boxes' | 'tiles'
  required?: boolean
}
/** One of up to about five, with every answer in view. */
export function RadioField<V extends string>({ label, hint, error, optional, className, options, kind = 'list', value, defaultValue, onValueChange, name, disabled, required }: RadioFieldProps<V>) {
  return (
    <Base.Root className={field(className)} invalid={!!error} disabled={disabled} name={name}>
      <Fieldset.Root className="av-radios" data-kind={kind} render={<RadioGroup {...(value === undefined ? {} : { value })} {...(defaultValue === undefined ? {} : { defaultValue })} onValueChange={(v) => onValueChange?.(v as V)} required={required} />}>
        <Fieldset.Legend className="av-label"><Words label={label} optional={optional} /></Fieldset.Legend>
        <div className="av-radio-list">
          {options.map((o) => (
            <Base.Item key={o.value} className="av-radio-item" disabled={o.disabled}>
              <Base.Label className="av-radio">
                <Radio.Root value={o.value} disabled={o.disabled} className="av-box av-round"><Radio.Indicator className="av-point" /></Radio.Root>
                {o.icon && <span className="av-radio-icon" aria-hidden="true">{o.icon}</span>}
                <span>{o.label}</span>
              </Base.Label>
              {o.hint && <Base.Description className="av-hint">{o.hint}</Base.Description>}
            </Base.Item>
          ))}
        </div>
      </Fieldset.Root>
      <Below hint={hint} error={error} />
    </Base.Root>
  )
}

export interface SegmentsProps<V extends string> extends Picking<V> {
  label: string
  /** Keeps the label for screen readers only, when what is around it already says it. */
  hideLabel?: boolean
  options: readonly (Omit<Option<V>, 'label'> & { label: ReactNode; /** Needed when the label isn't words. */ name?: string; /** How many there are. */ count?: number; style?: CSSProperties })[]
  /** Each answer on its own, on as many lines as it takes. For longer words, more than five, or pictures. */
  wrap?: boolean
  hint?: ReactNode
  className?: string
}
/** One of a few, and it counts right away. */
export function Segments<V extends string>({ label, hideLabel, options, wrap, value, defaultValue, onValueChange, name, disabled, hint, className }: SegmentsProps<V>) {
  const id = useId()
  return (
    <div className={field(className)}>
      <span id={id} className={hideLabel ? 'av-hidden' : 'av-label'}>{label}</span>
      <RadioGroup className={wrap ? 'av-options-wrap' : 'av-segments'} aria-labelledby={id} aria-describedby={hint ? `${id}h` : undefined} {...(value === undefined ? {} : { value })} {...(defaultValue === undefined ? {} : { defaultValue })} onValueChange={(v) => onValueChange?.(v as V)} name={name} disabled={disabled}>
        {options.map((o) => <Radio.Root key={o.value} value={o.value} disabled={o.disabled} nativeButton render={<button type="button" />} className={wrap ? 'av-option' : undefined} style={o.style} aria-label={o.name}>{o.icon}{o.label}{o.count !== undefined && <small>{o.count}</small>}</Radio.Root>)}
      </RadioGroup>
      {hint && <p id={`${id}h`} className="av-hint">{hint}</p>}
    </div>
  )
}

export interface SearchSelectProps<V extends string> extends FieldWords, Picking<V> {
  options: readonly Option<V>[]
  placeholder?: string
  required?: boolean
  /** Said when nothing matches what was typed. */
  nothing?: string
}
/** One of many. Typing narrows the list. */
export function SearchSelect<V extends string>({ label, hint, error, optional, className, options, value, defaultValue, onValueChange, placeholder = 'Type to search', name, disabled, required, nothing = 'Nothing matches. Try fewer letters.' }: SearchSelectProps<V>) {
  const layer = useLayer()
  const of = (v: V | null | undefined) => options.find((o) => o.value === v) ?? null
  return (
    <Base.Root className={field(className)} invalid={!!error} disabled={disabled} name={name}>
      <Combobox.Root items={options} {...(value === undefined ? {} : { value: of(value) })} defaultValue={of(defaultValue)} onValueChange={(o: Option<V> | null) => { if (o) onValueChange?.(o.value) }} isItemEqualToValue={(a: Option<V>, b: Option<V>) => a.value === b.value} itemToStringLabel={(o: Option<V>) => o.label} itemToStringValue={(o: Option<V>) => o.value} required={required} autoHighlight>
        <Base.Label className="av-label"><Words label={label} optional={optional} /></Base.Label>
        <Combobox.InputGroup className="av-control av-combo">
          <Combobox.Input className="av-input" placeholder={placeholder} />
          <Combobox.Trigger className="av-dots av-combo-open" aria-label="Show the list" aria-labelledby={undefined}><span className="av-caret"><DownIcon /></span></Combobox.Trigger>
        </Combobox.InputGroup>
        <Combobox.Portal container={layer}>
          <Combobox.Positioner className="av-place" sideOffset={6} align="start" collisionPadding={12}>
            <Combobox.Popup className="av-menu av-options">
              <Combobox.Empty className="av-menu-says">{nothing}</Combobox.Empty>
              <Combobox.List>
                {(o: Option<V>) => <Combobox.Item key={o.value} value={o} disabled={o.disabled} className="av-item">{o.icon}<span className="av-item-words">{o.label}</span><Combobox.ItemIndicator className="av-item-mark"><CheckIcon /></Combobox.ItemIndicator></Combobox.Item>}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      <Below hint={hint} error={error} />
    </Base.Root>
  )
}
