# Board Games pictures

Board/Card Games › Board Games (#117). One folder per game, named after the game with dashes for spaces
(`Ticket-to-Ride/`, `Catan/`; a double dash keeps a real hyphen). Each folder becomes a banner with the game's name and
its pictures under it, like the Cooking tab. Games are shown A to Z.

- Name pictures `YYYY-MM-DD-HHMMSS-<What's-in-it>.jpg`: the local date and time taken (the date is the caption) and a
  short description (the photo viewer's caption, after the game's name; a double dash `--` for a hyphen). About 2400px on
  the long side, metadata (EXIF, GPS) stripped, like Cooking.
- A name a folder can't hold (a colon) goes in `names.json`: `{ "Firefly-The-Game": "Firefly: The Game" }`.
- Card games go in `content/cardgames/` the same way.
- Drop pictures in and push; the tab rebuilds.
