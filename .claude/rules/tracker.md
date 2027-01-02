---
paths:
  - "content/claude-tokens/**"
  - "scripts/claude-tokens.mjs"
  - "scripts/github-tracker.mjs"
  - "scripts/translation-tracker.mjs"
  - "src/components/reusable/GitHubTracker.astro"
  - "src/components/reusable/SlideChecklist.astro"
  - "src/components/reusable/TranslationTracker.astro"
  - "src/lib/claudeTokens.ts"
  - "src/pages/tracker.astro"
---
# Tracker page

## Tracker (/tracker/, #554)

What Deo tracks outside his head, on one page (`src/pages/tracker.astro`), in the header after Facet Charts. Four cards on
top (the reusable `CardSwitch`), **🔒 Inspection Check**, **🐙 GitHub**, **🌐 Translation Trackers** (#650) and **🤖 Claude AI** (#658), pick what shows
under them (Deo: cards instead of plain FastTabs; Inspection Check gets no FastTabs, GitHub gets five). A link to a card's
panel (`#inspection-check`, `#github-tracker`, `#translation-trackers`, `#claude-ai`) or to a FastTab inside it picks that card, and picking a card puts its panel in the address.
The header's Tracker link carries a **badge** (the reusable `StatusBadge`, through NavMenu's `badge` slot; Deo,
2026-12-19): a green ✓ when no repo's main-branch build is failing, a red ✗ with the count when one is, read from
`/github-builds.json`, a few bytes the nightly deploy writes beside the GitHub trackers' copy (below). With no such file (a
local build) it stays hidden, and also when nothing failed but GitHub didn't answer for some repos (`failing` is `null` then,
#625). The deploy that writes the file counts as passed, since the file only goes live if it does. It's pinned to the top
corner of the word Tracker like a phone's unread-notification badge (`corner`), in the row and in the opened drop-down; the closed drop-down's button shows only the current page, never the
badge (Deo, 2026-12-20: "I want to click on the drop-down and then see the checkmark on the tracker").
It's the **first shortcut** in the installed app's long-press menu (`src/pages/manifest.webmanifest.ts`, icon
`public/icons/shortcut-tracker-96.png`) and one of the pages the offline worker keeps (`OFFLINE` in `public/sw.js`).

