import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Words that make a text read as generated. It only finds the plain cases.
const tells: [RegExp, string][] = [
  [/—/, 'a long dash'],
  [/\b(not just|not only|isn[’']t just|more than just)\b/i, '"not just this, but that"'],
  [/\b(seamless|effortless|powerful|robust|supercharge|unleash|elevate|empower|leverage|cutting.edge|world.class|next.level|blazing)/i, 'praise nobody can check'],
  [/\b(oops|something went wrong)\b/i, 'an error that says nothing'],
]
/** The guide names some of them to forbid them. */
const forbids = /^7\. \*\*Write the way|Never "Something went wrong"|\| "Something went wrong" \|$/
const found = (name: string, text: string) => text.split('\n').flatMap((line, i) => (forbids.test(line) ? [] : tells.filter(([t]) => t.test(line)).map(([, what]) => `${name}:${i + 1} has ${what}`)))

describe('the words', () => {
  it('of the parts and the guides are plain', () => {
    const files = ['AGENTS.md', 'README.md', ...readdirSync('src').filter((f) => f.endsWith('.tsx')).map((f) => `src/${f}`)]
    expect(files.flatMap((f) => found(f, readFileSync(f, 'utf8')))).toEqual([])
  })
  it('are found when they are there', () => { for (const x of ['a — b', 'not just fast', 'Seamless', 'Oops, something went wrong']) expect(found('x', x).length).toBeGreaterThan(0) })
})
