import type React from 'react'
import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'

// Story tier: closes 04 Solution after the walkthrough. Three goals as a numbered list (bold lead-ins, after the
// case study's numbered process steps), so Kyle can talk to the headers. 05 Impact can answer each one.
// The numbers follow the Recommendation Cards case study's process steps (Kyle): an amber number in a page-colored
// circle with a thin amber ring, unconnected and kept compact (Kyle). They're the screen's yellow moment, so the
// text stays neutral. Sized in em.
const CIRCLE = 1.7 // em
const RING = 1.5 // px

/** One goal: its circled number, then its text. The number is decorative: the list carries the order. */
function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <span className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-[0.7em]">
      <span
        className="grid place-items-center rounded-full border-accent bg-page font-bold text-accent tabular-nums"
        style={{ width: `${CIRCLE}em`, height: `${CIRCLE}em`, borderWidth: RING }}
        aria-hidden="true"
      >
        <span className="text-[0.75em] leading-none">{n}</span>
      </span>
      {/* the first line of text sits level with the circle's center */}
      <span style={{ paddingTop: `calc((${CIRCLE}em - 1lh) / 2)` }}>{children}</span>
    </span>
  )
}

const GOALS: { lead: string; text: string }[] = [
  {
    lead: 'Give onboarding an owner.',
    text: `It didn't have one, so it never got fixed. One of Freshpaint's values is "Be the CEO": act first, ask permission later. So design took ownership of it.`,
  },
  { lead: 'Set customers up for success.', text: 'Many were struggling to get Attribution set up. The new flow walked them through it step by step, so they could get fully set up on their own, without a call to CS.' },
  { lead: 'Build something reusable.', text: 'Our design system had no wizard or flow pattern. Now it had a solid foundation for one.' },
]

const beat: Beat = {
  slug: 'three-goals',
  title: 'Three goals, one solution',
  variant: 'statement',
  cardDense: true,
  card: (
    <Statement
      wide
      headline={<>Three goals, <span className="text-accent">one solution</span></>}
      body={
        <>
          <p>Going in, I had three goals.</p>
          <ol className="m-0 flex list-none flex-col gap-[0.9em] p-0" role="list">
            {GOALS.map((g, i) => (
              <li key={g.lead}>
                <Step n={i + 1}>
                  <b className="font-semibold text-fg">{g.lead}</b> {g.text}
                </Step>
              </li>
            ))}
          </ol>
        </>
      }
    />
  ),
}

export default beat
