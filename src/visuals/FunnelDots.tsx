import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { VisualProps } from '../engine/types'
import { useVisualPlayback } from '../engine/useVisualPlayback'
import { HandCircle } from '../components/HandCircle'
import { EASE_DECK } from '../engine/motion'

/*
  "Designing for real numbers", the data on its own press (Kyle 2026-12-11; the immersive data rule): the median, 4,
  large on one side with its line; a dot for each of the 124 customers fills the rest, ordered by how many funnel
  events they defined. Kyle's Snowflake data: 124 customers, median 4 (so half had 4 or fewer), 28 with 10 or more,
  max 55. The bands between are only what those facts fix (62 at 4 or fewer, 34 between, 28 at 10 or more); no
  per-customer numbers are invented. Press 1: the dots fill in and the number counts up. Press 2: Kyle's handwritten
  callouts circle the two groups that shaped the design. Tune `TIMING` (seconds).
*/
export const TIMING = { count: 1.4, dotStep: 0.008, circleA: 0.1, noteA: 0.6, circleB: 1.2, noteB: 1.7 }
export const STEPS = 2

// the handwritten notes (Kyle, 2026-11-05)
export const CALLOUTS = {
  median: 'Half had 4 or fewer. A simple list covers it.',
  tail: 'The waiting room lists them all. A grid that wraps every 4.',
}

const TOTAL = 124
const LOW = 62 // 4 or fewer (the median is 4)
const HIGH = 28 // 10 or more
const COLS = 16
const DOT = 26 // stage px: dot and gap
const GAP = 14
const pitch = DOT + GAP
const rows = Math.ceil(TOTAL / COLS)
const GRID_W = COLS * pitch - GAP
const GRID_H = rows * pitch - GAP

const band = (i: number) => (i < LOW ? 'low' : i >= TOTAL - HIGH ? 'high' : 'mid')
const HAND = 'm-0 font-[family-name:var(--font-hand)] font-bold leading-[1.1] text-annotation'

export function FunnelDots(props: VisualProps) {
  const { sub, reducedMotion: reduced } = props
  const mode = useVisualPlayback(props, reduced ? 0.4 : TIMING.count + 0.4)
  const on = mode !== 'empty'
  const live = mode === 'play' && !reduced
  const marked = on && sub >= 1

  // the number counts up to 4 as the dots fill in
  const [n, setN] = useState(on && !live ? 4 : 0)
  useLayoutEffect(() => {
    if (!on) { setN(0); return }
    if (!live) { setN(4); return }
    const t0 = performance.now()
    let raf = 0
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / 1000 / TIMING.count)
      setN(Math.round(4 * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on, live])

  // scale the stage; phones stack the number above the grid
  const frame = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ scale: 0, stacked: false })
  const SW = 1240
  const SH = 640
  const PW = 720
  const PH = 1040
  useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const stacked = el.clientWidth < 720
      setFit({ stacked, scale: el.clientWidth / (stacked ? PW : SW) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const { scale, stacked } = fit
  const W = stacked ? PW : SW
  const H = stacked ? PH : SH
  const gx = stacked ? (PW - GRID_W) / 2 : SW - GRID_W - 20
  const gy = stacked ? 380 : (SH - GRID_H) / 2 + 20

  const t = (d: number, dur = 0.5) => (live || (on && mode === 'play') ? { duration: reduced ? 0.3 : dur, delay: reduced ? 0 : d, ease: EASE_DECK } : { duration: 0 })
  const lowRows = Math.ceil(LOW / COLS) // rows 0..3 hold the low band
  const highRow = Math.floor((TOTAL - HIGH) / COLS) // where the 10-or-more band starts

  return (
    <div className="absolute inset-0 flex items-center justify-center px-[var(--gutter)] pb-[clamp(72px,11vh,120px)] pt-[clamp(56px,8vh,96px)]">
      <div ref={frame} className="relative w-full" style={{ aspectRatio: `${W} / ${H}`, maxWidth: `min(1400px, calc((100dvh - 200px) * ${W / H}))` }}>
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
          {/* the number and its line */}
          <div className="absolute" style={stacked ? { left: 40, top: 0, width: PW - 80 } : { left: 0, top: SH / 2 - 190, width: 440 }}>
            <p className="m-0 font-extrabold leading-[0.85] tracking-[-0.04em] text-accent" style={{ fontSize: stacked ? 220 : 280 }}>{n}</p>
            <p className="m-0 mt-[18px] text-[30px] font-semibold leading-[1.25] text-fg">funnel events for the median customer.</p>
            <p className="m-0 mt-[12px] text-[22px] leading-[1.35] text-fg-muted">Each dot is one of our 124 customers, from fewest events to most. The busiest had 55.</p>
          </div>

          {/* a dot per customer */}
          <div className="absolute" style={{ left: gx, top: gy, width: GRID_W, height: GRID_H }} aria-hidden="true">
            {Array.from({ length: TOTAL }, (_, i) => {
              const b = band(i)
              const last = i === TOTAL - 1
              return (
                <span
                  key={i}
                  className={`funnel-dot is-${b} ${last ? 'is-max' : ''}`}
                  data-on={on ? (live ? 'play' : 'done') : 'off'}
                  style={{ left: (i % COLS) * pitch, top: Math.floor(i / COLS) * pitch, width: DOT, height: DOT, animationDelay: `${i * TIMING.dotStep}s` }}
                />
              )
            })}
            {/* press 2: the two groups that shaped the design */}
            <span className="absolute" style={{ left: -34, top: -30, width: GRID_W + 68, height: lowRows * pitch - GAP + 64 }}>
              <HandCircle show={marked} reducedMotion={reduced} delay={TIMING.circleA} duration={0.7} variant={0} className="inset-0 h-full w-full" />
            </span>
            <span className="absolute" style={{ left: -26, top: highRow * pitch - 22, width: GRID_W + 52, height: (rows - highRow) * pitch - GAP + 44 }}>
              <HandCircle show={marked} reducedMotion={reduced} delay={TIMING.circleB} duration={0.7} variant={2} className="inset-0 h-full w-full" />
            </span>
          </div>
          <motion.p
            className={`${HAND} absolute text-[30px]`}
            style={stacked ? { left: 60, top: gy - 70, rotate: -2 } : { left: gx + 40, top: gy - 74, rotate: -2 }}
            initial={false}
            animate={{ opacity: marked ? 1 : 0, y: marked ? 0 : 6 }}
            transition={marked ? t(TIMING.noteA) : { duration: 0 }}
          >
            {CALLOUTS.median}
          </motion.p>
          <motion.p
            className={`${HAND} absolute text-[30px]`}
            style={stacked ? { left: 60, top: gy + GRID_H + 34, rotate: -1.5 } : { left: gx + 60, top: gy + GRID_H + 36, rotate: -1.5 }}
            initial={false}
            animate={{ opacity: marked ? 1 : 0, y: marked ? 0 : 6 }}
            transition={marked ? t(TIMING.noteB) : { duration: 0 }}
          >
            {CALLOUTS.tail}
          </motion.p>
        </div>
      </div>
    </div>
  )
}
