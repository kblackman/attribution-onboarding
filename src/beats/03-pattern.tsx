import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { SpotlightLine } from '../components/SpotlightLine'
import { SessionGrid } from '../visuals/SessionGrid'

const beat: Beat = {
  slug: 'pattern',
  title: 'How it all started',
  variant: 'statement',
  // section opener (Kyle 2026-12-11): the visual plays first, then this statement comes up over it
  opener: true,
  cardDense: true, // text-heavy: tighter top and bottom padding so it fits without scrolling
  card: (
    <Statement
      wide
      headline={<>How it all <span className="text-accent">started</span></>}
      body={
        <>
          <p>
            It started in our customer research sessions. At Freshpaint, we held them regularly so customers could try new features, show us bugs, or walk us through how they used the product. Over two days, I sat in on four of them, and every time a customer shared their screen, I noticed the same thing: their Attribution dashboard (the page that shows which ads are actually paying off) was rarely fully configured.
          </p>
          <p>
            Some had barely started setting it up, others were almost there. So either their ad spend never showed up, or their Recommendation Cards were never generated. Customers were paying for a feature they weren&rsquo;t getting the full value of.
          </p>
        </>
      }
    />
  ),
  // the punchline gets the Moments treatment: the statement pushes back and the question takes the screen
  cardOverlay: (
    <SpotlightLine>
      <span>Was it a coincidence, </span>
      <span><em>or a pattern?</em></span>
    </SpotlightLine>
  ),
  visual: {
    component: SessionGrid,
    description:
      'Four video call tiles appear one at a time: Day 1, Customer 1. Day 1, Customer 2. Day 2, Customer 3. Day 2, Customer 4. Each shows a customer sharing the same half-set-up Attribution dashboard, with spend and recommendation areas empty, and a hand-drawn circle marks the empty area as each tile lands, with a handwritten note and arrow: Empty state. The last tile then zooms to fill the screen. Generic avatars, no names or data. Placeholder shapes stand in for the final visual.',
  },
}

export default beat
