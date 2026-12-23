"use client"

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react"

/**
 * Phone and tablet keyboards only open for an editable field, and many of them report
 * no usable `keydown`. Physical keyboards keep the read-only capture field, so dead-key
 * accents keep working exactly as before.
 */
const QUERY = "(pointer: coarse)"
export const CAPTURE_INPUT_PROPS = { autoComplete: "off", autoCorrect: "off", autoCapitalize: "none", spellCheck: false } as const

export function isTouchKeyboard() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(QUERY).matches
}

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== "function") return () => {}
  const media = window.matchMedia(QUERY)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

/** The keys that turn `previous` into `next`: deletions first, then the new characters. */
export function typedKeys(previous: string, next: string): string[] {
  const before = Array.from(previous)
  const after = Array.from(next)
  let common = 0
  while (common < before.length && common < after.length && before[common] === after[common]) common++
  return [
    ...Array<string>(before.length - common).fill("Backspace"),
    ...after.slice(common).filter(character => character !== "\n"),
  ]
}

export function useCoarsePointer() {
  return useSyncExternalStore(subscribe, isTouchKeyboard, () => false)
}

export function useSoftKeyboard(inputRef: React.RefObject<HTMLInputElement | null>, onKey: (key: string) => void) {
  const touch = useCoarsePointer()
  const onKeyRef = useRef(onKey)
  useLayoutEffect(() => { onKeyRef.current = onKey }, [onKey])

  useEffect(() => {
    if (!touch) return
    let previous = ""
    const handleInput = (event: Event) => {
      const input = inputRef.current
      if (!input || event.target !== input) return
      const value = input.value
      const keys = typedKeys(previous, value)
      previous = value
      // Clearing between words keeps the field short without interrupting a composition.
      if (!(event as InputEvent).isComposing && /\s$/.test(value)) { input.value = ""; previous = "" }
      for (const key of keys) onKeyRef.current(key)
    }
    document.addEventListener("input", handleInput, true)
    return () => document.removeEventListener("input", handleInput, true)
  }, [touch, inputRef])

  return touch
}
