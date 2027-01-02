// The photo tools on made-up pictures in a temporary folder: no location gets through, big photos shrink, iPhone photos
// become JPEGs, and the report on old photos in git's history counts the right ones. Run with `npm test`. The first ones are
// from Deovandski-repo-template (tools/test-photos.ts).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { test } from 'node:test';
import { crc32, deflateSync } from 'node:zlib';
import sharp from 'sharp';
import { workshop } from './testing/workshop.mjs';

const PLACE = { IFD0: { Make: 'Phone' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '44/1 58/1 0/1' } };
const picture = (width = 40, height = 30) => sharp({ create: { width, height, channels: 3, background: '#357' } });
const pixels = (file) => sharp(fs.readFileSync(file)).raw().toBuffer();

// ---------------------------------------------------------------- locations

const shop = workshop();
const strip = (...args) => shop.run('strip-gps.mjs', args);

for (const kind of ['jpeg', 'png', 'webp', 'avif']) {
  test(`a location in a ${kind} is found, then removed, and the picture stays the same`, async () => {
    const file = shop.write(`海.${kind}`, await picture().withExif(PLACE).toFormat(kind).toBuffer());
    const size = fs.statSync(file).size;
    const before = await pixels(file);
    assert.equal(strip('--check', file).code, 1);
    assert.equal(strip(file).code, 0);
    assert.equal(strip('--check', file).code, 0);
    assert.equal(fs.statSync(file).size, size);
    assert.ok((await pixels(file)).equals(before));
    assert.ok(fs.readFileSync(file).includes('Phone'), 'the rest of what the phone wrote is still there');
  });
}

test('a location written as text (XMP) goes too', () => {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg"><x exif:GPSLatitude="44,58N" a="1"/><exif:GPSLongitude>96W</exif:GPSLongitude></svg>';
  const file = shop.write('map.svg', svg);
  assert.equal(strip('--check', file).code, 1);
  assert.match(strip(file).said, /Removed the location from 1 of 1/);
  assert.doesNotMatch(shop.read('map.svg'), /GPS|44,58|96W/);
  assert.match(shop.read('map.svg'), /a="1"/);
});

