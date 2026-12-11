import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { TeamFollowUp } from '../visuals/TeamChat'

// Frameless (Kyle 2026-12-11): the statement, then the #team-indigo follow-up in the same chat app as
// "Checking the hunch", on its own press. Closes 03 Approach.
const beat: Beat = {
  slug: 'to-the-team',
  title: 'Bringing it to the team',
  variant: 'statement',
  card: (
    <Statement
      wide
      headline={<>Bringing it <span className="text-accent">to the team</span></>}
      body={
        <>
          <p>
            With the prototype done, I had more than an idea to pitch. I had something the team could see and react to. And I&rsquo;d built it to sell the solution, too, not just test it.
          </p>
          <p>
            So instead of dropping a link in Slack, I asked for a meeting. I wanted our PM, front-end and back-end engineers, and eng lead on the same call, so I could walk them through it and answer questions live.
          </p>
        </>
      }
    />
  ),
  visual: {
    component: TeamFollowUp,
    description:
      "The same #team-indigo chat, later. Dimmed at the top, the end of the earlier thread: Kyle Blackman: Got it. Are there any plans to address this in the near future? PM: Not right now. Then a Later divider, and new messages: Kyle Blackman: UPDATE: Okay, I've finished the prototype for the Onboarding Flow. Instead of spilling out the details here and sharing a link, I think it would be more productive to go through it together on Zoom. (Reactions: party 3, eyes 2.) Front-end Eng: Ooo! Exciting! PM: Sounds good! I'll put something on our calendars. Eng Lead: Add me to the invite please. Back-end Eng: Same!",
  },
}

export default beat
