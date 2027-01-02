// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
import { blend, fit, lch, onColour, rgb, type Hex } from './color.js'
import { stack } from './fonts.js'
import { codeColours, line, moreAccents, panelInk, palette, statusSet, tint } from './palette.js'
import type { Design, JobId, OverrideKey, Theme } from './types.js'

export type Tokens = Record<`--${string}`, string>
const px = (n: number) => `${Math.round(n * 100) / 100}px`

/** The size a heading has on a phone. The closer to the body text, the less it shrinks. */
export const phoneSize = (d: Design, size: number) => (size <= d.body ? size : Math.round(d.body * (size / d.body) ** d.headingPhone))
/** A heading size that grows evenly from a 390px to a 1280px wide page. In a container, cqw follows the container. */
const fluid = (d: Design, size: number) => {
  const small = phoneSize(d, size)
  if (small >= size) return px(size)
  const slope = ((size - small) / 890) * 100
  return `clamp(${px(small)}, ${px(small - slope * 3.9)} + ${Math.round(slope * 1000) / 1000}cqw, ${px(size)})`
}

/** How much of the heading colour goes into the page colour for the faint drawings behind it. */
const backdropMix = { faint: 0.028, soft: 0.045, normal: 0.07, strong: 0.11 }

/** The page edge on a phone. The one for a computer would take a third of the width. */
export const phoneGutter = (d: Design): string => `${Math.min(20, Math.max(16, d.space.gutter))}px`

