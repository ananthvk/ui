import { afterEach, describe, expect, it, vi } from 'vitest'
import { blend, ratio } from '../src/system/color.js'
import { lookIds, looks as all } from '../src/system/looks.js'
import { tokens } from '../src/system/tokens.js'
import { scaleFor } from '../src/Chart.js'
import { addDays, addMonths, readDay, showDay, weeksOf } from '../src/days.js'
import { fits } from '../src/FileField.js'
import { troubleWords } from '../src/Trouble.js'
import { paintCode } from '../src/Read.js'
import { findItems } from '../src/Search.js'
import { createDesign, fontFiles, propsFor, readOptions, themeCSS, type Design, type Look } from '../src/theme.js'

const looks = lookIds.map((id) => all[id].key as Look)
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
  it('keeps every look a site may already use', () => {
    expect(['drawn', 'fullColour', 'annotated', 'quiet'].filter((l) => !looks.includes(l as Look))).toEqual([])
    for (const look of looks) expect(readOptions({ look }).ignored).toEqual([])
  })
  it('takes a step of spacing, measured from the look', () => {
    const at = (spacing?: 'compact' | 'roomy') => createDesign({ look: 'quiet', ...(spacing ? { spacing } : {}) }).space.section
    expect([at('compact'), at(), at('roomy')]).toEqual([28, 40, 56])
    expect(readOptions({ spacing: 'huge' as 'roomy' }).ignored).toEqual(['spacing'])
  })
  it('opens a file from the design site', () => expect(createDesign({ from: JSON.parse(JSON.stringify({ design: createDesign({ radius: 3 }) })) }).radius).toBe(3))
  it('leaves out what is wrong, and says so', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    expect(createDesign({ accent: 'red', radius: 900 }).radius).toBe(13)
    expect(warn.mock.calls[0]![0]).toMatch(/radius, colour\.seed/)
    expect(readOptions({ look: 'loud' as Look }).ignored).toEqual(['look'])
  })
  it('takes more accents, and leaves one accent as it was', () => {
    const accents: Design['accents'] = [{ colour: '#F09A5B', for: ['links', 'charts'] }, { colour: '#C7A6FF', for: ['areas'] }]
    for (const look of looks) for (const t of [0, 1] as const) {
      const one = tokens(createDesign({ look }), t) as Record<string, string>, more = tokens(createDesign({ look, accents }), t) as Record<string, string>
      expect([more['--chart'], more['--link'], more['--accent-full'], more['--accent-fill'], more['--focus']], look).toEqual([more['--accent-2'], more['--accent-2'], more['--accent-3-full'], one['--accent-fill'], one['--focus']])
      expect(one['--art-accent']).toBe(one['--accent'])
    }
    expect(themeCSS(createDesign())).not.toContain('--accent-2')
    expect(themeCSS(createDesign({ accents }))).toContain('--accent-3-full')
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
  it('measures large text by the window, or by the area that stands for a screen', () => {
    const d = createDesign()
    expect(themeCSS(d)).not.toContain('cqw')
    expect(themeCSS(d, '.a', true)).toMatch(/--h1: [^;]*cqw/)
  })
  it('has a smaller page edge on a phone, by the window or by the area', () => {
    for (const look of looks) for (const spacing of ['compact', 'balanced', 'roomy'] as const) expect(themeCSS(createDesign({ look, spacing }))).toMatch(/@media \(max-width: 719px\) \{\s*:root \{ --gutter: 20px; \}/)
    expect(themeCSS(createDesign(), '.a', true)).toMatch(/@container av-inside \(max-width: 719px\) \{\s*\.a > \* \{ --gutter: 20px; \}/)
  })
  it('keeps text in rem', () => expect(themeCSS(createDesign())).toMatch(/--body: 1\.125rem;[\s\S]*--button-size: 1rem;/))
})

describe('days', () => {
  it('reads what people type', () => {
    const now = '2027-01-01'
    for (const [text, day] of [['4 jan', '2027-01-04'], ['Jan 4, 2027', '2027-01-04'], ['4th January 27', '2027-01-04'], ['2027-1-4', '2027-01-04'], ['4/1/27', '2027-01-04'], ['04.01.2027', '2027-01-04'], ['4 sept', '2027-09-04'], ['tomorrow', '2027-01-02'], ['30 feb', null], ['31/4/2027', null], ['soon', null], ['12', null], ['', null], ['1 2 3 4', null]] as const) expect(readDay(text, 'en-GB', now), text).toBe(day)
    expect(readDay('1/4/27', 'en-US', now)).toBe('2027-01-04')
    expect(readDay('4 mai', 'fr', now)).toBe('2027-05-04')
    expect(readDay('4 juil.', 'fr', now)).toBe('2027-07-04')
  })
  it('reads back every day it shows', () => {
    for (const locale of ['en-GB', 'en-US', 'de', 'fr', 'es']) for (let d = '2027-01-15'; d < '2028-01-01'; d = addMonths(d, 1)) expect(readDay(showDay(d, locale), locale), `${locale} ${showDay(d, locale)}`).toBe(d)
  })
  it('keeps to the month when adding months, and lays out weeks', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28')
    expect(addMonths('2028-02-29', -12)).toBe('2027-02-28')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    const weeks = weeksOf('2027-02', 1) // Starts on a Monday and has 28 days.
    expect(weeks).toHaveLength(4)
    expect(weeksOf('2027-01', 1)[0]).toEqual([null, null, null, null, '2027-01-01', '2027-01-02', '2027-01-03'])
    expect(weeksOf('2027-01', 0)[0]![5]).toBe('2027-01-01')
  })
})

describe('words for trouble', () => {
  it('says what happened and what to do, without blame or jargon', () => {
    for (const say of Object.values(troubleWords)) for (const what of [undefined, 'the services']) {
      const { title, text } = say(what)
      expect(title).toMatch(/^[A-Z]/)
      expect(text).toMatch(/\.$/)
      expect(`${title} ${text}`).not.toMatch(/something went wrong|oops|error|invalid|undefined|!/i)
    }
  })
  it('checks dropped files as a browser does', () => {
    expect(fits({ name: 'A.PEM', type: '' }, '.pem,.txt')).toBe(true)
    expect(fits({ name: 'a.jpg', type: 'image/jpeg' }, 'image/*')).toBe(true)
    expect(fits({ name: 'a.txt', type: 'text/plain' }, 'image/*')).toBe(false)
    expect(fits({ name: 'a.txt', type: 'text/plain' })).toBe(true)
  })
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
    expect(propsFor(createDesign({ toast: { place: 'inline' } }))).toEqual(['<Messages place="inline">'])
  })
})
