// Copied from ananthvk design by tools/sync.mjs. Change it there, not here.
/**
 * What browsers add by themselves, taken away, so that a page starts the same in all of them. Written for this design, and as src/styles/reset.css the site uses the same rules.
 * It is in a layer, so any rule outside a layer wins over it, whatever the order.
 */
export const resetCSS = `/* What browsers add by themselves, taken away. Any rule outside a layer wins over these. */
@layer reset {
  *, ::before, ::after { box-sizing: border-box; }
  /* Phones enlarge some text when turned on their side, and Android and iPhone flash a coloured box over whatever is tapped. */
  html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; }
  body, h1, h2, h3, h4, h5, h6, p, ul, ol, dl, dd, figure, blockquote, pre { margin: 0; }
  button, input, select, textarea { margin: 0; font: inherit; letter-spacing: inherit; color: inherit; }
  button, select, summary, label, [role='button'] { touch-action: manipulation; }
  button, summary { cursor: pointer; }
  input, textarea { border-radius: 0; }
  textarea { resize: vertical; }
  ::placeholder { color: inherit; opacity: .6; }
  [type='search'] { -webkit-appearance: textfield; appearance: textfield; }
  ::-webkit-search-decoration { -webkit-appearance: none; }
  fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
  legend { padding: 0; }
  table { border-collapse: collapse; border-spacing: 0; }
  img, video { max-width: 100%; height: auto; }
  /* Browsers outline some things that were only tapped, such as an SVG that can take focus. From the keyboard, :focus-visible still shows where you are. */
  :focus:not(:focus-visible) { outline: none; }
  /* Without the box of the phone, a press still has to show. Buttons with their own pressed state say so with opacity: 1. */
  a:active, summary:active, button:active:not(:disabled) { opacity: .7; }
  [hidden] { display: none !important; }
}
`
