---
paths:
  - "src/**"
  - "content/**/*.{jpg,jpeg,png,webp}"
  - "public/sw.js"
  - "perf-budget.json"
  - "scripts/perf-budget.mjs"
---
# Performance

The home page fetches each tab when it opens (see "Tabs load when they open" in [tabs.md](tabs.md)), but a tab's scripts still run for everyone
who opens it, and its page is built in all 15 languages.
`npm run perf` (`scripts/perf-budget.mjs`) measures each built page against `perf-budget.json`; the deploy writes its table
into the run's summary and warns when a page is over. Run it after `npm run build` and before opening a PR. These rules are
also what `/code-review` and Code Review check (`REVIEW.md` sends them here and has the review-only rules), and
`.claude/skills/perf-review/` walks a session through a full check.

- **Nothing heavy at load that a visitor hasn't opened.** A library only one tab or game needs is loaded with `import()`
  when it opens (Leaflet in `TravelerFacet` and `RouteMap`, `canvas-confetti` in `MikuDay`), never with a top-level `import`.
- **Games start when they're on screen.** A gimmick's first round, its photos and its sounds wait for the first time its
  root is visible (an `IntersectionObserver`), as `PhotoQuiz` and `MacroGuess` do. Never start a round at page load.
- **Nothing ticks for a hidden screen.** A timer or animation loop may keep the game's state (energy, hunger, time), but it
  only writes to the page while the element is on screen (`if (!root.offsetParent) return`), and motion sensors listen only
  while the game is on screen (`GoldPan`). A `requestAnimationFrame` loop runs only while something moves.
- **Pictures:** every `<img>` that isn't in the first screen gets `loading="lazy"` (Astro's `<Image>` does it by default;
  don't override it with `eager` inside a tab). Make a copy of an image with `document.createElement('img')` and set
  `loading` before `src`; `cloneNode` copies `src` first and downloads at once (`ThemeGallery`). SVG `<image>` never lazy-loads:
  give it `data-href` and set `href` when it's on screen (`MovementFacet`).
- **Data:** more than a few KB of JSON doesn't go in an HTML attribute (it's copied into every language). Serve it from an
  endpoint in `src/pages/*.json.ts` and fetch it when needed (`world.json`, `places.json`, `anime-duels.json`, `github-stats.json`). When the game works with
  no signal, name the file in `data-offline-src`: the offline worker then saves it with the page (`public/sw.js`, #628).
- **Fonts:** the heading font's faces live in `src/styles/fonts-mplus.css` (Latin, Latin Extended, Vietnamese, each with
  its `unicode-range`). Never import a fontsource stylesheet whole (M PLUS Rounded 1c's is 250+ Japanese rules, 300 KB that
  blocks every page) or its single-subset files (they have no `unicode-range`, so every page downloads all of them). The
  CJK, Thai, Hindi and Arabic pages use the system's fonts (global.css), so they need no font download at all.
- **The starfield** draws its still stars once and redraws only the twinkling ones. Keep it that way: a full-screen canvas
  redrawn 60 times a second costs a phone a quarter of a CPU core forever.
  The home page and the tab pages get the lively sky (`livelyStars` on `Base`, #433): more blinking, flares and shooting
  stars. A tab open (`data-tab-open` on `<html>`, set by HomeFacets) slows it to about an eighth of its speed. A game being
  played (any open, visible `details[data-gimmick-id]`) and the Survival guide (`stillStars`) stop it, with no loop
  running at all. One shooting star in 39 is cyan with pixel Deo riding it (an easter egg, `?deo-star` to preview); his
  sprite code loads only when that comes up.
- **The hero** (the King of Hues, `HeroCarousel`, #536; its photos are a pool in `src/lib/heroPhotos.ts`, one per tab shown at random each visit, #542) shares the sky's settings: `src/lib/motion.ts` (`MOTION`) holds the
  speeds, frame rates, the 1 in 39 and the pause rules, and both read it, so change a number there, not in either one.
  In the middle pixel Deo fishes (`FishingDeo`): a small canvas at 15 frames a second that paints only when a pixel moved, and
  keeps the hero's pace (`data-hc-pace`). Every second, 1 in 39, something from Sinoi's home screen turns up behind him
  (`?fishing=king` to preview; the names are in `fishing-deo/scenery.json`), and its pictures load only then.
  Each of its two photo strips moves with one `transform` animation, its traces are drawn only when its size changes, its pulses are
  CSS (`offset-path`), and it stops off screen, in a background tab and while a game is open, and slows with a tab open.
  One roll in 39 (every 3.9 s while it's moving) sends hype comments under the King (`?hue-egg` to preview; seen count
  `hype-comments`). /debug/ shows it all under ANIMATIONS.
- **Photos:** nothing in `content/` needs to be over 2400px on its long side (the viewer's biggest copy is 1800px).
  `npm run photos:resize` shrinks the ones that are, keeping the date taken; run `npm run photos:strip-gps` after it.
- **Raise a budget only on purpose,** in the same PR, saying why. A page over budget is a finding in review.
