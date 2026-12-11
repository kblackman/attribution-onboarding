import { useSyncExternalStore } from 'react'

/*
  Autoplay for multi-step visuals (scenes that move on by themselves). On by default; App resets it to on whenever
  a new beat starts, and an arrow press (Back, or Next inside a multi-step scene) turns it off for that beat.
*/
let on = true
const listeners = new Set<() => void>()

export function setAutoplay(value: boolean) {
  if (value === on) return
  on = value
  listeners.forEach((l) => l())
}

export function useAutoplay(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => on,
  )
}
