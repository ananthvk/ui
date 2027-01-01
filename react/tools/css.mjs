// Puts the stylesheets together after tsc. styles.css is everything with the default design, parts.css only the parts.
import { readFileSync, writeFileSync } from 'node:fs'
import { createDesign, resetCSS, themeCSS } from '../dist/theme.js'
const at = (f) => new URL(`../${f}`, import.meta.url)
const css = (f) => readFileSync(at(`src/styles/${f}.css`), 'utf8')
writeFileSync(at('dist/parts.css'), css('parts'))
writeFileSync(at('dist/styles.css'), `/* @ananthvk/ui. https://github.com/ananthvk/ui */\n@layer reset, base;\n${resetCSS}\n${css('base')}\n${themeCSS(createDesign())}\n${css('parts')}`)
