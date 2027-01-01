// The GitHub trackers' nightly snapshot (Tracker page, #526, #554). Deo, 2026-12-19: "every day instead of every 30 minutes.
// Do it overnight." The deploy runs this before the build, every night (and on every push to main), with the Actions token
// (1,000 calls an hour, where a visitor's browser gets 60), and writes public/github-tracker.json. The four live GitHub
// trackers read that file from this site the first time they show, so a visitor makes no GitHub calls at all; their
// Fetch Latest Info button still asks GitHub live. Beside it goes github-builds.json, a few bytes saying how many repos
// have a failing main-branch build, for the header's Tracker badge.
//
//   GITHUB_TOKEN=… node scripts/github-tracker.mjs [out]    default out: public/github-tracker.json
//
// With no token it writes nothing and exits quietly, so a local build never spends a visitor's 60 calls. When GitHub
// fails, it writes nothing either: the build goes on, and the trackers say there's no snapshot.
//
// It works out the same things the reusable GitHubTracker does in the browser (keep the two in step):
//   builds    each workflow's latest finished run on each repo's main (default) branch, plus the one running now if there is
//             one, archived repos skipped. The deploy that runs this script counts as passed: this copy only goes live if it does;
//   issues    every open issue and pull request (search), and which issues each pull request closes, read from its
//             description the way GitHub does ("Closes #12", "fixes owner/repo#12", an issue's URL),
//             and who opened it, so Bot Synch PRs can pick out the GitHub Actions bot's;
//   branches  every branch besides main (and ignoreBranches in content/pm/github-repos.json), its pull request (the newest whose head is that branch, from this repo, any state)
//             and how many commits it is ahead of and behind main.
// Public data only: names, numbers, titles, labels, states, dates and links, and the login that opened a
// pull request. Pull request descriptions aren't kept.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const USER = 'Deovandski';
const OUT = resolve(process.argv[2] || 'public/github-tracker.json');
const API = process.env.GITHUB_API_URL || 'https://api.github.com';
// Branches nobody works on, left out in every repo (#753): the page gives the Branch Tracker the same list.
const IGNORED = new Set(JSON.parse(readFileSync(resolve('content/pm/github-repos.json'), 'utf8')).ignoreBranches ?? []);
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const FAILED = new Set(['failure', 'timed_out', 'startup_failure']);
// A finished run that says nothing about whether the code works.
const NO_RESULT = new Set(['cancelled', 'skipped', 'stale']);
const OWN_RUN = Number(process.env.GITHUB_RUN_ID) || 0;
const az = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' });

if (!token) {
  console.log('github-tracker: no GITHUB_TOKEN, no snapshot (the trackers fetch live instead).');
  process.exit(0);
}

let calls = 0;
async function get(path) {
  calls++;
  const r = await fetch(API + path, {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' },
  });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText} for ${path}`);
  return r.json();
}
async function pool(items, fn) {
  const out = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, items.length) }, worker));
  return out;
}

const CLOSES =
  /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\b:?\s+(?:https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/issues\/(\d+)|(?:([\w.-]+\/[\w.-]+))?#(\d+))/gi;
function closes(body, repo) {
  const keys = new Set();
  for (const m of (body ?? '').replace(/<!--[\s\S]*?-->/g, '').matchAll(CLOSES)) keys.add(`${(m[1] ?? m[3] ?? repo).toLowerCase()}#${m[2] ?? m[4]}`);
  return [...keys];
}

const repoOf = (it) => it.repository_url.split('/repos/')[1];
const slimRepo = (r) => ({ name: r.name, full_name: r.full_name, default_branch: r.default_branch, html_url: r.html_url, archived: r.archived });
const slimItem = (it) => ({
  number: it.number,
  title: it.title,
  html_url: it.html_url,
  repository_url: it.repository_url,
  updated_at: it.updated_at,
  draft: it.draft || undefined,
  labels: it.labels.map((l) => ({ name: l.name, color: l.color })),
});
const slimRun = (r) => ({ name: r.name, workflow_id: r.workflow_id, run_number: r.run_number, status: r.status, conclusion: r.conclusion, html_url: r.html_url, created_at: r.created_at });
const slimPull = (p) =>
  p && { number: p.number, title: p.title, html_url: p.html_url, state: p.state, draft: p.draft || undefined, merged_at: p.merged_at, updated_at: p.updated_at };

// Each workflow's latest finished run and, above it, the one running now, so a build in progress never hides the failure
// before it (#625). `runs` come newest first. The reusable GitHubTracker has the same function: change both.
function latestRuns(runs) {
  const out = [];
  for (const id of new Set(runs.map((r) => r.workflow_id))) {
    const mine = runs.filter((r) => r.workflow_id === id);
    const done = mine.filter((r) => r.status === 'completed');
    if (mine[0].status !== 'completed') out.push(mine[0]);
    const last = done.find((r) => !NO_RESULT.has(r.conclusion)) ?? done[0];
    if (last) out.push(last);
  }
  return out.sort((a, b) => az(a.name, b.name) || b.run_number - a.run_number);
}

