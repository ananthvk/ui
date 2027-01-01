// Runs before the package is made or published. Only what is meant for everyone may be in it, and a wrong setting must not be able to change that.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('..', import.meta.url)
const at = (f) => new URL(f, root)
const fontList = at('tools/fonts.json')
const hash = (b) => createHash('sha256').update(b).digest('hex').slice(0, 32)
/** Anything else, such as a picture, a loose font file or a drawing, is refused whatever its name is. */
const shapes = [/^(package\.json|README\.md|AGENTS\.md|LICENSE)$/, /^dist\/([a-zA-Z]+\/)?[a-zA-Z]+(\.d\.ts|\.js|\.css)$/, /^fonts\/[a-z0-9-]+\.css$/]
const packed = (text) => [...text.matchAll(/base64,([A-Za-z0-9+/=]{40,})/g)].map((m) => Buffer.from(m[1], 'base64'))

export function look(name, text, fonts) {
  const wrong = []
  if (!shapes.some((s) => s.test(name))) wrong.push('is not a kind of file that belongs in the package')
  // The account name is fine. The person behind it stays out.
  if (/ananth(?!vk)/i.test(text)) wrong.push('has a name in it')
  if (/[\w.+-]+@(?!media|font-face|phosphor-icons|base-ui|ananthvk|layer)[\w-]+\.(com|in|org|net)\b/i.test(name.startsWith('fonts/') ? '' : text)) wrong.push('has a mail address in it')
  if (/npm_[A-Za-z0-9]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN/.test(text)) wrong.push('has a key in it')
  const inside = packed(text)
  if (inside.length && !name.startsWith('fonts/')) wrong.push('has a file packed inside it')
  for (const b of inside) if (!fonts.includes(hash(b))) wrong.push('has a font or picture in it that nobody approved')
  return [...new Set(wrong)]
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: fileURLToPath(root), stdio: ['ignore', 'pipe', 'ignore'] }).toString())
  const names = (Array.isArray(files) ? files[0] : Object.values(files)[0]).files.map((f) => f.path)
  const read = (f) => readFileSync(at(f), 'utf8')
  if (process.argv.includes('--allow-fonts')) {
    writeFileSync(fontList, JSON.stringify(Object.fromEntries(names.filter((n) => n.startsWith('fonts/')).map((n) => [n, packed(read(n)).map(hash)])), null, 1) + '\n')
    console.log('Approved the fonts that are here now. Each one has to be an open font with its licence.')
  }
  const fonts = existsSync(fontList) ? Object.values(JSON.parse(readFileSync(fontList, 'utf8'))).flat() : []
  const bad = names.flatMap((n) => look(n, read(n), fonts).map((w) => `${n} ${w}`))
  // Windows and Mac take Theme.js and theme.js for the same file.
  for (const n of names) if (names.some((m) => m !== n && m.toLowerCase() === n.toLowerCase())) bad.push(`${n} differs from another file only in capitals`)
  for (const n of ['AGENTS.md', 'LICENSE', 'README.md', 'dist/index.js', 'dist/index.d.ts', 'dist/styles.css', 'dist/cli.js']) if (!names.includes(n)) bad.push(`${n} is missing`)
  if (bad.length) { console.error(`Stopped. Something is wrong with what would be in the package:\n${bad.join('\n')}`); process.exitCode = 1 } else console.log(`Nothing private in ${names.length} files.`)
}
