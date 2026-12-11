import { SITE } from './SiteHeader'
import { contactViaFramer, navigateViaFramer } from '../engine/frameNav'

/*
  What to do once the story ends, under the closing line (Kyle, 2026-11-04). The way back to the rest of the work,
  a way to get in touch, and Next up: the next card in the portfolio's home grid, read row by row (Kyle 2026-12-11:
  1 this case study, 2 Building Polaris, 3 The Onboarding Experiment, 4 From Data to Decision, 4 wraps to 1).
  Next up is the screen's one amber control, matching Tiled's. Once the portfolio moves to the React rebuild, derive
  it from ~/Developer/portfolio/src/content/projects.ts instead of hardcoding it here.
  Every link opens in the whole window, not inside the iframe.
*/
export const NEXT_UP = { label: 'Next up: Building Polaris', href: 'https://www.kyleblackman.com/tiled-design-system' }

export function EndActions() {
  return (
    <div className="end-actions">
      <a className="pill secondary" href={SITE.home} target="_top" onClick={navigateViaFramer}>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" width="16" height="16">
          <path d="M13 8H3M3 8L7.5 3.5M3 8L7.5 12.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        View All Work
      </a>
      <a className="pill secondary" href={SITE.contact} target="_top" onClick={contactViaFramer}>
        Get In Touch
      </a>
      <a className="pill primary" href={NEXT_UP.href} target="_top">
        {NEXT_UP.label}
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" width="16" height="16">
          <path d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </div>
  )
}
