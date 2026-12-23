# Claude tokens (Tracker page, Claude AI card, #658)

How many tokens I use with Claude in an average week, from two accounts counted in different ways. The page calls them
"Rough averages based on metric analysis of November and December 2026" (Deo, 2026-12-23: "let's just keep the based on last
30 days metrics as is, and instead just do rough averages"). There is no running total.

| Account | File | How |
|---|---|---|
| Work | [work.json](work.json) | A guesstimate: 4 billion tokens a week, 10 million of them written by Claude. Nothing is pulled from it. |
| Personal, cloud | [cloud.json](cloud.json) | The Usage panels of my five Claude projects, added up by hand: about 857 million a week |
| Personal, PC | [personal.json](personal.json) | A data pull of the last 30 days, run by hand on my PC: `npm run claude-tokens` |

## Work: the proof

[2026-12-23-work-account-usage.jpg](2026-12-23-work-account-usage.jpg) is a photo of the usage panel on my work computer,
Wednesday 2026-12-23 at 10:00 AM. Its last 7 days read **4.25B tokens, 12M out** (Opus 5.5 97%, Opus 5.6 3%). That's one
week; my average is a little lower, about **4 billion a week with 10 million out**, and that's what the site shows. The
photo is cropped to the panel, so nothing else on that screen is in it, and it carries no location.

To change the pace, change `perWeek` in `work.json` and add the new proof here.

## Personal: the cloud projects

Most of my personal account's work runs in the cloud, so it never touches my PC. Each Claude project has a **Usage** panel with its
tokens. On 2026-12-23 I read out four of them, and Claude added up this site's own project from its threads' totals:

| Project | Total | Input | Output | Cache write | Cache read |
|---|---|---|---|---|---|
| 1 | 417.6M | 905.4K | 4.6M | 20.7M | 391.5M |
| 2 | 237.3M | 295.1K | 1.3M | 11.1M | 224.7M |
| 3 | 95.6M | 182.2K | 533.4K | 4.5M | 90.5M |
| 4 | 60.1M | 9.2K | 1.9M | 5.2M | 53M |
| This site | 46.1M | 143.7K | 272.1K | 1.8M | 43.8M |
| **`cloud.json`, rounded** | **856.9M** | 1.5M | 8.6M | 43.3M | 803.5M |

- **It stands for one week.** The panels show no dates; the projects are new and the work in them is from this week.
- **Not in it:** projects I deleted, and cloud sessions outside these projects. I hit my plan's weekly limit three weeks in a row
  before this, so a full week is probably higher.
- **The panels don't name the models,** so the dev comparison prices all of it as Opus.

To count again: open each project's Usage panel, add them up and change `cloud.json`, with the day in `counted`.

## Personal: the pull

The first one (2026-12-23) came from `ccusage`'s monthly report on my PC, which counts the same way: 4,007,608 tokens in
December, all Opus 5.5, and nothing kept from November.

1. `npm run claude-tokens` reads the session files in `%USERPROFILE%\.claude\projects`, adds up the last 30 days and writes
   them to `personal.json` as an average week (the total ÷ 30 × 7). Claude Code keeps 30 days of session files by default, so
   there's no setting to change. `npm run claude-tokens -- --dry-run` only prints the numbers.
2. Check the file and commit it.
3. A pull from another time of year needs new months in the page's label (`src/pages/tracker.astro`).

Run it only where Claude Code uses my personal account, or work gets counted twice.

- **Keeps:** the average week's tokens per model and type (input, output, cache write, cache read), and the day of the pull.
- **Never keeps:** prompts, answers, project names, file paths, session ids or single days.
- **Not in it:** cloud sessions (they run on another computer; see above) and claude.ai chats (no token counts anywhere).
- **Each answer counts once.** Claude Code writes one answer on several lines, each repeating its usage. Adding up every line
  counts it several times over.
