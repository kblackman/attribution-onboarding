import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { MappingBoard } from '../visuals/MappingBoard'

const beat: Beat = {
  slug: 'dots',
  title: 'Connecting the dots',
  variant: 'statement',
  // section opener (Kyle 2026-12-11): the visual plays first, then this statement comes up over it
  opener: true,
  cardDense: true,
  card: (
    <Statement
      wide
      headline={<>Connecting the <span className="text-accent">dots</span></>}
      body={
        <>
          <p>
            I screenshotted every empty state I could find. Every time I thought I had them all, another one popped up. The AI recommendations widget alone had four. And a few seemed related, but I couldn&rsquo;t connect the dots.
          </p>
          <p>
            I wanted to bring this to the team, but I didn&rsquo;t want seven people each picturing the flow their own way. So I built one map we could all point at. In FigJam, I used the screenshots as anchors, filled in the steps between them, connected everything with arrows, and called out every point of friction.
          </p>
        </>
      }
    />
  ),
  visual: {
    component: MappingBoard,
    description:
      'A whiteboard. The empty-state screenshots from the montage drop on as anchor points, each still circled and labeled. Step boxes fill the gaps between them: Event Creation, Event Definition, Sources, AI settings. Arrows draw in to connect everything in order, and sticky notes pop up at three friction points.',
  },
}

export default beat
