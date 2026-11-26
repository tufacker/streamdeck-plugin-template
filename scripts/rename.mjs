// Turns this template into your own plugin in one step.
//
//   npm run rename -- --id com.example.my-plugin --name "My Plugin" --author "Your Name" [options]
//
//   --id       plugin UUID, reverse-DNS, lowercase (e.g. io.github.yourname.my-plugin).
//              Pick it once: Stream Deck stores keys by action UUID, and the
//              Marketplace won't let you change it later.
//   --name     the name people see in the Stream Deck app
//   --author   your name or handle, for the manifest, package.json and LICENSE
//   --package  npm package name (default: the last part of --id)
//   --archive  file name of the .streamDeckPlugin (default: --name with dashes)
//   --url      your repository or website (default: none until you set it)
//   --dry-run  show what would change, change nothing
//
// What it changes, in one pass over each text file (not node_modules, dist,
// archive or the built bin/): the plugin UUID everywhere; the display name and
// archive name where they're distinctive enough to replace safely; the npm
// package name in package.json and package-lock.json only. It renames the
// <uuid>.sdPlugin folder, resets the version to 0.1.0, and sets the author.
// Every file's new text is worked out before anything is written, so a
// problem stops it with nothing changed.
import { existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { parseArgs } from "node:util";
import { archiveName, pluginName, projectRoot, uuid } from "./plugin-info.mjs";

const fail = (message) => { console.error(`rename: ${message}`); process.exit(1); };

let args;
try {
  ({ values: args } = parseArgs({
    options: {
      id: { type: "string" }, name: { type: "string" }, author: { type: "string" },
      package: { type: "string" }, archive: { type: "string" }, url: { type: "string" },
      "dry-run": { type: "boolean", default: false }
    }
  }));
} catch (error) {
  fail(error.message);
}

const ID = /^[a-z0-9]+(\.[a-z0-9][a-z0-9-]*)+$/;
const SAFE_TEXT = /^[^"\\\u0000-\u001f]+$/;   // nothing that would break JSON or a shell line
if (!args.id || !args.name || !args.author) fail('needs --id, --name and --author, e.g. npm run rename -- --id com.example.my-plugin --name "My Plugin" --author "Your Name"');
if (!ID.test(args.id)) fail(`--id must be reverse-DNS in lowercase (letters, digits, dashes, dots), e.g. com.example.my-plugin; got "${args.id}"`);
if (args.id === uuid) fail(`the plugin is already called ${uuid}`);
const name = args.name.trim();
const author = args.author.trim();
if (!name || !SAFE_TEXT.test(name)) fail("--name can't be empty or contain quotes, backslashes or control characters");
if (!author || !SAFE_TEXT.test(author)) fail("--author can't be empty or contain quotes, backslashes or control characters");
if (args.url && !/^https?:\/\/\S+$/.test(args.url)) fail("--url must start with http:// or https://");

const pkgPath = join(projectRoot, "package.json");
const lockPath = join(projectRoot, "package-lock.json");
const oldPackage = JSON.parse(readFileSync(pkgPath, "utf8")).name;
const newPackage = args.package ?? args.id.split(".").pop();
if (!/^[a-z0-9][a-z0-9._-]*$/.test(newPackage)) fail(`--package "${newPackage}" isn't a valid npm package name`);
const newArchive = args.archive ?? name.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(newArchive)) fail(`the archive name "${newArchive}" must be letters, digits, dots, dashes or underscores; pass --archive`);

const oldFolder = join(projectRoot, `${uuid}.sdPlugin`);
const newFolder = join(projectRoot, `${args.id}.sdPlugin`);
if (!existsSync(oldFolder)) fail(`can't find ${relative(projectRoot, oldFolder)}`);
if (existsSync(newFolder)) fail(`${relative(projectRoot, newFolder)} already exists`);

// A value is only replaced across the project when it's distinctive: long enough
// and containing a space, dash or dot, so a second rename from a short name like
// "Deck" can't touch unrelated words. The UUID always qualifies.
const distinctive = (value) => value.length >= 8 && /[ .-]/.test(value);
const skipped = [];
const pairs = [[uuid, args.id]];
for (const [label, from, to] of [["name", pluginName, name], ["archive name", archiveName, newArchive]]) {
  if (!from || from === to) continue;
  if (distinctive(from)) pairs.push([from, to]);
  else skipped.push(`${label} "${from}"`);
}

// One pass, longest match first, so no replacement can land inside another's result.
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const replaceAll = (text, list) => {
  if (!list.length) return text;
  const sorted = [...list].sort((a, b) => b[0].length - a[0].length);
  const map = new Map(sorted);
  return text.replace(new RegExp(sorted.map(([from]) => escape(from)).join("|"), "g"), (match) => map.get(match));
};

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "archive", "bin"]);
const TEXT = /\.(json|ts|mjs|js|md|html|sh|svg|txt)$|^\.gitignore$|^LICENSE$/;
const files = [];
(function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) { if (!SKIP_DIRS.has(entry)) walk(path); }
    else if (TEXT.test(entry) && entry !== "rename.mjs") files.push(path);
  }
})(projectRoot);

