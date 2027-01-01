import { useState, type ReactNode } from 'react'
import { Segments } from '@ananthvk/ui'

/** A part that comes in a few versions, with the one that is the default first. */
export function Pick<K extends string>({ title, param, options, children }: { title: string; param: string; options: readonly (readonly [K, string, string])[]; children: (kind: K) => ReactNode }) {
  const [kind, setKind] = useState<K>(() => options.find(([k]) => k === new URLSearchParams(location.search).get(param))?.[0] ?? options[0]![0])
  return (
    <section className="pick">
      <div className="pick-words">
        <h2>{title}</h2>
        <Segments label={`Version of ${title.toLowerCase()}`} hideLabel value={kind} onValueChange={setKind} options={options.map(([value, label]) => ({ value, label }))} />
        <p>{options.find(([k]) => k === kind)![2]}</p>
      </div>
      <div className="pick-part">{children(kind)}</div>
    </section>
  )
}