/** A PNG with one more block of text in it. */
async function pngWith(type, data) {
  const png = await picture().png().toBuffer();
  const body = Buffer.concat([Buffer.from(type), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([png.subarray(0, 33), length, body, sum, png.subarray(33)]); // right after its first block
}

test('what cannot be stripped safely is named, and fails', async () => {
  const xmp = Buffer.from('<x exif:GPSLatitude="44,58N"/>');
  const exif = (await sharp(await picture().withExif(PLACE).jpeg().toBuffer()).metadata()).exif;
  const hex = Buffer.from(`\nexif\n ${exif.length}\n${exif.toString('hex')}`);
  const odd = {
    'utf16.jpg': [Buffer.from('exif:GPSLatitude="44,58N"', 'utf16le'), /XMP is UTF-16/],
    'split.jpg': [
      Buffer.from('http://ns.adobe.com/xmp/extension/\0 exif:GPSLatitude="1"'),
      /split over several blocks/,
    ],
    'strange.jpg': [Buffer.from('exif:GPSLatitude is 44'), /a way this tool does not know/],
    'motion.jpg': [Buffer.from('....\xa9xyz\0\0\0\0+44.97-093.26/', 'latin1'), /video inside it/],
    'packed.jxl': [Buffer.from('....JXL ....brobExif....'), /compressed, so they cannot be read/],
    'lfs.jpg': [Buffer.from('version https://git-lfs.github.com/spec/v1'), /git lfs pull/],
    'z.png': [
      await pngWith('zTXt', Buffer.concat([Buffer.from('XML\0\0'), deflateSync(xmp)])),
      /compressed or hex text/,
    ],
    'i.png': [
      await pngWith('iTXt', Buffer.concat([Buffer.from('XML\0\x01\0en\0\0'), deflateSync(xmp)])),
      /compressed or hex/,
    ],
    'hex.png': [
      await pngWith('zTXt', Buffer.concat([Buffer.from('Raw profile type exif\0\0'), deflateSync(hex)])),
      /hex/,
    ],
  };
  for (const [name, [content, why]] of Object.entries(odd)) {
    const { code, said } = strip(shop.write(name, content));
    assert.equal(code, 1, name);
    assert.match(said, why, name);
    assert.match(said, /1 picture\(s\) still need you/);
  }
  const broken = shop.write('broken.png', await pngWith('zTXt', Buffer.from('XML\0\0not zipped')));
  assert.equal(strip(broken).code, 0, 'nobody can read that text');
});

test('a picture without a location is left alone, and a folder is read whole', async () => {
  const file = shop.write('album/deep/plain.png', await picture().png().toBuffer());
  shop.write('album/notes.txt', 'exif:GPSLatitude="1"');
  const before = fs.readFileSync(file);
  const { code, said } = strip(shop.at('album'));
  assert.equal(code, 0);
  assert.match(said, /1 pictures checked: none carries a location/);
  assert.ok(fs.readFileSync(file).equals(before));
});

// ---------------------------------------------------------------- sizes and formats

test('a photo over 2400 px shrinks to it, upright; a small one stays as it is', async () => {
  const album = workshop();
  album.write('content/a/big.jpg', await picture(3000, 1000).withMetadata({ orientation: 6 }).jpeg().toBuffer());
  const small = album.write('content/small.jpg', await picture(300, 100).jpeg().toBuffer());
  const before = fs.readFileSync(small);
  const check = album.run('photos-resize.mjs', ['--check']);
  assert.equal(check.code, 1);
  assert.match(check.said, /big\.jpg {2}1000×3000/);
  assert.equal(album.run('photos-resize.mjs').code, 0);
  const { width, height, orientation } = await sharp(fs.readFileSync(album.at('content/a/big.jpg'))).metadata();
  assert.deepEqual([width, height, orientation], [800, 2400, 1]);
  assert.ok(fs.readFileSync(small).equals(before));
  assert.match(album.run('photos-resize.mjs', ['--check']).said, /no photo over 2400px/);
});

test('the HEIC converter only touches files that are HEIC inside', async () => {
  const album = workshop();
  const jpeg = await picture().jpeg().toBuffer();
  const files = { 'content/a.jpg': jpeg, 'content/b.heic': jpeg, 'content/short.png': 'x', 'content/notes.md': 'x' };
  for (const [name, content] of Object.entries(files)) album.write(name, content);
  // A HEIC whose JPEG is there already isn't converted again.
  album.write('content/c.heic', Buffer.from('\0\0\0\x18ftypheic\0\0\0\0', 'latin1'));
  album.write('content/c.jpg', jpeg);
  const { code, said } = album.run('convert-heic.mjs');
  assert.deepEqual([code, said], [0, '']);
  assert.deepEqual(fs.readdirSync(album.at('content')).sort(), [
    'a.jpg',
    'b.heic',
    'c.heic',
    'c.jpg',
    'notes.md',
    'short.png',
  ]);
});

// ---------------------------------------------------------------- old photos in git's history

test("the report on git's history: old versions, and deleted photos with a location; nothing changes", async () => {
  const album = workshop();
  const env = { ...process.env, GIT_CONFIG_GLOBAL: album.write('gitconfig', ''), GIT_CONFIG_NOSYSTEM: '1' };
  const git = (...args) => execFileSync('git', args, { cwd: album.at('repo'), env, encoding: 'utf8', stdio: 'pipe' });
  const commit = (message) => {
    git('add', '-A');
    git('-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-qm', message);
  };
  const place = (width) => picture(width).withExif(PLACE).jpeg().toBuffer();
  album.write('repo/content/a.jpg', await place(40));
  album.write('repo/content/gone-with-place.jpg', await place(41));
  album.write('repo/content/gone.jpg', await picture(42).jpeg().toBuffer());
  album.write('repo/content/gone.png', await picture(43).png().toBuffer());
  git('init', '-q', '-b', 'main');
  commit('first');
  album.write('repo/content/a.jpg', await picture(2500).jpeg().toBuffer());
  for (const name of ['gone-with-place.jpg', 'gone.jpg', 'gone.png']) fs.rmSync(album.at('repo/content', name));
  commit('second');
  git('clone', '-q', '--mirror', album.at('repo'), album.at('mirror.git'));

  const report = (...args) => album.run('photos-history-rewrite.mjs', args);
  const some = report('mirror.git');
  assert.equal(some.code, 0, some.said);
  assert.match(some.said, /To drop: 2 old picture versions/);
  assert.match(some.said, /1 older versions of pictures still on main/);
  assert.match(some.said, /1 pictures no longer on main that still hold GPS/);
  assert.match(some.said, /2 of the 2 hold GPS coordinates/);
  assert.match(some.said, /Kept: every file on main as it is today \(1 files\)/);
  assert.match(some.said, /1 photos on main are still over 2400px/);
  assert.match(some.said, /Report only: nothing changed/);
  assert.equal(album.read('mirror.git/photos-to-drop.txt').trim().split('\n').length, 2);
  assert.match(report('mirror.git', '--include-deleted').said, /To drop: 4[^]*2 other pictures no longer on main/);

  const mine = report('repo');
  assert.equal(mine.code, 2, 'never on the copy somebody works in');
  assert.match(mine.said, /isn't a bare mirror/);
  assert.match(report().said, /^Usage/);
});
