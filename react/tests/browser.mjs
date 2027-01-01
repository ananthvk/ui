// Uses the built example page like a person does, and checks it with axe. Run `npm run demo` first.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const page = new URL('../demo/dist/index.html', import.meta.url).href
let bad = 0
const ok = (name, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'} ${name}${yes ? '' : ` ${more}`}`) }
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
async function open({ look = 'drawn', mode = 'light', width = 1280, accent, touch = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 860 }, hasTouch: touch, reducedMotion: 'reduce' })
  const p = await context.newPage()
  p.setDefaultTimeout(10000)
  p.wrong = []
  p.on('console', (m) => { if (/error|warning/.test(m.type())) p.wrong.push(m.text()) })
  p.on('pageerror', (e) => p.wrong.push(e.message))
  await p.goto(`${page}?look=${look}&mode=${mode}${accent ? `&accent=${encodeURIComponent(accent)}` : ''}`)
  await p.waitForSelector('.av-table tbody tr')
  await p.evaluate(() => document.fonts.ready)
  return p
}
// Base UI leaves invisible stops around an open menu, which pass the focus on, and a menu stands outside the landmarks on purpose.
const check = async (p, name) => {
  await p.evaluate(axe)
  const found = await p.evaluate(() => axe.run({ include: document, exclude: [['[data-base-ui-focus-guard]']] }, { rules: { region: { enabled: !document.querySelector('[role=menu], [role=listbox]') } }, runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then((r) => r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`)))
  ok(`axe ${name}`, !found.length, found.join('\n     '))
}
const done = async (p, name) => { ok(`${name}: nothing in the console`, !p.wrong.length, p.wrong.join(' | ')); await p.context().close() }
const focused = (p) => p.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent)
const rows = (p) => p.locator('tbody tr').count()

await Promise.all(['drawn', 'fullColour', 'annotated', 'quiet'].flatMap((look) => ['light', 'dark'].map(async (mode) => {
  const p = await open({ look, mode })
  await check(p, `${look} ${mode}`)
  await done(p, `${look} ${mode}`)
})))
for (const mode of ['light', 'dark']) { const p = await open({ mode, accent: '#FFE600' }); await check(p, `with a yellow accent, ${mode}`); await done(p, 'yellow') }

{ // The table on a computer
  const p = await open()
  const first = () => p.locator('tbody th').first().innerText()
  const service = p.getByRole('button', { name: 'Service', exact: true })
  const backup = p.getByRole('button', { name: 'Last backup' })
  const picked = p.getByRole('region', { name: 'Picked rows' })
  await service.click(); ok('sorting by name starts at A', (await first()).startsWith('DNS') && (await p.locator('[aria-sort=ascending]').count()) === 1, await first())
  await service.click(); ok('a second press turns it round', (await first()).startsWith('Web proxy'), await first())
  await backup.click(); await backup.click(); ok('a missing value goes last', (await p.locator('tbody th').last().innerText()).startsWith('Monitoring'))
  await p.getByRole('searchbox').fill('home run'); ok('search looks in every column', (await rows(p)) === 5, String(await rows(p)))
  ok('search says how many there are', (await p.locator('.av-table > [role=status]').innerText()) === '5 of 7')
  await p.getByRole('searchbox').fill('zzz'); await p.getByRole('button', { name: 'Show all 7' }).click(); ok('an empty search leads back', (await rows(p)) === 7)
  await p.getByRole('button', { name: /Needs attention/ }).click(); ok('a filter narrows the rows', (await rows(p)) === 2)
  await p.getByRole('button', { name: /^All/ }).click()
  for (const n of ['Music', 'DNS']) await p.getByRole('checkbox', { name: `Pick ${n}` }).press('Space')
  ok('picked rows get their actions', (await picked.innerText()).includes('2 picked'))
  await check(p, 'with picked rows')
  await picked.getByRole('button', { name: 'Delete' }).click()
  await p.waitForSelector('[role=alertdialog]'); await p.waitForTimeout(100)
  ok('a question has the safe choice in focus', (await focused(p)) === 'Keep', await focused(p))
  await check(p, 'with a question open')
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); ok('focus stays in the question', ['Keep', 'Delete'].includes(await focused(p)), await focused(p))
  await p.keyboard.press('Escape'); await p.waitForSelector('[role=alertdialog]', { state: 'detached' }); ok('Escape keeps everything', (await rows(p)) === 7)
  await picked.getByRole('button', { name: 'Delete' }).click(); await p.mouse.click(5, 5); await p.waitForSelector('[role=alertdialog]', { state: 'detached' }); ok('a press outside keeps everything', (await rows(p)) === 7)
  await picked.getByRole('button', { name: 'Delete' }).click(); await p.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
  await p.waitForSelector('.av-toast'); ok('yes deletes, and says so', (await rows(p)) === 5 && (await p.locator('.av-toast').innerText()).includes('2 services deleted'))
  await done(p, 'table')
}
{ // Menus, fields and messages from the keyboard
  const p = await open({ mode: 'dark' })
  const alerts = p.getByRole('menuitemcheckbox', { name: 'Alerts' })
  await p.getByRole('button', { name: 'Actions for Music' }).focus(); await p.keyboard.press('Enter'); await p.waitForSelector('[role=menu]')
  await p.waitForTimeout(100); await p.keyboard.press('ArrowDown'); ok('arrows move in a menu', (await focused(p)) === 'Back up now', await focused(p))
  await check(p, 'with a menu open')
  await p.keyboard.press('Escape'); await p.waitForSelector('[role=menu]', { state: 'detached' }); ok('Escape gives the focus back', (await focused(p)) === 'Actions for Music', await focused(p))
  await p.getByRole('button', { name: 'View' }).click(); await alerts.click(); ok('a check in a menu keeps it open', (await alerts.getAttribute('aria-checked')) === 'false')
  await p.keyboard.press('Escape'); await p.waitForSelector('[role=menu]', { state: 'detached' })
  const port = p.getByRole('textbox', { name: 'Port' })
  const says = await port.evaluate((e) => (e.getAttribute('aria-describedby') ?? '').split(' ').map((i) => document.getElementById(i)?.textContent).join())
  ok('an error belongs to its field', (await port.getAttribute('aria-invalid')) === 'true' && says.includes('Use 1 to 65535.'), says)
  await p.getByRole('button', { name: 'Save service' }).click(); ok('sending goes to the wrong field', await port.evaluate((e) => e === document.activeElement))
  await port.fill('3000'); ok('the error goes once it is fixed', (await p.locator('.form .av-problem').count()) === 0)
  const group = p.getByRole('combobox', { name: 'Group' })
  await group.focus(); await p.keyboard.press('Enter'); await p.waitForSelector('[role=listbox]'); await p.waitForTimeout(100); await p.keyboard.press('ArrowDown')
  await check(p, 'with a select open')
  await p.keyboard.press('Enter'); ok('a select works from the keyboard', (await group.innerText()).includes('Websites'), await group.innerText())
  await p.getByRole('button', { name: 'Save service' }).click()
  const saving = p.getByRole('button', { name: 'Saving' })
  ok('a working button says so and keeps the focus', (await saving.getAttribute('aria-busy')) === 'true' && (await focused(p)) === 'Saving', await focused(p))
  await p.getByText('Saved in this example').first().waitFor()
  await p.getByRole('button', { name: 'With undo' }).click(); await p.getByRole('button', { name: 'Undo', exact: true }).click(); await p.getByText('Backup restored').first().waitFor(); ok('undo works', true)
  await p.getByRole('button', { name: 'Error', exact: true }).click(); await p.getByText('Could not reach photos.home').first().waitFor(); await check(p, 'with messages showing')
  await done(p, 'keyboard')
}
for (const width of [320, 390]) { // Phones
  const p = await open({ width, touch: true })
  ok(`nothing is wider than ${width}px`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const small = await p.evaluate(() => [...document.querySelectorAll('button, [role=checkbox], [role=switch], input')].filter((e) => e.checkVisibility() && !e.closest('.bar, .av-hidden, thead, [aria-hidden=true]') && e.tabIndex >= 0).map((e) => {
    const l = e.closest('label') ?? e, r = l.getBoundingClientRect(), a = getComputedStyle(l, '::after')
    const grow = a.position === 'absolute' ? -parseFloat(a.top) || 0 : 0
    return [e.getAttribute('aria-label') || e.textContent || e.type, r.height + 2 * grow, r.width + 2 * grow]
  }).filter(([, h, w]) => h < 44 || w < 44))
  ok(`everything to press is big enough at ${width}px`, !small.length, JSON.stringify(small.slice(0, 5)))
  await p.getByRole('button', { name: 'More about Git server' }).click()
  ok('a row opens to the rest', (await p.locator('tbody tr').first().getByText('2 hours ago').isVisible()) && (await p.getByRole('button', { name: 'Actions for Git server' }).isVisible()))
  await check(p, `at ${width}px`)
  ok('it is still a table for a screen reader', (await p.getByRole('row').count()) > 7 && (await p.getByRole('rowheader').count()) > 6)
  await done(p, `${width}px`)
}
await browser.close()
console.log(bad ? `${bad} wrong` : 'All good')
process.exitCode = bad ? 1 : 0
