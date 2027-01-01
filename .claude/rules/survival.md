---
paths:
  - "content/survival/**"
  - "src/components/Survival*.astro"
  - "src/components/reusable/FieldKit.astro"
  - "src/components/reusable/Survival*.astro"
  - "src/lib/survival.ts"
  - "src/pages/field-kit.astro"
  - "src/pages/survival.astro"
---
# Survival guide and Field kit

## Survival guide (/survival/, #344)

The Camping/Hiking tab's survival guide, also in the header (Home, Contact, Playground, Survival, Tech Specs, Facet Charts, Tracker; #360, #401, #505, #526, #554): short, punchy chapters in Deo's voice, summarized from the U.S. Army survival manual
FM 3-05.70, one file per chapter in `content/survival/`, each with a `SurvivalScene` of pixel Deo in survival mode.

- **Facts come from the manual only**, and each chapter's `source` line says which chapter. Medical advice the manual
  got wrong by today's first-aid standards gets a `> **Heads up:**` note (snakebites, tourniquets), never a silent fix.
- **Offline:** it's one page, listed in `OFFLINE` in `public/sw.js`, so the installed app keeps it from the start. Its
  "Save for offline" button asks the worker to save it again (the `save-page` message). A translated page tells the worker
  its language (`keep-language`, from `Base.astro`), which then keeps the `OFFLINE` pages in that language too; with no
  signal, a translated page that was never saved opens its English copy (#616). A new page with a two-letter name must be
  left out of `englishOf()` there, like `/pm/` and `/qr/`. The installed app tells the user
  once (`SurvivalNotice`, `survival-notice` in local storage); Settings and the app's long-press shortcuts link to it.
- **Translated with the page:** the guide and the Field kit are in all 14 languages (#346). New or changed English waits for the next translation batch like any other text; the Field kit's LCD and the warning strip switch to the page's own font for Arabic, Hindi, Thai, Chinese, Japanese and Korean (monospace has no good glyphs for those).
- **▶ Play** (`src/components/SurvivalKit.astro`, gimmick `field-kit`): Deo's one-line warning (`disclaimer` in
  `src/lib/survival.ts`, also under the guide's title), the **Field kit**, then the guide's banner (`SurvivalBanner`, words
  in `banner` in `src/lib/survival.ts`), which also closes the tab's story (#360). The guide itself shows the same gimmick
  in a **Field kit** FastTab, open by default, without the banner or the warning strip (the guide shows the strip under its title, #369), so the kit's saves are shared. Chapters and Help now come from
  `src/lib/survival.ts` (one source).
- **Field kit** (`FieldKit`): compass, GPS with MGRS, up to three marks with the way back,
  SOS on the flashlight or screen, Morse, a whistle, sun and moon, and timers. Position is read only when asked and
  never sent; marks and a running timer are saved under `field-kit`.
- **Power save** (#382): the 🔋 button under the kit's six tools opens `/field-kit/` in a new tab: the same gimmick on a
  `bare` page (Base: black, no starfield, loader, confetti or footer), with `power` on (black and gray, 1 Hz compass,
  a 5-minute GPS fix reused, a 15-second timer that lets the screen sleep, SOS resting between rounds). It's in `OFFLINE`
  in `public/sw.js`. The Signaling and Direction finding chapters point to the kit (`#field-kit`). Keep battery in mind
  for anything new on these pages: no animation loops, nothing that listens or tracks when it isn't on screen. The
  guide's stars stand still (`stillStars`).
