import type { Beat } from '../engine/types'
import { STEPS, LoadPrototype } from '../visuals/LoadPrototype'

// The stress-test playthrough, on its own after the data (Kyle 2026-12-11). No card: "Then I put both to the test."
// sets it up (the System exception for a beat that opens on its visual).
const beat: Beat = {
  slug: 'stress-test',
  title: 'Putting it to the test',
  visual: {
    component: LoadPrototype,
    steps: STEPS,
    description:
      "The prototype with its tweaks panel, a small floating panel with a four-option toggle: Low, Median, High, Outlier. It opens on Low, with 1 event in the setup step's list. Then the prototype dims, the tweaks panel is circled in pink, and a handwritten note reads: Swaps real customer data loads to stress-test the UI. Then the note clears, Low holds on its own, and the loads play. Median shows 4 events in the same list. High shows 12 events in the waiting room's grid, wrapping to a new row after every 4 events; Outlier shows 55 events in the same grid, and the page scrolls to show them all.",
  },
}

export default beat
