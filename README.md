# ui

The components of [ananthvk design](https://design.ananthvk.com), ready to use in any site.

![The table in four looks: Drawn and Annotated in light, Full colour and Quiet in dark](pictures/looks.webp)

```
npm install @ananthvk/ui
```

| Folder | What it holds |
| --- | --- |
| `design/` | The design as plain JSON that any language can read: each look as [design tokens](https://www.designtokens.org/), and every setting with its range |
| `react/` | `@ananthvk/ui`, the components for React. See [its README](react/README.md) |
| `tools/` | Takes new values from the design site |

Another platform gets a folder of its own beside `react/` and reads from `design/`.

## More pictures

An app, fields, charts and a game, each in another look and accent:

![The frame of an app in Drawn, charts in Quiet on a dark page, fields in Annotated and the start of a game in Full colour](pictures/more.webp)

Fields, messages and buttons:

![A form with an error under one field, two notes, and buttons for messages](pictures/parts.webp)

On a phone, each row of the table becomes a few short lines:

![The same table on a phone in all four looks](pictures/phone.webp)

Whole pages made with the design, from [its site](https://design.ananthvk.com). These are examples and not part of the package:

![An app, a portfolio, an article and the start screen of a game](pictures/pages.webp)

## Licence

[MIT](LICENSE)
