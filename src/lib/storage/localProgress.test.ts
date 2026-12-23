import test from "node:test"
import assert from "node:assert/strict"
import { hasLocalProgress } from "./progressionTrust"

test("only real guest progress counts as something to preserve", () => {
  assert.equal(hasLocalProgress(null), false)
  assert.equal(hasLocalProgress("not json"), false)
  assert.equal(hasLocalProgress(JSON.stringify({ version: 3, player: { totalXp: 0, stats: { battlesPlayed: 0 } } })), false)
  assert.equal(hasLocalProgress(JSON.stringify({ version: 3, player: { totalXp: 40 } })), true)
  assert.equal(hasLocalProgress(JSON.stringify({ version: 3, player: { stats: { battlesPlayed: 1 } } })), true)
})
