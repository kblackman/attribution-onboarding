import type { Beat } from '../engine/types'
import { Reveal } from '../components/Reveal'
import { TagRow } from '../components/TagRow'
import { BeginRow } from '../components/BeginRow'
import { HeroGlyph, HeroTangle } from '../visuals/HeroTangle'

/*
  The tangle (Kyle, 2026-12-10): the old setup's trips play as lines through depth, then the title lands on the
  left, in the layout his other heroes share (glyph, title, intro, tags, Begin). The fanned screenshots it replaced
  are in HeroSetupFan.tsx (with HeroBackdrop), a one-line swap back.
*/
const beat: Beat = {
  slug: 'title',
  title: 'Diagnosing the problem, not the symptom',
  variant: 'hero',
  card: (
    <HeroTangle>
      <div className="relative flex max-w-[min(88vw,max(1100px,calc(var(--u-hero)*70)))] flex-col items-start">
        <HeroGlyph />
        <Reveal as="h1" className="m-0 text-hero font-extrabold">
          <span className="block min-[721px]:whitespace-nowrap">Diagnosing the problem,</span>
          <span className="block text-accent min-[721px]:whitespace-nowrap">not the symptom</span>
        </Reveal>
        <Reveal as="p" order={1} className="m-0 mt-[max(18px,calc(var(--u-hero)*2.2))] max-w-[52ch] text-[length:max(17px,calc(var(--u-hero)*1.35))] leading-[1.5] text-fg">
          How small observations made during customer calls turned into a platform-wide onboarding framework.
        </Reveal>
        <Reveal order={2} className="mt-[max(24px,calc(var(--u-hero)*3))]">
          <TagRow
            label="Skills"
            fluid
            tags={['Root Cause Analysis', 'Codebase Investigation', 'Data-Informed Design', 'Rapid Prototyping', 'Cross-Functional Collaboration']}
          />
        </Reveal>
        <Reveal order={3}>
          <BeginRow />
        </Reveal>
      </div>
    </HeroTangle>
  ),
}

export default beat
