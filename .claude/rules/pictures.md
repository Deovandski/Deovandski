---
paths:
  - "content/**/*.{jpg,jpeg,png,webp}"
  - "public/**"
  - "src/assets/**"
  - "src/components/**"
  - "src/pages/**/*.astro"
  - "scripts/convert-heic.mjs"
  - "scripts/photos-*"
  - "scripts/strip-gps.mjs"
---
# Pictures and photos

## Pictures are clickable

Every picture on the site opens bigger when pressed, in the one photo viewer
(`src/components/reusable/PhotoViewer.astro`, already in `src/layouts/Base.astro`). Nothing to wire
up: any `<img>` with alt text opens by itself, and so does a link straight to an image file.

- **Give every content picture real alt text.** The alt is the viewer's caption. `alt=""` means
  decorative, and those don't open.
- **Dates:** the viewer shows a date under the caption when it knows one: `data-date="YYYY-MM-DD"`
  (or `data-date-label="Circa 2013"`) on the picture, or a `YYYY-MM-DD` at the start of its file name.
- **Bigger copy:** pass `data-full` with a large `getImage()` copy when the page only ships a small
  size (as `FamilyFacet.astro` does). Otherwise the viewer uses the largest size in the srcset.
- **Galleries** use `PhotoGrid` (its buttons carry `data-gallery`, so ‹ › step through the grid).
- **Opt out** with `data-no-zoom` on a picture or its container (game sprites, decorations). Pictures in
  links, buttons, the header, maps and games are already skipped.

## Photos never keep their location

Deo's rule (#373): no photo in the repo or on the site carries a location. Phones save GPS in every picture, so strip it
from **every** new photo before committing, whatever the tab (travel, pets, cooking, galleries, anything under `content/`).

- **`npm run photos:strip-gps`** takes only the location out of every picture in the repo, wherever it is (`content/`, `src/`,
  `public/`): JPEG, PNG, WebP, HEIC, AVIF, TIFF, GIF, SVG and more, in EXIF and XMP (#626). It works in place and without
  re-encoding the picture, so the date taken and the orientation keep working. It also runs before every build (npm's
  `prebuild`, after `convert-heic`).
- **What it can't strip safely** (compressed details, the video inside a motion photo) it lists by name, and the build stops:
  save that picture again without its location, or leave it out.
- **`node scripts/strip-gps.mjs --check`** changes nothing and fails if a picture still has a location. Pull requests turn red
  on it; the deploy runs it and warns.
- **Not covered:** videos, and places written as words (a caption, a file name) or visible in the picture. Look for those
  yourself.
- Photos copied in from Deo's computer: strip them as you copy (`jpegtran -copy none`, turning the picture upright first
  if it relied on the EXIF orientation), or run the script before committing. Check before you push.
- Never read a photo's location to place it anywhere (a pin, a caption). Travel pins come from the folders.
- **Git history keeps what a fix removed:** stripping GPS from a file leaves the old copy, location and all, in the repo's
  history. `scripts/photos-history-rewrite.ps1` (Windows; it drives `scripts/photos-history-rewrite.mjs`) resizes any photo
  over 2400px, then drops every old photo version and every copy that still holds a location from the history, step by
  step with a typed confirmation before each change. It rewrites history (every commit hash changes), so only Deo runs it,
  after merging or closing open pull requests; start with `-ReportOnly`. The steps and what's left afterwards (re-clone,
  the GitHub Support request it writes) are at the top of both scripts.
