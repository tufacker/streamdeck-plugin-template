# Stream Deck notes

Things about Stream Deck plugins that cost time to learn, from building
[Timebox](https://github.com/tufacker/streamdeck-timebox) and
[Ableton Control](https://github.com/tufacker/streamdeck-ableton).

## IDs

- **Pick the plugin ID once.** Reverse-DNS under a domain or account you
  control (`io.github.<you>.<plugin>`). The Marketplace won't let you change
  it later, and changing it means a new plugin for everyone who installed it.
- **Never rename an action's UUID after release.** Stream Deck stores each key
  by action UUID; renaming one empties those keys on every deck.
- The `.sdPlugin` folder must be named `<plugin ID>.sdPlugin`, and the
  manifest version is four numbers (`1.2.0.0`) that should match
  `package.json`.

## Installing and updating

- Copying the folder into `~/Library/Application Support/com.elgato.StreamDeck/Plugins/`
  and restarting the app installs the plugin. Opening the `.streamDeckPlugin`
  file does the same through the app (and is the only way bundled profiles get
  installed: it asks to install them as a second step).
- **Restart the Stream Deck app after installing.** It keeps running the old
  code otherwise; profiles even remember each action's plugin version.
- `open -a "Elgato Stream Deck"` sometimes fails right after quitting the app
  (Launch Services error -600 or -609); run it again.
- The app's log is `~/Library/Logs/ElgatoStreamDeck/StreamDeck.log`; look for
  `Plugin connected` and `Device connected`. Your plugin's own log is in
  `<id>.sdPlugin/logs/` in the installed copy.
- `Read serial number: FAILED` or `Problem with connecting HID device` in the
  log: unplug the deck and restart the app.

## Profiles

- **Don't move or rename folders in the app's profile store** (`ProfilesV3`)
  by hand. The app may report that it couldn't restore the last session and
  offer a backup; look at `BackupV3/` before choosing. Use the app's own
  Preferences to delete profiles and uninstall plugins.
- Don't keep important state only in a profile. Source code and settings
  should be the truth; a profile is easy to lose.
- Bundled profiles need a `Name` equal to the profile's file name (case
  matters) and a `DeviceType` (7 is Stream Deck +, 0 the 15-key decks).
  Generate them with fixed IDs so a rebuild replaces rather than duplicates.

## Packaging

- A `.streamDeckPlugin` is a zip of the `.sdPlugin` folder. Leave out
  `.DS_Store`, `logs/`, and anything a sync service adds (Synology's
  `*CaseConflict*` copies once ended up inside a release).
- Check the package's contents (`unzip -l`) before every release.

## The touch strip and dials

- Treat the Stream Deck + strip as four areas, one above each dial; each draws
  a 200 × 100 canvas. Swiping across it changes pages, so keep touch gestures
  to taps (and long-press if needed).
- Big, high-contrast text reads better on the hardware than detail does; use
  tabular or fixed-width digits for anything that counts, so it doesn't
  wobble.
- Draw the whole image from state each time rather than patching parts.

## SDK v3

- Needs Stream Deck 7.1 or later (`Software.MinimumVersion: "7.1"`); plugins
  run on Node.js 24 (`Nodejs.Version: "24"`).
- The manifest's `SDKVersion` can be 2 or 3. This template uses 2, which works
  with SDK v3; Elgato recommends 3, which also turns on the Marketplace's DRM
  protection for published plugins. Test on a real deck if you switch.
- `onDidReceiveSettings` / `onDidReceiveGlobalSettings` fire only for changes
  made in the settings panel.
- Settings are typed by the action (`SingletonAction<Settings>`), and `Action`
  is a union: narrow with `isKey()`, `isDial()` or `isNeoInfobar()`.
- The SDK ships its full documentation in
  `node_modules/@elgato/streamdeck/docs/`, including the upgrade notes.

## Settings panels

- Plain HTML works: implement `connectElgatoStreamDeckSocket()` and talk
  JSON over the WebSocket it gives you (see `ui/sample-key.html`).
- For ready-made fields, Elgato's `sdpi-components` library is the usual
  choice; ship a local copy with the plugin rather than loading it from a CDN.