- **Inspection Check** (the card picked by default, `#inspection-check`; the card's line shows today's count for the
  checklist on screen): Deo's checklists, run in order every time he goes out, heads to
  the gym in the morning or goes to sleep, "closer to a true checklist in aviation" (Deo). A `PillSwitch` (🚪 Going out | 🏋️ AM Gym | 🌙 Sleep) over three numbered
  reusable `SlideChecklist`s, listed at the top of `src/pages/tracker.astro`:
  - Going out: 1 Main entrance door, 2 Living room door, 3 Living room light (Off → On), 4 Oven (On → Off), 5 Peeta (the cat,
    Not checked → Checked, #557), 6 Kitchen door, 7 Garage (Open → Closed). Doors go Unlocked → Locked.
  - AM Gym (#584): 1 Water (Not grabbed → Grabbed), 2 Peeta, 3 Kitchen door, 4 Garage.
  - Sleep: 1 Garage, 2 Kitchen door, 3 Peeta, 4 Oven, 5 Living room door, 6 Main entrance door.
  Hold a switch and drag it to the end and it records the time; a tap or a short drag springs back. Each checklist keeps
  today and the 2 days before in local storage (`inspection-check:going-out`, `inspection-check:am-gym`,
  `inspection-check:sleep`), never sent anywhere
  (Deo: "it only matters to me that my garage is closed and I checked that"). Its why is Life Architect's life hack #4,
  Externalize your conscience. Changing a switch's `id` loses its record: keep them.
- **GitHub** (`#github-tracker`): five FastTabs, one per GitHub tracker (below): 🚦 GitHub Build Tracker
  (`#github-build-tracker`, open by default), 🔀 GitHub Issue/PR Tracker (`#github-issue-pr-tracker`), 🔄 Bot Synch PRs (`#bot-synch-prs`, #680) and 🌿 GitHub Branch
  Tracker (`#github-branch-tracker`), then 🛰️ GitHub Mission Control (`#github-mission-control`, #654; see "GitHub stats" in [data-pulls.md](data-pulls.md)). It had its own page until #554; `/github-tracker/` now forwards to
  `/tracker/#github-tracker` (`src/pages/github-tracker.astro`), and every link points to the GitHub card.
- **Translation Trackers** (`#translation-trackers`, #650): the translation average of every site of Deo's in one go, then each
  site and its languages (the reusable `TranslationTracker`; the card's line shows the average once it's loaded).
  - **Nobody lists the sites.** A repo counts when it's his own (no forks, not archived), has a website, and that site's
    `stats.json` has `i18n.languages`, the file behind every /debug/ page. A repo made from the template joins by itself. So
    keep `i18n.languages[].percent` in `stats.json` (`scripts/stats.mjs`), here and in the other repos.
  - **The average:** a site's is the mean of its languages, the big one the mean of the sites, each counting the same. Rounded
    down, so 100% means everything.
  - **The nightly copy:** the deploy runs `scripts/translation-tracker.mjs` before the build and writes
    `public/translation-tracker.json` (gitignored). This site's own numbers in it are the ones of the deploy before. Fetch
    Latest Info asks GitHub for the repo list (one call), then every site. The script and the component find and read the
    sites the same way: change them together.
- **Claude AI** (`#claude-ai`, #658): how many tokens Deo uses with Claude in an average week, as paperbacks (`PaperbackPile`,
  one per 100,000 tokens) over a `Receipt`. The numbers are in `content/claude-tokens/` (its README has the steps), worked
  out at build time by `src/lib/claudeTokens.ts`.
  - **Averages, never a running total** (Deo, 2026-12-23), under his words: "Rough averages based on metric analysis of
    November and December 2026". A pull from other months needs new months there.
  - **Work is a guesstimate, typed by hand** (`work.json`, with a photo as proof); never pull it. **Personal is two
    counts:** a data pull of 30 days, run by Deo on his PC (`npm run claude-tokens`), and one week of his cloud projects, where
    most of it happens (`cloud.json`, typed by hand from each project's Usage panel).
  - **The employer isn't named** on the site or in the repo: it's "work account".

## GitHub trackers (Tracker page, #526)

Deo's own repos (forks left out), in four trackers: the first four FastTabs under the Tracker page's GitHub card, and the first
button in Project Management's Links box. Each is the reusable `GitHubTracker` with a `view`.

- **The overnight copy first** (Deo, 2026-12-19: "every day instead of every 30 minutes. Do it overnight"): the deploy runs
  every night at 09:00 UTC (3 AM Central; `schedule` in `.github/workflows/deploy.yml`) and on every push to main, and before
  the build `scripts/github-tracker.mjs` asks GitHub with the run's token (1,000 calls an hour) for all four trackers' data
  and writes `public/github-tracker.json`, plus `public/github-builds.json` (just the failing-build count, for the header's
  Tracker badge; both gitignored, never committed; with no token it writes nothing). Each tracker shows
  that copy (`snapshot` prop) the first time it comes into view, with "From the nightly copy, taken …", so a visitor makes no
  GitHub calls. If GitHub fails that night, the deploy warns and the trackers start empty. The script works out the same
  things as the component (state per build, which issues a pull request closes, a branch's pull request and ahead/behind):
  change them together.
- **Live on the button:** each tracker has its own "Fetch Latest Info", which makes the visitor's browser call GitHub's
  public API with no key (60 calls an hour, 10 searches a minute, per connection). The repo list (to leave forks out) is one
  call, kept for 10 minutes and shared by the four trackers on the page. Nothing the visitor fetches is saved;
  PRIVACY.md says so. Each tracker makes only the calls the hourly limit leaves room for and says what it skipped.
- **🚦 Build Tracker** (`view="builds"`): each repo's latest Actions runs on its main branch (one call per repo, archived
  ones skipped, about 20). The card on top is green when every main branch with builds passes, red with each failing
  workflow (repo, workflow, run number, when) linking to its run; a repo fails when any workflow's latest finished run on
  the default branch failed, timed out or couldn't start; chips count passing, failing, running and repos without builds.
  Under it, every repo A to Z with a state mark, each workflow's latest finished run a leaf, with one running now
  above it (failing and running repos open). Cancelled and skipped runs don't count as a result (#625).
- **🔀 Issue/PR Tracker** (`view="issues"`): a search for open issues and one for open pull requests (searches have their
  own limit, so it costs 1 of the 60). A pull request belongs to an issue when its description closes it the way GitHub
  reads it ("Closes #12", "fixes owner/repo#12", an issue's URL; close/fix/resolve in any tense), which is why every PR here
  says `Closes #N`. Each open issue is a leaf with the pull requests that close it under it (issues with one first); a
  pull request that closes an issue that isn't open gets a placeholder for that number. **Pull requests that close no issue
  are flagged at the end**, per repo.
- **🔄 Bot Synch PRs** (`view="bots"`, #680): the open pull requests `github-actions[bot]` opened in his repos, per repo: the
  ones a workflow makes to carry something from one repo to another (HusbandOutWorld's city views from Vraki Atlas). One
  search (`author:app/github-actions`), so it costs 1 of the 60. Dependabot's don't count. They usually close no issue, so the
  Issue/PR Tracker flags them too.
- **🌿 Branch Tracker** (`view="branches"`): every branch besides the default one and the ones in `ignoreBranches`
  (`content/pm/github-repos.json`, read by the nightly script and the page; `badges`, where Repo-Badges keeps the README's
  badge pictures, #753), per repo: one call per repo for its
  branches, one per repo with extra branches for its 100 latest pull requests and one per older branch not among them (a
  branch's pull request is the newest whose head is that branch, forks left out: open, draft, merged or closed), and one compare per branch for how many commits it is
  ahead of and behind main. About 40 calls for 21 repos and 15 branches.
- **The debug log:** a black terminal (TerminalScreen's colours) under each button prints each call as it happens:
  address, status, time, items, rate limit left. It's machine output: English, left to right, `translate="no"`.
- **The trees:** a repo is a branch (A to Z, with its count), each item a leaf linking to GitHub. The words around them
  are in the component's hidden strings, so they're translated; titles, labels and branch names come live from GitHub, as
  written.
- **Used up the limit?** It says when GitHub will take calls again. A token would lift it, but a token can't live in a page,
  so there isn't one.
