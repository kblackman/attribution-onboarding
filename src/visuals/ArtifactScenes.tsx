import type { VisualProps } from '../engine/types'
import { useVisualPlayback } from '../engine/useVisualPlayback'
import { RequiredOptional } from '../components/RequiredOptional'
import { StepStatusList } from '../components/StepStatusList'

/*
  Artifacts that used to sit beside text on a deck card, now each on their own press (Kyle 2026-12-11: no card
  frame, as in Polaris and Tiled). Larger, centered, and their parts land one after another (`.scene-rise`).
*/

function Scene({ props, seconds, children }: { props: VisualProps; seconds: number; children: (mode: string) => React.ReactNode }) {
  const mode = useVisualPlayback(props, props.reducedMotion ? 0.4 : seconds)
  return (
    <div className="absolute inset-0 flex items-center justify-center px-[var(--gutter)] pb-[clamp(72px,11vh,120px)] pt-[clamp(56px,8vh,96px)]">
      <div className="w-[min(100%,980px)] origin-center min-[721px]:scale-[1.25]" data-mode={mode} data-reduced={props.reducedMotion || undefined}>
        {children(mode)}
      </div>
    </div>
  )
}

/** "One problem, not six": what's required and what's optional. Required lands first. */
export function SplitScene(props: VisualProps) {
  return (
    <Scene props={props} seconds={1.6}>
      {() => <RequiredOptional className="scene-rise" required={['Event Creation', 'Event Definition']} optional={['Connect ad sources', 'Enable AI']} />}
    </Scene>
  )
}

/** "What the code told me": how each step that used to leave Attribution was handled in v1, one row at a time. */
export function StatusScene(props: VisualProps) {
  return (
    <Scene props={props} seconds={2}>
      {() => (
        <StepStatusList
          className="scene-rise mx-auto max-w-[760px]"
          label="How each step that used to leave Attribution was handled in v1"
          items={[
            { step: 'Event Creation', outcome: 'Moved into the flow', state: 'done' },
            { step: 'Enable AI', outcome: 'Moved into the flow', state: 'done' },
            { step: 'Connect ad sources', outcome: 'Auto-redirect back (full move planned later)', state: 'partial' },
          ]}
        />
      )}
    </Scene>
  )
}
