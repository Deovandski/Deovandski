// Takes the location out of every photo under content/ (Deo's rule: no exact places in the repo or on the site).
// Runs before every build (npm "prebuild", after convert-heic) and on its own with `npm run photos:strip-gps`.
//
// Only the GPS part of a JPEG's EXIF is removed, in place and without re-encoding the picture: the GPS block's
// entries and the values they point to are zeroed and its entry count set to 0. Everything else stays, so the
// date taken (read by src/lib/photoDate.ts) and the orientation keep working. A photo with no GPS is left
// byte-for-byte alone. `--check` changes nothing and exits with an error if any photo still has a location.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = 'content';
const CHECK = process.argv.includes('--check');
const SIZES = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

/** Removes the GPS block from one EXIF (TIFF) buffer, in place. Returns true if it held a location. */
function stripTiff(t) {
  if (t.length < 8) return false;
  const le = t.toString('ascii', 0, 2) === 'II';
  const u16 = (o) => (le ? t.readUInt16LE(o) : t.readUInt16BE(o));
  const u32 = (o) => (le ? t.readUInt32LE(o) : t.readUInt32BE(o));
  const w16 = (o, v) => (le ? t.writeUInt16LE(v, o) : t.writeUInt16BE(v, o));
  const ifd0 = u32(4);
  if (ifd0 + 2 > t.length) return false;
  let gps = 0;
  for (let i = 0, n = u16(ifd0); i < n; i++) {
    const e = ifd0 + 2 + i * 12;
    if (e + 12 > t.length) break;
    if (u16(e) === 0x8825) gps = u32(e + 8);
  }
  if (!gps || gps + 2 > t.length) return false;
  const count = u16(gps);
  if (!count) return false;
  for (let i = 0; i < count; i++) {
    const e = gps + 2 + i * 12;
    if (e + 12 > t.length) break;
    const bytes = (SIZES[u16(e + 2)] ?? 1) * u32(e + 4);
    if (bytes > 4) {
      const at = u32(e + 8);
      if (at + bytes <= t.length) t.fill(0, at, at + bytes);
    }
    t.fill(0, e, e + 12);
  }
  w16(gps, 0);
  return true;
}

/** Walks a JPEG's segments and strips GPS from its EXIF. Returns true if the file changed. */
function stripJpeg(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return false;
  let i = 2;
  let changed = false;
  while (i + 4 <= buf.length && buf[i] === 0xff) {
    const marker = buf[i + 1];
    if (marker === 0xda || marker === 0xd9) break; // start of the picture data: no more metadata
    const len = buf.readUInt16BE(i + 2);
    if (marker === 0xe1 && buf.toString('ascii', i + 4, i + 10) === 'Exif\0\0') {
      changed = stripTiff(buf.subarray(i + 10, i + 2 + len)) || changed;
    }
    i += 2 + len;
  }
  return changed;
}

let found = 0;
for (const file of walk(ROOT)) {
  if (!['.jpg', '.jpeg'].includes(extname(file).toLowerCase())) continue;
  const buf = readFileSync(file);
  if (!stripJpeg(buf)) continue;
  found++;
  if (CHECK) console.error(`has a location (GPS): ${file}`);
  else writeFileSync(file, buf);
}
if (CHECK && found) {
  console.error(`${found} photo(s) still carry a location. Run: npm run photos:strip-gps`);
  process.exit(1);
}
if (!CHECK && found) console.log(`Removed the location (GPS) from ${found} photo(s).`);
