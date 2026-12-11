import type { ReactNode } from 'react'

/*
  The house caption reveal (from Polaris, approved 2026-12-11): a short label or caption rises out of an invisible
  mask, with no fade. Use it for captions, stamps and short labels; story copy keeps the deck's own reveal.
  `instant` shows it at once (reduced motion, or a step shown finished).
*/
export function MaskRise({ show, delay = 0, instant = false, className = '', children }: { show: boolean; delay?: number; instant?: boolean; className?: string; children: ReactNode }) {
  return (
    <span className={`mask-rise ${className}`} data-show={show || undefined} data-instant={instant || undefined}>
      <span className="mask-rise-in" style={{ transitionDelay: show && !instant ? `${delay}s` : '0s' }}>
        {children}
      </span>
    </span>
  )
}
