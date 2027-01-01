---
paths:
  - "src/components/Gimmick.astro"
  - "src/components/GimmickPlay.astro"
  - "src/lib/gimmicks.ts"
  - "src/pages/playground.astro"
  - "src/scripts/gimmickSummaries.ts"
---
# Games

## One copy of each game

Every game or toy (a "gimmick") exists once: its component in `src/components/reusable/`, one entry in
`src/lib/gimmicks.ts`, and its props in one place, `src/components/Gimmick.astro`. Every page that shows it
(the tab's ▶ Play FastTab through `GimmickPlay.astro`, the Playground) renders that same entry, so a change
shows everywhere at once. Don't copy a game, its props or its data into a page; a copy needs Deo's OK.

Phones turn a gimmick sideways on ▶ Play unless it's `inline`; `sideways: 'only'` in `gimmicks.ts` drops "Play upright
instead" (the Churrasco tab's Holy Rite, #392, which also asks an upright phone to turn on the Playground).

**Everything behind a tab's ▶ Play is also on the Playground.** A tab's Play only ever opens an entry of
`src/lib/gimmicks.ts` (through `<GimmickPlay tab="…" />`), and the Playground lists every entry there, so adding a
gimmick to a tab adds it to the Playground in the same PR. Never put a game, toy or animation behind Play another way.
A gimmick marked `inText` shows in the tab's own text instead of behind Play (Movement's cycling planet, beside the ride
numbers): the tab renders `<Gimmick id="…" />` where it belongs, and the Playground still lists it.
The other way round, an entry with no `tab` has no facet and is behind no tab's Play (My old blog, #711). The Playground
shows those in its first section, **Only on the Playground**, and the ones linked to a facet under them, in **From the facets**.
