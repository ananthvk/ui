// Uses the built example page like a person does, and checks it with axe. Run `npm run demo` first.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const page = new URL('../demo/dist/index.html', import.meta.url).href
let bad = 0
const ok = (name, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'} ${name}${yes ? '' : ` ${more}`}`) }
// Parts run side by side. Name some to run only those: node tests/browser.mjs fields phones
const parts = []
const part = (name, run) => { if (process.argv.length < 3 || process.argv.includes(name)) parts.push([name, run]) }
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const pages = ['around', 'fields', 'data', 'messages', 'reading', 'game']
async function open({ on = 'data', look = 'drawn', mode = 'light', width = 1280, accent, touch = false, more = '' } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 860 }, hasTouch: touch, reducedMotion: 'reduce' })
  const p = await context.newPage()
  p.setDefaultTimeout(10000)
  p.wrong = []
  p.on('console', (m) => { if (/error|warning/.test(m.type())) p.wrong.push(m.text()) })
  p.on('pageerror', (e) => p.wrong.push(e.message))
  await p.goto(`${page}?page=${on}&look=${look}&mode=${mode}${accent ? `&accent=${encodeURIComponent(accent)}` : ''}${more}`)
  await p.waitForSelector('main h1')
  await p.evaluate(() => document.fonts.ready)
  return p
}
// While the list of a searched field is open, Base UI hides the rest of the page from screen readers, and Tab closes the list.
// Base UI leaves invisible stops around an open menu, which pass the focus on, and a menu stands outside the landmarks on purpose.
const check = async (p, name) => {
  await p.evaluate(axe)
  const found = await p.evaluate(() => axe.run({ include: document, exclude: [['[data-base-ui-focus-guard]']] }, { rules: { region: { enabled: !document.querySelector('[role=menu], [role=listbox]') }, ...(document.querySelector('.av-combo [aria-expanded=true]') ? { 'aria-hidden-focus': { enabled: false }, 'page-has-heading-one': { enabled: false } } : {}) }, runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then((r) => r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`)))
  ok(`axe ${name}`, !found.length, found.join('\n     '))
}
const done = async (p, name) => { ok(`${name}: nothing in the console`, !p.wrong.length, p.wrong.join(' | ')); await p.context().close() }
const turn = async (p, name) => { await p.locator('.pages button').nth(pages.indexOf(name)).click(); await p.waitForTimeout(300) }
const focused = (p) => p.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent)
const rows = (p) => p.locator('.av-table tbody tr').count()

for (const look of ['drawn', 'fullColour', 'annotated', 'quiet']) for (const mode of ['light', 'dark']) part('looks', async () => {
  const p = await open({ look, mode })
  for (const name of pages) { await turn(p, name); await check(p, `${look} ${mode}, ${name}`) }
  await done(p, `${look} ${mode}`)
})
// The versions and settings that aren't the default
for (const [on, more] of [['around', '&tabs=folder&steps=line'], ['around', '&tabs=solid&steps=short'], ['fields', '&radio=boxes'], ['fields', '&radio=tiles'], ['data', `&set=${encodeURIComponent('{"table":"labels","chart":{"way":"across"}}')}`], ['data', `&set=${encodeURIComponent('{"table":"scroll"}')}`]]) part('versions', async () => {
    const p = await open({ on, more, width: 390, touch: true })
    ok(`nothing is too wide with ${decodeURIComponent(more)}`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await check(p, decodeURIComponent(more)); await done(p, more)
})
for (const mode of ['light', 'dark']) part('looks', async () => { const p = await open({ mode, accent: '#FFE600' }); for (const name of pages) { await turn(p, name); await check(p, `with a yellow accent, ${mode}, ${name}`) } await done(p, 'yellow') })

part('table', async () => { // The table on a computer
  const p = await open()
  const first = () => p.locator('.av-table tbody th').first().innerText()
  const service = p.getByRole('button', { name: 'Service', exact: true })
  const backup = p.getByRole('button', { name: 'Last backup' })
  const picked = p.getByRole('region', { name: 'Picked rows' })
  await service.click(); ok('sorting by name starts at A', (await first()).startsWith('DNS') && (await p.locator('[aria-sort=ascending]').count()) === 1, await first())
  await service.click(); ok('a second press turns it round', (await first()).startsWith('Web proxy'), await first())
  await backup.click(); await backup.click(); ok('a missing value goes last', (await p.locator('.av-table tbody th').last().innerText()).startsWith('Monitoring'))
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
})
part('keyboard', async () => { // Menus, fields and messages from the keyboard
  const p = await open({ mode: 'dark' })
  const alerts = p.getByRole('menuitemcheckbox', { name: 'Alerts' })
  await p.getByRole('button', { name: 'Actions for Music' }).focus(); await p.keyboard.press('Enter'); await p.waitForSelector('[role=menu]')
  await p.waitForTimeout(100); await p.keyboard.press('ArrowDown'); ok('arrows move in a menu', (await focused(p)) === 'Back up now', await focused(p))
  await check(p, 'with a menu open')
  await p.keyboard.press('Escape'); await p.waitForSelector('[role=menu]', { state: 'detached' }); ok('Escape gives the focus back', (await focused(p)) === 'Actions for Music', await focused(p))
  await turn(p, 'fields')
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
  await turn(p, 'messages')
  await p.getByRole('button', { name: 'With undo' }).click(); await p.getByRole('button', { name: 'Undo', exact: true }).click(); await p.getByText('Backup restored').first().waitFor(); ok('undo works', true)
  await p.getByRole('button', { name: 'Error', exact: true }).click(); await p.getByText('Could not reach photos.home').first().waitFor(); await check(p, 'with messages showing')
  await done(p, 'keyboard')
})
part('fields', async () => { // Fields of every kind
  const p = await open({ on: 'fields' })
  const zone = p.getByRole('combobox', { name: 'Time zone' })
  await zone.fill('kyo'); await p.getByRole('option', { name: 'Tokyo' }).waitFor(); await check(p, 'with a searched list open')
  await p.keyboard.press('Enter'); ok('typing and Enter picks from a long list', (await zone.inputValue()) === 'Tokyo', await zone.inputValue())
  await zone.fill('qqq'); ok('a list says when nothing matches', await p.getByText('Nothing matches. Try fewer letters.').isVisible()); await p.keyboard.press('Escape')
  const copies = p.getByRole('textbox', { name: 'Copies to keep' })
  await copies.focus(); await p.keyboard.press('ArrowUp'); ok('arrows change a number', (await copies.inputValue()) === '8', await copies.inputValue())
  await copies.fill('99'); await p.keyboard.press('Tab'); ok('a number stays inside its limits', (await copies.inputValue()) === '30', await copies.inputValue())
  const speed = p.getByRole('slider', { name: 'Speed limit' })
  await speed.focus(); await p.keyboard.press('ArrowRight'); ok('arrows move a slider', (await speed.inputValue()) === '65', await speed.inputValue())
  const exact = p.getByRole('textbox', { name: /^Corner/ })
  await exact.fill('21'); await p.keyboard.press('Enter'); ok('a slider takes an exact number', (await p.getByRole('slider', { name: /^Corner/ }).inputValue()) === '21')
  await p.getByRole('radio', { name: 'Week', exact: true }).focus(); await p.keyboard.press('ArrowRight'); ok('arrows move between a few', (await focused(p)) === 'Month', await focused(p))
  await p.getByRole('radio', { name: /^Every week/ }).click(); ok('one of a few can be picked', (await p.getByRole('radio', { name: /^Every week/ }).getAttribute('aria-checked')) === 'true' && (await p.getByRole('radio', { name: /^Every night/ }).getAttribute('aria-checked')) === 'false')
  await p.locator('input[type=file]').setInputFiles({ name: 'server.pem', mimeType: 'text/plain', buffer: Buffer.from('example') }); ok('a chosen file is named', await p.getByText('server.pem').first().isVisible())
  const colour = p.getByRole('textbox', { name: 'Label colour' })
  await p.getByLabel('Label colour, pick on a wheel').click(); await p.getByRole('slider', { name: 'Hue' }).focus(); await p.keyboard.press('ArrowRight'); ok('the wheel changes the colour', /^#[0-9A-F]{6}$/i.test(await colour.inputValue()) && (await colour.inputValue()).toUpperCase() !== '#F2B566', await colour.inputValue())
  const box = await p.locator('.av-wheel').boundingBox(), was = await colour.inputValue()
  await p.mouse.click(box.x + box.width * 0.2, box.y + box.height / 2); ok('so does a press on it', (await colour.inputValue()) !== was)
  await check(p, 'with the colour wheel open')
  await p.keyboard.press('Tab'); await p.getByRole('button', { name: 'Settings', exact: true }).focus(); await p.waitForTimeout(700); ok('an icon button shows its name on focus', await p.locator('.av-tip', { hasText: 'Settings' }).isVisible())
  await done(p, 'fields')
})
part('around', async () => { // Getting around
  const p = await open({ on: 'around' })
  await p.keyboard.press('Control+k'); const find = p.getByRole('dialog').getByRole('combobox'); await find.waitFor(); await p.waitForTimeout(100)
  ok('Ctrl K opens the search with focus in it', await find.evaluate((e) => e === document.activeElement))
  await p.keyboard.type('chart'); await p.keyboard.press('ArrowDown'); ok('arrows move in the results', (await p.locator('[role=option][data-highlighted]').innerText()).startsWith('Bar chart'), await p.locator('[role=option][data-highlighted]').innerText())
  await check(p, 'with the search open')
  await p.keyboard.press('Enter'); await p.getByRole('heading', { name: 'Charts' }).waitFor(); ok('Enter goes there', (await p.getByRole('dialog').count()) === 0)
  await turn(p, 'around')
  await p.getByRole('tab', { name: 'Details' }).focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); ok('tabs work from the keyboard', await p.getByRole('tabpanel').getByText('Push received').isVisible())
  await p.getByRole('navigation', { name: 'Example app' }).getByRole('link', { name: /Backups/ }).click(); ok('the sidebar marks the page', (await p.getByRole('navigation', { name: 'Example app' }).locator('[aria-current=page]').innerText()).includes('Backups'))
  await p.getByRole('button', { name: 'Next step' }).click(); ok('steps mark where you are', (await p.locator('.pick [aria-current=step]').innerText()).includes('Run the first backup'))
  await p.locator('.av-pager').getByRole('button', { name: /5/ }).click(); ok('pages mark where you are', (await p.locator('.av-pager [aria-current=page]').innerText()).trim() === '5')
  await done(p, 'around')
})
part('rest', async () => { // Charts, dialogs, reading and the game
  const p = await open()
  const chart = p.getByRole('img', { name: /^Requests/ })
  await chart.focus(); await p.keyboard.press('Home'); ok('the arrow keys read a chart', (await p.locator('.av-chart figcaption').first().innerText()).includes('00:00: 22'), await p.locator('.av-chart figcaption').first().innerText())
  await p.getByText('Show the numbers').first().click(); ok('a chart has its numbers as a table', (await p.locator('.av-chart-numbers[open] tbody tr').count()) === 24)
  await turn(p, 'messages')
  await p.getByRole('button', { name: 'Add service' }).click(); await p.getByRole('dialog').waitFor(); await p.waitForTimeout(100)
  ok('a dialog opens on its first field', await p.getByLabel('New name').evaluate((e) => e === document.activeElement))
  await check(p, 'with a dialog open')
  await p.keyboard.press('Escape'); await p.getByRole('dialog').waitFor({ state: 'detached' }); ok('and gives the focus back', (await focused(p)) === 'Add service', await focused(p))
  await p.getByRole('button', { name: 'Remove Home' }).click(); ok('a label can go', (await p.locator('.av-tag', { hasText: 'Home' }).count()) === 0)
  await turn(p, 'reading')
  await p.getByText('Can I get one file back?').click(); ok('a question opens', await p.getByText('Open a backup, find the file').isVisible())
  await turn(p, 'game')
  const full = () => p.locator('.av-game').evaluate((e) => getComputedStyle(e).backgroundColor)
  const was = await full()
  await p.getByRole('button', { name: 'Play', exact: true }).click(); await p.waitForTimeout(100); ok('the first press ends the full colour', (await full()) !== was)
  for (const n of [1, 4, 2, 5, 3]) await p.getByRole('button', { name: `Square ${n},` }).click()
  ok('a game can be won, and says so', (await p.getByRole('status').filter({ hasText: 'X won' }).count()) === 1)
  await check(p, 'with a game over')
  await p.getByRole('button', { name: 'Menu' }).click(); await p.waitForTimeout(100); ok('the opening stays away after that', (await full()) !== was)
  await done(p, 'the rest')
})
part('settings', async () => { // Settings change every part at once
  const p = await open({ on: 'data' })
  await p.getByRole('button', { name: 'Change the design' }).click()
  await p.getByRole('textbox', { name: /^Corners/ }).fill('0'); await p.keyboard.press('Enter')
  await p.getByRole('radio', { name: 'Sideways' }).click(); await check(p, 'with the settings open')
  await p.getByRole('button', { name: 'Done' }).click()
  ok('a setting reaches the parts', (await p.locator('.av-table').getAttribute('data-narrow')) === 'scroll' && (await p.getByRole('button', { name: 'Add service' }).evaluate((e) => getComputedStyle(e).borderTopLeftRadius)) === '0px')
  await done(p, 'settings')
})
for (const width of [320, 390]) part('phones', async () => {
  const p = await open({ width, touch: true })
  for (const name of pages) {
    await turn(p, name)
    ok(`nothing is wider than ${width}px, ${name}`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const small = await p.evaluate(() => [...document.querySelectorAll('button, [role=checkbox], [role=switch], [role=radio], [role=tab], input, summary')].filter((e) => e.checkVisibility() && !e.closest('.bar, .av-hidden, thead, [aria-hidden=true]') && e.tabIndex >= 0 && e.type !== 'range').map((e) => {
      const l = e.closest('label') ?? e, r = l.getBoundingClientRect(), a = getComputedStyle(l, '::after')
      const grow = a.position === 'absolute' ? -parseFloat(a.top) || 0 : 0
      return [e.getAttribute('aria-label') || e.textContent || e.type, r.height + 2 * grow, r.width + 2 * grow]
    }).filter(([, h, w]) => h < 43.9 || w < 43.9))
    ok(`everything to press is big enough at ${width}px, ${name}`, !small.length, JSON.stringify(small.slice(0, 5)))
    await check(p, `at ${width}px, ${name}`)
  }
  await turn(p, 'data')
  await p.getByRole('button', { name: 'More about Git server' }).click()
  ok('a row opens to the rest', (await p.locator('.av-table tbody tr').first().getByText('2 hours ago').isVisible()) && (await p.getByRole('button', { name: 'Actions for Git server' }).isVisible()))
  ok('it is still a table for a screen reader', (await p.getByRole('row').count()) > 7 && (await p.getByRole('rowheader').count()) > 6)
  await done(p, `${width}px`)
})
const next = async () => { for (let p; (p = parts.shift());) await p[1]().catch((e) => ok(`${p[0]} got to its end`, false, e.message)) }
await Promise.all(Array.from({ length: 4 }, next))
await browser.close()
console.log(bad ? `${bad} wrong` : 'All good')
process.exitCode = bad ? 1 : 0
