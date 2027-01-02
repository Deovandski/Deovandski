---
paths:
  - ".github/**"
  - "astro.config.mjs"
  - "package.json"
  - "scripts/**"
  - "tsconfig.json"
---
# Building and publishing

## Building

```sh
npm install
npm run build        # builds dist/, llms.txt, the translated pages (dist/<lang>/) and stats.json
```

The build ends with `scripts/prune-originals.mjs`, which deletes the original photos Astro copies into
`dist/_astro/` that no page uses. GitHub Pages refuses sites over 1 GB, and those originals were most of it.
So never link or show an imported picture's original (`photo.src`). Use `<Image>` for the page and a
`getImage()` webp copy (up to 1800px, quality 72) for a link or the photo viewer's `data-full`. That copy is what ships.
Those copies are most of the deploy (#406: quality 80 to 72 took them from about 231 MB to about 180 MB), so keep new ones
at the same settings: `width: Math.min(1800, src.width), format: 'webp', quality: 72`.

The deploy restores Astro's image cache (`node_modules/.astro`) from the last run, so only new or changed photos are
encoded; a cold build (a fresh clone, or a cleared cache) takes about 5 minutes on two cores, a warm one under a minute.

**Every pull request is built before it's merged** (`.github/workflows/ci.yml`, #624): the photo location check, no secrets or
keys, the type check (`npm run check`), the tests (`npm test`), the layout (`npm run format:check`), then the whole build with
everything that stops one, then the performance budget and the translation status in the run's summary. It publishes nothing. A
red one isn't merged. Pull requests from forks don't run (see "Outside contributions" in [CLAUDE.md](../../CLAUDE.md)).

- **The type check** is TypeScript's own `tsc`, which reads `.astro` files through `@astrojs/ts-content-mapper` (`contentMappers`
  in `tsconfig.json`, as in the template). `@emnapi/runtime` is in `devDependencies` only for it: without that version at the top
  of `node_modules`, the mapper says "convertToTsx is not a function". Try without it when Astro updates the mapper.
- **The tests** are `scripts/test-*.mjs`, one file per subject: every page, the facts behind the tabs, the games, the data
  pulls, the build's own scripts, these rules, the workflows and the stored translations. They need no build, no browser and no
  internet, and take about 15 seconds.
- **A new script or game gets a test in a file of its own,** on made-up data, never on a real export. The helpers are in
  `scripts/testing/`: `site-modules.mjs` opens the site's own `.ts` and `.astro` files, `browser.mjs` is a page with a clock the
  test turns by hand, and `workshop.mjs` runs a script in a made-up folder with made-up answers from the web.
- **The badges in [SITE.md](../../SITE.md)** say how many tests pass and how much of `src/` and `scripts/` they run, and are drawn
  again after each merge (`.github/workflows/badges.yml`). They are there and not in README.md, because that one is Deo's GitHub
  profile. A file no test touches counts as 0%. The script is [Repo-Badges](https://github.com/Deovandski/Repo-Badges), shared by
  every repo; the pictures are on the `badges` branch, so never delete it. `npm run test:report` measures it on your computer.
- **The layout** (Prettier, `.prettierrc.json`) covers the `.ts` files in `src/`. Drawings and songs written as rows keep their
  shape (`.prettierignore`).

Check changes at desktop (1280px) and phone (412px) widths before opening a PR.
