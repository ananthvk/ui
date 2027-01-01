import { describe, expect, it } from 'vitest'
// @ts-expect-error It is a plain script.
import { look } from '../tools/check.mjs'

describe('the check before publishing', () => {
  const font = `@font-face{src:url(data:font/woff2;base64,${'A'.repeat(60)})}`
  it('lets the package through', () => expect(look('dist/index.js', "export * from '@ananthvk/ui'", [])).toEqual([]))
  it('stops other kinds of files', () => { for (const f of ['fonts/hand.ttf', 'dist/drawing.webp', 'shapes.json', 'dist/a/b/c.js', 'history/chat.md']) expect(look(f, '', [])).toHaveLength(1) })
  it('stops a font nobody approved, also inside another file', () => { expect(look('fonts/new.css', font, [])[0]).toMatch(/nobody approved/); expect(look('dist/styles.css', font, []).length).toBe(2) })
  it('stops names, addresses and keys', () => { expect(look('dist/a.js', `by Anan${'th'}`, [])).toHaveLength(1); expect(look('dist/a.js', 'write to someone@example.com', [])).toHaveLength(1); expect(look('dist/a.js', `npm_${'x'.repeat(36)}`, [])).toHaveLength(1) })
})
