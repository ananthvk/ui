'use client'
import { useEffect, useRef, useSyncExternalStore } from 'react'

export interface Shortcut {
  /** "C", "Ctrl Enter" or "G S" for one after the other. Ctrl is the Command key on a Mac. Other names: Shift, Enter, Esc, Space, Delete, Up, Down, Left, Right. */
  keys: string
  /** What it does, in the words of its button. */
  title: string
  /** The heading it stands under in the list. */
  group?: string
  /** Without it, the shortcut is only listed, for keys that something else listens for. */
  run?: () => void
}
interface Entry extends Shortcut { /** The button it belongs to. */ el?: () => HTMLElement | null }
interface Step { ctrl: boolean; shift: boolean; key: string }

const names: Record<string, string> = { esc: 'escape', space: ' ', up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright' }
/** "Ctrl Shift Z" is one step, "G S" is two. */
export function readKeys(keys: string): Step[] {
  const steps: Step[] = []
  let ctrl = false, shift = false
  for (const word of keys.toLowerCase().split(' ').filter(Boolean)) {
    if (word === 'ctrl') ctrl = true
    else if (word === 'shift') shift = true
    else { steps.push({ ctrl, shift, key: names[word] ?? word }); ctrl = shift = false }
  }
  return steps
}
/** Why a site should leave these keys alone, or nothing. */
export function keysProblem(keys: string): string | undefined {
  const steps = readKeys(keys), one = steps[0]
  if (!one || steps.length > 2) return 'it needs one key, or two after each other'
  if (/\b(alt|option|meta|cmd)\b/i.test(keys)) return 'Alt belongs to menus, tabs and typing. Use Ctrl, which is Command on a Mac'
  if (one.ctrl && /^[wtnflrpq\d]$/.test(one.key) && !one.shift) return 'the browser uses it'
  return undefined
}
export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
/** The same for aria-keyshortcuts, which has no way to write two keys after each other. */
export const ariaKeys = (keys: string) => {
  const [one, two] = readKeys(keys)
  if (!one || two) return undefined
  const key = one.key === ' ' ? 'Space' : one.key.replace(/^(arrow)?./, (m) => (m.length > 1 ? `Arrow${m.at(-1)!.toUpperCase()}` : m.toUpperCase()))
  const rest = `${one.shift ? 'Shift+' : ''}${key}`
  return one.ctrl ? `Control+${rest} Meta+${rest}` : rest
}

type Pressed = Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'> & { getModifierState?: (k: string) => boolean }
/** Goes by the letter on the key. Where the layout has no such letter, such as Hindi or Greek, by the place of the key. */
export function fits(e: Pressed, step: Step, mac = isMac()): boolean {
  const typed = e.getModifierState?.('AltGraph') ?? false // how some layouts write / and ?
  if (e.altKey && !typed) return false
  if (!typed && ((mac ? e.metaKey : e.ctrlKey) !== step.ctrl || (mac ? e.ctrlKey : e.metaKey))) return false
  if (typed && step.ctrl) return false
  const key = e.key.toLowerCase()
  if ((/^[a-z]$/.test(step.key) || step.key.length > 1) && e.shiftKey !== step.shift) return false
  if (key === step.key) return true
  if (/^[a-z]$/.test(step.key)) return key.length === 1 && key > '\x7f' && e.code === `Key${step.key.toUpperCase()}`
  return /^\d$/.test(step.key) && !e.shiftKey && e.code === `Digit${step.key}`
}

// One list for the page, as with say(): each part adds its own keys while it is there, so the list can't miss one.
let entries: readonly Entry[] = []
let mounted = 0
let first = '' // the first of two keys, once it is pressed
let listOpen = false
let single: boolean | undefined
let timer: ReturnType<typeof setTimeout> | undefined
let version = 0
const heard = new Set<() => void>()
const tell = () => { version++; heard.forEach((f) => f()) }
const listen = (f: () => void) => { heard.add(f); return () => { heard.delete(f) } }
const memory = 'av-single-keys'

/** People who speak to their computer, or press keys by accident, can turn off the keys without Ctrl. */
export const singleOn = () => {
  if (single === undefined) { try { single = localStorage.getItem(memory) !== 'off' } catch { single = true } }
  return single
}
export const setSingle = (on: boolean) => { single = on; try { localStorage.setItem(memory, on ? 'on' : 'off') } catch { /* It then holds until the page is closed. */ } wait(''); tell() }
const wait = (key: string) => { clearTimeout(timer); if (key) timer = setTimeout(() => wait(''), 5000); if (key !== first) { first = key; tell() } }
export const openList = (open: boolean) => { if (open !== listOpen) { listOpen = open; tell() } }
/** Opens the list of shortcuts, such as from a Help menu. Needs <Shortcuts /> on the page. */
export const showShortcuts = () => { if (mounted) openList(true) }
export const keysWork = () => mounted > 0

/** What is going on with the keys. Everything is off until <Shortcuts /> is on the page. */
export function useKeyState() {
  useSyncExternalStore(listen, () => version, () => 0)
  return { on: mounted > 0, single: mounted > 0 ? singleOn() : true, first, open: listOpen, entries }
}

function add(list: readonly Entry[]) {
  for (const s of list) {
    const wrong = keysProblem(s.keys)
    if (wrong) console.warn(`The shortcut "${s.keys}" for "${s.title}" is left out, because ${wrong}.`)
    else if (s.run && entries.some((x) => x.run && x.title !== s.title && x.keys.toLowerCase() === s.keys.toLowerCase())) console.warn(`Two things use the shortcut "${s.keys}". "${s.title}" gets it.`)
  }
  const good = list.filter((s) => !keysProblem(s.keys))
  if (!good.length) return undefined
  entries = [...entries, ...good]
  tell()
  return () => { entries = entries.filter((x) => !good.includes(x)); tell() }
}
/** Adds shortcuts for as long as the component is there, and puts them in the list. For something with a button, give the Button `keys` instead. */
export function useShortcuts(list: readonly Shortcut[]) {
  const now = useRef<readonly Entry[]>(list)
  now.current = list
  const id = JSON.stringify(list.map((s) => [s.keys, s.title, s.group, !!s.run]))
  useEffect(() => add(now.current.map((s, i) => ({ ...s, run: s.run && (() => now.current[i]?.run?.()) }))), [id])
}

const dialogs = ':is([role=dialog], [role=alertdialog]):not(.av-toast, .av-shortcuts, [data-closed]), dialog:modal'
/** Whatever is open in front of the page, if anything. */
export const inFront = () => [...document.querySelectorAll<HTMLElement>(dialogs)].at(-1)
const writes = 'textarea, select, [contenteditable]:not([contenteditable=false]), [role=textbox], [role=searchbox], [role=combobox], [role=listbox], [role=menu], [role=menubar], [role=tree], input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=range], [type=color], [type=file], [type=image])'
const presses = 'a[href], button, summary, input, [role=button], [role=tab], [role=switch], [role=checkbox]'

function press(e: KeyboardEvent) {
  if (e.defaultPrevented || e.isComposing || ['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock'].includes(e.key)) return
  const at = e.composedPath()[0]
  const on = at instanceof Element ? at : document.body
  const writing = !!on.closest(writes)
  const front = inFront()
  const may = (x: Entry) => {
    const el = x.el?.()
    if (!x.run || (x.el && !el?.isConnected) || el?.checkVisibility?.() === false) return false
    if (front && !(el && front.contains(el))) return false
    const step = readKeys(x.keys)[0]!
    // Sends the form someone is in, and no other.
    if (step.key === 'enter' && el?.closest('form') && !el.closest('form')!.contains(on)) return false
    if (!step.ctrl) return singleOn() && !writing && !(['enter', ' '].includes(step.key) && on.closest(presses))
    // Undo, copy, bold and moving by words belong to the text.
    return !writing || step.key === 'enter' || (step.key.length === 1 && !'zyacxvbiu'.includes(step.key))
  }
  const all = entries.filter(may).reverse()
  const before = first
  if (before) {
    wait('')
    const next = all.find((x) => { const s = readKeys(x.keys); return s[1] && s[0]!.key === before && fits(e, s[1]) })
    if (next) { e.preventDefault(); next.run!(); return }
    if (e.key === 'Escape') { e.preventDefault(); return }
  }
  const hit = all.filter((x) => fits(e, readKeys(x.keys)[0]!))
  const two = hit.find((x) => readKeys(x.keys).length === 2)
  const one = two ?? hit[0]
  // Holding a key down repeats undo, and nothing else.
  if (!one || (e.repeat && !'zy'.includes(readKeys(one.keys)[0]!.key))) return
  e.preventDefault()
  if (two) wait(readKeys(two.keys)[0]!.key)
  else one.run!()
}
const forget = () => wait('')
/** Starts listening. <Shortcuts /> does it. */
export function startKeys() {
  if (!mounted++) { addEventListener('keydown', press); addEventListener('pointerdown', forget); addEventListener('blur', forget) }
  tell()
  return () => {
    if (!--mounted) { removeEventListener('keydown', press); removeEventListener('pointerdown', forget); removeEventListener('blur', forget); wait(''); listOpen = false }
    tell()
  }
}
/** For Button: the key presses it, so a shortcut always has a button. */
export function useButtonKeys(keys: string | undefined, title: string | undefined, el: () => HTMLElement | null) {
  const get = useRef(el)
  get.current = el
  useEffect(() => keys ? add([{ keys, title: title ?? get.current()?.textContent?.trim() ?? '', run: () => get.current()?.click(), el: () => get.current() }]) : undefined, [keys, title])
}
