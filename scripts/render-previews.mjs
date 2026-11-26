// Draws docs/images/preview.png from the plugin's own render code: the sample
// key off and on, and the dial canvas in both display styles, laid out like a
// Stream Deck + (keys above, touch strip below). Run: npm run previews
import sharp from "sharp";
import { join } from "node:path";
import { dialSvg, keySvg } from "../src/render.ts";
import { DEFAULT_COLOR } from "../src/settings.ts";
import { projectRoot } from "./plugin-info.mjs";

const SCALE = 2;   // drawn at 2x so it stays sharp on high-resolution screens
const KEY = 144, GAP = 24, PAD = 32, DIAL_W = 200, DIAL_H = 100;
const items = [
  { svg: keySvg("SAMPLE", "OFF", "#25313a"), left: PAD, top: PAD },
  { svg: keySvg("SAMPLE", "ON", DEFAULT_COLOR), left: PAD + KEY + GAP, top: PAD },
  { svg: keySvg("MUTE", "ON", "#ff9c39"), left: PAD + 2 * (KEY + GAP), top: PAD },
  { svg: dialSvg("Counter", "12", false), left: PAD, top: PAD + KEY + GAP + 8 },
  { svg: dialSvg("Counter", "-3", true), left: PAD + DIAL_W + 4, top: PAD + KEY + GAP + 8 }
];
const width = PAD * 2 + 3 * KEY + 2 * GAP;
const height = PAD * 2 + KEY + GAP + 8 + DIAL_H;

const out = join(projectRoot, "docs/images/preview.png");
await sharp({ create: { width: width * SCALE, height: height * SCALE, channels: 4, background: "#1b1f24" } })
  .composite(items.map(({ svg, left, top }) => ({ input: Buffer.from(svg), density: 72 * SCALE, left: left * SCALE, top: top * SCALE })))
  .png()
  .toFile(out);
console.log(`Wrote ${out} (${width * SCALE} x ${height * SCALE})`);
