---
paths:
  - "src/components/reusable/FlowChart.astro"
  - "src/components/reusable/NavMenu.astro"
  - "src/pages/tech-specs.astro"
---
# Tech Specs

## Tech Specs (/tech-specs/, #401)

How the site works and why, in Deo's voice, in the header after Survival: twelve "specs" (the big picture, stack and why,
data pulls, translations, saved in your browser, the offline app, photos, gimmicks, reusable components, AI readers, how
the work gets done, performance), each opening with a `FlowChart` (`src/components/reusable/FlowChart.astro`: HTML and CSS, so its text
is translated like the rest of the page) on blueprint paper. Nothing on it is typed in twice: the pull cards, the saves
table and the counts come from their own lists. **When one of those things changes** (a build step, the offline worker's
rules, a new kind of save), update its spec in the same PR.

**The header menu** is `NavMenu` (`src/components/reusable/NavMenu.astro`; its list is `nav` in `src/layouts/Base.astro`): a
row of pills while they all fit, and one button with the current page's name and a ▾ that drops down every link when they
don't. It measures itself (#434): no fixed breakpoint, so a long language, Vraki mode or a new header link switch it by
themselves, and the header never wraps onto two rows. It's a `<details>`, so it works without JavaScript (640px and narrower
get the drop-down then); Esc, a press outside or following a link closes it.
