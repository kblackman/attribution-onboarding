import type { VisualProps } from '../engine/types'
import { useVisualPlayback } from '../engine/useVisualPlayback'
import type { ChatMessage } from '../components/ChatThread'
import { ChatApp, chatScript } from '../components/ChatApp'

/*
  Beat 4 visual: the team thread in a chat app, full screen. Every message is Kyle's approved wording. Played like a
  real chat (typing, sending, reactions); pacing in `PACE` in ChatApp.tsx, the rest here (seconds).
*/
export const TIMING = {
  start: 0.7, // first event, after the frame settles
  settle: 1.2, // after the last event, before the visual counts as finished
}

// exported: "Bringing it to the team" shows the end of this thread as its bookend
export const TEAM_THREAD: ChatMessage[] = [
  {
    author: 'Kyle Blackman',
    time: '10:42 AM',
    text: 'Noticed something over these past few customer sessions. Seems like almost everyone we spoke to had an Attribution dashboard that was only half set up. Am I crazy?',
    reactions: [{ emoji: '👀', count: 2 }],
  },
  { author: 'PM', time: '10:44 AM', text: "You're not crazy. Setup has been a known pain point. Even our CEO has called it out." },
  { author: 'Eng', time: '10:45 AM', text: 'Yeah, not surprised honestly. There are a bunch of things that have to be configured before that page shows anything useful.', reactions: [{ emoji: '👍', count: 1 }] },
  { author: 'Kyle Blackman', time: '10:47 AM', text: 'Got it. Are there any plans to address this in the near future?' },
  { author: 'PM', time: '10:48 AM', text: 'Not right now.' },
]
export const ME = 'Kyle Blackman'
const TOTAL = chatScript(TEAM_THREAD, ME, TIMING.start).end + TIMING.settle
// Kyle's real photo (his OK, 2026-12-11); teammates never set one
export const PEOPLE: Record<string, { photo?: string; color?: string }> = {
  'Kyle Blackman': { photo: `${import.meta.env.BASE_URL}assets/people/kyle.jpg` },
  PM: { color: 'var(--color-fp-s5)' },
  Eng: { color: 'var(--color-fp-teal)' },
  'Front-end Eng': { color: 'var(--color-fp-s3)' },
  'Eng Lead': { color: 'var(--color-fp-s1)' },
  'Back-end Eng': { color: 'var(--color-fp-new-ink)' },
}

export function TeamChat(props: VisualProps) {
  const mode = useVisualPlayback(props, props.reducedMotion ? 0.6 : TOTAL)
  return (
    <div className="absolute inset-0 flex items-center justify-center px-[var(--gutter)] pb-[clamp(72px,11vh,120px)] pt-[clamp(56px,8vh,96px)]">
      <ChatApp
        className="w-[min(100%,1180px)] text-[clamp(14px,calc(var(--u)*1.35),24px)]"
        workspace="Freshpaint"
        channel="team-indigo"
        channels={['general', 'design*', 'eng-releases', 'team-indigo', 'random']}
        dms={['PM', 'Eng']}
        me={ME}
        people={PEOPLE}
        divider="After the research sessions"
        messages={TEAM_THREAD}
        mode={props.reducedMotion && mode !== 'empty' ? 'done' : mode}
        start={TIMING.start}
      />
    </div>
  )
}

/*
  "Bringing it to the team": the same channel later (a bookend to Checking the hunch, Kyle 2026-12-11: same chat
  app). The last two messages from before show dimmed at the top, then a "Later" divider, then the new thread plays.
  Every message is Kyle's approved wording. No timestamps were given for this thread, so the old ones drop theirs.
*/
export const FOLLOW_UP: ChatMessage[] = [
  {
    author: 'Kyle Blackman',
    text: (
      <>
        <b className="font-bold text-fg">UPDATE:</b> Okay, I've finished the prototype for the Onboarding Flow. Instead of spilling out the details here and sharing a link, I think it would be more productive to go through it together on Zoom.
      </>
    ),
    reactions: [
      { emoji: '🎉', count: 3 },
      { emoji: '👀', count: 2 },
    ],
  },
  { author: 'Front-end Eng', text: 'Ooo! Exciting!' },
  { author: 'PM', text: "Sounds good! I'll put something on our calendars." },
  { author: 'Eng Lead', text: 'Add me to the invite please.' },
  { author: 'Back-end Eng', text: 'Same!' },
]
const EARLIER = TEAM_THREAD.slice(-2).map(({ time: _time, ...m }) => m)
const FOLLOW_TOTAL = chatScript(FOLLOW_UP, ME, TIMING.start + 0.8).end + TIMING.settle

export function TeamFollowUp(props: VisualProps) {
  const mode = useVisualPlayback(props, props.reducedMotion ? 0.6 : FOLLOW_TOTAL)
  return (
    <div className="absolute inset-0 flex items-center justify-center px-[var(--gutter)] pb-[clamp(72px,11vh,120px)] pt-[clamp(56px,8vh,96px)]">
      <ChatApp
        className="w-[min(100%,1180px)] text-[clamp(14px,calc(var(--u)*1.35),24px)]"
        workspace="Freshpaint"
        channel="team-indigo"
        channels={['general', 'design', 'eng-releases', 'team-indigo', 'random']}
        dms={['PM', 'Eng Lead']}
        me={ME}
        people={PEOPLE}
        earlier={EARLIER}
        divider="Later"
        messages={FOLLOW_UP}
        mode={props.reducedMotion && mode !== 'empty' ? 'done' : mode}
        start={TIMING.start + 0.8}
      />
    </div>
  )
}
