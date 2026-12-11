# Copy pass (2026-12-11)

Trimming every beat so it reads like Kyle talking: punchy, a touch of humor where it fits. Kyle approves every
word before it goes in; headlines change only with his OK. Present mode is removed after this pass.
Rule from Kyle: the dashboards were in various stages of setup, not "half set up" (his chat line keeps "only half
set up", his call).

| Beat | Status |
|---|---|
| The problem | **Approved** (below) |
| How it all started | **Approved** (below) |
| Checking the hunch | **Approved** (below; headline changed) |
| How widespread was it? | **Approved** (below) |
| Connecting the dots | **Approved** (below) |
| Checking my work | **Approved** (below) |
| One problem, not six | **Approved** (below; becomes frameless, split on its own press) |

## Approved copy

### Bigger than Attribution (Kyle 2026-12-11; headline unchanged)
Other parts of the app had always struggled with setup too. Now there was a framework for fixing it, and the floodgates opened. Web Analytics was the first to adopt it, and the onboarding pattern, stepped progress indicator, and waiting room quickly became the standard for any feature that needed setup.

The waiting room mattered most. Waiting on data, usually about 24 hours, was one of the biggest causes of empty states across the app. Now every area that had to wait could finally tell customers their data was on the way.

Closing spotlight: Kyle keeps his original (2026-12-11): "I went looking for the cause of Attribution's empty states. / I came back with a reliable pattern the whole team could use." Next up link (Building Polaris) goes under it.

### The result (Kyle 2026-12-11; headline unchanged; Before / After columns, After the amber moment)
Before the redesign: Customers hit six empty states while getting set up, and not one of them pointed to the next step.

After the redesign: Customers moved through one clear setup flow, a step at a time. Each step explained what it was for and got them to a complete setup with far less friction than before.

The small line "9 possible empty states reduced to 3." moves to its own press as an immersive data screen (Kyle approved): "9 -> 3" large with that line; nine screen tiles (the montage's), six fade away, three stay.

### Three goals, one solution (Kyle 2026-12-11; headline unchanged; same numbered-circle list)
Going in, I had three goals.

1 Give onboarding an owner. It didn't have one, so it never got fixed. One of Freshpaint's values is "Be the CEO": act first, ask permission later. So design took ownership of it.

2 Set customers up for success. Many were struggling to get Attribution set up. The new flow walked them through it step by step, so they could get fully set up on their own, without a call to CS.

3 Build something reusable. Our design system had no wizard or flow pattern. Now it had a solid foundation for one.

### Bringing it to the team (Kyle 2026-12-11; headline unchanged)
Becomes frameless. The #team-indigo thread gets its own press, shown in the same ChatApp as Checking the hunch (typing and all; Kyle approved), picking up after "Not right now." with the "Later" divider. Thread wording unchanged.

With the prototype done, I had more than an idea to pitch. I had something the team could see and react to. And I'd built it to sell the solution, too, not just test it.

So instead of dropping a link in Slack, I asked for a meeting. I wanted our PM, front-end and back-end engineers, and eng lead on the same call, so I could walk them through it and answer questions live.

### Designing for real numbers (Kyle 2026-12-11; headline unchanged)
Becomes frameless. The Snowflake data gets its own press as an immersive data screen (Kyle loved it): "4" large with its line, a dot grid of all 124 customers filling the rest, the 10+ group lit; the handwritten callouts move onto that screen; then the amber "Then I put both to the test."

Bringing Event Creation into the flow raised a new problem. Once customers created events, they needed a list to review and define them. So how long would that list get? Designing for the happy path wasn't going to cut it.

All of Freshpaint's data lived in Snowflake, so the answer was already in there somewhere. I asked its agent how many funnel events each customer had defined, as percentiles instead of an average, since an average hides the edge cases.

### What the code told me (Kyle 2026-12-11; headline unchanged)
Becomes frameless; the v1 status list takes its own press.

Good news. Event Creation was completely self-contained, with no dependencies on the Events page. Surfacing it in the new flow took just a few lines of code, and nothing about the Events page had to change.

The Enable AI toggle was easy to surface too, so we pulled it in. Connecting ad sources was heavier, so it stayed out of v1. Instead, I added an automatic redirect back to Attribution once customers finished connecting, so they no longer had to find their way back on their own.

Spotlight unchanged: I had all the info I needed. / Time to start building.

### Digging into the code (Kyle 2026-12-11; headline unchanged)
Front-loading setup meant pulling every required step into one guided flow. Before prototyping anything, I needed to know if that was even possible.

The big question was Event Creation. It took place in a whole different part of the app, so customers had to leave Attribution just to create an event.

If it couldn't move into the new flow, I'd have to design around it. (amber line, unchanged)

Terminal session follows, unchanged. Note: the drawer is no longer introduced here, so "What the code told me" must not lean on "the drawer".

### One problem, not six (Kyle 2026-12-11; headline unchanged, display size, "not six" amber)
Becomes frameless; the Required / Optional split (official step names) takes its own next press.

The empty states weren't six separate problems. They were all caused by the same thing: customers landed in Attribution before they had a chance to finish setting it up.

And only two setup steps were actually required, Event Creation and Event Definition. Ad sources and AI added value, but they were optional.

So the fix was clear. Front-load setup before anyone sees the dashboard, required steps first, optional ones last.

### Checking my work (Kyle 2026-12-11; headline unchanged)
In the meeting, I walked everyone through the map and asked two things: was I missing any steps, and what caused each empty state?

They filled in the gaps. The big surprise was that some empty states weren't a sign of a problem at all. A customer could set up everything correctly and still see one if Attribution was waiting on data ingestion. And nothing told them that. From their side, they'd done everything right, Attribution still looked broken, and there was no "You're all set, your data's on the way" to explain why.

With the flow confirmed, I could finally see the full path a customer had to take. (amber finisher, unchanged)

Spotlight unchanged: To set up Attribution properly, a new customer had to leave it three times, find their way back on their own, and push through six empty states.

### Connecting the dots (Kyle 2026-12-11; headline unchanged; Diagnosis tagline unchanged)
I screenshotted every empty state I could find. Every time I thought I had them all, another one popped up. The AI recommendations widget alone had four. And a few seemed related, but I couldn't connect the dots.

I wanted to bring this to the team, but I didn't want seven people each picturing the flow their own way. So I built one map we could all point at. In FigJam, I used the screenshots as anchors, filled in the steps between them, connected everything with arrows, and called out every point of friction.

(Seven = the team besides Kyle. Names stay off screen.)

### How widespread was it? (Kyle 2026-12-11; headline unchanged)
Before pushing further, I wanted to know how big this was. Our masquerade tool let us peek inside a customer's real account, so I looked through about 20 of our 200+. Almost every one was stuck somewhere in setup. Fully configured accounts were basically unicorns.

It seemed like each dashboard was missing something different… (amber line, unchanged)

Spotlight unchanged: Nine different empty states. / Were they evidence of nine problems, or just one?

### Was anyone else seeing this? (was "Checking the hunch"; headline approved by Kyle 2026-12-11, amber "anyone else")
I brought it up with the team, and it wasn't news to anyone. PM and Eng both knew customers struggled to get fully set up. So I asked if anything was planned to fix it.

Nothing was. (own line, amber semibold italic; stays inline, not a spotlight: third in a row and repeats The problem's kicker)

### The problem (Kyle 2026-12-11; headline unchanged)
Freshpaint's healthcare marketing analytics platform was powerful, but setting it up was anything but self-explanatory. Setup flows were confusing and offered almost no guidance. Getting it right meant digging through dense docs or booking a call with Customer Success or an account manager.

Spotlight unchanged: Everyone knew it was an issue. / Nobody prioritized fixing it.

### How it all started (Kyle 2026-12-11; headline unchanged)
It started in our customer research sessions. At Freshpaint, we held them regularly so customers could try new features, show us bugs, or walk us through how they used the product. Over two days, I sat in on four of them, and every time a customer shared their screen, I noticed the same thing: their Attribution dashboard (the page that shows which ads are actually paying off) was rarely fully configured.

Some had barely started setting it up, others were almost there. So either their ad spend never showed up, or their Recommendation Cards were never generated. Customers were paying for a feature they weren't getting the full value of.

Spotlight unchanged: Was it a coincidence, / or a pattern?

| Section card 03 Approach | Unchanged ("Scoping, reusing, and testing.") |
| Digging into the code | **Approved** (below) |
| What the code told me | **Approved** (below; becomes frameless) |
| Designing for real numbers | **Approved** (below; frameless, data screen on its own press) |
| Bringing it to the team | **Approved** (below; frameless, thread in ChatApp on its own press) |
| Three goals, one solution | **Approved** (below) |
| The result | **Approved** (below; plus a 9 -> 3 data screen) |
| Bigger than Attribution | **Approved** (below) |
| Section card 04 Solution | Unchanged ("A guided setup flow framework, reusable for every feature after it.") |
| Section card 05 Impact | Unchanged ("What changed, and what the team kept using.") |
