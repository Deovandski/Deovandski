// GitHub stats for GitHub Mission Control on the Tracker page (#334, #654): a data pull, like Steam, Xbox and Google Takeout, that the
// deploy keeps fresh by itself (#685); it can be run by hand too: it lists every repo Deo owns (forks left out; content/pm/github-repos.json is the fallback list, and
// its order comes first), reads each one from GitHub's REST API, crunches the numbers and
// writes content/pm/github-stats.json, which is committed. The build only reads that file,
// and the dashboard shows when it was pulled ("As of …"). Every repo counts the same (#336: active and
// History folded together); "active" (a commit on main in the last 12 months) only lights that repo's lamp. All the repos are public; one pull uses about 200 requests.
//
//   npm run github                     uses $GITHUB_TOKEN, or your `gh` login when it isn't set
//   npm run github -- --overrides-only re-applies the overrides to the pulled file, without calling GitHub
//   npm run github -- --auto           pulls only when there's a reason to (what the deploy runs, before the build)
//
// --auto (#685, Deo 2026-12-26: "at least once a week, whenever it builds, to check and add new repos that I created").
// It starts from the newer of two copies: the committed file and the one on the live site ($LIVE_STATS_URL), where the last
// deploy left its pull, since a deploy commits nothing. Then one call lists the repos, and it pulls everything again when
// that list differs from the copy's (a repo is new, renamed or gone) or the copy is about a week old. If any repo fails, that
// pull is dropped, the copy is used and the next deploy tries again. It never fails the deploy.
//
// Overrides (#336): "overrides" in content/pm/github-repos.json corrects a repo after counting. claudeShare sets the share
// of commits made with Claude (Deo Keyboard Tester was all Claude Code, but its commits have no Co-Authored-By line).
//
// When GitHub fails for one repo, its last numbers are kept (marked stale); when everything fails, the file isn't touched.
//
// What it keeps per repo (public data only): stars, forks, languages, issues and pull requests (open, closed, merged,
// and the median hours to close or merge), commits (all time and per week for 52 weeks, merge commits left out), lines
// added and deleted per week, when commits happen (weekday × hour, Central time), the longest streak of days with commits,
// and how many commits carry a "Co-Authored-By: Claude" line; commits and lines per year and the first commit's date.
// Plus a year of daily commit counts across all the repos.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const OUT = resolve('content/pm/github-stats.json');
const TZ = 'America/Chicago'; // Deo's time, for the weekday × hour chart, the weeks and the days
const API = process.env.GITHUB_API_URL || 'https://api.github.com';
// The shape of the file. Raise it when a field changes, so --auto doesn't build on a live copy in the old shape.
const VERSION = 1;
const AUTO = process.argv.includes('--auto');
// Just under 7 days, so the nightly deploy that lands on the seventh day counts.
const MAX_AGE = 6.5 * 86400000;
const ghToken = () => {
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
};
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || ghToken();

const config = JSON.parse(readFileSync(resolve('content/pm/github-repos.json'), 'utf8'));
let previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null;

// Per-repo corrections, matched by name (any case).
const overrides = Object.fromEntries(Object.entries(config.overrides ?? {}).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k.toLowerCase(), v]));
function applyOverrides(repos) {
  for (const r of repos) {
    const o = overrides[r.name.toLowerCase()];
    if (!o) continue;
    if (typeof o.claudeShare === 'number') r.claude = Math.round(r.commits * Math.min(1, Math.max(0, o.claudeShare)));
    r.overridden = Object.keys(o);
  }
  return repos;
}
if (process.argv.includes('--overrides-only')) {
  if (!previous) {
    console.error('github-stats: nothing pulled yet; run npm run github first.');
    process.exit(1);
  }
  applyOverrides(previous.repos);
  writeFileSync(OUT, `${JSON.stringify(previous)}\n`);
  console.log(`github-stats: overrides applied to the pull of ${previous.fetched}.`);
  process.exit(0);
}

const save = (data) => writeFileSync(OUT, `${JSON.stringify(data)}\n`);
const warn = (msg) => console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}github-stats: ${msg}`);

if (AUTO && process.env.LIVE_STATS_URL) {
  try {
    const res = await fetch(process.env.LIVE_STATS_URL, { cache: 'no-store', signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const live = await res.json();
    if (live?.version === VERSION && live.repos?.length && Date.parse(live.fetched) > (Date.parse(previous?.fetched) || 0)) {
      previous = live;
      applyOverrides(previous.repos);
      save(previous);
      console.log(`github-stats: starting from the live site's pull of ${live.fetched}.`);
    }
  } catch (err) {
    console.log(`github-stats: no live copy (${err.message}); starting from the committed file.`);
  }
}

if (!token) {
  if (AUTO) {
    console.log('github-stats: no token, so no check for new repos.');
    process.exit(0);
  }
  console.error('github-stats: no token. Set GITHUB_TOKEN, or log in with `gh auth login`.');
  process.exit(1);
}

