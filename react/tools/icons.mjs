// Writes the few icons the components need to src/icons.tsx. Phosphor, in the weight its job asks for.
import { readFileSync, writeFileSync } from 'node:fs'
const at = (weight, name) => readFileSync(new URL(`../node_modules/@phosphor-icons/core/assets/${weight}/${name}${weight === 'regular' ? '' : `-${weight}`}.svg`, import.meta.url), 'utf8')
const use = {
  Check: ['bold', 'check'], Minus: ['bold', 'minus'], Close: ['bold', 'x'], Down: ['bold', 'caret-down'], Right: ['bold', 'caret-right'], Left: ['bold', 'caret-left'],
  Up: ['bold', 'arrow-up'], Sort: ['bold', 'arrows-down-up'], Search: ['bold', 'magnifying-glass'], Dots: ['bold', 'dots-three'],
  Success: ['fill', 'check-circle'], Warning: ['fill', 'warning'], Error: ['fill', 'warning-circle'], Info: ['fill', 'info'],
}
const licence = readFileSync(new URL('../node_modules/@phosphor-icons/core/LICENSE', import.meta.url), 'utf8').replace(/\r/g, '').trim()
const draw = ([n, [w, f]]) => `export const ${n}Icon = () => <Icon d="${[...at(w, f).matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join('')}" />`
writeFileSync(new URL('../src/icons.tsx', import.meta.url), `/*! Phosphor Icons, https://phosphoricons.com\n\n${licence}\n*/\n// Written by tools/icons.mjs.\nconst Icon = ({ d }: { d: string }) => <svg className="av-icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d={d} /></svg>\n${Object.entries(use).map(draw).join('\n')}\n`)
