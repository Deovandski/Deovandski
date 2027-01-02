# AuDHD tab

How my brain works, gathered from the other tabs. The rule for what goes here (#740): if it explains how an AuDHD brain
works, it lives here; if it tells what happened to me, it stays on its own tab and this one links to it.

| File | What it holds |
|---|---|
| `why.md` | The opening. |
| `wiring.json` | The two sides and the inner council. Each line has its `text` and, in `to`, the tab it comes from (`#aviation`, or a spot in one: `#tattoo-chest`). |
| `sides.json` | The map above the panels: which facets hang off the autistic side and which off the ADHD side, by their ids in `src/lib/facets.ts`, A to Z. A facet on both lists shows on both sides. Every tab this one pairs with needs a side, and the sides in `wiring.json` have to agree, or the build stops (`src/lib/audhdSides.ts`). |
| `timeline.json` | The root cause analysis, oldest first: `when`, `text` (one paragraph per entry) the tabs that tell it in full (`to`, optional) and the light novel's afterwords that do (`afterwords`, optional: `vol1` to `vol4`, and `writersRoom` for the Writers' Room, from `src/lib/afterwords.ts`). |
| `loop.md` | The loop: special interest, fizzle, coping. |
| `survival-mode.md` | Survival mode: what trauma did to my brain, and what studies say about ours. |
| `after-the-mask.md` | What I notice since unmasking. |
| `inner-reality.md` | The message to other neurodivergent people: boundaries, intuition, with the helpline card (`src/components/reusable/Helpline.astro`) under it. |
| `cozy-cap.md` and `2027-01-01-cozy-cap.jpg` | The cozy cap, beside its photo. |
| `patches.json` | What keeps the system running: `name`, `text` and, optional, the tab in `to` (or, in `afterword`, one of the light novel's: `vol4`). |
| `research.md` | What the research says, in plain words. |
| `brain-quiz.json` | The tab's ▶ Play, Brain Chemistry: 20 true or false claims, five per kind of brain, each with its `why` and the study it comes from. Those studies show in the game, so they aren't in `sources/` too. |
| `sources/` | The studies, one file per group of the Links box. A study goes in one place on the site, and it's here when it's about autism or ADHD. Keep the ones that disagree. |
| `researchers.md` | The card for scientists and researchers. Its button's address is in `src/lib/contact.ts`. |

2016 stays one line in the timeline: the full story is on the Death tab, next to the helplines.
