'use client'
import { Field as Base } from '@base-ui/react/field'
import { NumberField as BaseNumber } from '@base-ui/react/number-field'
import { Slider } from '@base-ui/react/slider'
import { useState, type ReactNode } from 'react'
import { Below, field, Words, type FieldWords } from './Field.js'
import { MinusIcon, PlusIcon } from './icons.js'

interface Range {
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  name?: string
}
export interface NumberFieldProps extends FieldWords, Range {
  value?: number | null
  defaultValue?: number
  onValueChange?: (value: number | null) => void
  /** A unit, such as "copies". */
  after?: ReactNode
  required?: boolean
}
/** A small number, with a button for one more and one fewer. */
export function NumberField({ label, hint, error, optional, className, min, max, step, disabled, name, value, defaultValue, onValueChange, after, required }: NumberFieldProps) {
  return (
    <Base.Root className={field(className)} invalid={!!error} disabled={disabled} name={name}>
      <BaseNumber.Root min={min} max={max} step={step} value={value} defaultValue={defaultValue} onValueChange={(v) => onValueChange?.(v)} required={required}>
        <Base.Label className="av-label"><Words label={label} optional={optional} /></Base.Label>
        <BaseNumber.Group className="av-count">
          <BaseNumber.Decrement className="av-button av-icon-only" aria-label="One fewer"><MinusIcon /></BaseNumber.Decrement>
          <span className="av-control"><BaseNumber.Input className="av-input" /></span>
          <BaseNumber.Increment className="av-button av-icon-only" aria-label="One more"><PlusIcon /></BaseNumber.Increment>
          {after && <span className="av-count-after">{after}</span>}
        </BaseNumber.Group>
      </BaseNumber.Root>
      <Below hint={hint} error={error} />
    </Base.Root>
  )
}

export interface SliderFieldProps extends Range {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** Runs once the slider is let go, for something slow such as saving. */
  onDone?: (value: number) => void
  /** Right after the number, such as "px" or " MB/s". */
  unit?: string
  /** Writes the value in its own way, such as 870 as "14:30". It takes the place of unit, and isn't for exact, where people type a plain number. */
  format?: (value: number) => string
  /** Lets people type the number too. */
  exact?: boolean
  hint?: ReactNode
  className?: string
}
/** An amount where about right is enough, and its effect shows at once. */
export function SliderField({ label, value, defaultValue, onValueChange, onDone, min = 0, max = 100, step = 1, unit = '', format, exact, disabled, name, hint, className }: SliderFieldProps) {
  const [own, setOwn] = useState(defaultValue ?? min)
  const now = value ?? own
  const [over, setOver] = useState('')
  const most = `${max} is the most it can be.`
  const says = format ?? ((v: number) => `${v}${unit}`)
  const put = (v: number) => { setOwn(v); onValueChange?.(v) }
  return (
    <div className={`${field(className)} av-slider`}>
      <Slider.Root value={now} onValueChange={put} onValueCommitted={(v) => onDone?.(v)} min={min} max={max} step={step} largeStep={Math.max(step, (max - min) / 10)} disabled={disabled} name={name} thumbAlignment="edge">
        <Slider.Label className="av-label">{label}</Slider.Label>
        {!exact && <output className="av-slider-now">{says(now)}</output>}
        <Slider.Control className="av-slider-control"><Slider.Track className="av-slider-track"><Slider.Indicator className="av-slider-part" /><Slider.Thumb className="av-slider-thumb" getAriaValueText={(_, v) => says(v)} /></Slider.Track></Slider.Control>
      </Slider.Root>
      {exact && (
        <BaseNumber.Root className="av-exact" value={now} onValueChange={(v) => { if (v === null) return; if (v > max || (v > min && v < max)) setOver(v > max ? most : ''); put(Math.min(max, Math.max(min, v))) }} onValueCommitted={(v) => { if (v !== null) onDone?.(v) }} min={min} max={max} step={step} disabled={disabled} format={{ useGrouping: false, maximumFractionDigits: 6 }}>
          <BaseNumber.Input className="av-input" aria-label={`${label}, exact value`} onBlur={(e) => { const v = Number(e.currentTarget.value.replace(',', '.')); if (v > max) setOver(most); if (v < min) setOver(`${min} is the least it can be.`) }} /><span aria-hidden="true">{unit.trim()}</span>
        </BaseNumber.Root>
      )}
      {/* The number moves back to where it may be, so it says why. */}
      {exact && <p className="av-hint" role="status">{over}</p>}
      {hint && <p className="av-hint">{hint}</p>}
    </div>
  )
}
