import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { SpotlightLine } from '../components/SpotlightLine'
import { FunnelDots, STEPS } from '../visuals/FunnelDots'

// Frameless (Kyle 2026-12-11): the statement, then the Snowflake data as an immersive data screen (two presses:
// the dots, then Kyle's callouts), then "Then I put both to the test." as a Moment. The playthrough is its own beat.
const beat: Beat = {
  slug: 'real-numbers',
  title: 'Designing for real numbers',
  variant: 'statement',
  card: (
    <Statement
      wide
      headline={<>Designing for <span className="text-accent">real numbers</span></>}
      body={
        <>
          <p>
            Bringing Event Creation into the flow raised a new problem. Once customers created events, they needed a list to review and define them. So how long would that list get? Designing for the happy path wasn&rsquo;t going to cut it.
          </p>
          <p>
            All of Freshpaint&rsquo;s data lived in Snowflake, so the answer was already in there somewhere. I asked its agent how many funnel events each customer had defined, as percentiles instead of an average, since an average hides the edge cases.
          </p>
        </>
      }
    />
  ),
  visual: {
    component: FunnelDots,
    steps: STEPS,
    description:
      'A large 4: funnel events for the median customer. Beside it, a dot for each of 124 customers, from fewest events to most; the 28 with 10 or more are brightest, and the last, with 55, is ringed. Then handwritten notes: around the first half, Half had 4 or fewer. A simple list covers it. Around the brightest group, The waiting room lists them all. A grid that wraps every 4.',
  },
  overlay: {
    trigger: 'key',
    content: (
      <SpotlightLine>
        <em>Then I put both to the test.</em>
      </SpotlightLine>
    ),
  },
}

export default beat
