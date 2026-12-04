import { useEffect, useState } from 'react'

/*
  Next jiggles when the reader lingers (Kyle 2026-12-04): someone new to the deck can sit waiting for it to move on
  by itself, so after a while Next wiggles to say the reader drives it. Any step change, key press or click resets the
  wait; moving the mouse doesn't (a reader can move it while still waiting). It nudges a few times per step, then
  stops nagging. Returns a counter: each bump is one jiggle.
*/
export const LINGER_FIRST = 12000 // ms of quiet on a step before the first jiggle
// ms between jiggles after the first, each shorter than the last so it gets harder to miss (Kyle 2026-12-04)
export const LINGER_REPEAT = [6000, 4000]
export const LINGER_MAX = 1 + LINGER_REPEAT.length // jiggles per step

export function useLingerNudge(stepKey: string | number, enabled: boolean) {
  const [nudge, setNudge] = useState(0)
  useEffect(() => {
    if (!enabled) return
    let count = 0
    let timer = 0
    const arm = (ms: number) => {
      clearTimeout(timer)
      if (count >= LINGER_MAX) return
      timer = window.setTimeout(() => { count++; setNudge((n) => n + 1); arm(LINGER_REPEAT[count - 1] ?? 0) }, ms)
    }
    const reset = () => { count = 0; arm(LINGER_FIRST) }
    arm(LINGER_FIRST)
    addEventListener('keydown', reset)
    addEventListener('pointerdown', reset)
    return () => { clearTimeout(timer); removeEventListener('keydown', reset); removeEventListener('pointerdown', reset) }
  }, [stepKey, enabled])
  return nudge
}
