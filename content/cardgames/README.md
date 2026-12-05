# Card Games pictures

The Card Games tab (#117, its own tab since #461). One folder per game, named after the game with dashes for spaces
(`Magic-The-Gathering/`, `Uno/`; a double dash keeps a real hyphen). Each folder becomes a banner with the game's name
and its pictures under it, like the Cooking tab. Games are shown A to Z.

- Name pictures `YYYY-MM-DD-HHMMSS-<What's-in-it>.jpg`: the local date and time taken (the date is the caption) and a
  short description (the photo viewer's caption, after the game's name; a double dash `--` for a hyphen). About 2400px on
  the long side, metadata (EXIF, GPS) stripped, like Cooking.
- `games.json` holds, per game folder, a name the folder can't (a colon) and its win/loss record for the glass
  `WinLossMeter` under its banner (#364): `{ "Firefly-The-Game": { "name": "Firefly: The Game", "record": 0.5 } }`.
  `record` runs from -1 (all wins) through 0 (even, the middle) to 1 (all losses); "½ into loss" is 0.5, counted from
  the middle. `"off"` shows the meter turned off; leave `record` out for no meter. Or give the tally instead,
  `"wins": 1, "losses": 5`, and the record is worked out from it (Magic: The Gathering does, #487). On a wide screen
  the meter sits inside the banner, at its far end; on a phone it stays under it.
- MTG's split-flap Win vs Loss card sits under its banner (`content/mtg.md` sets it), instead of a meter.
- Board games go in `content/boardgames/` the same way.
