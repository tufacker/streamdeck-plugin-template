# Notes for Claude

A TypeScript starter for Stream Deck and Stream Deck + plugins on Elgato's SDK
v3. Start with `README.md`, then `docs/START_HERE.md` and
`docs/STREAM_DECK_NOTES.md`. If a private `CLAUDE_HANDOFF.md` exists in this
folder, read it first: it has the owner's standing rules and the current state.

## Working rules

- `npm run verify` (type-check, tests, package) must pass before anything is
  installed or released.
- The plugin's identity lives in `package.json` › `streamDeck`; scripts read
  it. Change IDs only with `npm run rename`, never by hand, and never rename an
  action UUID after a release.
- Keep SDK calls thin; put logic in plain modules with tests in `test/`.
- Installing (`./install.sh`) restarts the Stream Deck app and interrupts
  whatever is running on the decks: ask the owner first. Behaviour on the
  hardware counts as done only when seen on a real deck.
- Don't touch the Stream Deck app's profile folders directly.
- Commit, push or publish only when the owner says so.

## Keep the changelog current

Every change a user could notice, or a maintainer needs to know, gets a
`CHANGELOG.md` entry in the same commit, under `## Unreleased` at the top:

- one bullet per change: a short bold phrase, then the effect for the user,
  then the technical detail if it matters later;
- say what was verified (tests, on a real deck) and what wasn't;
- group a release's entries under Fixed, New, Changed, Compatibility,
  Documentation and packaging, and Verified, listing every fix first;
- never rewrite released sections except to correct them;
- at a release, rename `## Unreleased` to `## v<version> — current` and drop
  `— current` from the previous one; the version matches `package.json` and
  the manifest (`x.y.z.0`).