async function main() {
  const all = [];
  for (let page = 1; page <= 10; page++) {
    const data = await get(`/users/${USER}/repos?type=owner&sort=full_name&per_page=100&page=${page}`);
    all.push(...data);
    if (data.length < 100) break;
  }
  const repos = all.filter((r) => !r.fork).sort((a, b) => az(a.name, b.name));
  const live = repos.filter((r) => !r.archived);

  // Build Tracker
  const builds = await pool(live, async (repo) => {
    const path = `/repos/${repo.full_name}/actions/runs?branch=${encodeURIComponent(repo.default_branch)}&exclude_pull_requests=true&per_page=30`;
    let data;
    try {
      data = await get(path).catch(() => new Promise((r) => setTimeout(r, 3000)).then(() => get(path))); // one more try
    } catch {
      return { repo: slimRepo(repo), state: 'skipped', runs: [] }; // shows "Not checked"
    }
    const runs = latestRuns(data.workflow_runs.map((r) => (r.id === OWN_RUN ? { ...r, status: 'completed', conclusion: 'success' } : r)));
    const failing = runs.some((r) => r.status === 'completed' && FAILED.has(r.conclusion ?? ''));
    const state = failing ? 'fail' : runs.some((r) => r.status !== 'completed') ? 'running' : runs.length ? 'pass' : 'none';
    return { repo: slimRepo(repo), state, runs: runs.map(slimRun) };
  });

  // Issue/PR Tracker
  const keep = new Set(repos.map((r) => r.full_name.toLowerCase()));
  async function search(kind) {
    const out = [];
    const q = encodeURIComponent(`user:${USER} is:${kind} is:open`);
    for (let page = 1; page <= 10; page++) {
      const data = await get(`/search/issues?q=${q}&sort=updated&order=desc&per_page=100&page=${page}`);
      out.push(...data.items);
      if (out.length >= data.total_count || data.items.length < 100) break;
    }
    return out.filter((it) => keep.has(repoOf(it).toLowerCase()));
  }
  const issues = (await search('issue')).map(slimItem);
  const pulls = (await search('pr')).map((pr) => ({ ...slimItem(pr), author: pr.user?.login, closes: closes(pr.body, repoOf(pr)) }));

  // Branch Tracker
  const lists = await pool(live, async (repo) => {
    const names = [];
    for (let page = 1; page <= 3; page++) {
      const data = await get(`/repos/${repo.full_name}/branches?per_page=100&page=${page}`);
      names.push(...data.map((b) => b.name));
      if (data.length < 100) break;
    }
    return names.filter((n) => n !== repo.default_branch && !IGNORED.has(n)).map((name) => ({ repo, name }));
  });
  const part = (s) => encodeURIComponent(s).replace(/%2F/gi, '/');
  const branches = await pool(lists.flat(), async ({ repo, name }) => {
    const head = encodeURIComponent(`${repo.full_name.split('/')[0]}:${name}`);
    let pr;
    try {
      [pr] = await get(`/repos/${repo.full_name}/pulls?state=all&head=${head}&per_page=1`);
    } catch {
      // pull requests turned off: "No pull request"
    }
    let ahead;
    let behind;
    try {
      const c = await get(`/repos/${repo.full_name}/compare/${part(repo.default_branch)}...${part(name)}?per_page=1`);
      ahead = c.ahead_by;
      behind = c.behind_by;
    } catch {
      // a branch deleted meanwhile shows "not compared"
    }
    return { repo: slimRepo(repo), name, ahead, behind, pr: slimPull(pr) ?? undefined };
  });

  const snapshot = { version: 1, user: USER, fetched: new Date().toISOString(), repos: repos.map(slimRepo), builds, issues, pulls, branches };
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify(snapshot)}\n`);
  // The header's Tracker badge (StatusBadge, on every page) reads only this small summary, not the whole copy.
  const failing = builds.filter((b) => b.state === 'fail');
  // `failing` is a count, or null when nothing failed but GitHub didn't answer for some repos: then there's no telling, and
  // the badge stays hidden instead of showing a ✓ (#625).
  const unchecked = builds.filter((b) => b.state === 'skipped').length;
  const summary = { fetched: snapshot.fetched, failing: failing.length || (unchecked ? null : 0), checked: builds.length - unchecked, unchecked, failingRepos: failing.map((b) => b.repo.name) };
  writeFileSync(resolve(dirname(OUT), 'github-builds.json'), `${JSON.stringify(summary)}\n`);
  console.log(
    `github-tracker: ${repos.length} repos, ${failing.length} failing builds${unchecked ? ` (${unchecked} repos not checked)` : ''}, ${issues.length} issues, ${pulls.length} pull requests, ${branches.length} branches; ${calls} calls → ${OUT}`,
  );
}

main().catch((e) => {
  // A warning on the deploy's run, not a failure: the site still builds, and the trackers fetch live.
  console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}github-tracker: no snapshot (${e.message}).`);
  process.exit(0);
});