/** Every value of the system in one theme, as CSS variables. */
export function tokens(d: Design, t: Theme): Tokens {
  const c = d.colour[t]
  const p = palette(c, t)
  const status = statusSet(d).colours[t]
  const at = (light: Hex, dark: Hex) => tint(t ? dark : light, c, t)
  const pressed = (hex: Hex) => blend('#000000', hex, t ? 0.13 : 0.15)
  // Red words on a dark page have to be pale, and pale red looks friendly. A button carries dark words instead, so it can be a full red.
  const danger = t && c.status === 'strong' && !c.over.error ? fit(rgb(0.67, 0.2, lch(status.error)[2]), [p.background], 4.6, true) : status.error
  // Yellow words on a light page have to be brown. A shape with a dark outline carries the contrast itself, so it can be a real amber.
  const amber = t || c.over.warning ? status.warning : rgb(0.82, 0.15, lch(status.warning)[2])
  const edge = (hex: Hex) => blend('#000000', hex, t ? 0.27 : 0.26)
  const ink = c.fill === 'ink'
  const plain = c.tone === 'grey'
  const divider = line(c, t, p)
  const quiet = d.accentOn === 'actions'
  const open = d.accentOn === 'fields' || d.accentOn === 'notes'
  const soft = d.field.style === 'soft'
  // Everything neutral is mixed from the same colour as the panels.
  const from = c.over.ink ?? panelInk(c, t)
  const mix = (percent: number) => blend(from, p.background, percent / 100)
  const raised = plain ? p.surface : mix(c.panel + (t ? 5 : 4))
  const outlined = d.field.style === 'outline'
  const selected = plain ? blend(p.ink, p.background, 0.1) : mix(c.panel + 5)
  const field = { soft: at('#EBE5DA', '#212127'), set: at('#FFFDF9', '#0B0B11'), outline: p.background, under: blend(p.ink, p.background, 0.1) }[d.field.style]
  // Another accent takes a job over completely, whatever the look would do there.
  const more = moreAccents(d, t)
  const does = (job: JobId) => more[d.accents.findIndex((a) => a.for.includes(job))]
  const links = does('links'), current = does('current'), charts = does('charts'), areas = does('areas') ?? p
  const chart = charts ? charts.accent : d.chart.colour === 'text' ? p.heading : d.accentOn === 'fields' ? p.full : p.accent
  return {
    '--bg': p.background,
    '--surface': p.surface,
    '--surface-2': plain ? blend(p.ink, p.background, 0.1) : mix(c.panel + (t ? 4 : 5)),
    '--line': divider,
    '--heading': p.heading,
    '--ink': p.ink,
    '--muted': p.muted,
    '--accent': p.accent,
    '--on-accent': p.onAccent,
    '--accent-fill': p.fill,
    '--on-fill': p.onFill,
    '--accent-hover': ink ? blend(p.background, p.fill, 0.12) : blend(t ? '#FFFFFF' : '#000000', p.fill, 0.12),
    '--accent-press': ink ? blend(p.background, p.fill, 0.2) : pressed(p.fill),
    '--accent-edge': ink ? blend(p.background, p.fill, 0.42) : edge(p.fill),
    '--accent-full': areas.full,
    '--on-full': areas.onFull,
    '--full-edge': edge(areas.full),
    ...Object.fromEntries(more.flatMap((a, i) => [[`--accent-${i + 2}`, a.accent], [`--on-accent-${i + 2}`, a.onAccent], [`--accent-${i + 2}-full`, a.full], [`--on-accent-${i + 2}-full`, a.onFull]])),
    '--art-accent': (does('drawings') ?? p).accent,
    '--link': links?.accent ?? (open ? p.heading : p.accent),
    '--link-line': (links ?? p).accent,
    '--selected': quiet ? selected : d.accentOn === 'notes' ? 'transparent' : current?.accent ?? p.heading,
    '--on-selected': quiet ? fit((current ?? p).accent, [selected], 4.6, !!t) : d.accentOn === 'notes' ? current?.accent ?? p.heading : current?.onAccent ?? p.background,
    '--here': current?.accent ?? (quiet ? p.accent : p.heading),
    '--here-line': (current ?? p).accent,
    ...Object.fromEntries(Object.entries(codeColours(d, t)).map(([k, v]) => [`--code-${k}`, v])),
    '--focus': { text: p.heading, mixed: blend(p.accent, p.heading, 0.5), accent: p.accent }[d.ringColour],
    '--success': status.success,
    '--warning': status.warning,
    '--error': status.error,
    '--info': p.accent,
    '--warning-fill': amber,
    '--error-fill': danger,
    '--on-error': onColour(danger, p.background),
    // The full red is as dark as its words allow, so pressed it gets lighter.
    '--error-press': danger === status.error ? pressed(danger) : blend('#FFFFFF', danger, 0.1),
    '--error-edge': edge(danger),
    '--button': plain ? at('#E9E3D8', '#25252B') : raised,
    '--button-edge': plain ? at('#CFC7B9', '#3A3A42') : t ? mix(c.panel + 24) : mix(c.panel + 22),
    '--button-press': plain ? at('#DDD6C9', '#1B1B20') : t ? p.surface : mix(c.panel + 10),
    '--disabled': d.button.off === 'line' ? 'transparent' : at('#F0ECE5', '#16161B'),
    '--disabled-line': d.button.off === 'line' ? blend(p.ink, p.background, t ? 0.3 : 0.28) : 'transparent',
    '--on-disabled': plain ? at('#746E65', '#85838C') : p.muted,
    '--field': field,
    '--field-line': soft ? 'transparent' : d.field.style === 'under' ? p.heading : outlined ? fit(blend(p.ink, p.background, 0.5), [field, p.surface], 3, !!t) : fit(at('#837D74', '#6B6A72'), [field, p.surface], 3, !!t),
    '--field-off': at('#E8E2D7', '#1F1F26'),
    '--scroll': fit(blend(p.ink, p.background, 0.5), [p.background, p.surface], 3, !!t),
    '--control': blend(p.ink, p.background, t ? 0.42 : 0.58),
    '--dialog': t ? blend(p.ink, p.background, 0.1) : at('#FFFDF9', '#FFFDF9'),
    '--dim': `rgb(0 0 0 / ${c.dim}%)`,
    '--toast': t && quiet ? blend(p.ink, p.background, 0.16) : p.heading,
    '--on-toast': t && quiet ? p.heading : p.background,
    '--toast-action': !quiet ? p.background : t ? fit(p.accent, [blend(p.ink, p.background, 0.16)], 4.6, true) : fit(p.accent, [p.heading], 4.6, true),
    '--chart': chart,
    '--chart-fill': `color-mix(in srgb, ${chart} ${d.chart.strength}%, transparent)`,
    '--chart-other': p.muted,
    '--chart-rest': blend(p.ink, p.background, t ? 0.34 : 0.3),
    '--chart-grid': blend(p.ink, p.background, 0.12),

    '--display': stack(d, 'display'),
    '--font': stack(d, 'text'),
    '--article': stack(d, 'article'),
    '--mono': stack(d, 'code'),
    '--heading-weight': String(d.headingWeight),
    '--heading-width': `${d.headingWidth}%`,
    '--heading-leading': String(d.headingLeading),
    '--heading-leading-small': String(Math.max(d.headingLeading, 1.2)),
    '--heading-tracking': `${d.headingTracking}em`,
    '--heading-tracking-small': `${Math.max(d.headingTracking, 0)}em`,
    '--body': px(d.body),
    '--leading': String(d.leading),
    '--measure': `${d.measure}ch`,
    '--small': px(d.small),
    ...Object.fromEntries(d.sizes.map((v, i) => [`--h${i + 1}`, fluid(d, v)])),
    '--article-size': px(d.article.size),
    '--article-leading': String(d.article.leading),
    '--article-width': `${d.article.width}ch`,
    '--code-size': px(d.codeSize),
    '--code-leading': String(d.codeLeading),
    '--code-ligatures': d.ligatures ? 'normal' : 'none',

    ...Object.fromEntries([1, 2, 3, 4, 6, 8, 12, 16, 24].map((n, i) => [`--space-${i + 1}`, px(n * d.unit)])),
    '--gap': px(d.space.gap),
    '--row': px(d.space.row),
    '--section': px(d.space.section),
    '--gutter': px(d.space.gutter),
    '--card': px(d.space.card),

    '--radius': px(d.radius),
    '--radius-panel': px(d.radiusPanel),
    '--radius-small': px(d.radiusSmall),
    '--radius-round': '999px',
    '--edge': d.surfaces === 'border' ? blend(p.muted, p.background, 0.42) : 'transparent',
    '--shadow': d.surfaces === 'shadow' ? (t ? '0 6px 18px #0009, 0 2px 4px #0006' : '0 6px 18px #302d2826, 0 2px 4px #302d2814') : 'none',
    '--focus-width': px(d.ring),
    '--focus-gap': px(d.ringGap),
    '--line-width': px(d.divider),

    '--button-base': px(d.button.base),
    '--button-height': px(d.button.height),
    '--button-padding': px(d.button.padding),
    '--button-size': px(d.button.text),
    '--button-weight': String(d.button.weight),
    '--field-height': px(d.field.height),
    '--field-padding': px(d.field.padding),
    '--field-line-width': px(d.field.line),
    '--dialog-width': px(d.dialog.width),
    '--chart-line': px(d.chart.line),
    '--icon-size': px(d.icon.size),
    '--icon-stroke': String(d.icon.stroke),
    '--art-stroke': String(d.art.stroke),
    '--art-width': px(d.art.width),

    // Only where there is something behind the page. Paper has colours of its own and is only turned down.
    ...(d.backdrop.style === 'plain' ? {} : d.backdrop.style === 'paper' ? { '--backdrop-opacity': { faint: '.25', soft: '.35', normal: '.45', strong: '.8' }[d.backdrop.strength] } : {
      '--backdrop': blend(p.heading, p.background, backdropMix[d.backdrop.strength]),
      '--backdrop-full': blend(areas.onFull, areas.full, backdropMix[d.backdrop.strength] + (d.backdrop.strength === 'faint' ? 0.02 : 0.03)),
    }),

    '--time-quick': `${d.motion.quick}ms`,
    '--time-move': `${d.motion.move}ms`,
    '--ease': 'cubic-bezier(.2, 0, 0, 1)',
    '--toast-time': `${d.toast.seconds}s`,
    '--loading-delay': `${d.loading.delay}ms`,
    '--game-title': fluid(d, d.game.title),
    '--game-button': px(d.game.button),
    '--game-radius': px(d.game.radius),
    '--game-base': px(d.game.base),
    '--game-ease': `${d.game.ease}ms`,
  }
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

/**
 * The same design, held inside limits where a dense tool still works. This site is drawn with it,
 * so a 64px button or white text on white can be tried in the preview without losing the controls.
 */
export function steady(d: Design, t: Theme): Design {
  const colour = d.colour.map((c, i) => {
    if (i !== t) return c
    const over = { ...c.over }
    // Exact colours are kept only as far as they stay readable.
    if (over.background) {
      const [l, k, h] = lch(over.background)
      if (t ? l > 0.32 : l < 0.9) over.background = rgb(t ? 0.32 : 0.9, Math.min(k, 0.05), h)
    }
    const { background, surface } = palette({ ...c, over: over.background ? { background: over.background } : {} }, t)
    for (const k of Object.keys(over) as OverrideKey[]) {
      if (k !== 'background') over[k] = fit(over[k]!, [background, surface], k === 'ink' || k === 'heading' ? 7 : 4.6, !!t)
    }
    return { ...c, over, panel: clamp(c.panel, 3, 10), line: clamp(c.line, 10, 40) }
  }) as Design['colour']
  const body = clamp(d.body, 15, 17)
  const headingPhone = 1
  return {
    ...d,
    colour,
    body,
    headingPhone,
    small: clamp(d.small, 13, 15),
    leading: clamp(d.leading, 1.4, 1.6),
    headingLeading: clamp(d.headingLeading, 1.05, 1.4),
    headingTracking: clamp(d.headingTracking, -0.03, 0.03),
    codeSize: clamp(d.codeSize, 13, 15),
    codeLeading: clamp(d.codeLeading, 1.4, 1.7),
    sizes: [28, 24, 20, 17, 16, 15],
    space: { gap: clamp(d.space.gap, 12, 18), row: clamp(d.space.row, 8, 14), section: clamp(d.space.section, 40, 56), gutter: clamp(d.space.gutter, 20, 32), card: clamp(d.space.card, 16, 24) },
    radius: Math.min(d.radius, 22),
    radiusPanel: Math.min(d.radiusPanel, 16),
    radiusSmall: Math.min(d.radiusSmall, 8),
    ring: clamp(d.ring, 2, 4),
    divider: Math.min(d.divider, 2),
    button: { ...d.button, base: Math.min(d.button.base, 4), height: clamp(d.button.height, 44, 48), padding: clamp(d.button.padding, 12, 20), text: clamp(d.button.text, 14, 16) },
    field: { ...d.field, line: Math.min(d.field.line, 2.5), height: clamp(d.field.height, 44, 48), padding: clamp(d.field.padding, 10, 16) },
    motion: { quick: Math.min(d.motion.quick, 200), move: Math.min(d.motion.move, 320) },
    icon: { ...d.icon, size: clamp(d.icon.size, 20, 24) },
  }
}
