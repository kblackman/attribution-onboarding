import { useCallback, useEffect, useMemo, useState } from 'react'
import { TweaksPanel } from '../components/TweaksPanel'
import {
  ASSETS,
  FONTS,
  FlowInteractiveContext,
  FlowScreen,
  asset,
  type FlowData,
  type FlowInteractive,
  type FlowUI,
  type Platform,
  type TrackedEvent,
} from '../visuals/onboarding-screens'

/*
  A clickable version of the new Attribution setup flow (prototype.html), built on the walkthrough's own screens
  (onboarding-screens.tsx), so the two can't drift. Every step works by hand: create events in the drawer (real
  fields), define each as mid or low funnel (the No Low Funnel error and its rule), connect or skip ad sources,
  turn AI on or off, then the waiting room. The tweaks panel stands in for the 24 hours of data processing:
  switch Data to Processed to land on the dashboard, which reflects what was set up. Resume setup goes back to
  the ad sources step. Restart clears everything. Nothing is saved between visits.
*/

/** Below this window width the product scales down instead of squeezing its layout. */
const MIN_W = 1280

const START: FlowUI = {
  screen: 'setup', phase: 1, drawer: false, name: '', selector: '', focus: null, events: 0, funnel: 'none',
  error: false, later: false, rule: false, ai: false, note: false, aiCollapsed: false, scroll: false, cursor: false,
}

type Data = 'waiting' | 'processed'

/** A name not already in the list (the list keys rows by name). */
function unique(name: string, events: TrackedEvent[]) {
  const taken = new Set(events.map((e) => e.name))
  if (!taken.has(name)) return name
  let n = 2
  while (taken.has(`${name} (${n})`)) n++
  return `${name} (${n})`
}

