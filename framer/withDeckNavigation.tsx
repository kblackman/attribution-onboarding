// Framer Code Overrides for the Attribution Onboarding case study page.
// The embedded deck asks this page to act for it, so the site behaves the same as every other page:
// - withDeckNavigation: "View All Work" (and the logo) navigate home through Framer, so the page transition plays.
// - withDeckContact: "Get In Touch" opens the site's contact modal.
// - withDeckDeepLinks: links to a beat. The page's address follows the deck (…/attribution-onboarding#hunch), and
//   opening such a link opens the deck on that beat. Goes on the Embed layer itself.
// Each override goes on a hidden layer that already does the job when clicked (for contact, a copy of the site
// header, since the modal is wired to the header rather than the button). Setup steps: framer/README.md.

import type { ComponentType } from "react"
import { useEffect, useRef } from "react"

// Where the deck is hosted. Messages from anywhere else are ignored.
const DECK_ORIGIN = "https://kblackman.github.io"

// Framer's tap interactions (like opening an overlay) listen for pointer events, links listen for click,
// so a full press is sent: pointer down, pointer up, then click.
function press(el: HTMLElement) {
    const opts = { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0 }
    el.dispatchEvent(new PointerEvent("pointerdown", { ...opts, buttons: 1 }))
    el.dispatchEvent(new PointerEvent("pointerup", { ...opts, buttons: 0 }))
    el.click()
}

// the innermost element reading "Get In Touch", then its nearest link or button (where Framer puts the tap)
function findContact(wrapper: HTMLElement | null): HTMLElement | null {
    if (!wrapper) return null
    const label = Array.from(wrapper.querySelectorAll<HTMLElement>("*"))
        .reverse()
        .find((el) => /^\s*get in touch\s*$/i.test(el.textContent ?? ""))
    return (label?.closest("a, button") as HTMLElement | null) ?? label ?? (wrapper.firstElementChild as HTMLElement | null)
}

// An invisible layer must never catch the mouse, or it blocks the deck underneath (a hidden header over the top
// of the page swallowed every click and hover there). A stylesheet rule, not an inline style, so Framer can't reset
// it. It covers the layer, plus Framer's positioning box around it, but only a box that holds nothing else: a
// layer placed straight on the page has the page as its parent, and the page must keep taking clicks.
// The deck's presses are sent from code, so they still arrive.
const PASS_THROUGH = `[data-deck-layer] *, :has(> [data-deck-layer]):not(:has(> :not([data-deck-layer]))) { pointer-events: none !important; }`

/** Wraps a hidden layer; when the deck sends `to`, answers it and presses that layer. */
function deckTarget(to: "home" | "contact", Component): ComponentType {
    return (props) => {
        const ref = useRef<HTMLDivElement>(null)

        useEffect(() => {
            // the layer is only for the deck to trigger: keep it and anything inside it out of the tab order
            // (the mouse passes through it: see PASS_THROUGH below)
            ref.current?.querySelectorAll("a, button, [tabindex]").forEach((el) => el.setAttribute("tabindex", "-1"))

            const onMessage = (event: MessageEvent) => {
                if (event.origin !== DECK_ORIGIN) return
                if (event.data?.type !== "bkmn:navigate" || event.data?.to !== to) return
                const wrapper = ref.current
                // home: the link itself. contact: the Get In Touch button inside the layer (the layer can be a whole
                // copy of the site header, where the modal is wired), else the layer itself
                const target = (to === "home" ? wrapper?.querySelector("a") : findContact(wrapper)) as HTMLElement | null
                if (!target) return // no ack: the deck falls back to a normal page load
                ;(event.source as Window | null)?.postMessage({ type: "bkmn:navigate-ack", to }, event.origin)
                // home keeps the plain click that's proven on the live site
                if (to === "home") target.click()
                else press(target)
            }
            window.addEventListener("message", onMessage)
            return () => window.removeEventListener("message", onMessage)
        }, [])

        return (
            <div ref={ref} aria-hidden="true" data-deck-layer="" style={{ display: "contents" }}>
                <style>{PASS_THROUGH}</style>
                <Component {...props} />
            </div>
        )
    }
}

export function withDeckNavigation(Component): ComponentType {
    return deckTarget("home", Component)
}

export function withDeckContact(Component): ComponentType {
    return deckTarget("contact", Component)
}

/*
  Deep links. The deck reports its place as a hash ("#hunch", "#checking/3", "" on the title screen), and this
  writes it into the page's own address without a history entry, so the browser's Back still leaves the page.
  When the deck loads it says it's ready, and this answers with the page's hash so the deck opens on that beat.
  Reports are ignored until that answer is sent, so the deck's title screen can't wipe the hash before it's read.
*/
export function withDeckDeepLinks(Component): ComponentType {
    return (props) => {
        useEffect(() => {
            let deck: Window | null = null
            let answered = false

            const write = (hash: string) => {
                const url = hash ? hash : window.location.pathname + window.location.search
                if (window.location.hash === hash || (!hash && !window.location.hash)) return
                window.history.replaceState(window.history.state, "", url)
            }
            const onMessage = (event: MessageEvent) => {
                if (event.origin !== DECK_ORIGIN) return
                const type = event.data?.type
                if (type === "bkmn:ready") {
                    deck = event.source as Window | null
                    deck?.postMessage({ type: "bkmn:goto", hash: window.location.hash }, event.origin)
                    answered = true
                } else if (type === "bkmn:hash" && answered && typeof event.data.hash === "string") {
                    write(event.data.hash)
                }
            }
            // someone edits the hash on this page by hand: pass it on
            const onHashChange = () => deck?.postMessage({ type: "bkmn:goto", hash: window.location.hash }, DECK_ORIGIN)

            window.addEventListener("message", onMessage)
            window.addEventListener("hashchange", onHashChange)
            // Framer pre-renders the page, so the deck may have loaded (and said ready) before this listened:
            // send it the hash now too. A deck that hasn't loaded yet will say ready and be answered then.
            const frame = Array.from(document.querySelectorAll("iframe")).find((f) => f.src.startsWith(DECK_ORIGIN))
            if (frame?.contentWindow) {
                deck = frame.contentWindow
                deck.postMessage({ type: "bkmn:goto", hash: window.location.hash }, DECK_ORIGIN)
                answered = true
            }
            return () => {
                window.removeEventListener("message", onMessage)
                window.removeEventListener("hashchange", onHashChange)
            }
        }, [])

        return <Component {...props} />
    }
}
