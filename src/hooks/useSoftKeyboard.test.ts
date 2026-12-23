import test from "node:test"
import assert from "node:assert/strict"
import { typedKeys } from "./useSoftKeyboard"

test("turns a soft keyboard edit into the keys that were typed", () => {
  assert.deepEqual(typedKeys("", "a"), ["a"])
  assert.deepEqual(typedKeys("ca", "cas"), ["s"])
  assert.deepEqual(typedKeys("cas", "ca"), ["Backspace"])
})

test("handles accent composition and suggestion replacements", () => {
  assert.deepEqual(typedKeys("ac", "aç"), ["Backspace", "ç"])
  assert.deepEqual(typedKeys("teh", "the "), ["Backspace", "Backspace", "h", "e", " "])
  assert.deepEqual(typedKeys("a", "a\n"), [])
})
