# Working on this repository

For using the components in a site, read `react/AGENTS.md` instead. This file is about changing them.

**Everything here is public.** So nothing private may come in, in any commit: no names of people, no handwriting, hand-drawn shapes, photos or marks, no chats, no keys. The design is made in a private repository. Only what its public site already shows crosses over, through `tools/sync.mjs`.

```
cd react && npm install
npm run dev            # the example page, demo/
npm run typecheck
npm test               # the theme, contrast with many accents, and the check before publishing
npm run demo && npm run test:browser   # uses every part in Chromium, with axe. CHROME_PATH picks the browser
npm run build && npm run check         # what would be in the package, and whether anything private is in it
node ../tools/sync.mjs                 # takes the newest values from https://design.ananthvk.com/library/
```

## How it fits together

- `design/`, `react/src/system/` and `react/fonts/` are copies. Never edit them here. Change the design, put its site live, then run `tools/sync.mjs`.
- `react/src/theme.ts` turns options into a design and a design into CSS variables. `ThemeArea.tsx` does it in the browser, `cli.ts` in a file.
- `react/src/styles/parts.css` is the look of every part. It uses only variables, so a part works in every look and accent without a rule of its own. When the looks differ in more than a value, add a variable to `choices()` in `theme.ts`.
- Behaviour comes from Base UI. Don't write keyboard or focus code that it already has.
- Menus, dialogs and messages go into the layer of the nearest `Theme` (`useLayer()`), or they would lose its colours.
- `parts.css` is not in a layer, so that a reset such as `* { padding: 0 }` can't break the parts.

## Add a part

1. Write it in `react/src`, with plain words for its props, and export it in `index.ts`.
2. Style it in `parts.css` with classes that begin with `av-`.
3. Show it in `demo/` with a real use, and use it in `tests/browser.mjs`. Add new colour pairs to `tests/theme.test.ts`.
4. Look at it in all four looks, light and dark, at 390px and 1280px.
5. Say in `react/AGENTS.md` when to use it, and when not.
6. Write the reason for choices that can't be seen in the code in `DECISIONS.md`.

## Pictures

`pictures/` is for the READMEs. Take them from the example page, or from the design site with "Your version" on, never with "ananthvk" on, because that one shows things that are not for copying. Look at each one before it goes in.

## Publish

Only when the owner says so, each time. No key or password is kept anywhere.

1. Raise `version` in `react/package.json` and merge that, with the tests passing.
2. Run the "Publish" action on GitHub. It tests everything again, looks for private things and puts the version in npm's waiting room.
3. The owner opens the package on npmjs.com, goes to Staged Packages and presses Approve. Nobody can install the version before that.

Step 2 needs the action to be a trusted publisher of the package. That is set once, by the owner: `npx npm@latest trust github @ananthvk/ui --repo ananthvk/ui --file publish.yml --allow-stage-publish`. It lapses when nothing is published within two days, so do it together with a new version. Never allow `npm publish` there, because that would skip the owner.

The very first version has to come from the owner's computer, because npm only trusts an action once the package exists: make the file with `npm pack` in `react/`, then `npm login` and `npm publish ./ananthvk-ui-0.1.0.tgz`.
