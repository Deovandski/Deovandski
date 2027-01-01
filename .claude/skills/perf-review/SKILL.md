---
name: perf-review
description: Review a change to this site for performance before opening or merging a pull request (new or changed components, games, pages, photos, fonts, scripts or the build). Builds, runs the budget, and walks the .claude/rules/performance.md checklist.
---

# Performance review for Deovandski's site

Use this before opening a PR, or when asked to review one, whenever the change touches `src/`, `public/`, `content/`
photos, `astro.config.mjs`, `package.json` or a build script. It pairs with `/code-review` (correctness and CLAUDE.md
rules): run that too; this skill is the part that needs a build and numbers.

## 1. Build and measure

```sh
npm run build          # a warm cache takes under a minute; a cold one about 5
npm run perf           # every page against perf-budget.json; exit 1 = a page is over
npm run photos:resize -- --check   # photos over 2400px
node scripts/strip-gps.mjs --check
```

Compare `npm run perf` with the same command on `main` (stash or a second worktree) and note what moved. A page over
budget is a finding unless the PR raises the budget in `perf-budget.json` and says why.

## 2. Read the diff for these (.claude/rules/performance.md has the reasons)

1. **Libraries:** a top-level `import` of a library in a component `<script>` that only one tab or game uses → `import()`
   when it opens.
2. **Games:** the first round, photos and sounds start on the first `IntersectionObserver` hit on the game's root, not at
   page load.
3. **Timers and loops:** `setInterval` and `requestAnimationFrame` write to the page only while the element is on screen;
   a rAF loop stops when nothing moves; motion and orientation listeners only while the game is on screen.
4. **Pictures:** `loading="lazy"` outside the first screen; images copied with `createElement` (loading before src), never
   `cloneNode`; SVG `<image>` gets its `href` when on screen.
5. **Data:** JSON over a few KB goes in a `src/pages/*.json.ts` endpoint, fetched when needed, not in an attribute.
6. **Fonts:** faces with a `unicode-range` (as in `src/styles/fonts-mplus.css`); never a whole fontsource stylesheet or its
   single-subset files (no ranges, so every page downloads them all).
7. **Canvas:** anything full-screen draws its still parts once (see `Starfield.astro`).
8. **Tabs load later:** the home page fetches each tab when it opens (#406). A script in a component two tabs share must be
   safe to start again (skip elements already set up; a script from a file also listens for `panel:loaded`, as `GimmickPlay`
   does), and nothing may expect another tab to be on the page.

## 3. If the browser is available, look at it running

Open the built page (`npm run preview`) at 1280px and at 412px. With DevTools' Performance panel (or Chrome's task
manager), leave the home page idle for 10 seconds: CPU should sit near zero apart from the starfield's twinkle. Open the
tab you changed and its ▶ Play: nothing it loads should appear in the Network panel before you open it (the tab's own page,
`/<tab>/`, is fetched when it opens). Open it from the tree and from its own page, and open another tab that shares a component.

## 4. Report

List findings ranked (over budget and load-time regressions first), each with the file and line, what it costs (bytes,
CPU, requests) and the fix. Put the `npm run perf` table, before and after, in the PR description.

## Shared code

Several of Deovandski's repos copy components from each other (the template, HusbandOutWorld, vraki-windows,
Vraki-West-March, Sinoi-the-fisherman, gassy-donkey). When a finding is in a reusable component, check whether the same
component lives in those repos and say so in the report, so the fix travels with it.
