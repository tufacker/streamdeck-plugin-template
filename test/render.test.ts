// What the key and dial images contain.
import assert from "node:assert/strict";
import { test } from "node:test";
import { dialImage, dialSvg, escapeXml, keyImage, keySvg } from "../src/render.ts";

test("text is escaped so labels can't break the SVG", () => {
  assert.equal(escapeXml(`<a href="x">&</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
  assert.match(keySvg("<b>", "ON", "#1fd27a"), /&lt;b&gt;/);
});

test("the key shows its title, state and colour at 144 x 144", () => {
  const svg = keySvg("MUTE", "ON", "#ff9c39");
  assert.match(svg, /width="144" height="144"/);
  assert.match(svg, />MUTE</);
  assert.match(svg, />ON</);
  assert.match(svg, /fill="#ff9c39"/);
});

test("the dial canvas is 200 x 100 and shows which gesture switches it", () => {
  assert.match(dialSvg("Counter", "7", false), /width="200" height="100"[\s\S]*>7<[\s\S]*>PRESS</);
  assert.match(dialSvg("Counter", "7", true), />TAP</);
});

test("images are SVG data URLs", () => {
  assert.ok(keyImage("A", "B", "#000000").startsWith("data:image/svg+xml;charset=utf8,"));
  assert.ok(dialImage("A", "1", false).startsWith("data:image/svg+xml;charset=utf8,"));
});
