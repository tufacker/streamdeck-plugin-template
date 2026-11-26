import sharp from "sharp";
import { resolve } from "node:path";
import { pluginPath } from "./plugin-info.mjs";

const iconRoot = resolve(pluginPath, "imgs/plugin");
const source = resolve(iconRoot, "marketplace-source.svg");

await Promise.all([
  sharp(source).resize(256, 256).png().toFile(resolve(iconRoot, "marketplace.png")),
  sharp(source).resize(512, 512).png().toFile(resolve(iconRoot, "marketplace@2x.png"))
]);

console.log("Built Stream Deck plugin icons");
