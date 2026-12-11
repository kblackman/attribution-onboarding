import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

interface StatementProps {
  /** Pass a fragment with the key word(s) in <span className="text-accent"> for the two-tone headline (Kyle, 2026-11-06). */
  headline: ReactNode
  /** One paragraph as a string, or several <p> elements. */
  body: ReactNode
  /** Text-heavy beats: a wider measure (the full 54ch column instead of 46ch). Pair with the beat's cardDense. */
  wide?: boolean
  /** Center the headline and body (default left, the Story tier). */
  align?: 'left' | 'center'
  /** The larger display headline, for a story's payoff ("One problem, not six" echoing the title). */
  display?: boolean
}

/**
 * Story tier content: every narrative beat uses this, so headlines, body size, measure, and spacing match
 * from beat to beat. The beat's punchline doesn't live here: give it the Moments treatment as a
 * cardOverlay with SpotlightLine. (Present mode and its short versions were removed 2026-12-11: one version per deck.)
 */
export function Statement({ headline, body, wide = false, align = 'left', display = false }: StatementProps) {
  const center = align === 'center'
  return (
    <div className={`mx-auto flex w-full max-w-[54ch] flex-col text-statement ${center ? 'items-center text-center' : ''}`}>
      <Reveal as="h2" className={`m-0 font-extrabold ${display ? 'text-display' : 'text-story'}`}>
        {headline}
      </Reveal>
      <Reveal
        order={1}
        className={`mt-[clamp(18px,calc(var(--u)*2.6),46px)] flex flex-col gap-[0.65em] text-statement text-fg-muted text-pretty sm:gap-[0.8em] [&_p]:m-0 ${wide ? '' : 'max-w-[46ch]'}`}
      >
        {typeof body === 'string' ? <p>{body}</p> : body}
      </Reveal>
    </div>
  )
}
