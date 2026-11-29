#!/usr/bin/env node
/**
 * Refreshes the Anime tab's list from MyAnimeList (#394). Steps: content/anime/README.md.
 *
 * Run it on your own computer, from the repo folder (PowerShell, or any shell):
 *
 *   npm run mal                                   downloads the list and writes content/anime/mal.json
 *   node scripts/mal-anime.mjs <saved file(s)>    imports pages saved from a browser instead (the fallback)
 *
 * The list is public, so no key is needed: it reads the same list data MAL's own list page loads
 * (myanimelist.net/animelist/<user>/load.json), 300 shows a request, resting between requests.
 * With a MAL Client ID in an environment variable it uses the official API instead, which also has studios:
 *
 *   $env:MAL_CLIENT_ID="your-client-id"; npm run mal          (PowerShell)
 *   MAL_CLIENT_ID=your-client-id npm run mal                   (macOS, Linux)
 *
 * The full download is saved outside the repo (Downloads/mal-animelist.json, or --raw <path>), so a later
 * import can reuse it. Only a trimmed copy goes in the repo: title, Japanese and English, my status, score,
 * episodes and finish date, plus the show's type, airing year, episodes, genres, demographic, MAL's average
 * score and (API only) studios. Never notes, tags, pictures or anything else from the download.
 *
 * Options: --user <name> (default Deovandski), --raw <path> (where the full download goes).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const OUT = 'content/anime/mal.json';
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  if (i < 0) return fallback;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const USER = opt('--user', 'Deovandski');
const RAW = resolve(opt('--raw', join(homedir(), 'Downloads', 'mal-animelist.json')));
const files = args;
if (!existsSync('content/anime')) {
  console.error('Run this from the repo folder (the one with package.json).');
  process.exit(1);
}

const STATUS = { 1: 'watching', 2: 'completed', 3: 'on_hold', 4: 'dropped', 6: 'plan' };
const API_STATUS = { watching: 'watching', completed: 'completed', on_hold: 'on_hold', dropped: 'dropped', plan_to_watch: 'plan' };
const API_TYPE = { tv: 'TV', movie: 'Movie', ova: 'OVA', special: 'Special', ona: 'ONA', music: 'Music', tv_special: 'TV Special', cm: 'CM', pv: 'PV' };
const DEMOGRAPHICS = new Set(['Shounen', 'Seinen', 'Shoujo', 'Josei', 'Kids']); // the API mixes these into genres
const ORDER = ['watching', 'completed', 'on_hold', 'dropped', 'plan'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** "MM-DD-YY" (the list page) or "YYYY-MM-DD" (the API) -> "YYYY-MM-DD"; null when unknown. */
function isoDate(s) {
  if (!s || typeof s !== 'string') return null;
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return m[0];
  m = s.match(/^(\d{4})-(\d{2})$/);
  if (m) return null; // a month without a day: not a finish date we can show
  m = s.match(/^(\d{2})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const yy = Number(m[3]);
  // Two-digit years: up to 10 years from now is 20xx (announced shows can be a few years out, "28" is 2028), the rest 19xx.
  const pivot = (new Date().getFullYear() + 10) % 100;
  const year = (yy <= pivot ? 2000 : 1900) + yy;
  return `${year}-${m[1]}-${m[2]}`;
}
const yearOf = (s) => (s ? Number(String(isoDate(s) ?? s).slice(0, 4)) || null : null);
const text = (v) => (v === null || v === undefined ? '' : String(v).trim()); // a title can come back as a number ("86")

/** One show from the list page's data (load.json). */
function fromList(a) {
  const genres = (a.genres ?? []).map((g) => g.name).filter(Boolean);
  return {
    id: a.anime_id,
    title: text(a.anime_title),
    en: text(a.anime_title_eng),
    status: STATUS[a.status] ?? String(a.status),
    score: a.score || null,
    eps: a.num_watched_episodes || 0,
    of: a.anime_num_episodes || null,
    type: text(a.anime_media_type_string) || null,
    year: a.anime_season?.year ?? yearOf(a.anime_start_date_string),
    genres,
    demo: (a.demographics ?? []).map((d) => d.name)[0] ?? null,
    mal: a.anime_score_val || null,
    studios: (a.anime_studios ?? []).map((s) => s.name).filter(Boolean),
    finished: isoDate(a.finish_date_string),
  };
}

/** One show from the official API (users/<user>/animelist). */
function fromApi({ node: n, list_status: s }) {
  const all = (n.genres ?? []).map((g) => g.name).filter(Boolean);
  return {
    id: n.id,
    title: text(n.title),
    en: text(n.alternative_titles?.en),
    status: API_STATUS[s?.status] ?? String(s?.status),
    score: s?.score || null,
    eps: s?.num_episodes_watched || 0,
    of: n.num_episodes || null,
    type: API_TYPE[n.media_type] ?? (n.media_type ? String(n.media_type) : null),
    year: n.start_season?.year ?? yearOf(n.start_date),
    genres: all.filter((g) => !DEMOGRAPHICS.has(g)),
    demo: all.find((g) => DEMOGRAPHICS.has(g)) ?? null,
    mal: n.mean || null,
    studios: (n.studios ?? []).map((st) => st.name).filter(Boolean),
    finished: isoDate(s?.finish_date),
  };
}

/** Trims a show to what the site keeps, dropping empty fields so the file stays small. */
function trim(x) {
  const out = { id: x.id, title: x.title };
  if (x.en && x.en !== x.title) out.en = x.en;
  out.status = x.status;
  if (x.score) out.score = x.score;
  out.eps = x.eps;
  if (x.of) out.of = x.of;
  if (x.type) out.type = x.type;
  if (x.year) out.year = x.year;
  if (x.genres.length) out.genres = x.genres;
  if (x.demo) out.demo = x.demo;
  if (x.mal) out.mal = x.mal;
  if (x.studios.length) out.studios = x.studios;
  if (x.finished) out.finished = x.finished;
  return out;
}

// ---------------------------------------------------------------- download

const listUrl = (offset) => `https://myanimelist.net/animelist/${encodeURIComponent(USER)}/load.json?status=7&offset=${offset}`;

function fallbackHelp(why) {
  console.error(`\nMyAnimeList didn't hand the list to this script (${why}).`);
  console.error('Fallback: open these links in a browser, save each page as a .json file (in Downloads),');
  console.error('and keep going until a page shows only [] :');
  for (const o of [0, 300, 600, 900, 1200]) console.error('  ' + listUrl(o));
  console.error('Then: node scripts/mal-anime.mjs <the saved files>');
  console.error('Or ask Claude to pull it through your browser.');
  process.exit(1);
}

async function downloadList() {
  const items = [];
  for (let offset = 0; offset < 20000; offset += 300) {
    if (offset) await sleep(1500); // be gentle: one request every 1.5 seconds
    let r;
    try {
      r = await fetch(listUrl(offset), { headers: { Accept: 'application/json', 'User-Agent': 'deovandski.com anime refresh (npm run mal)' } });
    } catch (e) {
      fallbackHelp(e.cause?.code ?? e.message);
    }
    if (r.status === 400) {
      console.error(`${USER}'s list isn't public (MyAnimeList said 400). Make it public, or use a Client ID (see the top of this file).`);
      process.exit(1);
    }
    if (!r.ok) fallbackHelp(`${r.status} ${r.statusText}`);
    let page;
    try {
      page = JSON.parse(await r.text());
    } catch {
      fallbackHelp('the answer was a web page, not the list');
    }
    if (!Array.isArray(page)) fallbackHelp('the answer had no list in it');
    items.push(...page);
    process.stdout.write(`  ${items.length} shows so far\r`);
    if (page.length < 300) break;
  }
  process.stdout.write('\n');
  return { source: 'list', items };
}

async function downloadApi(clientId) {
  const fields = 'list_status,alternative_titles,media_type,num_episodes,start_season,start_date,mean,genres,studios';
  let url = `https://api.myanimelist.net/v2/users/${encodeURIComponent(USER)}/animelist?fields=${fields}&limit=1000&nsfw=true`;
  const items = [];
  while (url) {
    if (items.length) await sleep(1500);
    const r = await fetch(url, { headers: { 'X-MAL-CLIENT-ID': clientId, Accept: 'application/json' } });
    if (!r.ok) {
      console.error(`The MAL API said ${r.status} ${r.statusText}: ${(await r.text()).slice(0, 300)}`);
      console.error('Check the Client ID, or run without MAL_CLIENT_ID to use the list page instead.');
      process.exit(1);
    }
    const j = await r.json();
    items.push(...(j.data ?? []));
    process.stdout.write(`  ${items.length} shows so far\r`);
    url = j.paging?.next ?? null;
  }
  process.stdout.write('\n');
  return { source: 'api', items };
}

// ---------------------------------------------------------------- import

/** Reads a saved download: this script's own (Downloads/mal-animelist.json), a list page, or an API page. */
function readSaved(path) {
  const j = JSON.parse(readFileSync(resolve(path), 'utf8'));
  if (Array.isArray(j)) return { source: 'list', items: j };
  if (j && Array.isArray(j.items) && (j.source === 'list' || j.source === 'api')) return { source: j.source, items: j.items };
  if (j && Array.isArray(j.data)) return { source: 'api', items: j.data };
  console.error(`${path} isn't a MyAnimeList list page or a download from this script.`);
  process.exit(1);
}

// ---------------------------------------------------------------- main

let raw;
if (files.length) {
  const parts = files.map(readSaved);
  const source = parts[0].source;
  if (parts.some((p) => p.source !== source)) {
    console.error('Mixed files: import list pages and API pages separately.');
    process.exit(1);
  }
  raw = { source, items: parts.flatMap((p) => p.items) };
  console.log(`Read ${raw.items.length} shows from ${files.length} file(s).`);
} else {
  if (typeof fetch !== 'function') {
    console.error(`This needs Node 18 or newer (you have ${process.version}).`);
    process.exit(1);
  }
  const clientId = process.env.MAL_CLIENT_ID;
  console.log(`Downloading ${USER}'s list from MyAnimeList (${clientId ? 'official API' : 'list page'})…`);
  raw = clientId ? await downloadApi(clientId) : await downloadList();
  mkdirSync(dirname(RAW), { recursive: true });
  writeFileSync(RAW, JSON.stringify({ user: USER, fetched: new Date().toISOString(), ...raw }));
  console.log(`Full download saved to ${RAW} (keep it out of the repo).`);
}

const map = raw.source === 'api' ? fromApi : fromList;
const byId = new Map();
for (const item of raw.items) {
  const show = trim(map(item));
  if (show.id) byId.set(show.id, show); // a show can only be on a list once; a repeat is a page saved twice
}
const anime = [...byId.values()].sort((a, b) => a.id - b.id);
if (!anime.length) {
  console.error('The list came back empty, so nothing was written.');
  process.exit(1);
}

const counts = Object.fromEntries(ORDER.map((s) => [s, anime.filter((a) => a.status === s).length]));
const out = {
  _about: 'The Anime tab\'s MyAnimeList list (#394). Refresh with `npm run mal`; see content/anime/README.md. Don\'t edit by hand.',
  user: USER,
  exported: new Date().toISOString().slice(0, 10),
  source: raw.source,
  counts: { total: anime.length, ...counts, episodes: anime.reduce((s, a) => s + a.eps, 0) },
};
// One show per line, so a refresh shows up in git as a readable diff.
const head = JSON.stringify(out, null, 2).replace(/\n}$/, '');
writeFileSync(OUT, `${head},\n  "anime": [\n${anime.map((a) => '    ' + JSON.stringify(a)).join(',\n')}\n  ]\n}\n`);

const scored = anime.filter((a) => a.score);
const avg = (xs) => (xs.length ? (xs.reduce((s, x) => s + x, 0) / xs.length).toFixed(2) : '–');
const genreCount = {};
for (const a of anime.filter((x) => x.status === 'completed')) for (const g of a.genres ?? []) genreCount[g] = (genreCount[g] ?? 0) + 1;
const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g, n]) => `${g} ${n}`);
console.log(`Wrote ${OUT}: ${anime.length} shows (${ORDER.map((s) => `${counts[s]} ${s.replace('_', ' ')}`).join(', ')}), ${out.counts.episodes} episodes.`);
console.log(`Scored ${scored.length}: you average ${avg(scored.map((a) => a.score))}, MAL averages ${avg(scored.filter((a) => a.mal).map((a) => a.mal))} on the same shows.`);
if (topGenres.length) console.log(`Top genres among completed: ${topGenres.join(', ')}.`);
