---
paths:
  - "PRIVACY.md"
  - "src/components/reusable/**"
  - "src/lib/saves.ts"
  - "src/scripts/**"
---
# Saved in the browser

Anything a game or setting keeps between visits (high scores, progress, a sound on/off) is saved in the browser's local
storage, never in a cookie, and never sent anywhere (Deo, #142).

- **One list:** every key is in `src/lib/saves.ts` (`SAVES`), with what it holds.
- **Transparent:** each key is named in [PRIVACY.md](../../PRIVACY.md), and /debug/ shows each one with what's saved in this
  browser. The build stops if a key in `SAVES` is missing from PRIVACY.md.
- **One page:** `/privacy/` (`src/pages/privacy.astro`, linked in the footer) shows PRIVACY.md itself, so there is no second
  copy to keep in step.
- **Master reset** (Settings, #724): the reusable `MasterReset` removes every key in `SAVES`, the visitor source and the pages
  saved for offline, after asking. A key that isn't in `SAVES` would survive it. It asks for a connection, because the site
  can't open again without one, and it stops games that save as the page closes from bringing their save back.
- **New game?** If it has a high score or progress worth keeping, save it: add its key to `SAVES` and PRIVACY.md, take
  the key as a `saveKey` prop (`''` saves nothing), wrap reads and writes in try/catch (private mode), and give it a
  live summary in `src/scripts/gimmickSummaries.ts`.
