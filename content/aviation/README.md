# Aviation: the Mentour Pilot card

The Aviation tab's card (#514) shows how much of Mentour Pilot's **Aviation Accidents explained** playlist I've
watched: one LED per video, in playlist order, green for watched and red for not yet, plus the totals. No ranking, no
titles. Only that playlist counts:

https://www.youtube.com/watch?v=cIOunJpIuxI&list=PLiNyr6QSO28P2bKMcv2O_lK83jsR0A9-W

| File | What it is | Who writes it |
|---|---|---|
| `mentour-playlist.json` | The playlist: each video's YouTube id and length in seconds, in playlist order (public). | By hand, when the playlist grows (step 2) |
| `mentour-pilot.json` | The totals the card shows, and `map` (one character per video: 1 watched, 0 not yet). | `scripts/mentour-from-history.mjs` |
| `../aviation-mentour.md` | My words under the card. | By hand |

The card itself is `src/components/MentourCard.astro` (the reusable `LedMatrix`, as a display).

## Updating it

### 1. Get your YouTube watch history (Google Takeout)

1. Go to [takeout.google.com](https://takeout.google.com), press **Deselect all**, then tick only **YouTube and YouTube
   Music**. Under its options, keep only **history**. HTML (the default) or JSON both work.
2. Download it and unzip it. The file is `Takeout/YouTube and YouTube Music/history/watch-history.html`.
3. It's your whole viewing history: **never put it in the repo.** `.gitignore` skips `watch-history.*`, but keep it in
   Downloads anyway. (It's the same file the BOTW pull reads.)

### 2. Refresh the playlist list (only if Mentour added videos)

The script only counts videos in `mentour-playlist.json`. It was copied from the playlist on 2026-12-06 (170 videos).
If the playlist on YouTube has more now:

1. Open the playlist link above in a browser and scroll to the very bottom, so every video has loaded.
2. Open the browser's console (F12 › Console), paste this and press Enter:

   ```js
   copy(JSON.stringify([...document.querySelectorAll('ytd-playlist-video-renderer')].map((v) => {
     const id = new URL(v.querySelector('a#video-title').href).searchParams.get('v');
     const t = (v.querySelector('ytd-thumbnail-overlay-time-status-renderer, badge-shape')?.textContent ?? '').trim();
     return [id, t.split(':').map(Number).reduce((s, n) => s * 60 + n, 0)];
   })));
   ```

   It copies a list like `[["cIOunJpIuxI",3078],["Dl-Fl66Jfao",1878],…]`.
3. Paste it over the `"videos"` list in `mentour-playlist.json`, and set `"copied"` to today's date. Check the count
   matches the playlist page, and that no length is 0 (YouTube sometimes hasn't drawn one yet; scroll and run it again).

Or ask Claude: "refresh the Mentour playlist". It can do the same through the built-in browser (that's how the first copy
was made).

### 3. Run the pull

From the repo folder:

```sh
node scripts/mentour-from-history.mjs "$HOME/Downloads/Takeout/YouTube and YouTube Music/history/watch-history.html"
```

On Windows PowerShell, the same with `"$env:USERPROFILE\Downloads\Takeout\YouTube and YouTube Music\history\watch-history.html"`.

It prints something like `155 of 170 watched (202 views, 96.7 of 105.6 hours), 2022-05 to 2026-11` and rewrites
`mentour-pilot.json`. Its `pulled` date is the newest day in the history, which Tech Specs and /debug/ show.

Want the list of videos you haven't watched yet? Add `--unwatched "$HOME/Downloads/mentour-not-watched.txt"`: place in
the playlist, length and link for each. It's for you, not the repo.

### 4. Check and commit

1. `npm run build`, then open the Aviation tab (from the home page too): the lights should come on one by one, and the
   numbers match what the script printed.
2. Commit `mentour-pilot.json` (and `mentour-playlist.json` if you refreshed it). Nothing else from the history.
3. The card's months, "as of" date and the screen-reader sentence are new English text each time: they wait for the next
   translation batch (CLAUDE.md, Translations). The counts are written as `155 / 170`, so they never need translating.

## What it keeps, and never keeps

- **Keeps:** which playlist videos I watched (one light each), how many times in all, their hours (each watched video's
  length once), the whole playlist's hours, and the months of the first and latest one.
- **Never:** titles, rankings, or anything else from the viewing history. The pull is listed in `content/data-pulls.json`
  (id `mentour`) and DATA-PULLS.md.
