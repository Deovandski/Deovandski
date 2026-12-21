# Review instructions

This is a personal static site (Astro, GitHub Pages). CLAUDE.md is the rulebook; treat a change that breaks one of its
rules as a finding. These are the rules for reviews only.

## What Important means here

Important: a tab, game or page that breaks; text a visitor sees that `scripts/i18n.mjs` can't translate; a photo that keeps
its GPS; something saved in the browser that isn't in `src/lib/saves.ts` and PRIVACY.md; a page that goes over its
performance budget (`perf-budget.json`) without the PR raising the budget and saying why. Style and naming are Nit at most.

## Always check (performance, CLAUDE.md › Performance)

- A new top-level `import` of a library in a component `<script>` that only one tab or game needs. It should be `import()`
  on open.
- A game that starts a round, loads photos or plays sound at page load instead of when it's first on screen.
- `setInterval` or `requestAnimationFrame` code that writes to the page while its element is hidden.
- `<img>` with `loading="eager"` (or no lazy loading) outside the first screen; `cloneNode` of images; SVG `<image href>`.
- More than a few KB of JSON in an HTML attribute.
- A fontsource stylesheet imported whole or as a single-subset file (no `unicode-range`) instead of faces with ranges, like `src/styles/fonts-mplus.css`.
- New photos over 2400px on the long side under `content/`.
- Opening text (a tab's intro, a page's lede) given its own font-size under a class name that doesn't end in `intro`,
  `story` or `lede`, which `scripts/check-text-sizes.mjs` can't see (CLAUDE.md › Text sizes).
- A component script that assumes every tab is on the page at load: tabs load when they open (CLAUDE.md › Tabs load when they
  open), so a component used by more than one tab must skip what it already set up and, if its script is a file, also pick up
  `panel:loaded`.

## Do not report

- Anything the build already stops on (a missing save in PRIVACY.md, a broken sub-tab rule, a top-39 title missing from MAL).
- Untranslated new English: translations come in batches (CLAUDE.md › Translations).
- Files under `content/i18n/`, `content/**/*.json` data pulls, and `package-lock.json`.

## Cap the nits

Report at most five Nits per review.
