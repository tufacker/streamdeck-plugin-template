// The sample dial's gestures.
import assert from "node:assert/strict";
import { test } from "node:test";
import { initialDialState, reset, rotate, toggleDisplay } from "../src/dial-state.ts";

test("rotating adds the ticks, either way", () => {
  assert.equal(rotate(initialDialState, 3).value, 3);
  assert.equal(rotate(rotate(initialDialState, 3), -5).value, -2);
});

test("pressing resets the count but keeps the display style", () => {
  const state = toggleDisplay(rotate(initialDialState, 4));
  assert.deepEqual(reset(state), { value: 0, alternate: true });
});

test("tapping the touch strip switches the display style", () => {
  assert.equal(toggleDisplay(initialDialState).alternate, true);
  assert.equal(toggleDisplay(toggleDisplay(initialDialState)).alternate, false);
});

test("state is never changed in place", () => {
  const before = { ...initialDialState };
  rotate(initialDialState, 1); reset(initialDialState); toggleDisplay(initialDialState);
  assert.deepEqual(initialDialState, before);
});
