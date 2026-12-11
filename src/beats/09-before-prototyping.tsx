import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { CodeConversation, EXCHANGES } from '../visuals/CodeConversation'

const beat: Beat = {
  slug: 'before-prototyping',
  title: 'Digging into the code',
  variant: 'statement',
  // section opener (Kyle 2026-12-11): the visual plays first, then this statement comes up over it
  opener: true,
  card: (
    <Statement
      wide
      headline={<>Digging into <span className="text-accent">the code</span></>}
      body={
        <>
          <p>
            Front-loading setup meant pulling every required step into one guided flow. Before prototyping anything, I needed to know if that was even possible.
          </p>
          <p>
            The big question was Event Creation. It took place in a whole different part of the app, so customers had to leave Attribution just to create an event.
          </p>
          <p className="mt-[0.3em] text-kicker font-semibold italic text-accent">If it couldn&rsquo;t move into the new flow, I&rsquo;d have to design around it.</p>
        </>
      }
    />
  ),
  visual: {
    component: CodeConversation,
    steps: EXCHANGES.length,
    description:
      'A terminal-style conversation with Claude Code. Kyle: Can you dig into Events and locate the Create Events Drawer? Response: Found it. The drawer lives inside the Events section. Kyle: What fields are required in order to create an event? Response: Only two: Event name and CSS selector. Kyle: Are there any dependencies for this drawer on the Events page? Response: No. The drawer is self-contained, and everything it needs lives inside it. Kyle: How feasible would it be to surface this drawer in Attribution? Would it break anything in the Events page? Response: Very feasible. A few lines would let you surface it anywhere, and the original location in Events stays intact.',
  },
}

export default beat
