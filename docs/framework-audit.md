# Framework audit: attribution vs Polaris and Tiled Onboarding (2026-12-11)

Kyle asked to bring the deck's upgraded visual language (rules, motions, interactions, visual treatments) from
Polaris (`~/Developer/polaris-hero`) and Tiled Onboarding (`~/Developer/tiled-onboarding`) into this deck.
Read-only comparison of code and notes; nothing changed. Kyle approves or cuts each item before any work starts.

Attribution came first, so a lot of the newer decks was ported *from* it: tokens (identical), the
sunrise section cards, the section index, the zoom-through-depth statements, the spotlight Moment, the Begin pill,
the site header, the first-run coach, the linger nudge on Next, the end actions. Those already match. The gaps are
what the newer decks added or decided after attribution was built.

## A. Interaction rules (small, clear)
1. **Arrow keys only, no swipes.** Kyle 2026-12-04 for every keyboard deck. Attribution still takes horizontal
   swipes (`App.tsx` onTouchStart/End), and the coach explains swiping on touch screens (`KeyCoach.tsx`).
   Newer decks: no swipe, and the coach never shows on touch screens.
2. **Frosted controls.** Back / Next and the progress label have a translucent fill with a background blur
   (Polaris 2026-11-22), so they stay readable over visuals. Attribution's pills are see-through outlines.
3. **Selectable text.** On-screen text can be click-dragged (Polaris guideline). Worth a check that nothing in
   attribution blocks it (the engine has no click-to-advance, which matches).

## B. Hero (just built, small follow-ups)
4. **Scrim and blur run diagonally** (attribution's hero does blur: four stacked blurs, strongest behind the text;
   only the direction differs), bottom left clearing toward the top right (Tiled's "left hero, revised"),
   not straight left to right as attribution's does now.
5. **Graceful arrival:** in Tiled the scrim eases in over 1.6s and the blur over 2s, and the text waits 900ms
   for them (attribution: 1.2s and 450ms).

## C. Beat structure (the big ones)
6. **No deck-card frame.** Polaris and Tiled have no Evidence card at all: every beat is a frameless statement,
   a scene (full screen, no on-screen copy, one press per shot) or a statement with a visual on the next press.
   Attribution has four card beats: One problem, not six; What the code told me; Designing for real numbers;
   Bringing it to the team. Each would become a statement plus its artifact as its own press, or a scene.
7. **Immersive data screens** (Polaris guideline, Kyle 2026-11-25; Tiled's Waffle and StatRow): the number and its
   line on one side, its picture (a dot or square grid) filling the rest; numbers count as they land. No lone stat,
   no stat row tacked under text. Candidates here: the Snowflake table (Median 4, 23% have 10+, max 55), "9 possible
   empty states reduced to 3" under The result, the ride-along counters' end state, "roughly 20 of our 200+" accounts.
8. **Section openers move before copy (approved 2026-12-11, like Polaris)** (Polaris, Kyle 2026-11-27, for subsections): after a title card, an
   animation plays on its own, then the statement comes up over the dimmed visual. Attribution's section cards go
   straight to a statement (only 04 Solution opens on its visual). Kyle's call whether this applies to sections here.

## D. Visual treatments
9. **Caption reveal (approved 2026-12-11):** caption lines rise out of an invisible mask, no fade (Polaris: "the house reveal for text").
   Attribution reveals everything with the deck's rise-and-fade.
10. **Anton slap: not needed here.** Kyle's rule (2026-12-11): the slap is a sassy intro to a sub-section whose
    content is a little comical, calling attention to it (Polaris: in the weeds on what was wrong with the old system,
    it introduces the goofy workarounds everyone used). The Hunter S. Thompson quote in Tiled is an exception for now,
    not the rule. "Everyone knew it was an issue..." is not a fit. No attribution sub-section has that comic turn, so
    no slap unless Kyle sees one.
11. **The `.cine` cinematic pattern** (title card, scripted editor scene, caption slab, stamp; `src/cinema`) is
    the newer decks' reusable scene format. Attribution's scripted visuals (ride-along, walkthrough, montage)
    predate it and work; porting them isn't needed unless a beat is reworked.

## E. Copy rules to check against (Kyle writes, Claude only flags)
12. **Headings lead with the problem in plain words** (Kyle 2026-12-11: OK as a guideline, but check with him before rewriting any headline; "How it all started" works fine), readable at a glance (Polaris guideline). Most attribution
    headlines are short labels ("The result", "Checking my work"). Flag only; Kyle's call.
13. **Ledger rule** (Polaris): every problem raised gets a resolution on screen. Worth one pass: e.g. Beat 4's "nobody
    prioritized it" and the six empty states both resolve; check the AI and ad-source threads do.

## F. Attribution-only features the newer decks don't have (keep or drop?)
14. **Present mode goes away** (Kyle 2026-12-11). It existed because some slides felt too wordy. Instead, trim the
    copy so it reads like Kyle talking, then remove present mode (T, `tldr`, `Tldr`, `PresentSwap`, `Bullets`).
    Claude drafts the trims beat by beat; Kyle approves every word.
    **One version** (Kyle 2026-12-11): two editions is too much work. Every deck is one page that works for a live
    talk and stands on its own for readers. A hastily made new case study may lean toward Kyle talking over it at
    first; that gets fixed in post. The autoplay Pause / Play pill goes (Kyle 2026-12-11): scenes play on their own
    and the arrow keys take over, as in Polaris and Tiled.
15. **Next up link** (Kyle 2026-12-11): every case study ends on a link to the very next case study in the home
    grid, read left to right, top to bottom (row 1: 1 -> 2, row 2: 3 -> 4). Kyle's grid now: 1 Diagnosing the problem
    (attribution), 2 Building Polaris, 3 The Onboarding Experiment (Tiled), 4 From Data to Decision (Recommendation
    Cards); the rebuild's `src/content/projects.ts` is updated to match. So:
    - attribution -> Building Polaris (`/tiled-design-system`)
    - Polaris -> The Onboarding Experiment (`/tiled-onboarding`); Polaris has no Next up link yet
    - Tiled -> From Data to Decision (`/recommendation-cards`); Tiled links to Polaris today, so it needs changing
    - From Data to Decision -> Diagnosing the problem (the last card wraps to card 1, whatever card 1 is)
    **Later, once the portfolio leaves Framer for the GitHub rebuild:** the links become dynamic, derived from the
    grid order, so reordering the grid through Claude updates every Next up link. (Noted in the portfolio's
    docs/DECISIONS.md.)

## Already matching (no work)
Tokens; Figtree and the type scale; two-tone headlines; story column (54ch, left-aligned, centered); zoom through
depth; spotlight Moment with the horizon line; sunrise section cards; section index (S, 1-9, arrows, Enter, Esc);
progress bar and label format; hash deep links; windowed mounting; reduced motion via `?reduced-motion`; the site
header and Framer handoffs; the first-run coach (apart from touch); the linger nudge; the hero's left layout and glyph.
