import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { SpotlightLine } from '../components/SpotlightLine'
import { PatternReuse } from '../visuals/PatternReuse'

/*
  05 Impact, "Bigger than Attribution": the final beat. A frameless statement (it holds no artifact, so the
  System's story tier rather than the brief's standard card), the reuse visual, then the closing overlay,
  which holds until the reader navigates away. Nothing loops back to the start.
*/
const beat: Beat = {
  slug: 'bigger',
  title: 'Bigger than Attribution',
  variant: 'statement',
  card: (
    <Statement
      wide
      headline={<><span className="text-accent">Bigger</span> than Attribution</>}
      body={
        <>
          <p>
            Other parts of the app had always struggled with setup too. Now there was a framework for fixing it, and the floodgates opened. Web Analytics was the first to adopt it, and the onboarding pattern, stepped progress indicator, and waiting room quickly became the standard for any feature that needed setup.
          </p>
          <p>
            The waiting room mattered most. Waiting on data, usually about 24 hours, was one of the biggest causes of empty states across the app. Now every area that had to wait could finally tell customers their data was on the way.
          </p>
        </>
      }
    />
  ),
  visual: {
    component: PatternReuse,
    description:
      "Attribution's setup screen appears: a setup guide heading, Getting started with Attribution, a stepped progress bar that fills, and a waiting room card, Listening for conversions. The screen comes apart: the page falls back and its three parts lift out, labeled by hand: Setup guide header, Stepped progress, Waiting room. Attribution in the heading is circled, deleted, and retyped as Web Analytics. The step labels and the waiting room message give way to handwritten notes: its own steps, its own message. The parts settle into a Web Analytics page, and a handwritten note points to it: First to adopt it.",

  },
  overlay: {
    trigger: 'auto',
    content: (
      <SpotlightLine>
        <span>I went looking for the cause of Attribution's empty states. </span>
        <span><em>I came back with a reliable pattern the whole team could use.</em></span>
      </SpotlightLine>
    ),
  },
}

export default beat
