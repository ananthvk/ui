# @ananthvk/ui

React components in two looks, Drawn and Quiet, and any accent colour. Everything for a site or an app: navigation, search, forms, a calendar, tables, charts, messages, dialogs, the screens for when something fails, long text and the screen around a game. Behaviour comes from [Base UI](https://base-ui.com), the looks from [ananthvk design](https://design.ananthvk.com).

![The same table in Drawn and in Quiet](https://raw.githubusercontent.com/ananthvk/ui/HEAD/pictures/looks.webp)

```
npm install @ananthvk/ui
```

```tsx
import '@ananthvk/ui/styles.css'
import '@ananthvk/ui/fonts/gabarito.css'
import '@ananthvk/ui/fonts/ibm-plex-sans.css'
import { Button, Messages, say } from '@ananthvk/ui'

export const App = () => <><Button kind="main" onClick={() => say('Saved')}>Save</Button><Messages /></>
```

Change the look, the accent and everything else with one file:

```
npx ananthvk-ui theme --look quiet --accent "#4FD8D0" --out src/theme.css
```

[AGENTS.md](AGENTS.md) has everything else: each part, which one to use when, and how to change the design. It is written for AI agents and reads just as well for people.

The code is under the [MIT licence](LICENSE). The fonts are open fonts, and each file holds its own licence. The icons inside the parts are [Phosphor](https://phosphoricons.com), MIT licence.
