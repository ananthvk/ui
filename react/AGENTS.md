# @ananthvk/ui for AI agents

React components in the looks of ananthvk design (https://design.ananthvk.com). Read this before you build a page with them. It is plain text on purpose, for any agent.

**The one rule: use these parts, and don't rebuild them.** A button made by hand next to these is the thing this package exists to stop. If a part is missing, build it from the variables below and say so to the person you work for.

## Set up

```
npm install @ananthvk/ui @phosphor-icons/react
```

React 19 or newer. There are two ways to give a site its design. Pick one.

**1. A file, for most sites.** Nothing is worked out in the browser.

```
npx ananthvk-ui theme --look drawn --accent "#84D99C" --start light --out src/theme.css
```

```tsx
import '@ananthvk/ui/styles.css'           // reset, text, parts, and Drawn in ice blue
import './theme.css'                       // leave it out to keep that default
import '@ananthvk/ui/fonts/gabarito.css'   // the command above prints which fonts a design needs
import '@ananthvk/ui/fonts/ibm-plex-sans.css'
import { Messages } from '@ananthvk/ui'    // put <Messages /> once on the page
```

Choose the theme with `<html data-theme="light">` or `"dark"`. Without it, `--start` decides.

**2. The `Theme` component**, when visitors can change the look, or one page shows several. The stylesheet and fonts are still needed.

```tsx
<Theme design={{ look: 'quiet', accent: '#4FD8D0', radius: 8, button: { height: 46 } }} mode="device">
  <App />
  <Messages />
</Theme>
```

- `look` is `drawn` (the default), `fullColour`, `annotated` or `quiet`. Mix them with `{ colour: 'quiet', lettering: 'annotated', shape: 'drawn' }`. Use one for a whole site. Drawn suits most, Quiet suits screens full of data, Full colour something loud, and Annotated long technical explanations.
- `accent` is the one accent. Every other colour is worked out from it and stays readable. Never add a second.
- Every setting of the editor works, in `design`, in `--set` and in a file saved there with Project JSON (`from` or `--from`). They are listed in https://design.ananthvk.com/schema.json. Wrong ones are left out and named in the console.
- With Tailwind, put the stylesheet in a layer so that its classes win: `@import '@ananthvk/ui/styles.css' layer(base);`. Without Tailwind, don't add another reset such as `* { padding: 0 }` inside a layer after it.

## Which part when

| To | Use | Not |
| --- | --- | --- |
| Do the one main thing on a screen | `<Button kind="main">` | Two main buttons in view |
| Do anything else | `<Button>` | A link that does something |
| Go to another page | a link, or `<ButtonLink href>` when it has to stand out | `<Button onClick={navigate}>` |
| Delete for good | `<Button kind="danger">`, after `ask()` | Red for anything else |
| Something small and optional, such as Skip | `<Button kind="quiet">` | |
| Show that it is working | `busy` and `busyLabel="Saving"` on the button pressed | A spinner over the page |
| Ask for text, a number or a longer note | `<TextField>`, with `lines={4}` for a note | A placeholder as label |
| Choose one of about 5 to 15 | `<SelectField>` | A select for two options |
| On or off, sent with a form | `<Checkbox>` | |
| On or off, right away | `<Switch>` | A switch in a form with a Save button |
| More actions for one thing | `<Menu dots label="Actions for DNS">` | A row of icon buttons |
| A few ways to do or show something | `<Menu label="New">` | A menu with one item |
| Say that something is done | `say('Backup deleted', { undo })` | A dialog with only OK |
| Say that it failed | `say('Could not save. Check your connection and try again.', { tone: 'error' })`, or `error` on the field it is about | "Something went wrong" |
| Ask before what can't be undone | `if (await ask({ title, text, action }))` | Asking when `undo` is possible |
| Keep telling something on the page | `<Note tone="warning" title action>` | More than one or two at a time |
| Show things with the same facts | `<Table>` | A grid of cards |

## Parts

**Button, ButtonLink.** `kind`, `icon`, `iconOnly` (the children stay as its name), `busy`, `busyLabel`, and everything a button takes. A router's link goes in `<ButtonLink render={<Link to="/start" />}>`.

**TextField, SelectField, Checkbox, Switch.** `label` always, then `hint`, `error` (words on how to fix it, or nothing), `optional`, `name`, `value` or `defaultValue`, and `onValueChange` with the value itself. TextField also has `icon`, `after="MB"` and `lines`. Checkbox and Switch have `checked` and `onCheckedChange`. Put a form on a panel (`background: var(--surface)`), check it when it is sent, and move the focus to the first wrong field.

```tsx
<TextField label="Port" value={port} onValueChange={setPort} inputMode="numeric" error={bad && 'Use 1 to 65535.'} />
<SelectField label="Group" value={group} onValueChange={setGroup} options={[{ value: 'home', label: 'Home' }, { value: 'web', label: 'Websites' }]} />
```

**Menu** with `MenuItem` (`onClick` or `href`, `icon`, `keys`, `danger`, `disabled`), `MenuLine`, `MenuGroup`, `MenuCheck`, `MenuChoice` and `MenuMore`. What deletes comes last, after a line.

**say, ask, Note, Confirm, Messages.** `say()` and `ask()` work in any code, not only in components, as long as `<Messages />` is on the page. `say(words, { tone, undo, action, seconds })` returns a function that takes the message away. `ask({ title, text, action, safe, danger })` gives true or false. `Confirm` is the same question as a component, for a deletion that takes a while: when `onConfirm` fails, it stays open and says so.

**Table.** Order, search, filters, picking, actions, details, totals, pages, loading, failing and empty are built in. In a narrow place each row becomes two lines and opens with a press, so don't build a second list for phones.

```tsx
<Table
  title="Services" rows={services} rowKey={(s) => s.id}
  columns={[
    { key: 'name', label: 'Service', cell: (s) => <>{s.name}<small>{s.address}</small></> },
    { key: 'state', label: 'Status', cell: (s) => <Status tone={s.broken ? 'error' : undefined}>{s.state}</Status> },
    { key: 'memory', label: 'Memory', cell: (s) => <Meter value={s.memory} max={s.limit} label={`${s.memory} MB`} /> },
    { key: 'backup', label: 'Last backup', value: (s) => s.backupDate, phone: 'more' },
  ]}
  search="Name or address" filters={[{ label: 'Needs attention', keep: (s) => s.broken }]}
  attention={(s) => s.broken && 'error'} defaultSort={{ key: 'memory', down: true }}
  picked={(some, clear) => <Button onClick={() => restart(some).then(clear)}>Restart</Button>}
  actions={(s) => <Menu dots label={`Actions for ${s.name}`}>…</Menu>}
  loading={loading} error={error && 'The services could not be loaded.'} onRetry={load}
  empty={<><p>No services yet.</p><Button kind="main">Add one</Button></>}
/>
```

- `value` is what is sorted and searched, `cell` is what is shown. Numbers line up at the right by themselves.
- `phone` is `title`, `under`, `right`, `rightUnder` or `more`. Without it the first two columns and the first two numbers are shown, and the rest opens.
- Turn on only what the data needs: search from about 10 rows, `pageSize` from about 50, totals only where a sum means something.
- For rows from a server, set `ready` and use `sort`, `onSortChange`, `query` and `onQueryChange`. Keep them in the address.

## Building something that isn't here

Use the variables, never raw colours or sizes: `--bg`, `--surface`, `--heading`, `--ink`, `--muted`, `--line`, `--accent-fill` with `--on-fill`, `--link`, `--success`, `--warning`, `--error`, `--radius`, `--radius-panel`, `--radius-small`, `--gap`, `--row`, `--card`, `--section`, `--gutter`, `--h1` to `--h6`, `--body`, `--small`, `--button-height`, `--field-height`, `--line-width`, `--time-quick`, `--time-move`. The rest are in `dist/styles.css`.

- No cards around everything, no gradients, glows or emoji icons, and no small capital labels above headings.
- Icons are Phosphor: bold in buttons, menus and fields, duotone where they stand large, fill for the selected one.
- One thing on a screen is clearly the loudest. Things you press are at least 44px.
- Check it at 390px and 1280px, in light and dark, and with only the keyboard.

## Without React

The classes work on plain HTML with `styles.css` alone: `av-button` with `av-main` or `av-danger`, `av-link`, `av-field` around `av-label` and `av-input`, `av-hint`, `av-problem`, and `av-note` with `av-warning`, `av-error`, `av-success` or `av-info`.

```html
<button class="av-button av-main">Save</button>
<div class="av-field"><label class="av-label" for="name">Name</label><input class="av-input" id="name"></div>
```
