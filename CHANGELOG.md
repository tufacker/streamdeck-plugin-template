# Changelog

Changes by version, newest first. The rules for keeping it are in `CLAUDE.md`.

## v1.0.0 — current

First public release: a TypeScript starter for Stream Deck and Stream Deck +
plugins on Elgato's SDK v3.

### New

- **Sample key with a settings panel.** Each key keeps its own label, colour and on/off state in its settings; the settings panel (`ui/sample-key.html`) is plain HTML talking to the app over its WebSocket.
- **Sample Stream Deck + dial.** Rotate to count, press to reset, tap the touch strip to switch the display; one 200 × 100 canvas per dial.
- **Rename script.** `npm run rename -- --id … --name … --author …` replaces the plugin ID, names, package and folder, sets the author in the manifest, `package.json` and LICENSE, and resets the version; `--dry-run` previews it. It works out every change before writing anything, replaces in a single pass, and leaves short or common old names alone on a second rename.
- **Live reload.** `npm run watch` rebuilds and restarts the plugin when it's linked with `npx streamdeck link`.
- **Tests.** Node's built-in test runner on the TypeScript sources: settings, rendering, dial gestures and the rename script (17 tests). They read the plugin's identity from `package.json`, so they keep passing after a rename. `npm run verify` type-checks the sources, tests and packages.
- **Preview renderer.** `npm run previews` draws the README image from the plugin's own render code.
- **Docs.** `docs/START_HERE.md` (how it fits together, adding actions, testing, releasing) and `docs/STREAM_DECK_NOTES.md` (IDs, installing, profiles, packaging, SDK v3).

### Changed (from the unpublished 0.1.0 starter)

- **Elgato SDK v3** (`@elgato/streamdeck` 3.0.6, CLI 1.10.5): Stream Deck 7.1 or later, plugin on Node.js 24, typed settings, narrowed action types.
- **Plugin ID `io.github.tufacker.streamdeck-template`** (was `com.tuf.streamdeck-template`).
- **One identity in `package.json`** (`streamDeck.uuid`, `name`, `archive`), read by every script, so renaming touches one place.
- **Package goes to `dist/`** and leaves out `.DS_Store`, logs and sync-conflict copies.
- **`install.sh` backs up the installed copy** to `archive/`, only ever replaces its own plugin folder, refuses a linked (development) plugin, and waits for the Stream Deck app to quit before reopening it.
- **Build needs Node.js 24** (was 20); `npm run verify` no longer rewrites the committed icons (`npm run icons` does that on request).
- Removed an unused dependency (`@rollup/plugin-terser`), an unused `.sdignore` and a project-specific design sketch.

### Verified

- **Offline:** `npm run verify` (type-check, 17 tests, package); `npx streamdeck validate` on the plugin folder (no errors; the only warning is the repository URL, which answers once the repo is public). Copies renamed as in the README built and packaged. An independent review's findings (rename edge cases, key settings, settings panel protocol, install safety, docs) were fixed.
- **Settings panel:** checked in a browser against a fake Stream Deck connection (registers, asks for the current settings, saves edits, follows key presses).
- **On a Stream Deck + (Stream Deck app 7.5.1, macOS):** installed with `install.sh`; the plugin connected; two Sample Keys drew independently and toggled ON/OFF; the settings panel relabelled one key live while the other kept its label; the Sample Dial counted both ways, reset on press, and switched display on a touch-strip tap. Not tested on a 15-key Stream Deck or on Windows.
