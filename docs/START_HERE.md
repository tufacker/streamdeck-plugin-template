# Start here

How the template is put together, and how to turn it into your plugin.

## 1. Rename it

```sh
npm run rename -- --id com.example.my-plugin --name "My Plugin" --author "Your Name" \
  [--url https://github.com/you/my-plugin] [--package my-plugin] [--archive My-Plugin] [--dry-run]
```

This replaces the plugin ID everywhere, and the display and archive names
where they're distinctive enough to replace safely, in every text file (not
`node_modules`, `dist`, `archive` or the built `bin/`). It renames the
`<id>.sdPlugin` folder, resets the version to 0.1.0, and puts your name in the
manifest, `package.json` and `LICENSE`. It checks everything before writing,
so a bad argument changes nothing. The plugin's identity lives in one place
afterwards, `package.json` › `streamDeck`, which every script reads; the tests
read it too, so they keep passing after a rename.

Then:

- rewrite `README.md` and `CHANGELOG.md` for your plugin;
- replace the icons in `<id>.sdPlugin/imgs/` (the Marketplace PNGs are built
  from `imgs/plugin/marketplace-source.svg` by `npm run icons`; commit the
  results);
- replace or remove the sample actions (below);
- `npm run verify` and `./install.sh`.

## 2. How it fits together

```text
src/
  plugin.ts               registers the actions and connects to Stream Deck
  actions/
    sample-key.ts         keypad action: per-key settings, toggles on press
    sample-dial.ts        Stream Deck + encoder: rotate, press, touch-strip tap
  render.ts               SVG images for keys (144 x 144) and dial canvases (200 x 100)
  settings.ts             the key's settings type, defaults and validation
  dial-state.ts           the dial's gestures as pure functions
<id>.sdPlugin/
  manifest.json           name, ID, actions, controllers, minimum versions
  ui/sample-key.html      the key's settings panel (Property Inspector)
  layouts/dial.json       the dial's touch-strip layout: one 200 x 100 pixmap
  imgs/                   action, category and Marketplace icons
  bin/                    built code (generated, git-ignored)
scripts/                  build, package, rename, preview and watch scripts
test/                     node:test tests, run from the TypeScript sources
```

### The key and its settings

Each copy of **Sample Key** on a deck has its own settings: `label`,
`color` and `on`. The plugin reads them from each event
(`event.payload.settings`), cleans them up with `normalizeKeySettings`, and
draws the key from them. Pressing the key writes the new `on` value back with
`setSettings`, so the state survives restarts.

The settings panel, `ui/sample-key.html`, is plain HTML and JavaScript. The
Stream Deck app calls its `connectElgatoStreamDeckSocket()` function; the page
opens a WebSocket to the app, sends `setSettings` when a field changes, and
updates the form on `didReceiveSettings` (for example when the key is
pressed). The plugin hears panel changes in `onDidReceiveSettings`.

In SDK v3, `onDidReceiveSettings` fires only for changes made in the settings
panel, not for your own `getSettings` calls, and settings are typed by the
action: `SingletonAction<MySettings>`.

### The dial

**Sample Dial** keeps one counter for every copy of the action. It sets its
touch-strip layout on `onWillAppear`, then draws the canvas with
`setFeedback({ canvas })`. The gestures are pure functions in
`dial-state.ts`, so they're tested without the SDK.

SDK v3's `Action` is a union of key, dial and Neo Infobar actions: check
`isKey()` or `isDial()` before calling methods that only one of them has.

## 3. Adding an action

1. Add it to the manifest's `Actions` with a UUID under your plugin's ID
   (`<id>.<action>`) and its `Controllers` (`Keypad`, `Encoder`).
2. Create `src/actions/<action>.ts` with
   `@action({ UUID: "<id>.<action>" })` on a `SingletonAction` subclass.
3. Register it in `src/plugin.ts`.
4. Put its logic in plain functions and test them in `test/`.
5. `npm run verify`, `./install.sh`, then find it in the app's action list.

## 4. Developing with live reload

`./install.sh` copies the plugin into the Stream Deck app. For quick
iterations, link it instead, once:

```sh
npx streamdeck link io.github.you.my-plugin.sdPlugin
npm run watch      # rebuilds on save and restarts the plugin
```

`install.sh` refuses to overwrite a linked plugin; `npx streamdeck unlink <id>`
first if you want to go back to installed copies.

## 5. Testing

- `npm test` runs every `test/*.test.ts` with Node's test runner. The hook in
  `test/ts-resolve.mjs` lets tests import the sources directly (`../src/x.ts`).
- Keep SDK calls thin and logic in plain modules; test the logic.
- Check what tests can't on a real deck: install, use every gesture, open the
  settings panel, restart the Stream Deck app and check the state came back.
- A settings panel can be tried in a browser first: open the HTML file and
  call `connectElgatoStreamDeckSocket` from the console against a small fake
  WebSocket server.

## 6. Releasing

1. Bump the version in `package.json` and the manifest (`x.y.z.0`), and add a
   CHANGELOG entry.
2. `npm run verify`.
3. Attach `dist/<Name>.streamDeckPlugin` to a GitHub release, or submit it to
   the Elgato Marketplace (`npx streamdeck validate <id>.sdPlugin` first).
