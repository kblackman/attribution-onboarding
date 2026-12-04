import type { Beat, Step } from './types'

/*
  Deep links: the URL hash names the current beat by slug, e.g. #hunch, plus the press within that beat
  when past its first one, e.g. #checking/3. A section's name alone opens its card (#diagnosis is
  #section-diagnosis). The hero has no hash. The hash is kept current with replaceState, so stepping
  through doesn't fill the browser's history; Back still leaves the page.
*/

/** The step a hash points to, or undefined when it names nothing (unknown slugs fall back to the start). */
export function stepFromHash(hash: string, beats: Beat[], steps: Step[]): number | undefined {
  const raw = decodeURIComponent(hash.replace(/^#/, '')).trim().toLowerCase()
  if (!raw) return undefined
  const [slug, offset] = raw.split('/')
  let b = beats.findIndex((x) => x.slug === slug)
  if (b < 0) b = beats.findIndex((x) => x.slug === `section-${slug}`)
  if (b < 0) return undefined
  const first = steps.findIndex((s) => s.beat === b)
  const last = steps.findLastIndex((s) => s.beat === b)
  const n = Number.parseInt(offset ?? '', 10)
  return Number.isFinite(n) && n > 0 ? Math.min(last, first + n) : first
}

export function hashForStep(index: number, beats: Beat[], steps: Step[]): string {
  if (index <= 0) return ''
  const b = steps[index].beat
  const offset = index - steps.findIndex((s) => s.beat === b)
  return `#${beats[b].slug}${offset > 0 ? `/${offset}` : ''}`
}

/** Writes the hash without adding a history entry. */
export function writeHash(hash: string) {
  if (location.hash === hash || (!hash && !location.hash)) return
  history.replaceState(history.state, '', hash || location.pathname + location.search)
}
