// Packages the .sdPlugin folder as dist/<archive>.streamDeckPlugin (a zip).
// Opening that file installs the plugin in the Stream Deck app.
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { archiveName, pluginDirectory, projectRoot } from "./plugin-info.mjs";

const distDirectory = join(projectRoot, "dist");
const output = join(distDirectory, `${archiveName}.streamDeckPlugin`);
mkdirSync(distDirectory, { recursive: true });
rmSync(output, { force: true });

const result = spawnSync("/usr/bin/zip", ["-X", "-q", "-r", output, pluginDirectory,
  "-x", "*.DS_Store", "*/logs/*", "*CaseConflict*", "*/bin/.gitkeep"], { cwd: projectRoot, encoding: "utf8" });

if (result.status !== 0) {
  throw new Error(result.stderr || "Plugin archive build failed");
}

console.log(`Built ${output}`);
