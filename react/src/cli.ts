#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { offered } from './system/looks.js'
import { fontFiles, propsFor, readOptions, themeCSS, type DesignOptions } from './theme.js'

const help = `Writes the design of a site as one CSS file, which goes after @ananthvk/ui/styles.css.

  npx ananthvk-ui theme --look quiet --accent "#4FD8D0" --out src/theme.css
  npx ananthvk-ui theme --from design.json --out src/theme.css

  --look     ${offered.map((l) => l.key).join(' or ')}
  --spacing  compact, balanced or roomy
  --accent   the accent colour, as #rrggbb. More of them go into --set as accents
  --start    light, dark or device
  --from     a file saved with Project JSON on design.ananthvk.com
  --set      any other settings as JSON, such as '{"radius":6,"button":{"height":46}}'
  --out      where to write. Without it, the CSS is printed`

const fail = (words: string): never => { console.error(words); process.exit(1) }
function run() {
  const { values: v, positionals: [what] } = parseArgs({ allowPositionals: true, options: { look: { type: 'string' }, spacing: { type: 'string' }, accent: { type: 'string' }, start: { type: 'string' }, from: { type: 'string' }, set: { type: 'string' }, out: { type: 'string' }, help: { type: 'boolean' } } })
  if (v.help || what !== 'theme') { console.log(help); if (!v.help && what) process.exitCode = 1; return }
  const options = { ...(v.set ? JSON.parse(v.set) : {}), ...(v.from ? { from: JSON.parse(readFileSync(v.from, 'utf8')) } : {}), ...(v.look ? { look: v.look } : {}), ...(v.spacing ? { spacing: v.spacing } : {}), ...(v.accent ? { accent: v.accent } : {}), ...(v.start ? { start: v.start } : {}) } as DesignOptions
  const { design, ignored } = readOptions(options)
  if (ignored.length) fail(`Not valid: ${ignored.join(', ')}. Every setting is in https://design.ananthvk.com/schema.json`)
  const props = propsFor(design)
  const also = props.length ? `/* This design also needs these, where the site uses the part: ${props.join(' ')} */\n` : ''
  const css = `/* Written by: npx ananthvk-ui theme. Run it again instead of editing this. */\n${also}${themeCSS(design)}`
  if (v.out) { writeFileSync(v.out, css); console.log(`Wrote ${v.out}. Its fonts:\n${fontFiles(design).map((f) => `import '${f}'`).join('\n')}${props.length ? `\nIt also needs these, where the site uses the part:\n${props.join('\n')}` : ''}`) } else process.stdout.write(css)
}
try { run() } catch (e) { fail(e instanceof Error ? e.message : String(e)) }
