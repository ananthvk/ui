import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { themeScript } from '../src/ThemeSwitch.js'
import { lookIds, looks, offered } from '../src/system/looks.js'

// What the guide says about the looks comes from the design, so a new one is in it by itself: `npm run guide`.
const block = /(<!-- Written by `npm run guide`.*?-->\n)[\s\S]*?(<!-- \/guide -->)/
const text = [
  `Use one for a whole site, chosen by what the site is for. Without a choice it is ${offered[0]!.name}, \`${offered[0]!.key}\`.`,
  '',
  '| What the site is for | `look` | `spacing` |', '| --- | --- | --- |',
  ...offered.flatMap((l) => l.guide.uses.map(([what, step]) => `| ${what} | \`${l.key}\` | \`${step}\` |`)),
  '',
  ...offered.map((l) => `- **${l.name}**: ${l.guide.short}. ${l.guide.why}`),
].join('\n')
const updating = process.env.npm_lifecycle_event === 'guide'

describe('the guide', () => {
  it('says which look is for what, as the design does', () => {
    const now = readFileSync('AGENTS.md', 'utf8'), next = now.replace(block, `$1\n${text}\n\n$2`)
    expect(now).toMatch(block)
    if (updating) writeFileSync('AGENTS.md', next)
    else expect(now).toBe(next)
  })
  it('has the script that brings back the chosen theme, as it is in the package', () => expect(readFileSync('AGENTS.md', 'utf8')).toContain(`<script>${themeScript}</script>`))
  it('offers only the looks the design offers', () => {
    const hidden = lookIds.map((id) => looks[id]).filter((l) => l.hidden)
    const names = new RegExp(hidden.flatMap((l) => [l.key, l.name]).map((n) => `\\b${n}\\b`).join('|'), 'i')
    const files = ['AGENTS.md', 'README.md', 'src/cli.ts', '../README.md', '../AGENTS.md', '../DECISIONS.md', '../pictures/README.md', ...readdirSync('demo').filter((f) => f.endsWith('.tsx')).map((f) => `demo/${f}`)]
    expect(files.filter((f) => names.test(readFileSync(f, 'utf8')))).toEqual([])
  })
})
