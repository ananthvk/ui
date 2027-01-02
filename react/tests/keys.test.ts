import { describe, expect, it } from 'vitest'
import { ariaKeys, fits, keysProblem, readKeys } from '../src/keys'

const press = (key: string, code = '', more = {}) => ({ key, code, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...more })
const step = (keys: string) => readKeys(keys)[0]!

describe('shortcuts', () => {
  it('are read from words', () => {
    expect(readKeys('Ctrl Shift Z')).toEqual([{ ctrl: true, shift: true, key: 'z' }])
    expect(readKeys('G S').map((s) => s.key)).toEqual(['g', 's'])
    expect(ariaKeys('Ctrl Enter')).toBe('Control+Enter Meta+Enter')
    expect(ariaKeys('Up')).toBe('ArrowUp')
    expect(ariaKeys('G S')).toBeUndefined()
  })
  it('leave the keys of the browser and the system alone', () => {
    for (const k of ['Ctrl T', 'Ctrl W', 'Ctrl 1', 'Alt 1', 'A B C', '']) expect(keysProblem(k), k).toBeTruthy()
    for (const k of ['C', 'G 1', '?', 'Ctrl K', 'Ctrl Enter', 'Ctrl Shift Z']) expect(keysProblem(k), k).toBeUndefined()
  })
  it('follow the letter, with any layout', () => {
    expect(fits(press('c', 'KeyC'), step('C'), false)).toBe(true)
    expect(fits(press('C', 'KeyC'), step('C'), false)).toBe(true) // caps lock
    expect(fits(press('C', 'KeyC', { shiftKey: true }), step('C'), false)).toBe(false)
    expect(fits(press('ग', 'KeyC'), step('C'), false)).toBe(true) // a layout without Latin letters
    expect(fits(press('j', 'KeyC'), step('C'), false)).toBe(false) // Dvorak: the key says J
    expect(fits(press('&', 'Digit1'), step('1'), false)).toBe(true) // French
    expect(fits(press('?', 'Slash', { shiftKey: true }), step('?'), false)).toBe(true)
    expect(fits(press('/', 'Digit7', { ctrlKey: true, shiftKey: true }), step('Ctrl /'), false)).toBe(true) // German
  })
  it('use Command on a Mac and Ctrl elsewhere, and never Alt', () => {
    expect(fits(press('k', 'KeyK', { metaKey: true }), step('Ctrl K'), true)).toBe(true)
    expect(fits(press('k', 'KeyK', { ctrlKey: true }), step('Ctrl K'), true)).toBe(false)
    expect(fits(press('k', 'KeyK', { metaKey: true }), step('Ctrl K'), false)).toBe(false)
    expect(fits(press('c', 'KeyC', { ctrlKey: true }), step('C'), false)).toBe(false)
    expect(fits(press('1', 'Digit1', { altKey: true }), step('1'), false)).toBe(false)
  })
})
