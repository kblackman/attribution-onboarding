import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { EASE_DECK } from '../engine/motion'
import type { VisualProps } from '../engine/types'
import { useVisualPlayback } from '../engine/useVisualPlayback'
import { HandCircle } from '../components/HandCircle'
import { ProcessingCard, Progress, TopBar } from './onboarding-screens'

/*
  05 Impact, "Bigger than Attribution": the framework as a kit (Kyle 2026-12-11; the old side-by-side windows read as
  generated). Attribution's real setup screen lands, then comes apart in depth: the page falls back and its three
  parts (the setup guide header, the stepped progress, the waiting room) lift out, each named in Kyle's hand. The
  feature name is a slot: "Attribution" is circled and retyped as "Web Analytics". The parts Kyle can't recall
  (Web Analytics' steps and waiting room wording) give way to handwritten notes, not placeholder bars. The parts
  settle into a Web Analytics page, and a note marks it as the first to adopt it.
  Built from the walkthrough's own TopBar, Progress and ProcessingCard, so it can't drift. Tune `T` (seconds).
*/
export const T = {
  land: 0.4, // Attribution's screen arrives
  fill: 1.0, // its progress fills step by step
  apart: 2.6, // the page falls back, the parts lift out
  apartDur: 1.1,
  names: 3.6, // the parts' handwritten names, one after another
  nameGap: 0.4,
  circle: 5.2, // "Attribution" gets circled
  erase: 6.0, // then deleted and retyped
  slots: 8.0, // Web Analytics' own steps and message: handwritten notes
  together: 9.1, // the parts settle into the Web Analytics page
  note: 10.3, // "First to adopt it"
  hold: 2.4, // before the overlay
}
export const TOTAL = T.note + T.hold

const NAMES = ['Setup guide header', 'Stepped progress', 'Waiting room']
const SLOT_STEPS = 'its own steps'
const SLOT_MESSAGE = 'its own message'
const NOTE = 'First to adopt it'
const FROM = 'Attribution'
const TO = 'Web Analytics'
const DEL = 0.045 // seconds per deleted letter
const TYPE = 0.07 // seconds per typed letter
const TYPE_AT = T.erase + FROM.length * DEL + 0.15
const TYPED = TYPE_AT + TO.length * TYPE

// the stage, in its own pixels (scaled to fit)
const W = 960
const H = 740
const WX = 70 // the window
const WY = 120
const WW = 820
const WH = 560
// each part's spot in the window, and how far it moves when the screen comes apart
const PARTS = {
  header: { y: 84, h: 72, dy: -70 },
  progress: { y: 182, h: 44, dy: -10 },
  card: { y: 262, h: 220, dy: 60 },
}
const EASE_GLIDE = [0.65, 0, 0.35, 1] as const
const HAND = 'font-[family-name:var(--font-hand)] font-bold leading-none text-annotation'

