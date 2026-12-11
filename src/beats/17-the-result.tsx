import type { Beat } from '../engine/types'
import { Reveal } from '../components/Reveal'
import { NineToThree } from '../visuals/NineToThree'

/*
  05 Impact, "The result": a frameless statement (Kyle's brief) split into Before and After, the After column
  in accent as the screen's one yellow moment. The "9 possible empty states reduced to 3." line is its own data screen
  now (`NineToThree`, Kyle 2026-12-11). Column labels are plain semibold, not tracked caps. The dashboard that used to follow
  was dropped (Kyle, 2026-11-04: redundant after the walkthrough ends on it); AttributionResolve stays in visuals/.
*/
const beat: Beat = {
  slug: 'the-result',
  title: 'The result',
  variant: 'statement',
  // section opener (Kyle 2026-12-11): the visual plays first, then this statement comes up over it
  opener: true,
  cardDense: true,
  card: (
    <div className="mx-auto flex w-full max-w-[54ch] flex-col text-statement">
      <Reveal as="h2" className="m-0 text-story font-extrabold">
        The <span className="text-accent">result</span>
      </Reveal>
      <div className="mt-[clamp(20px,calc(var(--u)*3),52px)] grid grid-cols-1 gap-[clamp(24px,calc(var(--u)*3.4),64px)] text-statement text-pretty md:grid-cols-2">
        <Reveal order={1} className="flex flex-col gap-[0.6em]">
          <h3 className="m-0 text-kicker font-semibold text-fg">Before the redesign</h3>
          <p className="m-0 text-fg-muted">Customers hit six empty states while getting set up, and not one of them pointed to the next step.</p>
        </Reveal>
        <Reveal order={2} className="flex flex-col gap-[0.6em]">
          <h3 className="m-0 text-kicker font-semibold text-accent">After the redesign</h3>
          <p className="m-0 text-accent">
            Customers moved through one clear setup flow, a step at a time. Each step explained what it was for and got them to a complete setup with far less friction than before.
          </p>
        </Reveal>
      </div>
    </div>
  ),
  visual: {
    component: NineToThree,
    description:
      '9 → 3, large, with the line: 9 possible empty states reduced to 3. Beside it, the nine empty states from earlier land in a grid; six fade away and three stay: Recommendations processing, Not enough recent data, and Waiting on data.',
  },
}

export default beat
