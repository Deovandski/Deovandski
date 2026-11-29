# Anime tab

| File | What it holds |
|---|---|
| `top39.md` | My top 39 anime, with what each one meant to me. Edit it by hand. |
| `mal.json` | My whole MyAnimeList list, trimmed: what Taste DNA and the ▶ Play game read (#394, #396). Written by `npm run mal`; don't edit it by hand. |
| `top39-series.json` | The top 39 entries that are a whole series (Monogatari, Fate…), linked to their MyAnimeList shows. Every other entry is matched by its title. The build stops if an entry matches nothing. |

## Refresh the MyAnimeList list (whenever you like)

It takes about a minute. My list is public, so no key is needed.

1. **Download it.** In PowerShell, from the repo's folder:

   ```powershell
   npm run mal
   ```

   It reads my list from MyAnimeList as `Deovandski`, 300 shows a request, resting 1.5 seconds between
   requests (4 requests for about 1,000 shows). The full download goes to `Downloads\mal-animelist.json`,
   outside the repo. Then it writes `content/anime/mal.json` and prints a summary: how many shows, how many
   of each status, my average score next to MAL's, and my top genres.
2. **Check it:** `npm run build`, then open `/debug/`: under "Data refreshed", MyAnimeList shows today's date.
3. **Open a PR** with `content/anime/mal.json`.

Claude can do this for you through your browser (the built-in browser opens MyAnimeList like any visitor).

### What goes in the repo

Only what a gimmick needs, for each show: its MyAnimeList number, title (Japanese and English), my status
(watching, completed, on hold, dropped or plan to watch), my score, the episodes I watched and the day I
finished, plus the show's type, airing year, episode count, genres, demographic and MAL's average score.
Never notes, tags or pictures, even though the download has some of them. The list is public on my profile
anyway.

### If MyAnimeList turns the script away

MyAnimeList sometimes blocks requests that don't come from a browser. The script then prints the list's links.
Open each one in a browser and save the page as a `.json` file, until a page shows only `[]`, then:

```powershell
node scripts/mal-anime.mjs $HOME\Downloads\mal-0.json $HOME\Downloads\mal-300.json $HOME\Downloads\mal-600.json $HOME\Downloads\mal-900.json
```

Saving the same page twice does no harm: a show is kept once.

### With a MyAnimeList Client ID (optional)

The official API also has each show's studios. Make a Client ID at MyAnimeList: Account Settings › API ›
Create ID, app type "Other", with my MAL profile as the homepage. Keep it out of the repo, then:

```powershell
$env:MAL_CLIENT_ID="your-client-id"; npm run mal
```

The same file comes out, with `studios` added and `"source": "api"`. MyAnimeList's API agreement asks to keep
the Client ID secret, so never paste it into a file here or into a chat.

### Other names

`npm run mal -- --user SomeoneElse` pulls another public list, for anyone who clones the project.
`--raw <path>` puts the full download somewhere other than Downloads.
