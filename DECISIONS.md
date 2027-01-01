# Decisions

Newest last. What was chosen and why, where the code can't show it.

## 0.1.0, 1 January 2027

- **A package, not copied code.** Every site gets the same parts, and one fix reaches all of them with an update. A site keeps its version until it is updated.
- **Behaviour from Base UI.** Keyboard, focus and screen readers are the hard part, and it is well tested. It has no looks of its own, so nothing has to be undone.
- **One folder for each platform.** `design/` has the values as plain JSON for any language. React is the only platform so far.
- **The design is pulled from its public site.** The private repository never pushes here and there is no key between the two, so no wrong setting can carry something private over. The files are named one by one on both sides, and each is checked against its hash.
- **A file or a component for the theme.** The file costs nothing in the browser. The component is for sites where visitors change the look.
- **The table.** One line of thick and one of thin: thick under the head and above the totals, thin between rows. Rows that need attention have a quiet background, and healthy ones have no mark at all. It stays one table on a phone, laid out again with CSS, so there is no second list to keep up to date.
- **Errors stay until they are closed.** Other messages leave by themselves. Someone who looks away must not miss a failure.
- **The stylesheet is not in a layer.** Many sites start with `* { margin: 0; padding: 0 }`, which would win over a layer and flatten every button. The price is that Tailwind users have to put it in a layer themselves.

## Publishing

- **MIT licence**, the usual choice for public packages.
- **No npm token, anywhere.** GitHub proves who it is to npm each time (trusted publishing). A token could be stolen or leak into a log.
- **Staged, never straight to npm.** The action may only put a version in the waiting room, and the owner approves it with their second factor. A mistake in this repository, or someone else getting into it, can't reach a site by itself.
- The job that talks to npm installs nothing and runs no code of the repository. It only passes on the package that the tested job made.
