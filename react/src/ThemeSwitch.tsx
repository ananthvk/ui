'use client'
import { useLayoutEffect, useRef, useState } from 'react'
import { Button, type ButtonProps } from './Button.js'
import { MoonIcon, SunIcon } from './icons.js'
import { useDesign, usePick } from './ThemeArea.js'

type Mode = 'light' | 'dark'
/** Brings back what someone chose, before the page is drawn. For a script in the head of a site that uses a theme file. */
export const themeScript = "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}"
const saved = (): Mode | undefined => { try { const t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : undefined } catch { return undefined } }

export interface ThemeSwitchProps {
  kind?: ButtonProps['kind']
  /** Set it to false to forget the choice when the page closes, such as in an example. */
  save?: boolean
  /** The site changes the theme and remembers it. The switch then only says what was asked for. */
  onModeChange?: (mode: Mode) => void
  className?: string
}
/** One button between light and dark. It changes the nearest Theme, or the whole page when the site uses a theme file, and remembers the choice. */
export function ThemeSwitch({ kind = 'quiet', save = true, onModeChange, className }: ThemeSwitchProps) {
  const at = useRef<HTMLButtonElement>(null)
  const pick = usePick()
  const only = (useDesign()?.themes ?? 'both') !== 'both'
  const [dark, setDark] = useState(false)
  const own = !onModeChange
  const put = (mode: Mode) => { if (pick) pick(mode); else document.documentElement.dataset.theme = mode }
  // Before the first drawing, so that nobody sees the other theme for a moment.
  useLayoutEffect(() => { const before = own && save && !only ? saved() : undefined; if (before) put(before) }, [])
  // The page itself knows which theme shows, whoever chose it: the site, the device, this button or another one.
  useLayoutEffect(() => {
    const button = at.current
    if (!button) return
    const look = () => setDark(getComputedStyle(button).colorScheme === 'dark')
    look()
    const watch = new MutationObserver(look)
    for (let e: Element | null = button; e; e = e.parentElement) if (e === document.documentElement || e.hasAttribute('data-design') || e.hasAttribute('data-theme')) watch.observe(e, { attributeFilter: ['data-theme', 'data-design'] })
    const device = matchMedia('(prefers-color-scheme: dark)')
    device.addEventListener('change', look)
    return () => { watch.disconnect(); device.removeEventListener('change', look) }
  }, [only])
  if (only) return null
  const next = dark ? 'light' : 'dark'
  const press = () => {
    if (onModeChange) return onModeChange(next)
    put(next)
    if (save) try { localStorage.setItem('theme', next) } catch { /* It then lasts until the page closes. */ }
  }
  return <Button ref={at} kind={kind} iconOnly icon={dark ? <SunIcon /> : <MoonIcon />} className={className ?? ''} onClick={press}>{`Switch to ${next}`}</Button>
}