/** Seconds since play started: -1 before, Infinity when finished or stepped back into. */
function useClock(mode: string) {
  const [now, setNow] = useState(mode === 'done' ? Infinity : -1)
  useEffect(() => {
    if (mode === 'done') { setNow(Infinity); return }
    if (mode === 'empty') { setNow(-1); return }
    const t0 = performance.now()
    let raf = 0
    const tick = () => { setNow((performance.now() - t0) / 1000); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [mode])
  return now
}

export function PatternReuse(props: VisualProps) {
  const { reducedMotion: reduced } = props
  const mode = useVisualPlayback(props, reduced ? 0.8 : TOTAL)
  // reduced motion skips straight to the end state
  const now = useClock(reduced && mode === 'play' ? 'done' : mode)
  const live = mode === 'play' && !reduced
  const at = (s: number) => now >= s

  // scale the stage to the frame
  const frameRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useLayoutEffect(() => {
    const el = frameRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(el.clientWidth / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const apart = at(T.apart) && !at(T.together)
  const isWA = at(T.erase + 0.4) // the page behind swaps while it's fallen back
  const slots = at(T.slots)
  const phase = at(T.fill) ? Math.min(5, 1 + Math.floor((now - T.fill) / 0.22)) : 1

  // the feature name, retyped letter by letter
  let name = FROM
  if (now >= T.erase && now < TYPE_AT) name = FROM.slice(0, Math.max(0, FROM.length - Math.floor((now - T.erase) / DEL)))
  else if (now >= TYPE_AT && now < TYPED) name = TO.slice(0, Math.floor((now - TYPE_AT) / TYPE))
  else if (now >= TYPED) name = TO
  const typing = now >= T.erase && now < TYPED + 0.3

  const glide = (delay = 0) => (live ? { duration: T.apartDur, delay, ease: EASE_GLIDE } : { duration: 0 })
  const fade = (dur = 0.4) => (live ? { duration: dur, ease: EASE_DECK } : { duration: 0 })

  const part = (key: keyof typeof PARTS, children: ReactNode, panel = true) => {
    const p = PARTS[key]
    return (
      <motion.div
        className="absolute"
        style={{ left: WX + 60, top: WY + p.y, width: 700, height: p.h }}
        initial={false}
        animate={{ y: apart ? p.dy : 0, scale: apart ? 1.02 : 1 }}
        transition={glide(key === 'header' ? 0 : key === 'progress' ? 0.06 : 0.12)}
      >
        {panel && (
          <motion.div
            className="absolute -inset-[14px] rounded-[12px] border border-black/[0.08] bg-white shadow-[0_18px_40px_rgba(0,0,0,0.35)]"
            initial={false}
            animate={{ opacity: apart ? 1 : 0 }}
            transition={fade(0.5)}
          />
        )}
        <div className="relative h-full">{children}</div>
      </motion.div>
    )
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center px-[var(--gutter)] pb-[clamp(72px,11vh,120px)] pt-[clamp(56px,8vh,96px)]">
      <div
        ref={frameRef}
        className="relative w-full"
        style={{ aspectRatio: `${W} / ${H}`, maxWidth: `min(1180px, calc((100dvh - 220px) * ${W / H}))` }}
        aria-hidden="true"
      >
        <motion.div
          className="absolute left-0 top-0 origin-top-left font-fp text-fp-ink"
          style={{ width: W, height: H, transform: `scale(${scale})`, fontSize: 14 }}
          initial={false}
          animate={{ opacity: at(0) ? 1 : 0 }}
          transition={fade(0.6)}
        >
          {/* the page: it falls back while the parts lift out, and becomes Web Analytics' page meanwhile */}
          <motion.div
            className="absolute overflow-hidden rounded-[16px] bg-fp-bg shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            style={{ left: WX, top: WY, width: WW, height: WH }}
            initial={false}
            animate={{ opacity: apart ? 0.2 : 1, scale: apart ? 0.95 : 1, y: at(T.land) || !live ? 0 : 30 }}
            transition={live ? { opacity: glide(), scale: glide(), y: { duration: 0.9, ease: EASE_DECK } } : { duration: 0 }}
          >
            <div className="relative">
              <motion.div initial={false} animate={{ opacity: isWA ? 0 : 1 }} transition={fade()}><TopBar crumb="Attribution" /></motion.div>
              <motion.div className="absolute inset-x-0 top-0" initial={false} animate={{ opacity: isWA ? 1 : 0 }} transition={fade()}><TopBar crumb="Web Analytics" /></motion.div>
            </div>
          </motion.div>

          {/* the parts */}
          {part(
            'header',
            <>
              <p className="m-0 text-[12px] font-bold tracking-[0.6px] text-fp-indigo">SETUP GUIDE</p>
              <h3 className="m-0 mt-[4px] whitespace-nowrap text-[28px] font-semibold leading-normal tracking-[-0.56px]">
                Getting started with{' '}
                <span className="relative inline-block">
                  {name}
                  {typing && <span className="ml-[1px] inline-block h-[0.9em] w-[2px] translate-y-[0.1em] bg-fp-ink" />}
                  {!name && <span className="inline-block w-[0.4em]" />}
                  <span className="pointer-events-none absolute -bottom-[8px] -left-[16px] -right-[16px] -top-[6px]">
                    <HandCircle show={at(T.circle) && now < T.erase - 0.1} instant={!live} reducedMotion={reduced} duration={0.6} variant={0} className="inset-0 h-full w-full" />
                  </span>
                  <span className="pointer-events-none absolute -bottom-[8px] -left-[16px] -right-[16px] -top-[6px]">
                    <HandCircle show={at(TYPED + 0.15) && !at(T.together)} instant={!live} reducedMotion={reduced} duration={0.6} variant={1} className="inset-0 h-full w-full" />
                  </span>
                </span>
              </h3>
            </>,
          )}
          {part(
            'progress',
            <>
              <motion.div className="absolute inset-0" initial={false} animate={{ opacity: slots ? 0 : 1 }} transition={fade()}>
                <Progress phase={phase} reduced={reduced || !live} className="mt-[8px]" />
              </motion.div>
              <motion.div className="absolute inset-0" initial={false} animate={{ opacity: slots ? 1 : 0 }} transition={fade()}>
                <Progress phase={5} reduced labels={['', '', '', '']} className="mt-[8px]" />
              </motion.div>
              <Write show={slots} live={live} delay={0.25} className="absolute left-1/2 top-[40px] -translate-x-1/2 whitespace-nowrap text-[28px]" rotate={-2}>
                {SLOT_STEPS}
              </Write>
            </>,
          )}
          {part(
            'card',
            <>
              <motion.div className="absolute inset-0" initial={false} animate={{ opacity: slots ? 0 : 1 }} transition={fade()}>
                <ProcessingCard reduced={reduced || !live} className="h-full justify-center" />
              </motion.div>
              <motion.div className="absolute inset-0" initial={false} animate={{ opacity: slots ? 1 : 0 }} transition={fade()}>
                <ProcessingCard reduced title="" body="" className="h-full justify-center" />
              </motion.div>
              <Write show={slots} live={live} delay={0.7} className="absolute left-1/2 top-[132px] -translate-x-1/2 text-[34px]" rotate={1.5}>
                {SLOT_MESSAGE}
              </Write>
            </>,
            false,
          )}

          {/* the parts' names, in Kyle's hand, while the screen is apart */}
          {[
            { text: NAMES[0], x: WX + 40, y: WY + PARTS.header.y + PARTS.header.dy - 56, rot: -3, arrow: [WX + 300, WY + 8, WX + 330, WY + 30] },
            { text: NAMES[1], x: WX + 480, y: WY + 110, rot: 2, arrow: [WX + 470, WY + 128, WX + 432, WY + 158] },
            { text: NAMES[2], x: WX + 70, y: WY + 236, rot: -1.5, arrow: [WX + 300, WY + 262, WX + 340, WY + 300] },
          ].map((n, i) => {
            const on = at(T.names + i * T.nameGap) && !at(T.together)
            return (
              <div key={n.text}>
                <Write show={on} live={live} className="absolute whitespace-nowrap text-[32px]" style={{ left: n.x, top: n.y }} rotate={n.rot}>
                  {n.text}
                </Write>
                <HandArrow show={on} live={live} delay={0.35} from={[n.arrow[0], n.arrow[1]]} to={[n.arrow[2], n.arrow[3]]} bend={i === 1 ? -20 : 18} />
              </div>
            )
          })}

          {/* the end: Web Analytics, first to adopt it */}
          <Write show={at(T.note)} live={live} className="absolute whitespace-nowrap text-[38px]" style={{ left: WX + 190, top: 46 }} rotate={-2.5}>
            {NOTE}
          </Write>
          <HandArrow show={at(T.note)} live={live} delay={0.35} from={[WX + 180, 70]} to={[WX + 70, WY + 14]} bend={-26} />
        </motion.div>
      </div>
    </div>
  )
}

/** Handwriting that writes on left to right (a clip sweep); a fade under reduced motion. */
function Write({ show, live, delay = 0, rotate = 0, className = '', style, children }: { show: boolean; live: boolean; delay?: number; rotate?: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <motion.p
      className={`m-0 ${HAND} ${className}`}
      style={{ ...style, rotate }}
      initial={false}
      animate={show ? { clipPath: 'inset(-20% -4% -30% 0%)', opacity: 1 } : { clipPath: live ? 'inset(-20% 100% -30% 0%)' : 'inset(-20% -4% -30% 0%)', opacity: 0 }}
      transition={live ? (show ? { clipPath: { duration: 0.7, delay, ease: [0.4, 0, 0.3, 1] }, opacity: { duration: 0 } } : { opacity: { duration: 0.3 }, clipPath: { duration: 0, delay: 0.3 } }) : { duration: 0 }}
    >
      {children}
    </motion.p>
  )
}

/** A hand-drawn arrow that draws itself from `from` to `to`, bowed by `bend`. */
function HandArrow({ show, live, delay = 0, from, to, bend = 18 }: { show: boolean; live: boolean; delay?: number; from: [number, number]; to: [number, number]; bend?: number }) {
  const [x1, y1] = from
  const [x2, y2] = to
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const qx = mx - ((y2 - y1) / len) * bend
  const qy = my + ((x2 - x1) / len) * bend
  const ang = Math.atan2(y2 - qy, x2 - qx)
  const hd = 13
  const head = `M${x2 - hd * Math.cos(ang - 0.5)},${y2 - hd * Math.sin(ang - 0.5)} L${x2},${y2} L${x2 - hd * Math.cos(ang + 0.5)},${y2 - hd * Math.sin(ang + 0.5)}`
  const t = (d: number, dur: number) => (live ? { duration: show ? dur : 0.3, delay: show ? d : 0, ease: [0.4, 0, 0.3, 1] as const } : { duration: 0 })
  return (
    <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width={W} height={H}>
      <g fill="none" stroke="var(--color-annotation)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d={`M${x1},${y1} Q${qx},${qy} ${x2},${y2}`} initial={false} animate={{ pathLength: show ? 1 : 0, opacity: show ? 1 : 0 }} transition={t(delay, 0.45)} />
        <motion.path d={head} initial={false} animate={{ opacity: show ? 1 : 0 }} transition={t(delay + 0.4, 0.15)} />
      </g>
    </svg>
  )
}
