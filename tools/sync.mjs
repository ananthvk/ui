// Takes the newest design values from the live design site, where everything is already public. Nothing here can reach a private place.
//
//   node tools/sync.mjs                    from https://design.ananthvk.com/library/
//   node tools/sync.mjs ../design/dist     from a finished build on this computer
//   node tools/sync.mjs --check            only says whether something changed
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(import.meta.url), '../..')
const args = process.argv.slice(2)
const checkOnly = args.includes('--check')
const from = args.find((a) => !a.startsWith('--')) ?? 'https://design.ananthvk.com'

/** Where each kind of file goes. A name that fits none of these stops the update. */
const places = [
  [/^system\/[a-z]+\.ts$/, 'react/src/'],
  [/^fonts\/[a-z0-9-]+\.css$/, 'react/'],
  [/^looks\/[a-z-]+\.json$/, 'design/'],
  [/^settings\.json$/, 'design/'],
]
const read = async (name) => {
  if (!/^https:/.test(from)) return readFileSync(join(resolve(from), 'library', name), 'utf8')
  const r = await fetch(`${from}/library/${name}`, { cache: 'no-store' })
  if (!r.ok) throw Error(`${name} answered ${r.status}`)
  return r.text()
}

const { version, files } = JSON.parse(await read('files.json'))
// This repository can be ahead of the site, with values that go live later. Those must not be taken back.
const have = JSON.parse(readFileSync(join(root, 'design/version.json'), 'utf8')).design
if (version.localeCompare(have, 'en', { numeric: true }) < 0) {
  console.log(`Nothing taken: design ${version} there is older than ${have} here.`)
  process.exit()
}
const write = {}
for (const [name, hash] of Object.entries(files)) {
  const place = places.find(([shape]) => shape.test(name))
  if (!place) throw Error(`${name} is not a file this repository takes`)
  let text = await read(name)
  if (createHash('sha256').update(text).digest('hex') !== hash) throw Error(`${name} isn't what the list says. If the site was updated a moment ago, try again in a few minutes`)
  // Node wants the ending in an import.
  if (name.endsWith('.ts')) text = `// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.\n${text.replace(/(from '\.\/[a-zA-Z]+)'/g, "$1.js'")}`
  write[place[1] + name] = text
}
write['design/version.json'] = JSON.stringify({ design: version }) + '\n'

const old = ['react/src/system', 'react/fonts', 'design/looks'].flatMap((d) => (existsSync(join(root, d)) ? readdirSync(join(root, d)).map((f) => `${d}/${f}`) : [])).filter((f) => !(f in write))
const changed = Object.keys(write).filter((f) => !existsSync(join(root, f)) || readFileSync(join(root, f), 'utf8') !== write[f])
if (!checkOnly) {
  for (const f of changed) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), write[f]) }
  for (const f of old) rmSync(join(root, f))
}
console.log(changed.length + old.length ? `Design ${version}. ${checkOnly ? 'Would change' : 'Changed'}:\n${[...changed, ...old.map((f) => `${f} (removed)`)].join('\n')}` : `Already the same as design ${version}.`)
