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

## 0.2.0, 2 January 2027

- **Every part the design site itself uses**, so that the site can be built from this package, and no site has to draw one again.
- **Three parts come in versions**, with a recommended one as the default. Tabs sit on a line, because the thick line is already what the design is drawn with. Steps go down the page, because that works at any width and has room for help. One of a few is a plain list, because frames around every answer make a form loud. The others stay available as `kind`.
- **A calendar, but not on phones.** An earlier plan had none. On a computer the browser's own one looks foreign in every design, so DateField brings its own, and can be typed in. Phones and tablets keep their own picker, which people know.
- **Days are text, `2027-01-04`.** A `Date` has a time and a time zone, and shows the day before to half the world.
- **Days outside the month are left empty.** The same day in two places is one place too many.
- **The unhappy paths are parts of their own.** Losing the connection, a failed save or a closed door is where a site is trusted or not, and nobody builds those screens when a library leaves them out. Each kind has its own small drawing and its own sentences.
- **Old rows stay when an update fails**, with a line that says so. An error in their place would take away something that was fine.
- **What failed tries again by itself when the connection returns.** A failed save doesn't: it waits for the person, so that nothing is sent twice.
- **Charts are drawn here**, as plain SVG, without a chart library. Two kinds cover what these sites need, and a library would be larger than all the other parts together. A filled chart always starts at zero, whatever it is told, because its area would lie otherwise.
- **The loading shape, the empty screen and the bars are chosen with variables**, so a theme file is enough. Navigation, the table on a phone, the way bars go and the opening of a game change the elements, so they are props. The command that writes the file names them.
- **Each icon holds two drawings**, solid and plain line, and a variable shows one. That way the icons follow the look without a script.
- **The buttons of a long dialog stay in view** while the rest scrolls.
- **The sliders of the colour wheel stand outside its field.** Inside, Base UI gave all three the name of the last one.
- **Code is coloured with one short pattern** and not a full highlighter. It knows comments, strings, numbers and common words. Anything else can be given as `children`.

## 0.3.0, 2 January 2027

The design site itself is now built from this package. What it needed and a site could not do:

- **`<Theme inside>`** makes a part of a page stand for a screen. Media queries only know the window, so the phone rules are there twice, once by the window and once by the area. Everything else, which is most parts, already went by its own width.
- **`createMessages()`** gives an area its own messages and questions. One shared list put the messages of a preview in the editor around it.
- **Messages can stand in the page** (`place="inline"`), because the design has that setting. It changes where the element is, so it is a prop too.
- **Ctrl K works while a message shows.** A message is a dialog to screen readers, and the shortcut waited for every dialog.
- **A slider says why a number moved back** when someone types one that is too large or too small.
- **The actions of a row may be a word on a phone.** The place beside the row was made for three dots only, and "Delete" stood outside it.
- **The labels under a chart reach its end** when a slightly wider step makes that possible, so a day reads 0:00 to 24:00.

## 0.4.0, 2 January 2027

- **Ten principles in the guide**, before the parts. The parts settle how things look and behave, and a page made of them can still say nothing, repeat itself or show everything at once. They are written out there and not linked, so that an agent only follows what came with the version it has.
- **"Use what is settled first"** is the order to work in: a part, a variable, a tool that computes the answer, and only then something new.
- **Ctrl K works right after something closed.** A dialog stays in the page for a fifth of a second while it goes away, and the shortcut took it for an open one.
- **A fold can say what is set inside.** Without that, closing a group of settings hides whether anyone changed it. It goes away once the fold is open, because the settings themselves say it then.
- **Drawn has a small drawing on an empty screen**, and no dotted shapes, as the design has it now.
- **A test for words** finds long dashes and praise nobody can check in the parts and the guide. Whether a text says something of its own stays with a person.

## The next version, not released yet

- **More than one accent, when someone asks for it.** Up to two besides the first, because with four colours none of them stands for anything. Each takes over whole jobs, so that one job never has two colours.
- **Main buttons, switches and focus always keep the first accent.** They are what people look for, and they are the same on every page.
- **Another accent takes its job in every look**, also where the look would use the text colour. Someone who gives the charts a colour expects to see it.
- **The status colours move away from every accent**, not only from the first.
- **Drawn and Quiet are the looks on offer**, each for a kind of site, and the guide has a table for it. It is written from the design, so it can't say something else. Sites that chose another look earlier keep it.
- **`spacing` is a word**, compact, balanced or roomy, because a dashboard and a portfolio need different room and nobody should have to find five numbers for it. The steps are measured from the look's own spacing.
- **Nothing older is taken from the design site.** The values for the next version come from a build that isn't live yet, and the daily update would have put the old ones back.
- **Shortcuts add themselves.** Buttons, the search and the frame of an app each bring their keys, so the list of them can't miss one. A shortcut presses a real button, so there is always another way to do it.
- **G and then a number, and not Ctrl or Alt with one.** Browsers use those to switch tabs. The number stands where the icon was, so nothing moves and a count stays in view.
- **No key works until `<Shortcuts />` is on the page**, so an update never gives a site keys it didn't ask for.
- **Keys go by their letter**, so they fit the label on any keyboard. Only a layout without that letter, such as Hindi or Greek, goes by the place of the key.
- **Single keys can be turned off**, because they get in the way of people who speak to their computer.

What the first real pages ran into:

- **The page edge is at most 20px on a phone**, in the stylesheet, the theme file and `Theme`. It was the one for a computer everywhere, and only some parts made it smaller by themselves. The number comes from the design.
- **A header is one row on a phone as long as it fits.** When it doesn't, the links start the next line and the button ends it. There is still no menu button, because two to four links don't need to be hidden.
- **`ThemeSwitch` asks the page which theme shows** and doesn't keep its own idea of it. So it is right with a theme file, in a `Theme`, when the device decides and when there are two of them.
- **A picture in a table is its own column.** Inside the first cell it could only stand beside the title on a phone, never beside both lines.
- **The colours of a game are slow only at its opening.** The rule was always on, so a switch to dark took a second and a half there.
- **The board has no fixed limit any more**, only what the window has room for, up to 760px. On a phone there is always room for two lines about the round, so that words that wrap don't move the board under a finger.
- **Messages go to the top on a phone while a dialog is open.** The dialog comes from the bottom there, and they covered its fields and buttons.

For agents:

- **The guide says what belongs to a finished site**, because agents stopped at the parts and left out the rest. It says it in full and doesn't send them to a website for it, so an installed version never changes what it asks for.

## Publishing

- **Merging a higher version is the release.** The action tests, packs and hands it to npm. It does nothing when npm already has that version.
- **MIT licence**, the usual choice for public packages.
- **No npm token, anywhere.** GitHub proves who it is to npm each time (trusted publishing). A token could be stolen or leak into a log.
- **Staged, never straight to npm.** The action may only put a version in the waiting room, and the owner approves it with their second factor. A mistake in this repository, or someone else getting into it, can't reach a site by itself.
- The job that talks to npm installs nothing and runs no code of the repository. It only passes on the package that the tested job made.
