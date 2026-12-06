# Pets tab

One folder per pet. The Pets tab shows them as a row of round portraits
(Bidu, Fluffy, Peeta, then Others); picking one shows that pet's photos below.

    content/pets/bidu/
    content/pets/fluffy/
    content/pets/peeta/
    content/pets/others/<Pet>/

## Others (#493)

Other people's pets I've met, many in one sub-tab: one folder per pet inside
`content/pets/others/`, each shown under its own banner with its name (A to Z).
Photos go in the pet's folder, named like the ones below (no date needed:
`01-Caesar-looking-up-for-head-scratches.jpg`). A name the folder can't hold goes in
`content/pets/others/pets.json`: `{ "Caesar": { "name": "Caesar a.k.a Big Poppa" } }`.
The round portrait is `cover` for `others` in `PETS` (`src/lib/pets.ts`).

Doggos and cattos without a name go in `content/pets/others/Random-Encounters/`: they show under the
**Random Encounters** banner, always last, after every named pet (#510). Their captions are just what's
in the photo (no name in front). The banner appears once the folder holds a photo.

## Bidu, Fluffy and Peeta

In each folder:

- Drop photos straight in and push. They're shown in filename order, so start
  each name with the day it was taken: `2022-04-02-first-day-home.jpg`,
  `2024-10-13-I-wanna-play.jpg`, … (`2026-04-…` when you only know the month;
  plain numbers like `01-…` still work too). Several photos on one day? Add the
  time as HHMMSS: `2024-05-04-134837-Rueiro.jpg`.
- No date at all? Use month `00`, like `2016-00-01-lil-princess.jpg`: those go before
  that year's dated photos, numbered in the order you want them.
- The rest of the filename becomes the photo's caption (on the grid, in the zoomed
  view and for screen readers): `2024-10-13-I-wanna-play.jpg` shows as "I wanna play".
- `_intro.md` is the text shown above that pet's photos.
- The round portrait in the selector: set `cover` for that pet in `PETS`
  (`src/lib/pets.ts`) to part of a filename in the folder, or add a `_cover.jpg`
  (or .png/.webp). Without either, the pet's first photo is used.
- Optional big picture above the grid: set `hero` the same way. `_intro.md` then shows as a
  centered title above it. Start its filename with `_` to keep it out of the grid.
- Optional `_outro.md` is shown centered after the photos (Bidu's farewell line).
- Formats: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif` (iPhone `.heic` saved as
  `.jpg` is converted automatically at build time). Full-size originals are fine.

To add, remove or reorder pets, edit `PETS` in `src/lib/pets.ts`. `DEFAULT_PET` there is the pet
shown when the tab opens (Peeta for now).
