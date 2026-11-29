// Shrinks oversized photos under content/ to the largest size the site ever shows, in place (B2 of the
// performance review). The photo viewer's biggest copy is 1800px, so a 4000px phone photo only makes the repo, the
// deploy's checkout and every cold image build heavier. This keeps 2400px on the long side (headroom over 1800px).
//
//   npm run photos:resize              resize every JPEG over 2400px, in place
//   npm run photos:resize -- --check   change nothing; list oversized photos and exit 1 if there are any
//
// - JPEG stays JPEG (quality 88, mozjpeg). At this size WebP saves only ~5% more, and JPEG keeps strip-gps.mjs,
//   photoDate.ts (EXIF dates) and jpegtran working as they are.
// - The picture is turned upright first (EXIF orientation baked in), and the EXIF is kept so the date taken stays.
//   GPS is then removed by strip-gps.mjs, which npm's prebuild runs anyway: run `npm run photos:strip-gps` after this.
// - PNGs (screenshots, pixel art) are left alone: resizing them would blur them.
// - Git history keeps the old full-size files, so this shrinks the working copy and the deploy's shallow checkout,
//   not a full clone.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const MAX = 2400;
const CHECK = process.argv.includes('--check');
const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));

let count = 0;
let before = 0;
let after = 0;
for (const f of walk('content').filter((p) => /\.jpe?g$/i.test(p))) {
  const meta = await sharp(f).metadata();
  const upright = (meta.orientation ?? 1) >= 5; // 90° turns swap width and height
  const long = Math.max(meta.width ?? 0, meta.height ?? 0);
  if (long <= MAX) continue;
  count++;
  const size = statSync(f).size;
  before += size;
  if (CHECK) {
    console.log(`${f}  ${upright ? `${meta.height}×${meta.width}` : `${meta.width}×${meta.height}`}  ${(size / 1e6).toFixed(1)} MB`);
    continue;
  }
  const out = await sharp(f)
    .rotate()
    .resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
    .keepExif()
    .withExifMerge({ IFD0: { Orientation: '1' } })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  writeFileSync(f, out);
  after += out.length;
}
if (CHECK) {
  console.log(count ? `photos-resize: ${count} photo(s) over ${MAX}px (${(before / 1e6).toFixed(0)} MB). Run npm run photos:resize.` : `photos-resize: no photo over ${MAX}px`);
  process.exit(count ? 1 : 0);
}
console.log(`photos-resize: ${count} photo(s) resized to ${MAX}px, ${(before / 1e6).toFixed(0)} MB → ${(after / 1e6).toFixed(0)} MB. Now run npm run photos:strip-gps.`);
