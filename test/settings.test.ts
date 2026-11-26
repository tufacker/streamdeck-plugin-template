// The sample key's settings: defaults, limits and bad values.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_COLOR, DEFAULT_LABEL, MAX_LABEL_LENGTH, normalizeKeySettings } from "../src/settings.ts";

test("missing settings get the defaults", () => {
  assert.deepEqual(normalizeKeySettings(undefined), { label: DEFAULT_LABEL, color: DEFAULT_COLOR, on: false });
  assert.deepEqual(normalizeKeySettings({}), { label: DEFAULT_LABEL, color: DEFAULT_COLOR, on: false });
});

test("a label is trimmed and cut to the maximum length; a blank one falls back", () => {
  assert.equal(normalizeKeySettings({ label: "  Mute  " }).label, "Mute");
  assert.equal(normalizeKeySettings({ label: "A very long label" }).label.length, MAX_LABEL_LENGTH);
  assert.equal(normalizeKeySettings({ label: "   " }).label, DEFAULT_LABEL);
});

test("only #rrggbb colours are kept", () => {
  assert.equal(normalizeKeySettings({ color: "#FF9C39" }).color, "#FF9C39");
  for (const bad of ["red", "#fff", "#12345g", "url(x)"]) assert.equal(normalizeKeySettings({ color: bad }).color, DEFAULT_COLOR);
});

test("on is true only when it is literally true", () => {
  assert.equal(normalizeKeySettings({ on: true }).on, true);
  assert.equal(normalizeKeySettings({ on: "yes" as unknown as boolean }).on, false);
});
