// Takes a picture of every page of the example, for pictures/ and the README. Run `npm run demo` first.
// Look at each one before it goes in. The example holds only made-up things, and that has to stay so.
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
const pages = {
  around: 'look=drawn', fields: 'look=drawn&accent=%23FEA1CA', calendar: 'look=drawn&accent=%2384D99C', data: 'look=quiet&accent=%2384D99C&mode=dark',
  messages: 'look=drawn&accent=%23ADBFFF&mode=dark', trouble: 'look=drawn&state=failed', reading: 'look=drawn&accent=%234CDBD6&mode=dark', game: 'look=drawn&accent=%23F2B566&mode=dark',
}
const states = ['none', 'slow', 'failed', 'old', 'nomatch', 'denied', 'ended', 'missing']
const demo = new URL('../demo/dist/index.html', import.meta.url).href, out = new URL('../../pictures/', import.meta.url)
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const open = async (query, width = 1280) => {
  const p = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' })
  await p.goto(`${demo}?${query}`); await p.evaluate(() => document.fonts.ready); await p.addStyleTag({ content: '.pages{position:static!important}' }); await p.waitForTimeout(700)
  return p
}
/** The top of a page, without the bar of the example. */
const shot = async (query, width, height, from) => { const p = await open(query, width); await p.addStyleTag({ content: '.top,.pages{display:none!important}' }); await p.setViewportSize({ width, height }); if (from) await p.getByRole('heading', { name: from, exact: true }).first().evaluate((h) => scrollTo(0, h.getBoundingClientRect().top + scrollY - 32)); await p.waitForTimeout(200); return p.screenshot() }
/** Several pictures as one. */
const join = async (name, columns, gap, shots) => {
  const p = await browser.newPage({ viewport: { width: 1340, height: 100 }, deviceScaleFactor: 1.5 })
  await p.setContent(`<body style="margin:0;background:#8a8680;display:grid;grid-template-columns:${columns};gap:${gap}px">${shots.map((s) => `<img style="width:100%;display:block" src="data:image/png;base64,${s.toString('base64')}">`).join('')}`); await p.waitForTimeout(300)
  await save(name, await p.screenshot({ fullPage: true })); await p.close()
}
/** Chromium writes WebP by itself, so no other tool is needed. */
const save = async (name, png) => {
  const p = await browser.newPage()
  const webp = await p.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.82).split(',')[1] }, `data:image/png;base64,${png.toString('base64')}`)
  writeFileSync(new URL(`${name}.webp`, out), Buffer.from(webp, 'base64')); await p.close()
}
await Promise.all([
  ...Object.entries(pages).map(async ([page, look]) => save(`page-${page}`, await (await open(`page=${page}&${look}`)).screenshot({ fullPage: true }))),
  (async () => { // The same screen in its states, side by side
    const shots = await Promise.all(states.map(async (s) => (await open(`page=trouble&look=drawn&state=${s}`, 620)).locator('.states-room').screenshot({ style: '.pages,.top{display:none!important}' })))
    const p = await browser.newPage({ viewport: { width: 1240, height: 900 }, deviceScaleFactor: 1.5 })
    await p.setContent(`<body style="margin:0;padding:24px;background:#FAF6EF;display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start">${shots.map((s) => `<img style="width:100%" src="data:image/png;base64,${s.toString('base64')}">`).join('')}`); await p.waitForTimeout(300)
    await save('states', await p.screenshot({ fullPage: true }))
  })(),
  // The README: one table in each look, on a computer and on a phone, and four pages next to each other
  (async () => join('looks', '1fr 1fr', 8, await Promise.all(['look=drawn', 'look=quiet&mode=dark'].map((q) => shot(`page=data&${q}`, 1000, 740)))))(),
  (async () => join('phone', 'repeat(4, 1fr)', 8, await Promise.all(['look=drawn', 'look=drawn&mode=dark', 'look=quiet', 'look=quiet&mode=dark'].map((q) => shot(`page=data&${q}`, 390, 840)))))(),
  (async () => join('more', '1fr 1fr', 8, await Promise.all([`page=around&${pages.around}`, `page=data&${pages.data}`, `page=fields&${pages.fields}`, `page=game&${pages.game}`].map((q, i) => shot(q, 1200, 620, ['', 'Charts', '', 'Game menu'][i])))))(),
])
await browser.close()
