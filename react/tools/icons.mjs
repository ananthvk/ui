// Writes the few icons the components need to src/icons.tsx. Phosphor, in the weight its job asks for.
import { readFileSync, writeFileSync } from 'node:fs'
const at = (weight, name) => readFileSync(new URL(`../node_modules/@phosphor-icons/core/assets/${weight}/${name}${weight === 'regular' ? '' : `-${weight}`}.svg`, import.meta.url), 'utf8')
const use = {
  Check: ['bold', 'check'], Minus: ['bold', 'minus'], Close: ['bold', 'x'], Down: ['bold', 'caret-down'], Right: ['bold', 'caret-right'], Left: ['bold', 'caret-left'],
  Up: ['bold', 'arrow-up'], Sort: ['bold', 'arrows-down-up'], Search: ['bold', 'magnifying-glass'], Dots: ['bold', 'dots-three'],
  Plus: ['bold', 'plus'], Upload: ['bold', 'upload-simple'], Copy: ['bold', 'copy'], Calendar: ['bold', 'calendar-blank'], Keyboard: ['bold', 'keyboard'], Sun: ['bold', 'sun'], Moon: ['bold', 'moon'],
  Success: ['fill', 'check-circle'], Warning: ['fill', 'warning'], Error: ['fill', 'warning-circle'], Info: ['fill', 'info'],
}
// The same signs as one plain line, for a design with icon.style 'line'. Drawn for the design site, 24 by 24.
const line = {
  Check: 'M5 12.5 9.500 17 19 7', Minus: 'M5 12h14', Close: 'M6 6l12 12M18 6 6 18', Down: 'M6 9.5l6 6 6-6', Right: 'M9.5 6l6 6-6 6', Left: 'M14.5 6l-6 6 6 6',
  Up: 'M12 19V5M6.500 10.500 12 5l5.500 5.500', Sort: 'M8 5v14M4.500 15.500 8 19l3.500-3.500M16 19V5M12.500 8.500 16 5l3.500 3.500', Search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0zM15.5 15.5 20 20', Dots: 'M5 12h0M12 12h0M19 12h0',
  Plus: 'M12 5v14M5 12h14', Upload: 'M12 15V4.5M7.5 9 12 4.5 16.5 9M4.5 15v4.5h15V15', Copy: 'M9 9h10.500v10.500H9zM6 15H4.500V4.500H15V6', Calendar: 'M4.500 6h15v13.500h-15zM4.500 10.500h15M8.500 3.500V7M15.500 3.500V7', Keyboard: 'M3.500 6h17v12h-17zM7 9.700h0M12 9.700h0M17 9.700h0M8 14.300h8',
  Sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.400 1.400M5.6 18.400 7 17M17 7l1.400-1.400', Moon: 'M19.500 14.200A8 8 0 0 1 9.800 4.500a8 8 0 1 0 9.700 9.700z',
  Success: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM8.5 12.2l2.4 2.4 4.6-5', Warning: 'M12 4.5 21 19.5H3zM12 10v4M12 16.8h0', Error: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM12 8v4.5M12 15.8h0', Info: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM12 11.500V16M12 8.200h0',
}
const licence = readFileSync(new URL('../node_modules/@phosphor-icons/core/LICENSE', import.meta.url), 'utf8').replace(/\r/g, '').trim()
const draw = ([n, [w, f]]) => `export const ${n}Icon = () => <Icon d="${[...at(w, f).matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join('')}" line="${line[n]}" />`
writeFileSync(new URL('../src/icons.tsx', import.meta.url), `/*! Phosphor Icons, https://phosphoricons.com\n\n${licence}\n*/\n// Written by tools/icons.mjs.\n// The stylesheet shows one of the two, as the design says.\nconst Icon = ({ d, line }: { d: string; line: string }) => <svg className="av-icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path className="av-icon-solid" d={d} /><path className="av-icon-line" transform="scale(10.667)" d={line} /></svg>\n${Object.entries(use).map(draw).join('\n')}\n`)
