import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { SpotlightLine } from '../components/SpotlightLine'
import { StatusScene } from '../visuals/ArtifactScenes'

// Frameless (Kyle 2026-12-11): the statement, then the v1 status list on its own press, then the prototype's
// official kickoff (Kyle, 2026-10-25) as a Moment over it.
const beat: Beat = {
  slug: 'code-told',
  title: 'What the code told me',
  variant: 'statement',
  card: (
    <Statement
      wide
      headline={<>What the code <span className="text-accent">told me</span></>}
      body={
        <>
          <p>
            Good news. Event Creation was completely self-contained, with no dependencies on the Events page. Surfacing it in the new flow took just a few lines of code, and nothing about the Events page had to change.
          </p>
          <p>
            The Enable AI toggle was easy to surface too, so we pulled it in. Connecting ad sources was heavier, so it stayed out of v1. Instead, I added an automatic redirect back to Attribution once customers finished connecting, so they no longer had to find their way back on their own.
          </p>
        </>
      }
    />
  ),
  visual: {
    component: StatusScene,
    description: 'How each step that used to leave Attribution was handled in v1. Event Creation: moved into the flow. Enable AI: moved into the flow. Connect ad sources: auto-redirect back, full move planned later.',
  },
  overlay: {
    trigger: 'key',
    content: (
      <SpotlightLine>
        <span>I had all the info I needed. </span>
        <span><em>Time to start building.</em></span>
      </SpotlightLine>
    ),
  },
}

export default beat