// Work out every change first.
const writes = [];
for (const file of files) {
  const before = readFileSync(file, "utf8");
  let text = replaceAll(before, file === pkgPath || file === lockPath ? [...pairs, [oldPackage, newPackage]] : pairs);
  try {
    if (file === pkgPath) {
      const pkg = JSON.parse(text);
      pkg.version = "0.1.0";
      pkg.streamDeck = { uuid: args.id, name, archive: newArchive };
      pkg.author = author;
      if (args.url) pkg.repository = args.url; else delete pkg.repository;
      text = `${JSON.stringify(pkg, null, 2)}\n`;
    } else if (file === lockPath) {
      const lock = JSON.parse(text);
      lock.version = "0.1.0";
      if (lock.packages?.[""]) lock.packages[""].version = "0.1.0";
      text = `${JSON.stringify(lock, null, 2)}\n`;
    } else if (file === join(oldFolder, "manifest.json")) {
      const manifest = JSON.parse(text);
      manifest.Version = "0.1.0.0";
      manifest.Author = author;
      if (args.url) manifest.URL = args.url; else delete manifest.URL;
      text = `${JSON.stringify(manifest, null, 2)}\n`;
    } else if (basename(file) === "LICENSE") {
      text = text.replace(/^Copyright \(c\) .*$/m, `Copyright (c) ${new Date().getFullYear()} ${author}`);
    }
  } catch (error) {
    fail(`${relative(projectRoot, file)}: ${error.message} (nothing was changed)`);
  }
  if (text !== before) writes.push([file, text]);
}

const dryRun = args["dry-run"];
for (const [file, text] of writes) {
  console.log(`${dryRun ? "would update" : "updated"} ${relative(projectRoot, file)}`);
  if (!dryRun) writeFileSync(file, text);
}
console.log(`${dryRun ? "would rename" : "renamed"} ${relative(projectRoot, oldFolder)} -> ${relative(projectRoot, newFolder)}`);
if (!dryRun) renameSync(oldFolder, newFolder);

console.log(`\n${dryRun ? "Dry run: nothing changed." : `Done: ${writes.length} files updated.`}`);
for (const [from, to] of [...pairs, [oldPackage, newPackage]]) if (from !== to) console.log(`  ${from}  ->  ${to}`);
if (skipped.length) console.log(`\nNot replaced across the project (too short or common to replace safely): ${skipped.join(", ")}. Check for them by hand.`);
if (!dryRun) {
  console.log("\nNext: rewrite README.md and CHANGELOG.md for your plugin, add a URL to the manifest when you have one,");
  console.log("replace the sample actions, then run: npm install && npm run verify");
}
