// The plugin's identity, read from package.json ("streamDeck"), so every script
// agrees on the UUID, the bundle folder and the package name.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(projectRoot, "package.json"), "utf8"));

export const uuid = pkg.streamDeck.uuid;
export const pluginName = pkg.streamDeck.name;
export const archiveName = pkg.streamDeck.archive;
export const version = pkg.version;
export const pluginDirectory = `${uuid}.sdPlugin`;
export const pluginPath = join(projectRoot, pluginDirectory);
