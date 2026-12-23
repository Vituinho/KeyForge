import test from "node:test"
import assert from "node:assert/strict"
import { realtimeUrl } from "./realtime"

test("adds the /ws path when the realtime address is only an origin", () => {
  assert.equal(realtimeUrl("wss://api.example.com"), "wss://api.example.com/ws")
  assert.equal(realtimeUrl("ws://localhost:4000/"), "ws://localhost:4000/ws")
  assert.equal(realtimeUrl("ws://localhost:4000/ws"), "ws://localhost:4000/ws")
})

test("ignores a missing or non-WebSocket address", () => {
  assert.equal(realtimeUrl(undefined), undefined)
  assert.equal(realtimeUrl("https://api.example.com"), undefined)
  assert.equal(realtimeUrl("not a url"), undefined)
})
