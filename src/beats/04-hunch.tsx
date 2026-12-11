import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { TeamChat } from '../visuals/TeamChat'

const beat: Beat = {
  slug: 'hunch',
  title: 'Was anyone else seeing this?',
  variant: 'statement',
  card: (
    <Statement
      headline={<>Was <span className="text-accent">anyone else</span> seeing this?</>}
      body={
        <>
          <p>
            I brought it up with the team, and it wasn&rsquo;t news to anyone. PM and Eng both knew customers struggled to get fully set up. So I asked if anything was planned to fix it.
          </p>
          <p className="font-semibold italic text-accent">Nothing was.</p>
        </>
      }
    />
  ),
  visual: {
    component: TeamChat,
    description:
      'A team chat thread in the #team-indigo channel, after the research sessions. Kyle Blackman: Noticed something over these past few customer sessions. Seems like almost everyone we spoke to had an Attribution dashboard that was only half set up. Am I crazy? PM: You\'re not crazy. Setup has been a known pain point. Even our CEO has called it out. Eng: Yeah, not surprised honestly. There are a bunch of things that have to be configured before that page shows anything useful. Kyle Blackman: Got it. Are there any plans to address this in the near future? PM: Not right now.',
  },
}

export default beat
