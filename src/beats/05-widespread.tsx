import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { SpotlightLine } from '../components/SpotlightLine'
import { EmptyStateMontage } from '../visuals/EmptyStateMontage'

const beat: Beat = {
  slug: 'widespread',
  title: 'How widespread was it?',
  variant: 'statement',
  card: (
    <Statement
      wide
      headline={<>How <span className="text-accent">widespread</span> was it?</>}
      body={
        <>
          <p>
            Before pushing further, I wanted to know how big this was. Our masquerade tool let us peek inside a customer&rsquo;s real account, so I looked through about 20 of our 200+. Almost every one was stuck somewhere in setup. Fully configured accounts were basically unicorns.
          </p>
          <p className="mt-[0.3em] text-kicker font-semibold italic text-accent">It seemed like each dashboard was missing something different…</p>
        </>
      }
    />
  ),
  visual: {
    component: EmptyStateMontage,
    description:
      'Large dashboard screenshots fall onto a table one at a time, each landing on top of the last. Each has its empty area circled by hand, with a handwritten label and an arrow: No events. Events not defined. No ad sources. AI off. AI on, no events. Waiting on data, which is marked differently, with a dashed circle and a question mark. Then more keep falling, faster and faster, each circled, until the stack stops. Dummy dashboards only. Placeholder shapes stand in for the final screens.',
  },
  overlay: {
    trigger: 'auto',
    content: (
      <SpotlightLine>
        <span>Nine different empty states. </span>
        <span><em>Were they evidence of nine problems, or just one?</em></span>
      </SpotlightLine>
    ),
  },
}

export default beat
