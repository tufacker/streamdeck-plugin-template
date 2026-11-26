// Rebuild on every change and restart the plugin in the Stream Deck app.
//
// Stream Deck runs the copy in its Plugins folder, so watching only helps when
// that copy is a link to this project. Set that up once with:
//   npx streamdeck link <uuid>.sdPlugin
// (install.sh refuses to overwrite a linked plugin; unlink with
//  npx streamdeck unlink <uuid> before using it again).
import { lstatSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { pluginDirectory, uuid } from "./plugin-info.mjs";

const installed = join(homedir(), "Library/Application Support/com.elgato.StreamDeck/Plugins", pluginDirectory);
let linked = false;
try { linked = lstatSync(installed).isSymbolicLink(); } catch { /* not installed */ }
if (!linked) {
  console.warn(`Note: the Stream Deck app won't see these builds until the plugin is linked:\n  npx streamdeck link ${pluginDirectory}\n`);
}

spawn("npx", ["rollup", "-c", "-w", `--watch.onEnd=streamdeck restart ${uuid}`], { stdio: "inherit", shell: process.platform === "win32" });