export function SetupPrototype() {
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('reduced-motion'), [])
  const [ui, setUI] = useState<FlowUI>(START)
  const [events, setEvents] = useState<TrackedEvent[]>([])
  const [connected, setConnected] = useState<Platform[]>([])
  const [dataState, setDataState] = useState<Data>('waiting')
  const [hover, setHover] = useState<string | null>(null)
  const set = useCallback((p: Partial<FlowUI>) => setUI((u) => ({ ...u, ...p })), [])

  useEffect(() => {
    for (const f of FONTS) document.fonts?.load(f).catch(() => {})
    for (const name of ASSETS) new Image().src = asset(name)
  }, [])

  const restart = () => {
    setUI(START)
    setEvents([])
    setConnected([])
    setDataState('waiting')
  }

  // the waiting room until data is processed, then the dashboard
  const done = (processed = dataState === 'processed') => set({ screen: processed ? 'dashboard' : 'waiting', drawer: false })
  const switchData = (id: string) => {
    const d = id as Data
    setDataState(d)
    if (ui.screen !== 'setup') done(d === 'processed')
  }

  // closing the drawer hands focus back to Create Event / Add another, so keyboard users keep their place
  const closeDrawer = (p: Partial<FlowUI> = {}) => {
    set({ drawer: false, focus: null, ...p })
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-t="create"][role="button"]')?.focus({ preventScroll: true }))
  }

  const save = () => {
    const name = ui.name.trim()
    const selector = ui.selector.trim()
    if (!name) return set({ focus: 'name' })
    if (!selector) return set({ focus: 'selector' })
    const next = [...events, { name: unique(name, events), selector }]
    setEvents(next)
    closeDrawer({ name: '', selector: '', events: next.length })
  }

  const act = (t: string) => {
    const [kind, arg] = t.split(':')
    switch (kind) {
      case 'create':
        return set({ drawer: true, name: '', selector: '', focus: 'name' })
      case 'close':
      case 'cancel':
        return closeDrawer()
      case 'save':
        return save()
      case 'name':
      case 'selector':
        return set({ focus: kind })
      case 'trash': {
        const next = events.filter((_, i) => i !== Number(arg))
        setEvents(next)
        return set({ events: next.length })
      }
      case 'mid':
      case 'low': {
        const i = Number(arg ?? 0)
        return setEvents((list) => list.map((e, j) => (j === i ? { ...e, funnel: kind } : e)))
      }
      case 'connect':
        return setConnected((c) => (c.includes(arg as Platform) ? c : [...c, arg as Platform]))
      case 'toggle':
        return set({ ai: !ui.ai })
      case 'back':
        return ui.phase > 1 && set({ phase: (ui.phase - 1) as FlowUI['phase'] })
      case 'skip':
        return set({ phase: 4 })
      case 'continue':
        if (ui.phase === 1 && events.length) return set({ phase: 2 })
        if (ui.phase === 2 && events.some((e) => e.funnel === 'low')) return set({ phase: 3 })
        if (ui.phase === 3) return set({ phase: 4 })
        if (ui.phase === 4) return done()
        return
      case 'hide':
        return set({ aiCollapsed: !ui.aiCollapsed })
      case 'resume':
        return set({ screen: 'setup', phase: 3 })
      case 'manage':
        return set({ screen: 'setup', phase: 2 })
      case 'home':
        // Attribution itself: the setup guide until it's finished, then the waiting room or the dashboard
        return ui.screen === 'setup' ? set({ drawer: false }) : done()
      case 'soon':
        return setToast((t) => ({ text: `Not in this prototype: ${arg}`, n: (t?.n ?? 0) + 1 }))
    }
  }

  const fields: FlowInteractive = {
    type: (field, value) => set({ [field]: value }),
    focus: (field) => set({ focus: field }),
    submit: (field) => (field === 'name' ? set({ focus: 'selector' }) : save()),
  }

  // Escape closes the drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && ui.drawer) closeDrawer()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // clicks and hovers are read from each target's data-t, so the screens stay shared with the walkthrough
  const targetOf = (el: EventTarget | null) => {
    const t = (el as HTMLElement | null)?.closest?.<HTMLElement>('[data-t]')
    return t && t.getAttribute('aria-disabled') !== 'true' && !t.closest('[inert]') ? t : null
  }

  // the product fills the window at its own size; narrower than MIN_W it scales down (still filling the window)
  const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const onResize = () => setWin({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const scale = Math.min(1, win.w / MIN_W)

  // a short note for controls outside this prototype (other pages, notifications, export)
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null)
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2400)
    return () => window.clearTimeout(t)
  }, [toast])

  const data: FlowData = { events, connected }

  return (
    <main className="proto relative h-full overflow-hidden bg-fp-bg">
      <h1 className="sr-only">Attribution setup flow, prototype</h1>
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: win.w / scale, height: win.h / scale, transform: scale < 1 ? `scale(${scale})` : undefined }}
        onClick={(e) => {
          const t = targetOf(e.target)
          if (t) act(t.dataset.t!)
        }}
        onKeyDown={(e) => {
          const t = targetOf(e.target)
          if (t && t === e.target && t.getAttribute('role') === 'button' && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            act(t.dataset.t!)
          }
        }}
        onPointerOver={(e) => setHover(targetOf(e.target)?.dataset.t ?? null)}
        onPointerLeave={() => setHover(null)}
      >
        <FlowInteractiveContext.Provider value={fields}>
          <FlowScreen ui={ui} hover={hover} reduced={reduced} data={data} fill />
        </FlowInteractiveContext.Provider>
      </div>

      {/* the tweaks panel floats over the bottom of the sidebar; its units come from this box (1cqw = 11.5px) */}
      <div className="pointer-events-none fixed bottom-0 left-0 z-40 h-0 origin-bottom-left" style={{ width: 1150, containerType: 'inline-size', transform: scale < 1 ? `scale(${Math.max(scale, 0.6)})` : undefined }}>
        <TweaksPanel
          className="pointer-events-auto absolute bottom-[16px] left-[16px] w-[208px]"
          label="Data"
          options={[
            { id: 'waiting', label: 'Waiting' },
            { id: 'processed', label: 'Processed' },
          ]}
          value={dataState}
          onChange={switchData}
          reducedMotion={reduced}
        >
          <button type="button" onClick={restart} className="mt-[0.7em] w-full cursor-pointer rounded-[0.55em] border border-hairline-strong bg-transparent px-[0.9em] py-[0.45em] font-[inherit] text-[0.9em] font-semibold text-fg-muted hover:text-fg">
            Restart
          </button>
        </TweaksPanel>
      </div>

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[24px] z-50 flex justify-center">
        {toast && (
          <span key={toast.n} className="proto-toast rounded-[8px] bg-fp-nav px-[16px] py-[10px] font-fp text-[13px] font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]">
            {toast.text}
          </span>
        )}
      </div>
    </main>
  )
}
