// Counts how much of Mentour Pilot's "Aviation Accidents explained" playlist Deo has watched, from a Google
// Takeout watch history, for the card on the Aviation tab (#514).
//
//   node scripts/mentour-from-history.mjs path/to/watch-history.html [--out content/aviation/mentour-pilot.json]
//   node scripts/mentour-from-history.mjs path/to/watch-history.json
//   node scripts/mentour-from-history.mjs path/to/watch-history.html --unwatched not-watched.txt
//
// The full steps (Takeout, refreshing the playlist list, checking the card) are in content/aviation/README.md.
// --unwatched also writes a list of the playlist's videos not watched yet (place, length and link) to that file, for you;
// keep it out of the repo.
//
// Get the file from takeout.google.com: only "YouTube and YouTube Music" → history. Takeout's default format is
// HTML (watch-history.html); JSON works too. It's in Takeout/YouTube and YouTube Music/history/. Never commit it
// (.gitignore skips it): it's your whole viewing history. Only the totals this writes go into the repo.
//
// Only videos in content/aviation/mentour-playlist.json count (the playlist's ids and lengths, copied from
// YouTube by hand; add new videos at the end when the playlist grows). No ranking, no titles, nothing else from
// the history: how many of the playlist's videos were watched, how many times in all, their hours (each watched
// video's length once), the whole playlist's hours, the months of the first and latest watch, and `map`, one character
// per playlist video in playlist order (1 watched, 0 not yet) for the card's LED grid (#514).
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const file = args.find((a, i) => !a.startsWith('--') && !['--out', '--unwatched'].includes(args[i - 1]));
if (!file) {
  console.error('Usage: node scripts/mentour-from-history.mjs path/to/watch-history.html [--out content/aviation/mentour-pilot.json]');
  process.exit(1);
}
const outAt = args.indexOf('--out');
const OUT = outAt >= 0 ? args[outAt + 1] : 'content/aviation/mentour-pilot.json';
const todoAt = args.indexOf('--unwatched');
const TODO = todoAt >= 0 ? args[todoAt + 1] : '';
const playlist = JSON.parse(readFileSync('content/aviation/mentour-playlist.json', 'utf8'));
const length = new Map(playlist.videos);

const raw = readFileSync(file, 'utf8');
const history = raw.trimStart().startsWith('<') ? fromHtml(raw) : JSON.parse(raw);

// Takeout's HTML export: one card per viewing, "Watched <a href=video>Title</a><br><a href=channel>Channel</a><br>date".
// Turned into the same shape as the JSON export ({ titleUrl, time }). Same reader as scripts/botw-from-history.mjs.
function fromHtml(html) {
  const items = [];
  const re = /Watched\s*<a href="([^"]+)">[\s\S]*?<\/a><br>(?:<a href="[^"]*">[\s\S]*?<\/a><br>)?([^<]*)<br>/g;
  for (const m of html.matchAll(re)) {
    const when = new Date(m[2].replace(/\s+[A-Z]{2,5}$/, '').replace(/ /g, ' '));
    items.push({ titleUrl: m[1].replace(/&amp;/g, '&'), time: Number.isNaN(when.getTime()) ? '' : localStamp(when) });
  }
  return items;
}

// The date and time as written in the export (the viewer's own time zone), sortable as text.
function localStamp(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

const watched = new Set();
let views = 0;
let first = '';
let last = '';
let historyTo = '';
for (const item of history) {
  if (item.time && item.time > historyTo) historyTo = item.time;
  if (!item.titleUrl) continue; // removed or private videos have no link
  let id = null;
  try {
    id = new URL(item.titleUrl.replace(/\\u003d/g, '=')).searchParams.get('v');
  } catch {
    continue;
  }
  if (!id || !length.has(id)) continue;
  watched.add(id);
  views += 1;
  if (item.time) {
    if (!first || item.time < first) first = item.time;
    if (!last || item.time > last) last = item.time;
  }
}

const hours = (seconds) => Math.round(seconds / 360) / 10;
const stats = {
  _about:
    'Written by scripts/mentour-from-history.mjs from a Takeout watch history: only videos in mentour-playlist.json. Hours = each watched video once. map: one character per playlist video, in order (1 watched).',
  pulled: historyTo.slice(0, 10),
  playlist: playlist.videos.length,
  watched: watched.size,
  views,
  hours: hours([...watched].reduce((sum, id) => sum + length.get(id), 0)),
  playlistHours: hours(playlist.videos.reduce((sum, [, s]) => sum + s, 0)),
  first: first.slice(0, 7),
  last: last.slice(0, 7),
  map: playlist.videos.map(([id]) => (watched.has(id) ? '1' : '0')).join(''),
};
writeFileSync(OUT, JSON.stringify(stats, null, 2) + '\n');
console.error(
  `Wrote ${OUT}: ${stats.watched} of ${stats.playlist} watched (${stats.views} views, ${stats.hours} of ${stats.playlistHours} hours), ${stats.first} to ${stats.last}.`,
);

if (TODO) {
  const clock = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  };
  const list = playlist.url.split('list=')[1];
  const left = playlist.videos.map(([id, s], i) => ({ n: i + 1, id, s })).filter((v) => !watched.has(v.id));
  const total = left.reduce((sum, v) => sum + v.s, 0);
  const lines = [
    `${playlist.channel} - ${playlist.name}: videos not watched yet`,
    `${left.length} of ${playlist.videos.length}, ${clock(total)} in all. History up to ${stats.pulled}.`,
    '',
    ...left.map((v) => `#${v.n}  ${clock(v.s)}  https://www.youtube.com/watch?v=${v.id}&list=${list}`),
  ];
  writeFileSync(TODO, lines.join('\n') + '\n');
  console.error(`Wrote ${TODO}: ${left.length} not watched yet.`);
}
