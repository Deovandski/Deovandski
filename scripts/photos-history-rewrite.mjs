// Drops old versions of photos from the repo's git history: the full-size originals that `npm run photos:resize`
// replaced, and the copies from before `strip-gps.mjs` took their location out (#373: on 29 Nov 2026, 334 of the 349
// older photo versions in history still carried GPS coordinates, readable by anyone who clones the repo).
//
// THIS REWRITES HISTORY. Every commit from the first changed one gets a new hash, so it never runs on your working
// copy and it never pushes. It works on a separate mirror clone, and you push that mirror yourself when you've read
// the report. The photos as they are on main today (and on the site) are kept byte for byte: the script stops if
// main's files would change.
//
// Steps (on your computer; needs git-filter-repo 2.47 or newer: `pip install git-filter-repo`):
//   0. Merge or close every open pull request, and let the photos:resize PR merge first if you want the full-size
//      originals gone too (run without it, only the older versions and the GPS copies go).
//   1. git clone --mirror https://github.com/Deovandski/Deovandski.git deovandski-rewrite.git
//   2. node scripts/photos-history-rewrite.mjs ../deovandski-rewrite.git              (report only: what would go)
//   3. node scripts/photos-history-rewrite.mjs ../deovandski-rewrite.git --apply      (rewrites the mirror)
//   4. In GitHub › Settings › Branches/Rules, let main take a force push for a moment, then from the mirror:
//        git push --force --mirror origin
//      Pushes to refs/pull/* fail: GitHub keeps those read-only. That's expected (see 6).
//   5. Everywhere the repo is cloned (your computer, any Claude session), delete the old clone and clone again.
//      Never push from an old clone: one `git pull` + `git push` from it brings every dropped photo back.
//   6. To purge what GitHub still holds (old pull request diffs and cached views of the GPS copies), open a request
//      in the GitHub Support portal, as GitHub's "Removing sensitive data from a repository" page describes: say the
//      old photos carried location data, and include the "First Changed Commit" and the pull request count that
//      git-filter-repo prints. Until then the repo's size on GitHub may not drop.
//
// What goes: every older version of a picture that's still on main, and any picture no longer on main (removed or
// renamed) that still holds GPS coordinates. Pictures no longer on main without a location stay, unless you ask.
//
// Options:
//   --apply              rewrite the mirror (without it: report only, nothing changes)
//   --include-deleted    also drop every picture that's no longer on main, with or without a location
//
// scripts/photos-history-rewrite.ps1 runs all of this on Windows, step by step, with checks and confirmations.
//
// Afterwards, closed pull requests no longer show their diffs, and links to old commit hashes stop working.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const repo = args.find((a) => !a.startsWith('--'));
const APPLY = args.includes('--apply');
const DELETED = args.includes('--include-deleted');
if (!repo) {
  console.error('Usage: node scripts/photos-history-rewrite.mjs <path to a fresh `git clone --mirror`> [--apply] [--include-deleted]');
  process.exit(2);
}
const dir = resolve(repo);
const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 30 });
const die = (m) => {
  console.error(`photos-history-rewrite: ${m}`);
  process.exit(2);
};

// Only ever a bare mirror: never the working copy you edit in.
if (git('rev-parse', '--is-bare-repository').trim() !== 'true') die(`${dir} isn't a bare mirror. Make one with: git clone --mirror https://github.com/Deovandski/Deovandski.git`);
const MAIN = 'refs/heads/main';
const mainTree = git('rev-parse', `${MAIN}^{tree}`).trim();

// Every blob on main today stays, wherever else it appears.
const head = new Map();
for (const line of git('ls-tree', '-r', '-l', MAIN).split('\n').filter(Boolean)) {
  const [meta, path] = line.split('\t');
  const [, , sha, size] = meta.split(/\s+/);
  head.set(path, { sha, size: Number(size) });
}
const keep = new Set([...head.values()].map((h) => h.sha));

