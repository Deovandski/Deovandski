---
paths:
  - "content/data-pulls.json"
  - "content/anime/**"
  - "content/biomarkers/**"
  - "content/cycling/**"
  - "content/foodie/**"
  - "content/gym/**"
  - "content/pm/**"
  - "public/time-keeper/**"
  - "scripts/*-from-*.mjs"
  - "scripts/foodie.mjs"
  - "scripts/github-stats.mjs"
  - "scripts/mal-anime.mjs"
  - "scripts/takeout.mjs"
  - "scripts/time-keeper.mjs"
  - "src/components/AnimeFacet.astro"
  - "src/components/FoodieFacet.astro"
  - "src/components/reusable/RepoPulse.astro"
  - "src/components/reusable/TimeKeeper.astro"
  - "src/lib/anime.ts"
  - "src/lib/foodie.ts"
  - "src/lib/pulls.ts"
---
# Data pulls

## Data pulls (one list)

Every data pull (Steam, Xbox, Google Takeout, GitHub, MyAnimeList, the YouTube watch history (BOTW, and the Aviation tab's Mentour Pilot card), the Google Maps reviews, the #HusbandOutWorld Time Keeper) is listed once, in
`content/data-pulls.json` (#401): where it comes from, the command, what it keeps, what it never keeps, the files it writes,
which field holds the day it was pulled, and the file with the full steps. The Tech Specs page shows a card per pull
(through `src/lib/pulls.ts`), `scripts/stats.mjs` reads the dates for `/debug/`, and [DATA-PULLS.md](../../DATA-PULLS.md) points
to each pull's steps. **New pull?** Add it to `content/data-pulls.json` and a row to DATA-PULLS.md, and have its file keep
the day it was pulled.

## Google Takeout data (Movement, Biomarker Lab)

The health numbers come from Deo's Google Health export, refreshed about once a year with `npm run takeout`.
[TAKEOUT.md](../../TAKEOUT.md) has the steps, including how Claude runs it on Deo's computer.

- **The export never enters the repo,** and nothing from it but `content/cycling/rides.json`,
  `content/biomarkers/daily.json` and `content/gym/body-fat.json`.
- **No places:** no GPS points, routes, addresses or place names.
- **No medical records:** blood glucose, insulin, blood pressure, ECG/AFib, surveys, moods, journal and food logs stay
  out, even if a future export makes them easy. Adding any metric is Deo's call.
- **The privacy check must pass** (`npm run takeout -- --check`) before those files are committed.

## Google Maps reviews (Foodie tab, #456)

The Foodie tab (Explorer) shows eating out, from Deo's Google Maps reviews. `npm run foodie -- <Takeout folder>`
(`scripts/foodie.mjs`) reads a Takeout with **Maps** and **Maps (your places)** and writes `content/foodie/reviews.json`;
`content/foodie/profile.json` (his Local Guide level, points, contributions and views, and his profile link) is written by
hand. `src/lib/foodie.ts` is the one source for the tab (`FoodieFacet.astro`, with the reusable `DotMap`, `Receipt` and
`PlateRings`).

- **Food only:** a review counts as food when Google's restaurant questions came with it (a Food rating, a Meal type or an
  Order type); hotels answer "Rooms" instead.
- **No names at all:** the pull never keeps place names, review text, addresses, links, the photos or where they were
  taken, the Saved lists or "My labeled places" (home). There's no top 10 either (Deo, #708: "People can just go to my GMaps
  profile and lurk there").
- **The map's one exception to "no places"** (Deo, #456): each food review keeps its place's position rounded to about
  1 km, drawn as a nameless dot. Nothing on the map can be pressed.
- **Views:** the tab shows his profile's number (`profile.json`), not the export's photo-view sum, which runs a bit lower.
- Cooking and Foodie link to each other (an entry in each one's ⇄ Facets box; see "Links between tabs" in [tabs.md](tabs.md)).
- **▶ Play: Would Deo eat it?** (#464, `content/foodie/would-eat.json`): famous dishes and Deo's answer, yes, meh or no
  (#469). His rule: he eats everything except stinky tofu, raw animal flesh the steak tartare way (sushi, sashimi and
  carpaccio are fine: he loves them), or anything with too strong a smell, like rotten. Durian and beef carpaccio are a yes,
  natto, steak tartare and yukhoe a no, sea urchin and toasted grasshoppers a meh (#469). A new dish follows the rule; one it doesn't settle is Deo's call. The pictures are drawn in code (`public/foodie-dishes/`), never photos.
- **Links** (#464): his Google Maps profile, then the research: why the Japanese and Mediterranean diets come out healthier
  than the Western one, omega-3 vs omega-6 with both sides of the debate, and the science behind the game's no's.
- Mentor and Life Architect link to each other the same way: Mentor (Philosophy) is how Deo thinks, Life Architect (Craft) is the tools he built to put it into practice (#459). So do Gamer and Game Developer, and Influencer and Foodie (#522).

## GitHub stats (GitHub Mission Control, Tracker page)

GitHub Mission Control (`RepoPulse`, #334), the last FastTab under the Tracker page's GitHub card
(`/tracker/#github-mission-control`; Project Management's ▶ Play and on the Playground until #654), reads `content/pm/github-stats.json`, a data pull like
Steam, Xbox and Takeout, except that it refreshes itself (below). By hand: `npm run github` (it uses `$GITHUB_TOKEN`, or your
`gh` login), then commit the file. The dashboard shows "As of …" and /debug/ shows when it was pulled.

- **It refreshes itself** (#685; Deo, 2026-12-26: "at least once a week, whenever it builds, to check and add new repos that I
  created"): before the build, every deploy (each push to main and every night) runs `scripts/github-stats.mjs --auto`. One
  call lists the repos; a new, renamed or deleted one, or a last pull about a week old, pulls everything again (about 2
  minutes). It commits nothing: the next deploy starts from the live site's `/github-stats.json`, or from the committed file
  when that one is newer. If GitHub fails for any repo, the last good numbers stay and the next deploy tries again. **Changed
  a field in the file?** Raise `VERSION` in the script, so it doesn't start from a live copy in the old shape.
- **Which repos:** every repo Deo owns, forks left out. `content/pm/github-repos.json` only sets the order (a new repo doesn't need a line there) and is the whole list
  when the token can't list an account's repos (a Claude session). Every repo counts the same (#337 folded active and History
  together); a repo with a commit on main in the last 12 months only gets a lit lamp under Fleet status (not
  GitHub's `pushed_at`, which a push to any branch moves, #753).
- **Public numbers only:** counts, dates, languages and weekly totals. No code, no file names, nobody else's details.
- **Overrides** (#336): `overrides` in `content/pm/github-repos.json` corrects a repo after counting. `claudeShare: 1` marks
  Deo Keyboard Tester as all Claude (its commits have no Co-Authored-By line). `npm run github -- --overrides-only` re-applies
  them to the pulled file without calling GitHub; the table of repos says "(set by hand)".
- **The look** (#337): a retro mission control console. Amber number windows, a needle gauge for the Claude share, a green
  phosphor screen with eight programs picked by the DISPLAY knob, a TIME BASE knob (13, 26 or 52 weeks), a READOUT switch
  (graph or table) and a lamp per repo. There's no repo picker.

## MyAnimeList list (Anime tab)

The Anime tab reads `content/anime/mal.json`, Deo's MyAnimeList list, a data pull like Steam and GitHub:
run `npm run mal` in PowerShell from the repo folder and commit the file (#394). Steps in `content/anime/README.md`.
`src/lib/anime.ts` is the one source for both uses (#396): **Taste DNA** at the top of the tab (`AnimeFacet.astro`, with
`BarList` and `SplitBar` charts and his top 39 folded in) and the ▶ Play game **Deo vs. the Crowd** (`HigherLower`, its
shows served from `/anime-duels.json`). Every top 39 title must match a show in `mal.json` (series in
`content/anime/top39-series.json`), or the build stops.

- **No key:** the list is public, so the script reads what MAL's own list page loads (`load.json`, 300 shows a request,
  1.5 s apart). With `$env:MAL_CLIENT_ID` it uses the official API instead (adds studios). The ID never goes in the repo.
- **Trimmed:** only titles, Deo's status, score, episodes and finish day, and each show's type, year, episodes, genres,
  demographic and MAL score. Never notes, tags or pictures. The full download stays in Downloads, outside the repo.
- **Nothing calls MAL at build time.** `/debug/` shows the day it was pulled. A Claude session can't reach MAL from its
  own shell; it can pull the list through Deo's built-in browser instead.

## Time Keeper (Author ▶ Play, #550)

The #HusbandOutWorld Time Keeper (the lore site's pocket watch, HusbandOutWorld#216) sits under the Author gimmick's
"Open the Playground" link, so it's on the Playground too. `src/components/reusable/TimeKeeper.astro` only writes the tag
and loads the lore site's own `time-keeper.js` and `time-keeper.css`; it never copies or changes them.

- **The files are a data pull:** `npm run time-keeper` (`scripts/time-keeper.mjs`) copies them from www.husbandoutworld.com
  into `public/time-keeper/` (the script, the stylesheet, the data, its HTML in every language, the watch's picture); commit
  what it writes. Run it again when the lore site changes the Time Keeper. Never edit those files here: a new need is a new
  option in the lore repo. `--from <folder>` copies from a HusbandOutWorld build instead (a Claude session can't reach the
  lore site from its own shell).
- **Language:** a translated page loads its own `time-keeper.<code>.html`, so nothing is left to translate here.
- **Nothing loads until it's on screen** (the ▶ Play box opened). It reads the device's clock and saves nothing
  (PRIVACY.md). The offline worker keeps its files once seen (`public/sw.js`, network first, like pages).
- Themed with `--time-keeper-*` from this site's colours, in `src/components/Gimmick.astro`.
