import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { RevealContext } from '../components/Reveal'
import { usePrefersReducedMotion } from '../engine/reducedMotion'
import { startHeroTangle, type Tangle } from './hero-tangle-gl'

/*
  The title screen: the tangle plays first, then the title lands over its left side (Kyle's rule for every hero:
  a short stretch of motion, then the title). The WebGL scene is in hero-tangle-gl.ts.
  - The title's Reveals wait for the scene's cue (T.card, about 5.5s), then rise as usual, on the deck's 450ms lead.
  - A click on the backdrop during the time-lapse jumps straight to the title.
  - It plays once per visit: coming back to the title (it remounts after the reader is two beats on) shows the
    finished frame. Reduced motion shows the finished frame at once.
  - A scrim and a progressive blur, left to right, sit between the scene and the text (from Tiled Onboarding).
*/

let playedThisVisit = false

export function HeroTangle({ children }: { children: ReactNode }) {
  const parent = useContext(RevealContext)
  const reduce = usePrefersReducedMotion()
  const [finished] = useState(() => reduce || playedThisVisit)
  const [shown, setShown] = useState(finished)
  const canvas = useRef<HTMLCanvasElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const ripple = useRef<HTMLDivElement>(null)
  const tangle = useRef<Tangle | null>(null)

  useEffect(() => {
    if (!canvas.current || !cursor.current || !ripple.current) return
    let t: Tangle | null = null
    try {
      t = startHeroTangle(canvas.current, cursor.current, ripple.current, {
        finished,
        onCard: (show) => {
          setShown(show)
          if (show) playedThisVisit = true
        },
      })
    } catch {
      t = null // a GPU that can't run it: the title shows on the plain page
    }
    if (!t) setShown(true)
    tangle.current = t
    return () => {
      t?.dispose()
      tangle.current = null
    }
  }, [finished])

  return (
    <>
      <div className="tangle" aria-hidden="true" data-shown={shown || undefined} onPointerDown={() => tangle.current?.skip()}>
        <canvas ref={canvas} className="tangle-canvas" />
        <div ref={ripple} className="tangle-ripple" />
        <div ref={cursor} className="tangle-cursor">
          <svg width="26" height="30" viewBox="0 0 26 30">
            <path d="M3 2 L3 24 L9 18.5 L13.5 28 L17.5 26 L13 17 L21 17 Z" fill="#fff" stroke="#14151C" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="tangle-blur">
          <div style={{ '--b': '20px', '--z': '42%' } as React.CSSProperties} />
          <div style={{ '--b': '12px', '--z': '55%' } as React.CSSProperties} />
          <div style={{ '--b': '6px', '--z': '67%' } as React.CSSProperties} />
          <div style={{ '--b': '3px', '--z': '79%' } as React.CSSProperties} />
        </div>
        <div className="tangle-scrim" />
      </div>
      {/* the title waits for the scene's cue, then reveals on the deck's usual lead */}
      <RevealContext.Provider value={{ ...parent, revealed: parent.revealed && shown, lead: finished ? parent.lead : 0.45 }}>
        <div className="tangle-title" data-shown={(parent.revealed && shown) || undefined}>{children}</div>
      </RevealContext.Provider>
    </>
  )
}

/** The title glyph: an ECG line for "diagnosing" (Kyle picked it 2026-12-10). Lands with the title, then redraws every 5.5s. */
export function HeroGlyph() {
  return (
    <span className="hero-glyph" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <path className="trace" pathLength={100} d="M2 27 H13 L17 19 L22 38 L28 8 L32 27 H46" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}
