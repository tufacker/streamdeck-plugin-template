# Stream Deck Plugin Template

A TypeScript starter for Stream Deck and Stream Deck + plugins, built on
Elgato's official SDK (v3). It gives you a working plugin on the first build
and a single command to make it your own.

![The sample key in its off and on states, a key with its own label and colour, and the dial's touch-strip display in both styles](docs/images/preview.png)

- **A key action** that keeps its own label, colour and on/off state, with a
  **settings panel** (Property Inspector) in plain HTML, no libraries.
- **A Stream Deck + dial action**: rotate, press and touch-strip tap, drawing
  its own 200 × 100 canvas.
- **SVG rendering** for keys and dials, drawn from state.
- **Tests** with Node's built-in runner, run straight from the TypeScript sources.
- **One-command rename** (`npm run rename`) for the plugin ID, names, folder and
  package.
- **Build, package and install scripts:** `npm run verify` type-checks the
  sources, tests and packages; `./install.sh` installs it into the Stream Deck
  app (macOS).

## Start a plugin

```sh
git clone https://github.com/tufacker/streamdeck-plugin-template my-plugin
cd my-plugin
npm install
npm run rename -- --id com.example.my-plugin --name "My Plugin" --author "Your Name"
npm run verify
./install.sh
```

- Choose the ID once: reverse-DNS in lowercase, under a domain or GitHub
  account you control (`io.github.<you>.<plugin>`). Stream Deck stores keys
  by action ID, and the Marketplace won't let you change the plugin ID later.
- `./install.sh` copies the plugin into Stream Deck's plugins folder (backing
  up any copy already there) and restarts the Stream Deck app. Alternatively
  open `dist/<Name>.streamDeckPlugin`, which installs it like a downloaded
  plugin.
- Then drag **Sample Key** and **Sample Dial** from the app's action list onto
  your deck.

[docs/START_HERE.md](docs/START_HERE.md) walks through the code and how to
replace the samples. [docs/STREAM_DECK_NOTES.md](docs/STREAM_DECK_NOTES.md)
lists the things about Stream Deck that cost time to learn.

## Commands

| Command | What it does |
| --- | --- |
| `npm run verify` | Type-check the sources, test, build, package `dist/<Name>.streamDeckPlugin`. Run before every install or release |
| `npm test` | Tests only |
| `npm run icons` | Rebuild the Marketplace PNG icons from `imgs/plugin/marketplace-source.svg` |
| `npm run watch` | Rebuild on change and restart the plugin. Link the plugin once first: `npx streamdeck link <id>.sdPlugin` |
| `npm run rename -- --id … --name … --author …` | Turn the template into your plugin (`--dry-run` to preview) |
| `npm run previews` | Redraw `docs/images/preview.png` from the render code |
| `./install.sh` | Install into the Stream Deck app and restart it (macOS) |

## Requirements

- Stream Deck app 7.1 or later (the SDK v3 minimum), macOS 13 or later.
- Node.js 24 or later for building and tests (the same major version the
  Stream Deck app runs the plugin on).
- The dial action needs a Stream Deck + (or + XL); the key action works on any
  Stream Deck.

The template targets macOS: building uses the system `zip`, and `install.sh`
and the manifest's `OS` list are macOS-only. The SDK itself supports Windows;
to target it, add Windows to the manifest's `OS`, package with Elgato's CLI
(`npx streamdeck pack <id>.sdPlugin`), and install by opening the
`.streamDeckPlugin`.

## Credits and license

Built on Elgato's [Stream Deck SDK](https://github.com/elgatosf/streamdeck)
(`@elgato/streamdeck`, MIT). Grown from the plugins
[Timebox](https://github.com/tufacker/streamdeck-timebox) and
[Ableton Control](https://github.com/tufacker/streamdeck-ableton).

This is an independent project, not made by or affiliated with Elgato.
Elgato and Stream Deck are trademarks of their owner.

MIT licensed; see [LICENSE](LICENSE).
