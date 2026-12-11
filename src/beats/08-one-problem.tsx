import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { SplitScene } from '../visuals/ArtifactScenes'

// Frameless (Kyle 2026-12-11): the statement, then the Required / Optional split on its own press.
// The headline pays off the title ("Diagnosing the problem, not the symptom"): display size, same two-tone device.
const beat: Beat = {
  slug: 'one-problem',
  title: 'One problem, not six',
  variant: 'statement',
  card: (
    <Statement
      display
      headline={<>One problem, <span className="text-accent">not six</span></>}
      body={
        <>
          <p>
            The empty states weren&rsquo;t six separate problems. They were all caused by the same thing: customers landed in Attribution before they had a chance to finish setting it up.
          </p>
          <p>And only two setup steps were actually required, Event Creation and Event Definition. Ad sources and AI added value, but they were optional.</p>
          <p>So the fix was clear. Front-load setup before anyone sees the dashboard, required steps first, optional ones last.</p>
        </>
      }
    />
  ),
  visual: {
    component: SplitScene,
    description: 'Two columns. Required: Event Creation, Event Definition. Optional: Connect ad sources, Enable AI.',
  },
}

export default beat
