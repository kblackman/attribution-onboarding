import { motion } from 'motion/react'
import type { VisualProps } from '../engine/types'
import { useVisualPlayback } from '../engine/useVisualPlayback'
import { EASE_DECK } from '../engine/motion'
import { MaskRise } from '../components/MaskRise'
import { SHOTS } from './EmptyStateMontage'

/*
  "The result", the data on its own press (Kyle 2026-12-11, approved in the copy pass): "9 → 3" large with Kyle's
  line, beside the montage's nine empty states. They land, then six fade away and three stay.
  The three that stay are the waiting states (data on its way), since "Checking my work" showed those weren't setup
  problems and the waiting room now explains them. Claude's reading; confirm with Kyle. Tune `TIMING` (seconds).
*/
export const TIMING = { land: 0.3, landStep: 0.09, cut: 1.9, cutDur: 0.8, three: 2.2, line: 2.6, hold: 1.2 }
export const STAYS = ['Recommendations processing', 'Not enough recent data', 'Waiting on data']
const TOTAL = TIMING.line + 0.6 + TIMING.hold

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/hunch/${file}`

export function NineToThree(props: VisualProps) {
  const reduced = props.reducedMotion
  const mode = useVisualPlayback(props, reduced ? 0.4 : TOTAL)
  const on = mode !== 'empty'
  const instant = mode === 'done' || reduced
  const tr = (delay: number, duration = 0.6) => (instant ? { duration: reduced && on ? 0.3 : 0 } : { duration, delay, ease: EASE_DECK })

  return (
    <div className="absolute inset-0 flex items-center justify-center px-[var(--gutter)] pb-[clamp(72px,11vh,120px)] pt-[clamp(56px,8vh,96px)]">
      <div className="grid w-[min(100%,1400px)] grid-cols-1 items-center gap-[clamp(28px,calc(var(--u)*5),96px)] md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <p className="m-0 flex items-baseline gap-[0.18em] font-extrabold leading-[0.85] tracking-[-0.04em] text-[clamp(96px,calc(var(--u)*16),280px)]">
            <MaskRise show={on} instant={instant} className="text-fg">9</MaskRise>
            <MaskRise show={on} instant={instant} delay={TIMING.three} className="text-[0.55em] font-bold text-fg-soft">→</MaskRise>
            <MaskRise show={on} instant={instant} delay={TIMING.three + 0.12} className="text-accent">3</MaskRise>
          </p>
          <p className="m-0 mt-[0.6em] text-[clamp(20px,calc(var(--u)*2.2),38px)] font-semibold leading-[1.25] text-fg">
            {/* Kyle's line, verbatim */}
            <MaskRise show={on} instant={instant} delay={TIMING.line}>9 possible empty states reduced to 3.</MaskRise>
          </p>
        </div>
        <ul className="m-0 grid list-none grid-cols-3 gap-[clamp(8px,calc(var(--u)*1.2),20px)] p-0" aria-hidden="true">
          {SHOTS.map((s, i) => {
            const stays = STAYS.includes(s.label)
            const landed = on ? 1 : 0
            return (
              <motion.li
                key={s.label}
                className="overflow-hidden rounded-[10px] shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
                style={{ aspectRatio: String(s.aspect) }}
                initial={false}
                animate={{
                  opacity: !on ? 0 : stays ? 1 : instant ? 0.08 : [0, 1, 1, 0.08],
                  scale: !on ? 0.94 : stays ? 1 : instant ? 0.94 : [0.94, 1, 1, 0.94],
                }}
                transition={
                  instant || stays || !landed
                    ? tr(TIMING.land + i * TIMING.landStep)
                    : (() => {
                        const start = TIMING.land + i * TIMING.landStep
                        const span = TIMING.cut + TIMING.cutDur - start
                        return { duration: span, delay: start, times: [0, 0.6 / span, (TIMING.cut - start) / span, 1], ease: EASE_DECK }
                      })()
                }
              >
                <img src={s.src ? asset(s.src) : undefined} alt="" draggable={false} className="block h-full w-full object-cover" />
              </motion.li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
