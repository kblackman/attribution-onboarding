import type { Beat } from '../engine/types'
import { Statement } from '../components/Statement'
import { SpotlightLine } from '../components/SpotlightLine'

const beat: Beat = {
  slug: 'problem',
  title: 'The problem',
  variant: 'statement',
  card: (
    <Statement
      headline={<>The <span className="text-accent">problem</span></>}
      body={
        <>
          <p>
            Freshpaint&rsquo;s healthcare marketing analytics platform was powerful, but setting it up was anything but self-explanatory. Setup flows were confusing and offered almost no guidance. Getting it right meant digging through dense docs or booking a call with Customer Success or an account manager.
          </p>
        </>
      }
    />
  ),
  // lands on the next press: the card pushes back and this takes the screen. Then straight to 01 Discovery
  // (the three-paths visual was removed, per Kyle; SetupPaths.tsx is kept unregistered)
  cardOverlay: (
    <SpotlightLine>
      <span>Everyone knew it was an issue. </span>
      <span><em>Nobody prioritized fixing it.</em></span>
    </SpotlightLine>
  ),
}

export default beat
