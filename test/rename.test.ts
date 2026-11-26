// The rename script, run on throwaway copies of the project. The tests read the
// project's current identity instead of assuming the template's, so they keep
// passing after you've renamed the template into your own plugin.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(import.meta.dirname, "..");
const SKIP = new Set(["node_modules", ".git", "dist", "archive"]);
const current = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).streamDeck as { uuid: string; name: string; archive: string };
const NEW_ID = `${current.uuid}-renamed`;

function copyProject(): string {
  const dir = mkdtempSync(join(tmpdir(), "sd-template-rename-"));
  cpSync(root, dir, { recursive: true, filter: (src) => !SKIP.has(basename(src)) });
  return dir;
}

function removeCopy(dir: string): void {
  // Only ever a temp copy made above.
  if (dir.startsWith(tmpdir()) && basename(dir).startsWith("sd-template-rename-")) rmSync(dir, { recursive: true, force: true });
}

function withCopy(fn: (dir: string) => void): void {
  const dir = copyProject();
  try { fn(dir); } finally { removeCopy(dir); }
}

const run = (dir: string, ...args: string[]) =>
  spawnSync(process.execPath, [join(dir, "scripts/rename.mjs"), ...args], { cwd: dir, encoding: "utf8" });
const read = (dir: string, file: string) => readFileSync(join(dir, file), "utf8");

test("renames the UUID, names, folder, version and author everywhere", () => withCopy((dir) => {
  const result = run(dir, "--id", NEW_ID, "--name", "Renamed Deck Plugin", "--author", "Someone");
  assert.equal(result.status, 0, result.stderr);

  const folder = join(dir, `${NEW_ID}.sdPlugin`);
  assert.ok(existsSync(folder));
  assert.ok(!existsSync(join(dir, `${current.uuid}.sdPlugin`)));

  const manifest = JSON.parse(read(folder, "manifest.json"));
  assert.equal(manifest.UUID, NEW_ID);
  assert.equal(manifest.Name, "Renamed Deck Plugin");
  assert.equal(manifest.Version, "0.1.0.0");
  assert.equal(manifest.Author, "Someone");
  assert.equal(manifest.URL, undefined, "no made-up URL");
  for (const action of manifest.Actions as { UUID: string }[]) assert.ok(action.UUID.startsWith(`${NEW_ID}.`), action.UUID);

  const pkg = JSON.parse(read(dir, "package.json"));
  assert.equal(pkg.version, "0.1.0");
  assert.equal(pkg.author, "Someone");
  assert.equal(pkg.repository, undefined);
  assert.deepEqual(pkg.streamDeck, { uuid: NEW_ID, name: "Renamed Deck Plugin", archive: "Renamed-Deck-Plugin" });
  assert.equal(JSON.parse(read(dir, "package-lock.json")).version, "0.1.0");

  assert.match(read(dir, "LICENSE"), /^Copyright \(c\) \d{4} Someone$/m);
  assert.ok(read(dir, "src/actions/sample-key.ts").includes(`UUID: "${NEW_ID}.sample-key"`));
  assert.ok(read(dir, ".gitignore").includes(`${NEW_ID}.sdPlugin/bin`));
}));

test("an ID that contains the old one isn't replaced twice", () => withCopy((dir) => {
  // NEW_ID starts with the old UUID: a chained replacement would double the suffix.
  assert.equal(run(dir, "--id", NEW_ID, "--name", "X Plugin", "--author", "A").status, 0);
  const manifest = JSON.parse(read(join(dir, `${NEW_ID}.sdPlugin`), "manifest.json"));
  assert.equal(manifest.UUID, NEW_ID);
}));

test("a second rename from a short name leaves ordinary words alone", () => withCopy((dir) => {
  assert.equal(run(dir, "--id", "com.example.plugin", "--name", "Deck", "--author", "A").status, 0);
  const result = run(dir, "--id", "com.example.other", "--name", "Other", "--author", "A");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Not replaced across the project/);
  assert.match(read(dir, "src/plugin.ts"), /import streamDeck from "@elgato\/streamdeck"/);
  assert.equal(JSON.parse(read(join(dir, "com.example.other.sdPlugin"), "manifest.json")).CodePath, "bin/plugin.js");
}));

test("a dry run changes nothing", () => withCopy((dir) => {
  const before = read(dir, "package.json");
  const result = run(dir, "--id", NEW_ID, "--name", "Other", "--author", "A", "--dry-run");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Dry run: nothing changed/);
  assert.equal(read(dir, "package.json"), before);
  assert.ok(existsSync(join(dir, `${current.uuid}.sdPlugin`)));
}));

test("refuses bad input and changes nothing", () => withCopy((dir) => {
  const before = read(dir, "README.md");
  const bad = [
    ["--id", NEW_ID, "--name", "X"],                                   // no author
    ["--id", "MyPlugin", "--name", "X", "--author", "A"],              // not reverse-DNS
    ["--id", "com..example", "--name", "X", "--author", "A"],
    ["--id", NEW_ID, "--name", 'My "Q" Deck', "--author", "A"],        // would break JSON
    ["--id", NEW_ID, "--name", "日本語", "--author", "A"],                // no usable archive name
    ["--id", NEW_ID, "--name", "X", "--author", "A", "--archive", "../escape"],
    ["--id", NEW_ID, "--name", "X", "--author", "A", "--url", "not a url"]
  ];
  for (const args of bad) assert.notEqual(run(dir, ...args).status, 0, `accepted ${args.join(" ")}`);
  assert.equal(read(dir, "README.md"), before);
  assert.ok(existsSync(join(dir, `${current.uuid}.sdPlugin`)));
}));
