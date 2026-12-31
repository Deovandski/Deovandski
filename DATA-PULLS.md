# Data pulls

A data pull copies numbers from one of my accounts (Steam, Google, GitHub, MyAnimeList…) into a file in this repo. I run
the script by hand, check what it wrote, and commit the file. Nothing calls those services when the site builds (GitHub's own pull is the exception, below), so a
build never breaks because a service is down, and nothing private ever leaves my computer by accident.

**The list lives in one place: [content/data-pulls.json](content/data-pulls.json).** Add a pull there and it shows up
on the [Tech Specs page](https://deovandski.com/tech-specs/#pulls) (a card with what it keeps and what it never keeps)
and on `/debug/` (the day it was last pulled).

| Pull | Feeds | Full steps |
|---|---|---|
| Steam | Gamer | [content/gaming/README.md](content/gaming/README.md) |
| Xbox (reference only) | Gamer | [content/gaming/README.md](content/gaming/README.md#xbox-hours-reference-only) |
| Google Takeout (health) | Cycling, Biomarker Lab, Gym | [TAKEOUT.md](TAKEOUT.md) |
| GitHub | Tracker (GitHub Mission Control) | the top of [scripts/github-stats.mjs](scripts/github-stats.mjs) |
| MyAnimeList | Anime | [content/anime/README.md](content/anime/README.md) |
| YouTube watch history (Mentour Pilot) | Aviation | [content/aviation/README.md](content/aviation/README.md) |
| YouTube watch history | BOTW | the top of [scripts/botw-from-history.mjs](scripts/botw-from-history.mjs) |
| Google Maps reviews | Foodie | the top of [scripts/foodie.mjs](scripts/foodie.mjs) |
| Time Keeper (from the #HusbandOutWorld lore site) | Author (▶ Play), Playground | the top of [scripts/time-keeper.mjs](scripts/time-keeper.mjs) |
| Claude tokens (personal account) | Tracker (Claude AI) | [content/claude-tokens/README.md](content/claude-tokens/README.md) |

(This table only points to the steps. The commands, what's kept and the dates come from `content/data-pulls.json`; change
a pull there, and add or remove its row here.)

**GitHub refreshes itself** (#685). Every deploy checks for new repos, and pulls the numbers again when there's one or when the
last pull is a week old. When GitHub doesn't answer, the last good numbers stay and the deploy goes on. Nothing to run or
commit; `npm run github` still works by hand.

## Rules for every pull

- **The raw download stays outside the repo** (Downloads is fine). Only the trimmed file the script writes is committed.
- **Keys and tokens live in environment variables**, never in a file or a chat.
- **No places and no medical records**, ever. See [TAKEOUT.md](TAKEOUT.md) and the photo rule in [pictures.md](.claude/rules/pictures.md).
  One exception, my call (#456): the Foodie map shows a dot for each place I reviewed, at a position rounded to about 1 km,
  with no name. Only my hand-picked top 10 (`content/foodie/top10.json`) are ever named.
- **Each pull's file keeps the day it was pulled**, so the page and `/debug/` can show it.
