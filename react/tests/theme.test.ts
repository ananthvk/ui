import { afterEach, describe, expect, it, vi } from 'vitest'
import { blend, ratio } from '../src/system/color.js'
import { tokens } from '../src/system/tokens.js'
import { scaleFor } from '../src/Chart.js'
import { paintCode } from '../src/Read.js'
import { findItems } from '../src/Search.js'
import { createDesign, fontFiles, propsFor, readOptions, themeCSS, type Look } from '../src/theme.js'

const looks: Look[] = ['drawn', 'fullColour', 'annotated', 'quiet']
afterEach(() => vi.restoreAllMocks())

describe('the design', () => {
  it('is Drawn in ice blue when nothing is said, without the pen drawings', () => {
    const d = createDesign()
    expect([d.fonts.display.family, d.colour[0].seed, d.hand, d.backdrop.style]).toEqual(['Gabarito', '#70CFFF', false, 'plain'])
  })
  it('takes a look, an accent and single settings together', () => {
    const d = createDesign({ look: 'quiet', accent: '#4FD8D0', radius: 10, button: { height: 48 }, colour: { dark: { background: 'tint' } } })
    expect([d.fonts.display.family, d.colour[1].seed, d.radius, d.button.height, d.button.padding, d.colour[1].background, d.colour[0].background]).toEqual(['Plus Jakarta Sans', '#4FD8D0', 10, 48, 20, 'tint', 'default'])
  })
  it('mixes looks', () => expect(createDesign({ look: { lettering: 'annotated' } })).toMatchObject({ fonts: { display: { family: 'Besley' } }, button: { base: 5 } }))
  it('opens a file from the design site', () => expect(createDesign({ from: JSON.parse(JSON.stringify({ design: createDesign({ radius: 3 }) })) }).radius).toBe(3))
  it('leaves out what is wrong, and says so', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    expect(createDesign({ accent: 'red', radius: 900 }).radius).toBe(13)
    expect(warn.mock.calls[0]![0]).toMatch(/radius, colour\.seed/)
    expect(readOptions({ look: 'loud' as Look }).ignored).toEqual(['look'])
  })
  it('names its fonts', () => expect(fontFiles(createDesign())).toContain('@ananthvk/ui/fonts/source-serif-4.css'))
})

describe('contrast of what the parts put together', () => {
  // The pairs the system itself doesn't test, because only these parts use them.
  const pairs = [['--ink', '--dialog'], ['--heading', '--surface-2'], ['quiet', '--dialog'], ['quiet', '--surface-2'], ['danger', '--dialog'], ['--on-error', '--error-fill'], ['--on-toast', '--toast'], ['--toast-action', '--toast'], ['--on-fill', '--accent-fill'], ['--warning', '--surface'], ['--error', '--surface'], ['--ink', '--surface-2'], ['--muted', 'picked'], ['--error', 'picked'], ['--warning', 'picked'], ['--on-full', '--accent-full'], ['--accent-full', '--on-full'], ['--success', '--bg'], ['--bg', '--heading'], ['--muted', '--surface'], ['--code-keyword', '--surface'], ['--code-string', '--surface'], ['--code-number', '--surface'], ['--code-comment', '--surface'], ['--link', '--surface']] as const
  for (const look of looks) it(`stays readable in ${look} with any accent`, () => {
    for (const accent of ['#70CFFF', '#FFE600', '#FF2200', '#00FF66', '#7A00FF', '#888888', '#FFFFFF', '#000000']) for (const t of [0, 1] as const) {
      const v = tokens(createDesign({ look, accent }), t) as Record<string, string>
      // As parts.css mixes them.
      v.quiet = blend(v['--muted']!, v['--ink']!, 0.7)
      v.picked = blend(v['--accent']!, v['--bg']!, 0.07)
      v.danger = blend(v['--error']!, v['--heading']!, 0.88)
      for (const [a, b] of pairs) expect(ratio(v[a]!, v[b]!), `${a} on ${b}, ${accent}, ${t ? 'dark' : 'light'}`).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('the stylesheet', () => {
  it('has both themes, and only one when a design has one', () => {
    expect(themeCSS(createDesign())).toContain(':root[data-theme="light"]')
    expect(themeCSS(createDesign({ themes: 'light' }))).not.toContain('data-theme')
  })
  it('follows the device when asked', () => expect(themeCSS(createDesign({ start: 'device' }))).toContain('prefers-color-scheme: dark'))
  it('keeps text in rem', () => expect(themeCSS(createDesign())).toMatch(/--body: 1\.125rem;[\s\S]*--button-size: 1rem;/))
})

describe('what the parts work out', () => {
  it('makes round scales', () => {
    expect(scaleFor([22, 81]).ticks).toEqual([0, 25, 50, 75, 100])
    expect(scaleFor([42, 62], 30, 70)).toMatchObject({ from: 30, to: 70 })
    expect(scaleFor([0]).to).toBeGreaterThan(0)
    expect(scaleFor([-3, 5]).from).toBeLessThan(0)
  })
  it('finds by every word, titles first', () => {
    const items = [{ title: 'Settings', words: 'theme' }, { title: 'Theme' }, { title: 'Backups' }]
    expect(findItems(items, 'theme').map((i) => i.title)).toEqual(['Theme', 'Settings'])
    expect(findItems(items, 'nothing like it')).toEqual([])
  })
  it('never loses a letter of code', () => {
    const code = "const a = `x ${1}` // it's\n/* open 'quote\n*/ return \"b\\\"c\" + 0xff"
    expect(paintCode(code).map((p) => (typeof p === 'string' ? p : (p as { props: { children: string } }).props.children)).join('')).toBe(code)
  })
  it('says which choices need a prop next to a theme file', () => {
    expect(propsFor(createDesign())).toEqual([])
    expect(propsFor(createDesign({ table: 'scroll', nav: 'top' }))).toEqual(['<AppFrame nav="top">', '<Table narrow="scroll">'])
  })
})
