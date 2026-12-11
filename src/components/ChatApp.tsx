import { Children, isValidElement, useEffect, useMemo, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import type { PlaybackMode } from '../engine/useVisualPlayback'
import type { ChatMessage } from './ChatThread'

/*
  A team chat app, played like a real one (Kyle 2026-12-11: the bare thread read as generated). Around the thread:
  a channel sidebar, a channel header and a message box. Teammates show "<name> is typing…" before a reply; the
  author's own messages type into the message box and send. Messages appear at once, as chat does (no fade).
  Reactions land a moment after their message. Generic look, not any real product's.
  The timeline is built from the messages (`chatScript`), so its length follows the wording. Tune `PACE`.
*/
export const PACE = {
  ownCps: 55, // the author's typing speed, characters per second
  typingMin: 1.1, // a teammate's typing indicator, seconds: min, per character, max
  typingPerChar: 0.016,
  typingMax: 2.6,
  sendBeat: 0.35, // the author's finished message sits in the box this long before it sends
  readPerChar: 0.012, // pause after a message before the next person starts, scaled by its length
  readMin: 0.9,
  reactAfter: 0.9, // first reaction after its message; each extra count follows by reactStep
  reactStep: 0.7,
}

export interface ChatPerson {
  /** Shown instead of initials (a photo). */
  photo?: string
  /** Fill for an initials avatar, as a CSS color (use a token). */
  color?: string
}

interface ChatAppProps {
  channel: string
  messages: ChatMessage[]
  /** The person whose messages type into the message box (the author's point of view). */
  me: string
  people?: Record<string, ChatPerson>
  /** Sidebar channels, in order; `channel` is marked current. Names ending in * show as unread. */
  channels?: string[]
  /** Sidebar direct messages. */
  dms?: string[]
  workspace?: string
  divider?: string
  /** Earlier messages, shown dimmed above the divider from the start (a callback to an earlier thread). */
  earlier?: ChatMessage[]
  mode: PlaybackMode
  /** Seconds before the first event once playing. */
  start?: number
  className?: string
}

type Event =
  | { kind: 'typing'; who: string; from: number; to: number } // indicator, or the box filling when who === me
  | { kind: 'show'; index: number; at: number }
  | { kind: 'react'; index: number; emoji: string; count: number; at: number }

/** A message's plain text (rich messages too), for typing it into the box. */
const textOf = (n: ReactNode): string => {
  if (typeof n === 'string' || typeof n === 'number') return String(n)
  if (Array.isArray(n)) return n.map(textOf).join('')
  if (isValidElement<{ children?: ReactNode }>(n)) return Children.toArray(n.props.children).map(textOf).join('')
  return ''
}

/** The timeline: when each message is typed, appears, and collects its reactions. Returns events and the end time. */
export function chatScript(messages: ChatMessage[], me: string, start = 0.7) {
  const events: Event[] = []
  let t = start
  messages.forEach((m, index) => {
    const len = textOf(m.text).length || 40
    const typing = m.author === me ? len / PACE.ownCps : Math.min(PACE.typingMax, Math.max(PACE.typingMin, len * PACE.typingPerChar))
    events.push({ kind: 'typing', who: m.author, from: t, to: t + typing })
    const at = t + typing + (m.author === me ? PACE.sendBeat : 0)
    events.push({ kind: 'show', index, at })
    m.reactions?.forEach((r) => {
      for (let c = 1; c <= r.count; c++) events.push({ kind: 'react', index, emoji: r.emoji, count: c, at: at + PACE.reactAfter + (c - 1) * PACE.reactStep })
    })
    t = at + Math.max(PACE.readMin, len * PACE.readPerChar)
  })
  const last = Math.max(t, ...events.map((e) => ('at' in e ? e.at : e.to)))
  return { events, end: last }
}

/** "Kyle Blackman" becomes "KB"; a single word keeps its first two letters ("PM", "En"). */
const initials = (author: string) => {
  const words = author.trim().split(/\s+/)
  return words.length > 1 ? (words[0][0] + words[words.length - 1][0]).toUpperCase() : author.slice(0, 2)
}

/** Seconds since play started: -1 before, Infinity when finished or stepped back into. */
function useClock(mode: PlaybackMode) {
  const [now, setNow] = useState(mode === 'done' ? Infinity : -1)
  useEffect(() => {
    if (mode === 'done') { setNow(Infinity); return }
    if (mode === 'empty') { setNow(-1); return }
    const t0 = performance.now()
    let raf = 0
    const tick = () => { setNow((performance.now() - t0) / 1000); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [mode])
  return now
}

export function ChatApp({ channel, messages, me, people = {}, channels = [], dms = [], workspace, divider, earlier, mode, start = 0.7, className = '' }: ChatAppProps) {
  const { events } = useMemo(() => chatScript(messages, me, start), [messages, me, start])
  const now = useClock(mode)

  const shown = new Set(events.filter((e) => e.kind === 'show' && e.at <= now).map((e) => (e as { index: number }).index))
  const reactions = new Map<string, number>()
  events.forEach((e) => { if (e.kind === 'react' && e.at <= now) reactions.set(`${e.index}|${e.emoji}`, e.count) })
  const typing = events.find((e): e is Extract<Event, { kind: 'typing' }> => e.kind === 'typing' && e.from <= now && now < e.to)
  // the author's own message fills the box while typing, and sits there for the send beat
  const ownIndex = events.findIndex((e) => e.kind === 'typing' && e.who === me && e.from <= now && now < (events[events.indexOf(e) + 1] as { at: number }).at)
  const ownEvent = ownIndex >= 0 ? (events[ownIndex] as Extract<Event, { kind: 'typing' }>) : null
  const ownText = ownEvent ? textOf(messages[(events[ownIndex + 1] as { index: number }).index].text) : ''
  const draft = ownEvent ? ownText.slice(0, Math.round(Math.min(1, (now - ownEvent.from) / (ownEvent.to - ownEvent.from)) * ownText.length)) : ''
  const otherTyping = typing && typing.who !== me ? typing.who : null

  const avatar = (who: string, size = '2.2em') => {
    const p = people[who] ?? {}
    return p.photo ? (
      <img src={p.photo} alt="" className="block shrink-0 rounded-[0.5em] object-cover object-center" style={{ width: size, height: size }} />
    ) : (
      <span className="grid shrink-0 place-items-center rounded-[0.5em] font-bold leading-none text-white" style={{ width: size, height: size, background: p.color ?? 'rgb(255 255 255 / 0.1)' }}>
        <span style={{ fontSize: `calc(${size} * 0.36)` }}>{initials(who)}</span>
      </span>
    )
  }

  return (
    <figure className={`chat-app m-0 ${className}`} aria-label={`Team chat, #${channel}`}>
      {/* sidebar: workspace, channels, direct messages (hidden on phones) */}
      <div className="chat-app-side" aria-hidden="true">
        {workspace && (
          <div className="flex items-center gap-[0.4em] px-[1em] pb-[0.9em] pt-[1em] font-bold text-fg">
            {workspace}
            <svg viewBox="0 0 12 12" className="h-[0.65em] w-[0.65em] text-fg-soft" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
          </div>
        )}
        <p className="chat-app-group">Channels</p>
        {channels.map((c) => {
          const unread = c.endsWith('*')
          const name = c.replace(/\*$/, '')
          return (
            <div key={name} className={`chat-app-row ${name === channel ? 'is-current' : ''} ${unread ? 'is-unread' : ''}`}>
              <span className="text-fg-soft">#</span> {name}
            </div>
          )
        })}
        {dms.length > 0 && <p className="chat-app-group mt-[0.9em]">Direct messages</p>}
        {dms.map((d) => (
          <div key={d} className="chat-app-row">
            <span className="relative">
              {avatar(d, '1.25em')}
              <span className="absolute -bottom-[0.15em] -right-[0.15em] h-[0.5em] w-[0.5em] rounded-full border-[0.12em] border-[#0f111a] bg-shipped" />
            </span>
            {d}
          </div>
        ))}
      </div>

      <div className="chat-app-main">
        <div className="flex items-center justify-between border-b border-hairline px-[1.1em] py-[0.75em]">
          <span className="font-bold text-fg">
            <span className="mr-[0.15em] text-fg-soft" aria-hidden="true">#</span>
            {channel}
          </span>
          <span className="flex" aria-hidden="true">
            {Object.keys(people).map((who, i) => (
              <span key={who} className="rounded-[0.55em] border-[0.12em] border-[#14161f]" style={{ marginLeft: i ? '-0.45em' : 0 }}>{avatar(who, '1.45em')}</span>
            ))}
          </span>
        </div>

        {/* messages sit at the bottom and push older ones up, as chat does */}
        <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden">
          {earlier && (
            <ol className="m-0 flex list-none flex-col gap-[0.9em] px-[1.1em] pt-[1em]" aria-label={`Earlier in #${channel}`}>
              {earlier.map((m, i) => (
                <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-[0.75em]">
                  {/* dimmed by dropping text to fg-soft, not opacity, so it keeps AA */}
                  <span className="row-span-3 opacity-50" aria-hidden="true">{avatar(m.author)}</span>
                  <span className="flex items-baseline gap-[0.6em]">
                    <b className="font-bold text-fg-soft">{m.author}</b>
                    {m.time && <span className="text-[0.82em] text-fg-soft">{m.time}</span>}
                  </span>
                  <span className="text-fg-soft">{m.text}</span>
                </li>
              ))}
            </ol>
          )}
          {divider && (
            <div className="flex items-center gap-[0.8em] px-[1.1em] pt-[0.9em] text-[0.8em] text-fg-soft">
              <span className="h-px flex-1 bg-hairline" aria-hidden="true" />
              <span>{divider}</span>
              <span className="h-px flex-1 bg-hairline" aria-hidden="true" />
            </div>
          )}
          <ol className="m-0 flex list-none flex-col gap-[0.9em] p-[1.1em] pb-[0.6em]" aria-label={`Messages in #${channel}`}>
            {messages.map((m, i) => (
              <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-[0.75em]" style={{ display: shown.has(i) ? undefined : 'none' }}>
                <span className="row-span-3" aria-hidden="true">{avatar(m.author)}</span>
                <span className="flex items-baseline gap-[0.6em]">
                  <b className="font-bold text-fg">{m.author}</b>
                  {m.time && <span className="text-[0.82em] text-fg-soft">{m.time}</span>}
                </span>
                <span className="text-fg-muted">{m.text}</span>
                {m.reactions && (
                  <span className="mt-[0.3em] flex min-h-[1.5em] gap-[0.4em]">
                    {m.reactions.map((r) => {
                      const count = reactions.get(`${i}|${r.emoji}`) ?? 0
                      return count > 0 ? (
                        <motion.span
                          key={r.emoji}
                          className="rounded-full border border-hairline-strong bg-white/[0.04] px-[0.55em] py-[0.1em] text-[0.82em] text-fg-muted"
                          initial={now === Infinity ? false : { scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                        >
                          <span aria-hidden="true">{r.emoji}</span> {count}
                        </motion.span>
                      ) : null
                    })}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>

        {/* the message box: the author's own messages type here, then send */}
        <div className="px-[1.1em] pb-[0.35em]" aria-hidden="true">
          <div className="flex items-center gap-[0.7em] rounded-[0.6em] border border-hairline-strong px-[0.8em] py-[0.6em]">
            <svg viewBox="0 0 16 16" className="h-[0.95em] w-[0.95em] shrink-0 text-fg-soft" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 3v10M3 8h10" /></svg>
            <span className="min-w-0 flex-1 truncate">
              {draft ? (
                <span className="text-fg">{draft}<span className="chat-app-caret" /></span>
              ) : (
                <span className="text-fg-soft">Message #{channel}</span>
              )}
            </span>
            <svg viewBox="0 0 16 16" className={`h-[0.95em] w-[0.95em] shrink-0 ${draft ? 'text-fg' : 'text-fg-soft'}`} fill="currentColor"><path d="M2 13.5 14.5 8 2 2.5l.02 4.3L10 8l-7.98 1.2z" /></svg>
          </div>
          <div className="flex h-[1.6em] items-center gap-[0.4em] px-[0.2em] text-[0.72em] text-fg-soft">
            {otherTyping && (
              <>
                <span className="chat-app-dots"><i /><i /><i /></span>
                <span><b className="font-semibold text-fg-muted">{otherTyping}</b> is typing…</span>
              </>
            )}
          </div>
        </div>
      </div>
    </figure>
  )
}
