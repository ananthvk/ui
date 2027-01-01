'use client'
import { Field as Base } from '@base-ui/react/field'
import { useRef, useState, type DragEvent } from 'react'
import { Below, field, Words, type FieldWords } from './Field.js'
import { CloseIcon, UploadIcon } from './icons.js'

export interface FileFieldProps extends FieldWords {
  /** Which files, as in HTML, such as "image/*" or ".json". */
  accept?: string
  multiple?: boolean
  /** The largest a file may be, in MB. */
  maxSize?: number
  onFiles?: (files: File[]) => void
  /** The words on the button. */
  button?: string
  name?: string
  disabled?: boolean
  required?: boolean
}
const size = (n: number) => (n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toFixed(1)} MB`)
/** Dropped files skip the browser's own check of accept, and so do some phones. */
export const fits = (f: { name: string; type: string }, accept = '') => !accept.trim() || accept.split(',').map((a) => a.trim().toLowerCase()).some((a) => (a.startsWith('.') ? f.name.toLowerCase().endsWith(a) : a.endsWith('/*') ? f.type.startsWith(a.slice(0, -1)) : f.type === a))
const kinds = (accept: string) => accept.split(',').map((a) => a.trim()).map((a) => (a === 'image/*' ? 'a picture' : a === 'video/*' ? 'a video' : a === 'audio/*' ? 'a sound' : a.replace(/^.*\//, '.'))).join(' or ')
/** A real file input, so it works in any form. Files can also be dropped on it. */
export function FileField({ label, hint, error, optional, className, accept, multiple, maxSize, onFiles, button = multiple ? 'Choose files' : 'Choose a file', name, disabled, required }: FileFieldProps) {
  const input = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [over, setOver] = useState(false)
  const [refused, setRefused] = useState('')
  const take = (list: File[]) => {
    const wrong = list.find((f) => !fits(f, accept)), heavy = maxSize ? list.find((f) => f.size > maxSize * 1e6) : undefined
    setRefused(wrong ? `${wrong.name} is not a kind of file that works here.${accept ? ` Choose ${kinds(accept)}.` : ''}` : heavy ? `${heavy.name} is ${size(heavy.size)}. The most is ${maxSize} MB.` : '')
    const good = wrong || heavy ? [] : list
    if (!good.length && input.current) input.current.value = ''
    setFiles(good)
    onFiles?.(good)
  }
  const clear = () => { if (input.current) { input.current.value = ''; input.current.focus() } take([]) }
  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    if (disabled || !input.current || !e.dataTransfer.files.length) return
    const box = new DataTransfer()
    for (const f of [...e.dataTransfer.files].slice(0, multiple ? undefined : 1)) box.items.add(f)
    input.current.files = box.files
    take([...box.files])
  }
  return (
    <Base.Root className={field(className)} invalid={!!(error || refused)} disabled={disabled} name={name}>
      <Base.Label className="av-label"><Words label={label} optional={optional} /></Base.Label>
      <div className="av-file" data-over={over || undefined} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <span className="av-file-pick">
          <Base.Control render={<input type="file" accept={accept} multiple={multiple} />} ref={input} required={required} className="av-file-input" onChange={(e) => take([...((e.target as HTMLInputElement).files ?? [])])} />
          <span className="av-button" data-disabled={disabled ? '' : undefined} aria-hidden="true"><UploadIcon /><span>{button}</span></span>
        </span>
        <span className="av-file-name" role="status">{files.length > 1 ? `${files.length} files, ${size(files.reduce((n, f) => n + f.size, 0))}` : files[0] ? <>{files[0].name} <small>{size(files[0].size)}</small></> : <small>{multiple ? 'Or drop them here' : 'Or drop it here'}</small>}</span>
        {files.length > 0 && <button type="button" className="av-dots" aria-label={`Take away ${files.length > 1 ? 'the files' : files[0]!.name}`} onClick={clear}><CloseIcon /></button>}
      </div>
      <Below hint={hint} error={error || refused} />
    </Base.Root>
  )
}
