'use client'
import { Field as Base } from '@base-ui/react/field'
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { SliderField } from './Amount.js'
import { Below, field, type FieldWords } from './Field.js'
import { hueName, lch, maxChroma, oklchText, readAnyColour, rgb, rgb255, wrap } from './system/color.js'

const SIZE = 260, R = SIZE / 2 - 14
/** Around the disc is hue, and outwards is strength, as a share of what a screen can show at this lightness. */
function paint(canvas: HTMLCanvasElement, L: number, limits: number[]) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const n = canvas.width, mid = n / 2, radius = (R * n) / SIZE, image = ctx.createImageData(n, n)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = x + 0.5 - mid, dy = y + 0.5 - mid, far = Math.hypot(dx, dy)
    if (far > radius + 1) continue
    const hue = wrap((Math.atan2(-dy, dx) * 180) / Math.PI)
    const [r, g, b] = rgb255(L, limits[Math.floor(hue)]! * Math.min(1, far / radius), hue)
    image.data.set([r!, g!, b!, 255 * Math.min(1, radius + 1 - far)], (y * n + x) * 4)
  }
  ctx.putImageData(image, 0, 0)
}

export interface ColourFieldProps extends FieldWords {
  /** As #rrggbb. */
  value: string
  onValueChange: (colour: string) => void
  /** Goes back to no colour of its own. Shows a button for it. */
  onClear?: () => void
  clearLabel?: string
  /** Leaves out the wheel, when the page already has one for this colour. */
  noWheel?: boolean
}
/** Any colour: typed as #70CFFF or oklch(0.8 0.12 230), or picked on a wheel that opens below. */
export function ColourField({ label, hint, error, className, value, onValueChange, onClear, clearLabel = 'Clear', noWheel }: ColourFieldProps) {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState<string | null>(null)
  const [bad, setBad] = useState(false)
  const shown = typed ?? value.toUpperCase()
  // Said after leaving the field and not while typing. What was typed stays.
  const done = () => { const hex = typed === null ? value : readAnyColour(typed); setBad(!hex); if (hex) setTyped(null) }
  useEffect(() => { if (document.activeElement !== input.current) { setTyped(null); setBad(false) } }, [value])
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className={field(className)}>
      <Base.Root invalid={bad || !!error}>
      <Base.Label className="av-label">{label}</Base.Label>
      <div className="av-colour">
        {noWheel ? <span className="av-swatch" style={{ backgroundColor: value }} /> : <button type="button" className="av-swatch" aria-expanded={open} aria-label={typeof label === 'string' ? `${label}, pick on a wheel` : 'Pick on a wheel'} style={{ backgroundColor: value }} onClick={() => setOpen(!open)} />}
        <Base.Control ref={input} className="av-input" spellCheck={false} autoComplete="off" value={shown} onValueChange={(text) => { setTyped(text); const hex = text.trim().replace('#', '').length === 3 ? null : readAnyColour(text); if (hex) { setBad(false); onValueChange(hex.toUpperCase()) } }} onBlur={done} onKeyDown={(e) => { if (e.key === 'Enter') { const hex = readAnyColour(shown); if (hex) onValueChange(hex.toUpperCase()); done() } }} />
        {onClear && <button type="button" className="av-link" aria-label={typeof label === 'string' ? `${clearLabel}, ${label}` : undefined} onClick={onClear}>{clearLabel}</button>}
      </div>
      <Below hint={hint} error={error ?? (bad && 'Write it like #70CFFF or oklch(0.8 0.12 230).')} />
      </Base.Root>
      {/* Outside the field, or its sliders would take over the field's name. */}
      {open && <Wheel label={typeof label === 'string' ? label : 'Colour'} value={value} onValueChange={onValueChange} />}
    </div>
  )
}

function Wheel({ label, value, onValueChange }: { label: string; value: string; onValueChange: (v: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  // Rounding to hex would make the sliders drift, so the exact values are kept until the colour changes somewhere else.
  const [kept, keep] = useState<{ hex: string; lch: [number, number, number] } | null>(null)
  const [L, C, H] = kept?.hex === value.toUpperCase() ? kept.lch : lch(value)
  const limits = useMemo(() => Array.from({ length: 360 }, (_, h) => maxChroma(L, h)), [L])
  const limit = limits[Math.floor(wrap(H))] || 0.0001, share = Math.min(1, C / limit)
  useEffect(() => { if (canvas.current) paint(canvas.current, L, limits) }, [L, limits])
  const send = (l: number, c: number, h: number) => { const hex = rgb(l, c, h).toUpperCase(); keep({ hex, lch: [l, c, h] }); onValueChange(hex) }
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect(), dx = e.clientX - box.left - box.width / 2, dy = e.clientY - box.top - box.height / 2
    const hue = wrap((Math.atan2(-dy, dx) * 180) / Math.PI)
    send(L, limits[Math.floor(hue)]! * Math.min(1, Math.hypot(dx, dy) / ((R / SIZE) * box.width)), hue)
  }
  const turn = (H * Math.PI) / 180, put = (n: number) => `${((SIZE / 2 + n * R * share) / SIZE) * 100}%`
  return (
    <div className="av-picker" role="group" aria-label={`${label}, wheel`}>
      {/* The sliders below do the same from the keyboard. */}
      <div className="av-wheel" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e) }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) at(e) }}>
        <canvas ref={canvas} width={SIZE} height={SIZE} aria-hidden="true" />
        <span className="av-wheel-dot" style={{ left: put(Math.cos(turn)), top: put(-Math.sin(turn)), backgroundColor: value }} />
      </div>
      <div className="av-picker-sliders">
        <SliderField label="Hue" value={Math.round(H) % 360} max={359} unit="°" onValueChange={(h) => send(L, share * maxChroma(L, h), h)} />
        <SliderField label="Strength" value={Math.round(share * 100)} unit="%" onValueChange={(s) => send(L, (s / 100) * limit, H)} />
        <SliderField label="Lightness" value={Math.round(L * 100)} unit="%" onValueChange={(l) => send(l / 100, share * maxChroma(l / 100, H), H)} />
        <p className="av-hint" role="status">{hueName(value)}, {oklchText(value)}</p>
      </div>
    </div>
  )
}