let calls = 0;
async function get(path, { retry202 = false } = {}) {
  for (let attempt = 0; attempt < 10; attempt++) {
    calls++;
    const res = await fetch(path.startsWith('http') ? path : `${API}${path}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'deovandski-site' },
      signal: AbortSignal.timeout(30_000),
    });
    // Statistics are worked out in the background the first time: 202 means "ask again in a moment".
    if (res.status === 202 && retry202) {
      await new Promise((r) => setTimeout(r, Math.min(3000 * (attempt + 1), 15000)));
      continue;
    }
    // 409: a repo with nothing in it yet has no commits to list.
    if (res.status === 202 || res.status === 204 || res.status === 409) return { data: null, next: null };
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    const next = /<([^>]+)>;\s*rel="next"/.exec(res.headers.get('link') ?? '')?.[1] ?? null;
    return { data: await res.json(), next };
  }
  return { data: null, next: null, pending: true };
}
async function all(path) {
  const out = [];
  let url = path;
  while (url) {
    const { data, next } = await get(url);
    if (Array.isArray(data)) out.push(...data);
    url = next;
  }
  return out;
}

// Dates in Deo's time zone.
const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', weekday: 'short' });
const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
function local(iso) {
  const p = Object.fromEntries(parts.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24, weekday: WD[p.weekday] };
}
const dayNum = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
const dayStr = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
// The year shown: 53 weeks of days, Sunday to Saturday, ending with this week (like GitHub's contribution grid).
const todayLocal = dayNum(local(new Date().toISOString()).day);
const lastSat = todayLocal + (6 - new Date(todayLocal * 86400000).getUTCDay());
const firstDay = lastSat - 53 * 7 + 1;
const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const round1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
function longestStreak(days) {
  const nums = [...new Set(days)].map(dayNum).sort((a, b) => a - b);
  let best = { days: 0, from: null, to: null };
  let start = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > 0 && nums[i] !== nums[i - 1] + 1) start = i;
    const len = nums[i] - nums[start] + 1;
    if (len > best.days) best = { days: len, from: dayStr(nums[start]), to: dayStr(nums[i]) };
  }
  return best;
}

const CLAUDE = /co-authored-by:\s*claude/i;
const allDays = new Map(); // day -> commits across every repo
const closeHours = []; // hours to close each issue, every repo (for the overall median)
const mergeHours = []; // hours to merge each pull request, every repo
const everyDay = []; // every commit day across every repo, for the overall streak

async function repoStats(name) {
  const full = `${config.owner}/${name}`;
  const { data: repo } = await get(`/repos/${full}`);
  const history = all(`/repos/${full}/commits?per_page=100`);
  const [{ data: langs }, commits, issues, { data: freq, pending }] = await Promise.all([
    get(`/repos/${full}/languages`),
    history,
    all(`/repos/${full}/issues?state=all&per_page=100`),
    history.then((c) => (c.length ? get(`/repos/${full}/stats/code_frequency`, { retry202: true }) : { data: null })),
  ]);
  if (pending) {
    // Nobody looks at an automatic pull, so it doesn't pass off "still counting" as no lines at all.
    if (AUTO) throw new Error('GitHub is still counting its lines');
    console.warn(`github-stats: GitHub is still counting ${name}'s lines; they show as 0 until the next pull.`);
  }

  const weeks = Array(52).fill(0);
  const punch = Array.from({ length: 7 }, () => Array(24).fill(0));
  const days = [];
  const years = {}; // year -> { commits, add, del }
  const year = (y) => (years[y] ??= { commits: 0, add: 0, del: 0 });
  let count = 0;
  let claude = 0;
  for (const c of commits) {
    if ((c.parents?.length ?? 1) > 1) continue; // merge commits, as GitHub's own graphs leave them out
    count++;
    if (CLAUDE.test(c.commit?.message ?? '')) claude++;
    const when = local(c.commit?.author?.date ?? c.commit?.committer?.date);
    days.push(when.day);
    everyDay.push(when.day);
    punch[when.weekday][when.hour]++;
    year(when.day.slice(0, 4)).commits++;
    const n = dayNum(when.day);
    if (n >= firstDay && n <= lastSat) allDays.set(when.day, (allDays.get(when.day) ?? 0) + 1);
    const w = Math.floor((lastSat - n) / 7); // 0 = this week
    if (w >= 0 && w < 52) weeks[51 - w]++;
  }

  // Lines added and deleted per week: GitHub's weeks start on Sunday (UTC), the same shape as ours.
  const lines = Array.from({ length: 52 }, () => ({ add: 0, del: 0 }));
  for (const [ts, add, del] of Array.isArray(freq) ? freq : []) {
    const y = year(new Date(ts * 1000).toISOString().slice(0, 4));
    y.add += add;
    y.del += Math.abs(del);
    const w = Math.floor((lastSat - Math.floor(ts / 86400)) / 7);
    if (w >= 0 && w < 52) lines[51 - w] = { add, del: Math.abs(del) };
  }

  // The newest commit on main, not GitHub's pushed_at: that one moves with a push to any branch, badges included (#753).
  const pushed = commits[0]?.commit?.committer?.date ?? repo.pushed_at;
  const isPr = (i) => !!i.pull_request;
  const onlyIssues = issues.filter((i) => !isPr(i));
  const prs = issues.filter(isPr);
  const hours = (a, b) => (Date.parse(b) - Date.parse(a)) / 3600000;
  const merged = prs.filter((p) => p.pull_request?.merged_at);
  closeHours.push(...onlyIssues.filter((i) => i.closed_at).map((i) => hours(i.created_at, i.closed_at)));
  mergeHours.push(...merged.map((p) => hours(p.created_at, p.pull_request.merged_at)));
  return {
    name,
    url: repo.html_url,
    description: repo.description ?? '',
    homepage: repo.homepage || null,
    archived: !!repo.archived,
    active: Date.now() - Date.parse(pushed) < 365 * 86400000,
    created: repo.created_at,
    pushed,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    languages: Object.entries(langs ?? {})
      .sort((a, b) => b[1] - a[1])
      .map(([lang, bytes]) => ({ name: lang, bytes })),
    commits: count,
    claude,
    weeks,
    lines,
    punch,
    streak: longestStreak(days),
    lastCommit: commits[0]?.commit?.author?.date ?? null,
    firstCommit: commits.at(-1)?.commit?.author?.date ?? null,
    years: Object.fromEntries(Object.entries(years).filter(([, v]) => v.commits || v.add || v.del)),
    issues: {
      open: onlyIssues.filter((i) => i.state === 'open').length,
      closed: onlyIssues.filter((i) => i.state === 'closed').length,
      medianCloseHours: round1(median(onlyIssues.filter((i) => i.closed_at).map((i) => hours(i.created_at, i.closed_at)))),
    },
    prs: {
      open: prs.filter((p) => p.state === 'open').length,
      merged: merged.length,
      closed: prs.filter((p) => p.state === 'closed' && !p.pull_request?.merged_at).length,
      medianMergeHours: round1(median(merged.map((p) => hours(p.created_at, p.pull_request.merged_at)))),
    },
  };
}

// Every repo Deo owns (no forks), the listed ones first in their order. Some tokens can't list an account's repos (a
// Claude session, say): then the list in content/pm/github-repos.json is the whole list.
let names = [...config.repos];
let listed = false;
const lower = (list) => new Set(list.map((n) => n.toLowerCase()));
try {
  const owned = (await all(`/users/${config.owner}/repos?type=owner&sort=pushed&per_page=100`)).filter((r) => !r.fork).map((r) => r.name);
  const known = lower(names);
  const mine = lower(owned);
  names = [...names.filter((n) => mine.has(n.toLowerCase())), ...owned.filter((o) => !known.has(o.toLowerCase()))];
  listed = names.length > 0;
} catch (err) {
  if (!AUTO) console.warn(`github-stats: couldn't list ${config.owner}'s repos (${err.message}); using content/pm/github-repos.json.`);
  else warn(`couldn't list ${config.owner}'s repos (${err.message}); keeping the pull of ${previous?.fetched}.`);
}

if (AUTO) {
  if (!listed) process.exit(0);
  const had = lower((previous?.repos ?? []).map((r) => r.name));
  const now = lower(names);
  const added = names.filter((n) => !had.has(n.toLowerCase()));
  const gone = [...had].filter((n) => !now.has(n));
  const old = !(Date.now() - Date.parse(previous?.fetched) < MAX_AGE);
  if (!added.length && !gone.length && !old) {
    console.log(`github-stats: no new repos, and the pull of ${previous.fetched} is less than a week old. Nothing to do.`);
    process.exit(0);
  }
  const why = [added.length && `new: ${added.join(', ')}`, gone.length && `gone: ${gone.join(', ')}`, old && 'the last pull is a week old'];
  console.log(`github-stats: pulling again (${why.filter(Boolean).join('; ')}).`);
}

const repos = [];
for (const name of names) {
  try {
    repos.push(await repoStats(name));
  } catch (err) {
    if (AUTO) {
      warn(`${name} failed (${err.message}); keeping the pull of ${previous?.fetched}. The next deploy tries again.`);
      process.exit(0);
    }
    const old = previous?.repos?.find((r) => r.name === name);
    console.warn(`github-stats: ${name} failed (${err.message})${old ? ', keeping the last numbers' : ''}.`);
    if (old) repos.push({ ...old, stale: true });
  }
}
if (!repos.length) {
  console.warn('github-stats: nothing fetched; keeping the last file.');
  process.exit(0);
}

applyOverrides(repos);
const out = {
  version: VERSION,
  fetched: new Date().toISOString(),
  tz: TZ,
  owner: config.owner,
  calls,
  days: { from: dayStr(firstDay), counts: Array.from({ length: lastSat - firstDay + 1 }, (_, i) => allDays.get(dayStr(firstDay + i)) ?? 0) },
  streak: longestStreak(everyDay),
  medianCloseHours: round1(median(closeHours)),
  medianMergeHours: round1(median(mergeHours)),
  repos,
};
save(out);
console.log(`github-stats: ${repos.length} repos, ${repos.reduce((a, r) => a + r.commits, 0)} commits, ${calls} API calls → ${OUT}`);
