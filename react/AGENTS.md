# @ananthvk/ui for AI agents

React components in the looks of ananthvk design (https://design.ananthvk.com). Read this before you build a page with them. It is plain text on purpose, for any agent.

**The one rule: use these parts, and don't rebuild them.** A button made by hand next to these is the thing this package exists to stop. If a part is missing, build it from the variables below and say so to the person you work for.

## Use what is settled first

What you generate comes out a little different each time, and that is how a design drifts from one page to the next. Go down this list and stop at the first that fits:

1. A part of this package, or one the project already has. Use it as it is.
2. A variable, for every colour, size, space, corner and time. Never a value that only looks close.
3. A tool or script that gives the same answer every time, for anything that can be computed or checked, such as contrast, widths and formatting. Don't judge those by eye.
4. Something new, when nothing above covers it. Build it once from the variables, in one place, and use that one everywhere.

Save your judgement for what should differ: the content, what matters most on the page and how it is composed.

## Principles

For every page you make with these parts, in any look. When a rule further down and a principle seem to disagree, ask which one helps the person using the page.

1. **Decide everything.** Be able to say why each font, colour, size, section and movement is there. A default is a good answer once you have looked at it and kept it. One that nobody noticed is what makes a page look like all the others.
2. **Make it belong to this project.** Put another product's name on the page. Whatever still fits says nothing yet, so replace it with this project's own facts, names, pictures and words.
3. **Put one thing first.** Settle what someone came to do, and give that the most room. Things that matter equally look equal, and the rest stays quiet.
4. **Say it once.** Position, size and a clear name explain most things. Add a label, a description or a closing line only when it says something the page doesn't show.
5. **Show what is needed now.** Common choices are open. Exact values, rare settings and long detail are one press away, under a name that says what is inside, and search finds them too. A page that exists to show a collection keeps all of it open, because seeing it is why people came.
6. **Be true and exact.** Use real content from the start. Ask for a missing fact or write without it, and never invent numbers, praise, customers or someone's opinion. Give a number when its value is the point, and say what it means.
7. **Write the way a person talks.** Start with the point, in plain words and full stops. Name the case instead of "most teams". Keep an opinion with its reason and a sentence that is a little uneven. Leave out praise for the product, such as seamless, powerful or effortless, and lines that only announce the next one.
8. **Plan for the bad day.** No data, a slow or lost connection, a failed save, no access, one item, ten thousand items and a very long name are all part of the design, and get the same care as the full screen. "Design the unhappy paths" has the parts for them.
9. **Move and decorate for a reason.** Motion answers something a person did or shows what changed. If an effect can go and nothing is lost, it goes.
10. **Use it before you hand it over.** On a phone, on a slow connection, with only the keyboard, with nothing in it. Then let someone else try, without helping, and change what made them stop.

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

With a `<ThemeSwitch>` on the site, put this in the `<head>`, before any other script. It brings back what someone chose before the page is drawn. It is also exported as `themeScript`.

```html
<script>try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
```

**2. The `Theme` component**, when visitors can change the look, or one page shows several. The stylesheet and fonts are still needed.

```tsx
<Theme design={{ look: 'quiet', accent: '#4FD8D0', radius: 8, button: { height: 46 } }} mode="device">
  <App />
  <Messages />
</Theme>
```

- `<Theme inside>` is for a part of a page that stands for a whole screen, such as a preview. Dialogs and messages stay in it, and the phone layouts follow its width and not the window's.
- `look` is one of the looks below. Parts of them can be mixed, with `{ colour: 'quiet', lettering: 'drawn', shape: 'drawn' }`.
- `spacing` is `compact`, `balanced` (the default) or `roomy`, as `--spacing` in the command. Choose it once for the whole site.
- `accent` is the accent. Every other colour is worked out from it and stays readable. Don't add another by yourself, because one is enough for most sites.
- `accents` is for a person who asks for more: up to two, each with the jobs it takes over, such as `accents: [{ colour: '#F09A5B', for: ['charts'] }]`. The jobs are `links`, `current` (the current page), `charts`, `drawings` (drawings and notes) and `areas` (`Panel full` and the start of a game). The parts follow by themselves. Main buttons, switches and focus keep the first. For something of your own there are `--accent-2` for words and lines and `--accent-2-full` for filled shapes, with `--on-accent-2` and `--on-accent-2-full` for the words on them, and the same with 3. Give each accent one meaning and keep to it.
- Every setting of the editor works, in `design`, in `--set` and in a file saved there with Project JSON (`from` or `--from`). They are listed in https://design.ananthvk.com/schema.json. Wrong ones are left out and named in the console.
- With a file, a few choices can't be made by a stylesheet, such as the kind of navigation. The command names the props to add, for example `<Table narrow="scroll">`. `Theme` passes them on by itself.
- With Tailwind, put the stylesheet in a layer so that its classes win: `@import '@ananthvk/ui/styles.css' layer(base);`. Without Tailwind, don't add another reset such as `* { padding: 0 }` inside a layer after it.

## Which look

<!-- Written by `npm run guide` from the design. Don't edit it here. -->

Use one for a whole site, chosen by what the site is for. Without a choice it is Drawn, `drawn`.

| What the site is for | `look` | `spacing` |
| --- | --- | --- |
| A blog, a journal, notes, docs, a personal site, a game, a small tool with one job, a form | `drawn` | `balanced` |
| A portfolio or a collection, a few things that each deserve attention | `drawn` | `roomy` |
| A dashboard, a tracker, an admin screen, a tool used every day with many rows and numbers | `quiet` | `compact` |

- **Drawn**: big rounded headings, one thick line running through drawings, buttons and charts, a cream light page, a dark page in a deep shade of the accent, and only one loud thing at a time. It has the human touch, for pages people visit, read and remember. On a screen that someone watches for hours, its thick lines and big headings tire the eye.
- **Quiet**: plain headings that are only a little larger than the text, thin lines, soft corners, a cream light page, a near black dark page, and the accent on links, the main button and the current page. It is easy on the eye for a long time. It is also the more ordinary one, so there the character has to come from the content: an exact sentence about how things are, the right thing first, real pictures where there are any.

<!-- /guide -->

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
| Choose one of up to five, in a form | `<RadioField>` | A select for two options |
| Choose one of about 5 to 15 | `<SelectField>` | |
| Choose one of many | `<SearchSelect>` | A select people have to scroll |
| Change how something is shown, right away | `<Segments>` | A select above a chart |
| A small exact number | `<NumberField>` | A slider for a port or an amount of money |
| About right is enough, and the effect shows at once | `<SliderField>`, with `exact` to allow typing too | |
| A date | `<DateField>`. It can be typed, and phones open their own picker | A calendar for a birthday. Use `<TextField type="date">` |
| A first and a last day | `<DateRangeField>` | Two loose date fields |
| Show what happens on which day | `<Calendar entries>` | A calendar when a list of the next few things says it |
| A file | `<FileField>` | |
| A colour | `<ColourField>` | |
| On or off, sent with a form | `<Checkbox>` | |
| On or off, right away | `<Switch>` | A switch in a form with a Save button |
| More actions for one thing | `<Menu dots label="Actions for DNS">` | A row of icon buttons |
| A few ways to do or show something | `<Menu label="New">` | A menu with one item |
| Say that something is done | `say('Backup deleted', { undo })` | A dialog with only OK |
| Say that it failed | `say('Could not save. Check your connection and try again.', { tone: 'error' })`, or `error` on the field it is about | "Something went wrong" |
| Ask before what can't be undone | `if (await ask({ title, text, action }))` | Asking when `undo` is possible |
| Keep telling something on the page | `<Note tone="warning" title action>` | More than one or two at a time |
| A short task without leaving the page | `<Dialog>` | A dialog for a long form, or to ask yes or no |
| Name an icon button | nothing, `iconOnly` does it with a `Tip` | `title` |
| Explain a button in a few words | `<Tip words>` | The only place something important is said |
| Move around an app | `<AppFrame>`, three to five links | A menu button on phones |
| Move around a website | `<SiteHeader>`, two to four links | |
| Switch between light and dark | `<ThemeSwitch />`, in the `end` of the header | Your own button |
| Find a page or do anything from anywhere | `<Search>`, from about ten pages or actions | |
| Keys for what is done many times a day | `keys="C"` on its `<Button>`, and `<Shortcuts />` once on the page | A listener of your own, or a key without a button |
| Parts of one thing | `<Tabs>` | Tabs for pages. Those are links |
| Show how far someone is | `<Steps>` | Steps for things without an order |
| Show how far the computer is | `<Progress>` | |
| Something changed over time | `<LineChart>` | Dots, blocks or a gradient |
| Amounts side by side | `<BarChart>`, `way="across"` for long names | A pie |
| How full things are | `<Meters>`, or `<Meter>` in a table | |
| Nothing there yet | `<Empty>` | An empty page |
| Wait for content | `<Loading>`, or `loading` on a Table | A spinner over the page |
| Say that a page or a part couldn't load, is closed or is gone | `<Trouble kind>` | A blank space, a code or a toast |
| Keep one broken part from taking the page with it | `<Guard what="The forecast">` around it | A white page |
| Say that the connection is gone | `<Offline />` once, at the top | A toast that leaves while it is still true |
| Say how saving by itself went | `<Saved state>` | A toast after every letter |
| Keep what someone is writing | `useDraft('reply-12')` | Losing it on a reload |
| A form, or the one thing that needs something done | `<Panel>` | A panel around every group |
| Exact values and settings few people need | `<Folds>`, with `now` for what is set inside | Everything open at once, or closing the one thing people came for |
| Long text | `<Article>` | |
| Show things with the same facts | `<Table>` | A grid of cards |

## Design the unhappy paths

A demo always has data, a fast connection and short names. People don't. Every screen that shows or sends something needs all of these, built together with the normal one and looked at:

| State | What the person gets | With |
| --- | --- | --- |
| Nothing yet | What belongs here, why it is worth it, and one button to begin | `Empty` |
| Loading | Nothing for a moment, then the shape of what comes | `Loading` |
| Slow | After ten seconds, that it takes longer than usual, and a way out | `Loading slow action` |
| Couldn't load | What is missing, and "Try again". It also tries by itself once the connection is back | `Trouble` |
| Couldn't update | The old content stays, with a line that says it is old | `Table error`, or a `Note` |
| Offline | That it is so, and what happens to what they do now | `Offline` |
| Couldn't save | Everything they typed, still there, and what to do | `Note tone="error"`, `useDraft` |
| A field is wrong | Under that field, how to fix it | `error` |
| Nothing found | The words they searched for, and a way back to everything | Table and Search do it |
| No access, signed out, not found | Who can help, or where to go from here | `Trouble kind` |
| A part breaks | Only that part is replaced | `Guard` |
| One, many, very long | "1 service", a name of 60 letters, 10,000 rows | Try them |

How to write the words:

- First what happened, in the words of the person's task: "Your note couldn't be saved". Then what to do: "Check your connection and save again."
- Say whether anything is lost. "Nothing you wrote is lost" is often the sentence they need most. Only say it when it is true.
- Never "Something went wrong", "Oops", "invalid", "failed to fetch" or a bare code. A code for support goes into `details`.
- Don't blame: "Use 1 to 65535", not "You entered a wrong port".
- Don't guess at a cause. If you don't know whether it is the connection or the server, name both or neither.
- An empty screen invites: say what it will hold and what the first step is. "No data" is not an empty screen.
- Nothing on a screen may look like success that didn't happen, or like an empty list when loading failed.

Before you finish, make each one happen: turn the network off in the browser, let a request fail, slow it down, and start with an empty account.

## What else a finished site has

These parts cover how a site looks and works for people. Before you call it done, it also has:

- **Words without scripts.** A public page is rendered to HTML by the build or the server, before it reaches the browser. Search engines and most AI agents that visit don't run scripts, and see an empty page otherwise. An app behind a login doesn't need this.
- **A title and description for each page**, one `h1`, a sitemap, `robots.txt`, and a real 404 for an address that doesn't exist.
- **For AI agents that visit**, only where it fits. A blog, docs, a tool or a small public site gets a short `llms.txt` that lists its pages, and articles and docs get a Markdown copy of each page. An app or a game needs neither.
- **For the next agent that works on it**, an `AGENTS.md` in the repository, under 60 lines: the commands, the look and accent, that parts come from this package, and what can't be seen in the code.
- **For the owner**, a README in plain words: how to see the site, change a price or a text, and publish it.

## Parts

**Button, ButtonLink.** `kind`, `icon`, `iconOnly` (the children stay as its name), `busy`, `busyLabel`, and everything a button takes. A router's link goes in `<ButtonLink render={<Link to="/start" />}>`.

**TextField, SelectField, Checkbox, Switch.** `label` always, then `hint`, `error` (words on how to fix it, or nothing), `optional`, `name`, `value` or `defaultValue`, and `onValueChange` with the value itself. TextField also has `icon`, `after="MB"` and `lines`. Checkbox and Switch have `checked` and `onCheckedChange`. Put a form on a panel (`background: var(--surface)`), check it when it is sent, and move the focus to the first wrong field.

```tsx
<TextField label="Port" value={port} onValueChange={setPort} inputMode="numeric" error={bad && 'Use 1 to 65535.'} />
<SelectField label="Group" value={group} onValueChange={setGroup} options={[{ value: 'home', label: 'Home' }, { value: 'web', label: 'Websites' }]} />
```

**Menu** with `MenuItem` (`onClick` or `href`, `icon`, `keys`, `danger`, `disabled`), `MenuLine`, `MenuGroup`, `MenuCheck`, `MenuChoice` and `MenuMore`. What deletes comes last, after a line.

**say, ask, Note, Confirm, Messages.** `say()` and `ask()` work in any code, in a component or outside one, as long as `<Messages />` is on the page. `say(words, { tone, undo, action, seconds })` returns a function that takes the message away. `ask({ title, text, action, safe, danger })` gives true or false. `<Messages place="inline">` shows messages in the page where it stands. `createMessages()` gives a `say`, `ask` and `Messages` of their own, for a page with two areas that each speak for themselves, such as an editor beside its preview. Give each its own `label` for screen readers. `Confirm` is the same question as a component, for a deletion that takes a while: when `onConfirm` fails, it stays open and says so.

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
- `picture={(s) => <img src={s.photo} alt="" width={44} height={44} />}` puts a small picture before each row. On a phone it stands beside both lines, which a picture inside `cell` can't.
- Turn on only what the data needs: search from about 10 rows, `pageSize` from about 50, totals only where a sum means something.
- For rows from a server, set `ready` and use `sort`, `onSortChange`, `query` and `onQueryChange`. Keep them in the address.

**RadioField, Segments, SearchSelect.** `options` with `value` and `label`, and `value`, `defaultValue` and `onValueChange`. RadioField is a plain list. `kind="boxes"` frames answers that need a line of help (`hint`), and `kind="tiles"` puts one important choice side by side with large icons. Segments has `wrap` for longer words or more than five, and `count`.

**NumberField, SliderField, FileField, ColourField.** `min`, `max`, `step`, and `after="copies"` or `unit=" MB/s"`. SliderField takes `format` for a value that isn't said as a number, such as a time. SliderField runs `onDone` once it is let go, for saving. FileField is a real file input, so it is sent with its form, and `onFiles` gives the files. ColourField takes and gives `#rrggbb`, and `noWheel` leaves out its wheel.

FileField also takes `maxSize` in MB. It names the file that is too large or of the wrong kind.

**DateField, DateRangeField, Calendar.** Dates are words such as `2027-01-04`, never `Date` objects, so they don't slip a day between time zones. `min`, `max` and `off={(day) => full.has(day)}` say what can't be chosen. DateField reads "4 jan", "4/1/27" and "tomorrow". Its `value` is null for none, and the form sends it as `name`. DateRangeField has `value={{ from, to }}`, and `names` for a form. `locale="en-US"` changes the names and the order of typed numbers, and `weekStart={0}` starts on Sunday. Calendar with `entries={[{ day, title, time, href, tone }]}` is large, lists the chosen day beside itself, and becomes small marks and a list on a phone. Use `tone="main"` for the one thing to notice. `today()`, `addDays()` and `addMonths()` help with the days.

```tsx
<DateField label="Start on" name="start" min={today()} value={day} onValueChange={setDay} />
<Calendar entries={jobs}>{(day) => <Button onClick={() => add(day)}>Add a job</Button>}</Calendar>
```

**Dialog.** `title`, `text`, `trigger`, `size="wide"`, and `buttons` or `children` as a function that gets `close`. A sheet on phones and a box on computers. `hold` keeps it open on a press outside.

```tsx
<Dialog title="Add a service" trigger={<Button kind="main">Add service</Button>} buttons={(close) => <><Button onClick={close}>Cancel</Button><Button kind="main" onClick={() => add().then(close)}>Add</Button></>}>
  <TextField label="Name" value={name} onValueChange={setName} />
</Dialog>
```

**AppFrame, SiteHeader, SkipLink.** `name`, `links`, `current` (the href that is open) and `link={(href) => <Link to={href} />}` for a router, which `Crumbs` and `Pages` take as well. AppFrame is a bar at the bottom on phones and a sidebar on computers. Give each link `icon` in duotone and `iconOn` filled. SiteHeader needs a `<SkipLink />` before it and `id="content"` on `main`. On a phone, a short name, three short links and one icon button fit in one row. With more, the links go on the next line. `links={[]}` leaves the menu out.

**ThemeSwitch.** Needs nothing with a theme file, and in a `Theme` it changes that one. It remembers the choice, unless `save={false}`. `onModeChange` leaves both to the site. `kind` is as on a Button, `quiet` when left out.

**Search.** `items` is a list, or a function that fetches one: `{ title, hint, words, href }` for a page and `{ title, hint: 'Action', run }` for an action. `first` shows an item before anything is typed. With a router, give `run` too. It opens with Ctrl K and its button. What deletes still asks.

**Shortcuts.** Put `<Shortcuts />` once in an app, such as in `end` of AppFrame. It turns the keys on, and lists all of them with `?`, Ctrl `/` and its button. `kind` is `side` (beside the page, the default), `box` or `strip`. Every part adds its own keys, so never write the list yourself:

- AppFrame: G, then the number of a page. After G the links show their numbers. `letter: 'S'` on a link takes a letter in place of the number.
- Search: Ctrl K and `/`.
- `<Button keys="C">New service</Button>` presses that button, and shows the key in its tip. `"Ctrl Enter"` is both together, `"G S"` one after the other, and Ctrl is Command on a Mac.
- `useShortcuts([{ keys: 'Ctrl Z', title: 'Undo', run: undo }])` is for something without a button in view. Without `run` it only lists keys that something else listens for. `showShortcuts()` opens the list, for a Help menu.

Use the keys people know: C to create the main thing, Ctrl Enter to send, Ctrl Z to undo, J and K for next and previous. Take the first letter of the name when there is no familiar one. Nothing that deletes, pays or sends to others gets a single key, unless it has Undo. Keys of the browser and anything with Alt are left out, with a warning in the console. Single keys do nothing while someone types or a dialog is open, and people can turn them off in the list. Blogs and portfolios need only the Search. A list of keys for a site without other shortcuts is noise.

**Tabs, Steps, Crumbs, Pages.** Tabs take `{ id, label, count, content }` and `kind` `line` (the default), `folder` or `solid`. Steps take words or `{ label, hint }`, `current` from 0, and `kind` `list` (the default), `line` for three or four short ones, or `short` for a dialog. Use one kind for a whole site. Give Pages `href` where search engines should find them.

**LineChart, BarChart, Meters, Progress.** A `title`, its `unit` in words, and a scale that is worked out. The first series is what the chart is about, and up to two others are drawn quietly. `note={{ at, text }}` explains one point. Mark the bar it is about with `now`. Each has its numbers as a table, and the arrow keys read them.

```tsx
<LineChart title="Requests" unit="Per second, last 24 hours" labels={hours} series={[{ name: 'Today', values }]} />
```

**Article, Code, Quote, Keys, Tag, Folds, Panel.** Article takes plain HTML inside. `Code` has `code`, `file`, `plain` for output, and a Copy button. Folds are questions, or settings few people need, that open one by one. `now` says what is set inside while one is closed, such as `{ title: 'Exact corners', now: '13 and 8 px', content }`. `<Panel full>` is filled with the accent, once on a page at most, and the parts inside change their colours with it.

**Loading, Empty.** Loading stays away for the first moments. Empty says what is missing in `title`, how to get there in `text`, and has one button in `action`. Loading with `slow` says so after ten seconds (`slowAfter`), and `action` is the way out.

**Trouble, Guard, Offline, Saved, useDraft.** Trouble has `kind` `failed` (the default), `offline`, `denied`, `ended`, `missing` or `broken`, and `what` in plain words, such as "Your projects". It writes the sentences, and `title` and `text` replace them. `onRetry` gives the button, and runs by itself when the connection returns. `small` is for a part of a page, `level` sets the heading. Guard shows a Trouble in place of a part that broke. `resetKey` tries again when it changes, and `onError` is for your log. Saved has `state` `saving`, `saved`, `kept` (on this device) or `failed`. `useDraft(key)` gives `value`, `set`, `clear` and `restored`. Clear it once the text is sent, and never keep passwords, cards or codes with it. `useOnline()` is there for anything else.

```tsx
if (error) return <Trouble what="Your projects" onRetry={load} />
if (!projects) return <Loading slow />
if (!projects.length) return <Empty title="No projects yet" text="A project keeps the notes and files of one thing together." action={<Button kind="main">Start a project</Button>} />
```

Charts take `null` for a missing number and leave a gap there, and `empty` says what to expect while there are none. A Table that has rows keeps them when an update fails.

**GameScreen.** The screen around a game: `title`, `text` on how to win, the large buttons (`<Button big>`) as children, and the real `board`. Set `playing` and `says` once a round runs, and `best` once there is a best score. Keep `says` to two lines, so that the board never moves on a phone. It opens filled with the accent and eases to the normal colours at the first press, once for each visit.

## Building something that isn't here

Use the variables, never raw colours or sizes: `--bg`, `--surface`, `--heading`, `--ink`, `--muted`, `--line`, `--accent-fill` with `--on-fill`, `--link`, `--success`, `--warning`, `--error`, `--radius`, `--radius-panel`, `--radius-small`, `--gap`, `--row`, `--card`, `--section`, `--gutter` (the page edge, which is smaller on a phone by itself), `--h1` to `--h6`, `--body`, `--small`, `--button-height`, `--field-height`, `--line-width`, `--time-quick`, `--time-move`. The rest are in `dist/styles.css`.

- No cards around everything, no gradients, glows or emoji icons, and no small capital labels or badges above headings. No row of big statistics, no coloured stripe along one edge of a box, and no single word of a heading in another font or colour.
- Number things only when their order matters.
- Icons are Phosphor: bold in buttons, menus and fields, duotone where they stand large, fill for the selected one.
- One thing on a screen is clearly the loudest. Things you press are at least 44px.
- Every state of "Design the unhappy paths" exists.
- Check it at 390px and 1280px, in light and dark, and with only the keyboard.

## Without React

The classes work on plain HTML with `styles.css` alone: `av-button` with `av-main` or `av-danger`, `av-link`, `av-field` around `av-label` and `av-input`, `av-hint`, `av-problem`, `av-note` with `av-warning`, `av-error`, `av-success` or `av-info`, `av-panel` (with `av-full` for the accent), `av-article`, and `av-tag`. What needs a script, such as menus and dialogs, needs React.

```html
<button class="av-button av-main">Save</button>
<div class="av-field"><label class="av-label" for="name">Name</label><input class="av-input" id="name"></div>
```
