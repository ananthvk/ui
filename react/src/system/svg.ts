// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import type { Design, SymbolId } from './types.js'

// An uploaded SVG keeps only drawing elements and plain attributes. It is also only ever shown as an image, where nothing in it can run.
const tags = new Set('svg g path rect circle ellipse line polyline polygon defs clippath mask lineargradient radialgradient stop use symbol title desc text tspan style pattern'.split(' '))
const attributes =
  /^(id|class|d|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|fx|fy|width|height|viewbox|preserveaspectratio|points|transform|fill|stroke|color|opacity|style|offset|stop-color|stop-opacity|gradientunits|gradienttransform|spreadmethod|patternunits|patterntransform|clippathunits|maskunits|maskcontentunits|(fill|stroke|clip|mask|font|text|paint|shape|vector|letter)-[a-z-]+|clip-path|mask|xmlns|href|xlink:href|dx|dy|pathlength|version)$/i
const unsafe = (v: string) => /@import|javascript:|expression\(|\\/i.test(v) || /url\(\s*["']?(?!\s*["']?#)/i.test(v)

/** Returns a safe SVG, or an empty string when the text isn't a drawing. */
export function cleanSVG(text: unknown): string {
  if (typeof text !== 'string' || !text || text.length > 300_000) return ''
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
  const root = doc.documentElement
  if (doc.querySelector('parsererror') || root.nodeName.toLowerCase() !== 'svg') return ''
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const tag = el.nodeName.toLowerCase()
    if (!tags.has(tag) || (tag === 'style' && unsafe(el.textContent ?? ''))) {
      el.remove()
      continue
    }
    for (const a of [...el.attributes]) {
      const known = attributes.test(a.name) || a.name === 'xmlns:xlink'
      if (!known || (/href$/i.test(a.name) && !a.value.trim().startsWith('#')) || unsafe(a.value)) el.removeAttribute(a.name)
    }
  }
  if (!root.querySelector('path,rect,circle,ellipse,line,polyline,polygon,text,use')) return ''
  if (!root.getAttribute('viewBox')) {
    const w = parseFloat(root.getAttribute('width') ?? '')
    const h = parseFloat(root.getAttribute('height') ?? '')
    if (!(w > 0 && h > 0)) return ''
    root.setAttribute('viewBox', `0 0 ${w} ${h}`)
  }
  const [, , w = 0, h = 0] = root.getAttribute('viewBox')!.trim().split(/[\s,]+/).map(Number)
  if (!(w > 0 && h > 0)) return ''
  root.setAttribute('width', String(w))
  root.setAttribute('height', String(h))
  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  return new XMLSerializer().serializeToString(root)
}

// Plain shapes to use until there is a real mark.
const symbol = (inside: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">${inside}</svg>`
export const symbols: Record<SymbolId, { name: string; svg: string }> = {
  quarter: { name: 'Quarters', svg: symbol('<path d="M30 6v24H6A24 24 0 0 1 30 6zM34 58V34h24a24 24 0 0 1-24 24zM34 6h24v24H34zM6 34h24v24H6z" fill="currentColor"/>') },
  rings: { name: 'Rings', svg: symbol('<circle cx="24" cy="32" r="17" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="40" cy="32" r="17" fill="none" stroke="currentColor" stroke-width="7"/>') },
  steps: { name: 'Steps', svg: symbol('<path d="M6 58V42h16V26h18V8h18v50z" fill="currentColor"/>') },
  petal: { name: 'Petals', svg: symbol('<path d="M30 30H6A24 24 0 0 1 30 6zM34 30V6a24 24 0 0 1 24 24zM30 34v24A24 24 0 0 1 6 34zM34 34h24a24 24 0 0 1-24 24z" fill="currentColor"/>') },
  gate: { name: 'Gate', svg: symbol('<path d="M8 58V32a24 24 0 0 1 48 0v26H42V32a10 10 0 0 0-20 0v26z" fill="currentColor"/>') },
  pair: { name: 'Pair', svg: symbol('<path d="M6 6h24v52H6zM34 32a24 24 0 0 1 24 24v2H34zM34 6h24v22H34z" fill="currentColor"/>') },
}
export const markFile = (d: Design) => d.mark.svg || symbols[d.mark.symbol].svg
export function svgRatio(svg: string): number {
  const [, , w = 1, h = 1] = (/viewBox="([^"]+)"/.exec(svg)?.[1] ?? '0 0 1 1').trim().split(/[\s,]+/).map(Number)
  return w / h
}
export const svgURL = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/[()']/g, (c) => '%' + c.charCodeAt(0).toString(16))}")`
