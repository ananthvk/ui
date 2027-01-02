'use client'
import { createContext, useCallback, useContext, useMemo, useState, type ComponentPropsWithRef, type ReactNode } from 'react'
import { createDesign, themeCSS, type Design, type DesignOptions } from './theme.js'

interface Around { layer: HTMLElement | undefined; design: Design | undefined; pick?: ((mode: 'light' | 'dark') => void) | undefined }
const Context = createContext<Around>({ layer: undefined, design: undefined })
/** Where menus, dialogs and messages are put, so that they get the same theme as what opened them. */
export const useLayer = () => useContext(Context).layer
/** The design of the nearest Theme. Undefined when the site only uses the stylesheet. */
export const useDesign = () => useContext(Context).design

/** Changes the nearest Theme to light or dark, for ThemeSwitch. */
export const usePick = () => useContext(Context).pick

/** Short and the same on the server and in the browser. */
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i); return (h >>> 0).toString(36) }

export interface ThemeProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** The look, accent and anything else that differs from the design. Without it, this is the Drawn look. */
  design?: DesignOptions
  /** Which theme to show. Without it, design.start decides. */
  mode?: 'light' | 'dark' | 'device'
  /**
   * This part of the page stands for a whole screen, such as a preview. Dialogs and messages stay in it, and what phones
   * show differently depends on its width and not on the window. Give it a height, and put what scrolls in an element inside.
   */
  inside?: boolean
  /** For a site with a content security policy. */
  nonce?: string
  children: ReactNode
}

// Several areas with one design, such as examples beside a setting, work it out once.
const made = new Map<string, { design: Design; css: string; id: string }>()
function make(key: string, options: DesignOptions | undefined, device: boolean, inside: boolean) {
  const before = made.get(key)
  if (before) return before
  const design = createDesign({ ...options, ...(device ? { start: 'device' as const } : {}) })
  const id = hash(key)
  const now = { design, id, css: themeCSS(design, `[data-design="${id}"][data-design]`, inside) }
  if (made.size > 7) made.delete(made.keys().next().value!)
  made.set(key, now)
  return now
}

/** Gives everything inside a design. Use one for the whole site, or several on one page. */
export function Theme({ design: options, mode: asked, inside = false, nonce, className, children, ...rest }: ThemeProps) {
  const [layer, setLayer] = useState<HTMLElement | null>(null)
  // What a ThemeSwitch inside picked. It holds until the site asks for another mode.
  const [picked, setPicked] = useState<{ mode: 'light' | 'dark'; asked: ThemeProps['mode'] } | null>(null)
  const mode = picked && picked.asked === asked ? picked.mode : asked
  const pick = useCallback((to: 'light' | 'dark') => setPicked({ mode: to, asked }), [asked])
  const key = JSON.stringify([options ?? {}, asked === 'device', ...(inside ? [true] : [])])
  const { design, css, id } = useMemo(
    () => make(key, options, asked === 'device', inside),
    // The options are often written in place, so their content counts and not the object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )
  const around = useMemo(() => ({ layer: layer ?? undefined, design, pick }), [layer, design, pick])
  return (
    <Context value={around}>
      <div {...rest} className={`av-page${inside ? ' av-inside' : ''}${className ? ` ${className}` : ''}`} data-design={id} data-theme={mode === 'device' ? undefined : mode}>
        <style nonce={nonce} dangerouslySetInnerHTML={{ __html: css }} />
        {children}
        <div ref={setLayer} className="av-layer" />
      </div>
    </Context>
  )
}