// Every blob in history, with one path it was seen at, and its size.
const paths = new Map();
for (const line of git('rev-list', '--objects', '--all').split('\n')) {
  const i = line.indexOf(' ');
  if (i > 0) paths.set(line.slice(0, i), line.slice(i + 1));
}
const check = spawnSync('git', ['-C', dir, 'cat-file', '--batch-check=%(objectname) %(objecttype) %(objectsize)'], {
  input: [...paths.keys()].join('\n') + '\n',
  encoding: 'utf8',
  maxBuffer: 1 << 30,
});
const PICTURE = /\.(jpe?g|png|gif|webp|heic|heif|avif|tiff?)$/i;

/** True when a JPEG's EXIF holds GPS coordinates (latitude or longitude tags in its GPS block). */
function hasGps(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return false;
  for (let o = 2; o + 4 < buf.length && buf[o] === 0xff; ) {
    const marker = buf[o + 1];
    const len = buf.readUInt16BE(o + 2);
    if (marker === 0xe1 && buf.toString('latin1', o + 4, o + 10) === 'Exif\0\0') {
      const t = buf.subarray(o + 10, o + 2 + len);
      const le = t.toString('latin1', 0, 2) === 'II';
      const u16 = (x) => (x + 2 <= t.length ? (le ? t.readUInt16LE(x) : t.readUInt16BE(x)) : 0);
      const u32 = (x) => (x + 4 <= t.length ? (le ? t.readUInt32LE(x) : t.readUInt32BE(x)) : 0);
      const ifd0 = u32(4);
      for (let i = 0, n = u16(ifd0); i < n; i++) {
        const e = ifd0 + 2 + i * 12;
        if (u16(e) !== 0x8825) continue;
        const gps = u32(e + 8);
        for (let j = 0, m = u16(gps); j < m; j++) if ([1, 2, 3, 4].includes(u16(gps + 2 + j * 12))) return true;
      }
      return false;
    }
    if (marker === 0xda) break; // image data starts: no EXIF before it
    o += 2 + len;
  }
  return false;
}
/** A JPEG's width and height from its frame header, or null. */
function jpegSize(buf) {
  for (let o = 2; o + 9 < buf.length && buf[o] === 0xff; ) {
    const marker = buf[o + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { h: buf.readUInt16BE(o + 5), w: buf.readUInt16BE(o + 7) };
    o += 2 + buf.readUInt16BE(o + 2);
  }
  return null;
}
const blob = (sha) => execFileSync('git', ['-C', dir, 'cat-file', 'blob', sha], { maxBuffer: 1 << 30 });

const drop = [];
let older = 0;
let gone = 0;
let goneGps = 0;
let withGps = 0;
let bytes = 0;
for (const line of check.stdout.split('\n').filter(Boolean)) {
  const [sha, type, size] = line.split(' ');
  const path = paths.get(sha);
  if (type !== 'blob' || keep.has(sha) || !PICTURE.test(path)) continue;
  const gps = /\.jpe?g$/i.test(path) && hasGps(blob(sha));
  if (head.has(path)) older++;
  else if (gps) goneGps++;
  else if (DELETED) gone++;
  else continue;
  if (gps) withGps++;
  drop.push(sha);
  bytes += Number(size);
}

const gb = (n) => `${(n / 1e9).toFixed(2)} GB`;
const total = Number(git('count-objects', '-v').match(/size-pack: (\d+)/)[1]) * 1024;
// Photos under content/ on main still over 2400px (what photos-resize.mjs shrinks): their full size stays in history until they're resized.
const bigOnMain = [...head.entries()].filter(([p, h]) => {
  if (!p.startsWith('content/') || !/\.jpe?g$/i.test(p)) return false;
  const size = jpegSize(blob(h.sha));
  return size && Math.max(size.w, size.h) > 2400;
}).length;
console.log(`Mirror: ${dir} (${gb(total)} packed, main at ${git('rev-parse', '--short', MAIN).trim()})`);
console.log(`To drop: ${drop.length} old picture versions, ${gb(bytes)} before compression`);
console.log(`  ${older} older versions of pictures still on main (resized originals, copies from before GPS was stripped)`);
console.log(`  ${goneGps} pictures no longer on main that still hold GPS coordinates`);
if (DELETED) console.log(`  ${gone} other pictures no longer on main`);
else console.log('  (other pictures no longer on main are kept; add --include-deleted to drop them too)');
console.log(`  ${withGps} of the ${drop.length} hold GPS coordinates`);
console.log(`Kept: every file on main as it is today (${head.size} files).`);
if (bigOnMain) console.log(`Note: ${bigOnMain} photos on main are still over 2400px. Resize them first (npm run photos:resize) if you want their full-size versions out of history too.`);

const list = join(dir, 'photos-to-drop.txt');
writeFileSync(list, drop.join('\n') + '\n');
if (!APPLY) {
  console.log(`\nReport only: nothing changed. The list is in ${list}. Run again with --apply to rewrite this mirror.`);
  process.exit(0);
}
if (!drop.length) {
  console.log('Nothing to drop.');
  process.exit(0);
}

// git-filter-repo 2.47+, as `git filter-repo`, or through Python when pip's Scripts folder isn't on PATH (Windows).
const runners = [['git', ['filter-repo']], ['python', ['-m', 'git_filter_repo']], ['py', ['-m', 'git_filter_repo']], ['python3', ['-m', 'git_filter_repo']]];
const runner = runners.find(([cmd, pre]) => spawnSync(cmd, [...pre, '-h'], { encoding: 'utf8' }).stdout?.includes('--sensitive-data-removal'));
if (!runner) die('git-filter-repo 2.47 or newer not found. Install it with: pip install --upgrade git-filter-repo');
console.log('\nRewriting the mirror with git-filter-repo…');
const run = spawnSync(runner[0], [...runner[1], '--sensitive-data-removal', '--strip-blobs-with-ids', list], { cwd: dir, stdio: 'inherit' });
if (run.status !== 0) die('git-filter-repo failed; the mirror may be half-done. Delete it and clone a fresh one before trying again.');

if (git('rev-parse', `${MAIN}^{tree}`).trim() !== mainTree) die("main's files changed in the rewrite. Don't push this mirror; delete it and report the problem.");
const after = Number(git('count-objects', '-v').match(/size-pack: (\d+)/)[1]) * 1024;
console.log(`\nDone. main's files are identical. Packed size ${gb(total)} → ${gb(after)}.`);
// The request for GitHub Support (step 6), filled in from what git-filter-repo wrote.
const fr = (f) => {
  try {
    return readFileSync(join(dir, 'filter-repo', f), 'utf8');
  } catch {
    return '';
  }
};
const firsts = fr('first-changed-commits').trim().split('\n').map((l) => l.split(' ')[0]).filter(Boolean);
const prs = fr('changed-refs').split('\n').filter((l) => /^refs\/pull\/\d+\/head$/.test(l)).length;
const request = join(dir, 'github-support-request.txt');
writeFileSync(
  request,
  `Subject: Remove cached views and pull request references after a sensitive data removal (Deovandski/Deovandski)\n\n` +
    `I rewrote the history of github.com/Deovandski/Deovandski with git-filter-repo --sensitive-data-removal to remove old\n` +
    `versions of photos that carried GPS location data, and force-pushed the result.\n` +
    `Please remove the cached views and the pull request references that still point at the old commits, and run garbage\n` +
    `collection, so the location data is no longer reachable.\n\n` +
    `First Changed Commit(s): ${firsts.join(', ') || '(see filter-repo/first-changed-commits)'}\n` +
    `Pull requests whose refs point at rewritten commits: ${prs}\n`,
);
console.log(`The request for GitHub Support is ready in ${request} (step 6).`);
console.log('Nothing is pushed yet. Next: steps 4 to 6 at the top of scripts/photos-history-rewrite.mjs.');
