// The pulls a deploy does by itself: the GitHub trackers' copy, GitHub Mission Control's numbers, the Translation Trackers
// and the Time Keeper. GitHub's answers are made up. A deploy must never fail over them, so that is tested too. Run with
// `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { workshop } from './testing/workshop.mjs';

const env = { GITHUB_TOKEN: 'made-up' };
const API = 'https://api.github.com';
const ago = (days) => new Date(Date.now() - days * 86400000).toISOString();
const repo = (name, more = {}) => ({
  name,
  full_name: `Deovandski/${name}`,
  default_branch: 'main',
  html_url: `https://github.com/Deovandski/${name}`,
  ...more,
});

// ---------------------------------------------------------------- the trackers on the Tracker page

const run = (id, workflow, status, conclusion, number) => ({
  ...{ id, workflow_id: workflow, name: `Workflow ${workflow}`, status, conclusion, run_number: number },
  ...{ html_url: `https://x/${id}`, created_at: '2026-01-01' },
});
const item = (name, number, more = {}) => ({
  ...{ number, title: `Item ${number}`, html_url: `https://x/${number}`, updated_at: '2026-01-01', labels: [] },
  repository_url: `${API}/repos/Deovandski/${name}`,
  ...more,
});
function tracker() {
  const shop = workshop();
  shop.write('content/pm/github-repos.json', { ignoreBranches: ['badges'] });
  const runs = (name) => `/repos/Deovandski/${name}/actions/runs`;
  const answers = {
    '/users/Deovandski/repos': [
      repo('Red'),
      repo('blue'),
      repo('Old', { archived: true }),
      repo('Copy', { fork: true }),
      repo('Quiet'),
    ],
    [runs('Red')]: {
      workflow_runs: [
        run(5, 1, 'in_progress', null, 9),
        run(4, 1, 'completed', 'cancelled', 8),
        run(3, 1, 'completed', 'failure', 7),
        run(2, 2, 'completed', 'success', 3),
      ],
    },
    [runs('blue')]: { workflow_runs: [run(77, 1, 'in_progress', null, 2)] },
    [runs('Quiet')]: { status: 500 },
    'is%3Aissue': {
      total_count: 2,
      items: [item('Red', 1, { labels: [{ name: 'bug', color: 'f00', id: 9 }] }), item('Copy', 2)],
    },
    'is%3Apr': {
      total_count: 1,
      items: [
        item('Red', 3, {
          draft: true,
          user: { login: 'somebody' },
          body: 'Closes #1, fixes Deovandski/blue#4 and resolves https://github.com/Deovandski/Old/issues/5. See #6. <!-- closes #7 -->',
        }),
      ],
    },
    '/repos/Deovandski/Red/branches': [{ name: 'main' }, { name: 'badges' }, { name: 'feature/a b' }, { name: 'gone' }],
    '/repos/Deovandski/blue/branches': [{ name: 'main' }],
    '/repos/Deovandski/Quiet/branches': [],
    'head=Deovandski%3Afeature': [item('Red', 3, { state: 'closed', merged_at: '2026-01-02', body: 'secret' })],
    'head=Deovandski%3Agone': { status: 404 },
    'compare/main...feature/a%20b': { ahead_by: 2, behind_by: 5 },
    'compare/main...gone': { status: 404 },
  };
  return { shop, answers };
}

test("the trackers' copy: builds, issues, what a pull request closes, and branches", () => {
  const { shop, answers } = tracker();
  const r = shop.run('github-tracker.mjs', ['out/t.json'], { env: { ...env, GITHUB_RUN_ID: '77' }, answers });
  assert.equal(r.code, 0, r.said);
  const copy = shop.json('out/t.json');
  assert.deepEqual(
    copy.repos.map((x) => x.name),
    ['blue', 'Old', 'Quiet', 'Red'],
    'A to Z, without the copy of somebody else’s',
  );
  const builds = Object.fromEntries(copy.builds.map((b) => [b.repo.name, b]));
  assert.ok(!builds.Old, 'an archived repo builds nothing');
  assert.equal(builds.Red.state, 'fail', 'a build in progress does not hide the failure before it');
  assert.deepEqual(
    builds.Red.runs.map((x) => x.run_number),
    [9, 7, 3],
  );
  assert.equal(builds.blue.state, 'pass', 'the deploy that is running this counts as passed');
  assert.equal(builds.Quiet.state, 'skipped');
  assert.deepEqual(
    copy.issues.map((i) => [i.number, i.labels]),
    [[1, [{ name: 'bug', color: 'f00' }]]],
  );
  const [pull] = copy.pulls;
  assert.deepEqual([pull.author, pull.draft], ['somebody', true]);
  assert.deepEqual(pull.closes, ['deovandski/red#1', 'deovandski/blue#4', 'deovandski/old#5']);
  const [feature, gone] = copy.branches;
  assert.deepEqual([feature.name, feature.ahead, feature.behind, feature.pr.number], ['feature/a b', 2, 5, 3]);
  assert.deepEqual([gone.name, gone.ahead, gone.pr], ['gone', undefined, undefined]);
  assert.doesNotMatch(shop.read('out/t.json'), /secret|made-up/);
  const { fetched, ...badge } = shop.json('out/github-builds.json');
  assert.equal(fetched, copy.fetched);
  assert.deepEqual(badge, { failing: 1, checked: 2, unchecked: 1, failingRepos: ['Red'] });
});

test('the badge: no count when nothing failed but a repo did not answer', () => {
  const { shop, answers } = tracker();
  answers['/repos/Deovandski/Red/actions/runs'] = { workflow_runs: [] };
  const badge = () => {
    assert.equal(shop.run('github-tracker.mjs', [], { env, answers }).code, 0);
    return shop.json('public/github-builds.json').failing;
  };
  assert.equal(badge(), null);
  answers['/repos/Deovandski/Quiet/actions/runs'] = { turns: [{ status: 500 }, { workflow_runs: [] }] };
  assert.equal(badge(), 0, 'it asks a second time');
});

// ---------------------------------------------------------------- GitHub Mission Control

const commit = (days, message = 'Work', parents = 1) => {
  const date = `${ago(days).slice(0, 10)}T18:00:00Z`;
  return { parents: Array(parents).fill({}), commit: { message, author: { date }, committer: { date } } };
};
const pages = (name) => `${API}/repositories/${name}/commits?page=2`;
/** GitHub's answers for two repos: one busy, one with nothing in it. */
function control() {
  const shop = workshop();
  const list = { owner: 'Deovandski', repos: ['Busy', 'Gone'], overrides: { _about: 'x', busy: { claudeShare: 0.5 } } };
  shop.write('content/pm/github-repos.json', list);
  const at = (name) => `${API}/repos/Deovandski/${name}`;
  const sunday = Math.floor(Date.now() / 1000) - 21 * 86400;
  const answers = {
    '/users/Deovandski/repos': [repo('busy'), repo('Empty'), repo('Copy', { fork: true })],
    [at('Busy')]: { ...repo('Busy'), stargazers_count: 3, forks_count: 1, created_at: ago(900), description: 'Hi' },
    [`${at('Busy')}/commits`]: {
      status: 200,
      body: [commit(1), commit(2, 'x\n\nCo-Authored-By: Claude <x>'), commit(3, 'Merge', 2)],
      headers: { link: `<${pages('busy')}>; rel="next", <x>; rel="last"` },
    },
    [pages('busy')]: [commit(3), commit(800)],
    [`${at('Busy')}/languages`]: { CSS: 10, TypeScript: 90 },
    [`${at('Busy')}/stats/code_frequency`]: { turns: [{ status: 202 }, [[sunday, 50, -20]]] },
    [`${at('Busy')}/issues`]: [
      { state: 'closed', created_at: ago(4), closed_at: ago(3) },
      { state: 'closed', created_at: ago(4), closed_at: ago(2) },
      { state: 'open', created_at: ago(1) },
      { state: 'closed', created_at: ago(2), closed_at: ago(1), pull_request: { merged_at: ago(1) } },
      { state: 'closed', created_at: ago(2), closed_at: ago(1), pull_request: {} },
      { state: 'open', created_at: ago(2), pull_request: {} },
    ],
    [at('Empty')]: { ...repo('Empty'), stargazers_count: 0, forks_count: 0, created_at: ago(1), pushed_at: ago(500) },
    [`${at('Empty')}/commits`]: { status: 409 },
    [`${at('Empty')}/languages`]: {},
    [`${at('Empty')}/issues`]: [],
  };
  const pull = (args = [], more = {}) => shop.run('github-stats.mjs', args, { env: { ...env, ...more }, answers });
  return { shop, answers, pull, stats: () => shop.json('content/pm/github-stats.json') };
}

test('mission control: commits, lines, streaks and how long things take', () => {
  const { pull, stats } = control();
  const r = pull();
  assert.equal(r.code, 0, r.said);
  const { repos, streak, medianCloseHours, medianMergeHours, days } = stats();
  assert.deepEqual(
    repos.map((x) => x.name),
    ['Busy', 'Empty'],
    'the listed ones first; a repo that is gone is left out',
  );
  const [busy, empty] = repos;
  assert.equal(busy.commits, 4, 'without the merge');
  assert.equal(busy.claude, 2, 'the correction by hand wins');
  assert.deepEqual([busy.stars, busy.active, busy.streak.days, streak.days], [3, true, 3, 3]);
  assert.deepEqual(busy.languages[0], { name: 'TypeScript', bytes: 90 });
  assert.equal(
    busy.weeks.reduce((a, b) => a + b),
    3,
    'this year',
  );
  assert.deepEqual(
    busy.lines.filter((l) => l.add),
    [{ add: 50, del: 20 }],
  );
  assert.equal(
    busy.punch.flat().reduce((a, b) => a + b),
    4,
  );
  assert.deepEqual(busy.issues, { open: 1, closed: 2, medianCloseHours: 36 });
  assert.deepEqual(busy.prs, { open: 1, merged: 1, closed: 1, medianMergeHours: 24 });
  assert.deepEqual([medianCloseHours, medianMergeHours], [36, 24]);
  assert.equal(days.counts.length, 53 * 7);
  assert.equal(new Date(days.from).getUTCDay(), 0, 'weeks start on Sunday');
  assert.deepEqual([empty.commits, empty.active, empty.lastCommit], [0, false, null]);
});

test('mission control: a repo that fails keeps its last numbers', () => {
  const { shop, answers, pull, stats } = control();
  pull();
  answers[`${API}/repos/Deovandski/Busy/languages`] = { status: 500 };
  answers['/users/Deovandski/repos'] = { status: 403 };
  const r = pull();
  assert.equal(r.code, 0);
  assert.match(r.said, /couldn't list[^]*Busy failed \(500 .*keeping the last numbers[^]*Gone failed/);
  assert.deepEqual(
    stats().repos.map((x) => [x.name, x.stale, x.commits]),
    [['Busy', true, 4]],
  );
  const before = shop.read('content/pm/github-stats.json');
  shop.write('content/pm/github-repos.json', { owner: 'Deovandski', repos: ['Gone'] });
  assert.match(pull().said, /nothing fetched; keeping the last file/);
  assert.equal(shop.read('content/pm/github-stats.json'), before);
});

test('mission control by itself: pulls for a new repo or an old copy, and is quiet otherwise', () => {
  const { shop, answers, pull, stats } = control();
  const live = { LIVE_STATS_URL: 'https://live/stats.json' };
  assert.match(pull(['--auto']).said, /pulling again \(new: Busy, Empty; the last pull is a week old\)/);
  assert.match(pull(['--auto']).said, /no new repos.*Nothing to do/);
  const first = stats();

  // The live site has a newer copy, from the last deploy.
  answers['live/stats.json'] = { ...first, fetched: new Date(Date.now() + 1000).toISOString(), marker: 1 };
  assert.match(pull(['--auto'], live).said, /starting from the live site's pull/);
  assert.equal(stats().marker, 1);
  answers['live/stats.json'] = { status: 404 };
  assert.match(pull(['--auto'], live).said, /no live copy \(404/);

  shop.write('content/pm/github-stats.json', { ...first, fetched: ago(8), repos: [...first.repos, { name: 'Left' }] });
  const before = shop.read('content/pm/github-stats.json');
  answers[`${API}/repos/Deovandski/Busy/stats/code_frequency`] = { status: 202 };
  const counting = pull(['--auto'], { GITHUB_ACTIONS: 'true' });
  assert.equal(counting.code, 0);
  assert.match(counting.said, /gone: left; the last pull is a week old[^]*::warning::.*still counting its lines/);
  assert.equal(shop.read('content/pm/github-stats.json'), before, 'half a pull is no pull');
  assert.match(pull().said, /still counting Busy's lines; they show as 0/);

  answers['/users/Deovandski/repos'] = { status: 500 };
  const down = pull(['--auto']);
  assert.equal(down.code, 0);
  assert.match(down.said, /couldn't list .*keeping the pull/);
});

test('mission control: corrections alone need no GitHub, and without a token it says so', () => {
  const { shop, pull, stats } = control();
  const only = ['--overrides-only'];
  assert.equal(pull(only).code, 1, 'nothing pulled yet');
  shop.write('content/pm/github-stats.json', {
    fetched: 'x',
    repos: [{ name: 'Busy', commits: 10 }, { name: 'Other' }],
  });
  const r = pull(only);
  assert.deepEqual([r.code, r.asked.length], [0, 0]);
  assert.deepEqual(stats().repos[0], { name: 'Busy', commits: 10, claude: 5, overridden: ['claudeShare'] });
  const nobody = { GITHUB_TOKEN: '', PATH: '' }; // no PATH: this computer's own gh login stays out of it
  assert.equal(pull([], nobody).code, 1);
  assert.equal(pull(['--auto'], nobody).code, 0);
});

// ---------------------------------------------------------------- Translation Trackers

test('translation trackers: finds the translated sites by themselves', () => {
  const shop = workshop();
  const site = (name, more) => repo(name, { has_pages: true, ...more });
  const i18n = (...languages) => ({ i18n: { languages, english: { words: 100 } }, code: { builtAt: 'yesterday' } });
  const ja = { code: 'ja', name: '日本語', percent: 99.5, words: 5 };
  const answers = {
    '/users/Deovandski/repos': [
      site('own', { homepage: 'http://own.example' }),
      site('Plain'),
      site('Down'),
      site('Shaky', { homepage: 'https://shaky.example/' }),
      site('Old', { archived: true }),
      repo('NoSite'),
    ],
    'https://own.example/stats.json': i18n(ja, { code: 'xx' }),
    'deovandski.github.io/Plain/': { status: 404 },
    'deovandski.github.io/Down/': { status: 500 },
    'shaky.example/stats.json': { code: {} },
    'deovandski.github.io/Shaky/': { turns: [{ status: 502 }, i18n({ code: 'ar', percent: 10 })] },
  };
  const r = shop.run('translation-tracker.mjs', [], { env, answers });
  assert.equal(r.code, 0, r.said);
  const { sites, failed } = shop.json('public/translation-tracker.json');
  assert.deepEqual(sites[0], {
    ...{ repo: 'own', html_url: 'https://github.com/Deovandski/own', url: 'https://own.example/' },
    ...{ built: 'yesterday', words: 100, languages: [{ code: 'ja', name: '日本語', percent: 99.5 }] },
  });
  assert.deepEqual(sites[1].languages, [{ code: 'ar', name: 'ar', percent: 10 }], 'it asks a second time');
  assert.equal(sites.length, 2);
  assert.deepEqual(
    failed.map((f) => f.repo),
    ['Down'],
  );
});

test('with no token, or with GitHub down, the trackers write nothing and the deploy goes on', () => {
  const shop = workshop();
  shop.write('content/pm/github-repos.json', {});
  for (const script of ['github-tracker.mjs', 'translation-tracker.mjs']) {
    const quiet = shop.run(script, ['x.json']);
    assert.deepEqual([quiet.code, quiet.asked], [0, []], script);
    assert.match(quiet.said, /no GITHUB_TOKEN/);
    const answers = { '/users/': { status: 500 } };
    const down = shop.run(script, ['x.json'], { env: { ...env, GITHUB_ACTIONS: 'true' }, answers });
    assert.equal(down.code, 0, script);
    assert.match(down.said, /^::warning::/);
  }
  assert.ok(!shop.has('x.json'));
});

// ---------------------------------------------------------------- the Time Keeper

test('the Time Keeper: one copy per language, its picture beside it, and old files gone', () => {
  const shop = workshop();
  const SITE = 'https://www.husbandoutworld.com';
  const watch = (word) => `<a href="${SITE}/x/">${word}</a><img src="${SITE}/media/watch-small.webp">`;
  const files = {
    'js/time-keeper.js': 'tick()',
    'css/time-keeper.css': '.tk{}',
    'data/time-keeper.json': { languages: { ja: {} } },
    'data/time-keeper.html': watch('time'),
    'data/time-keeper.ja.html': watch('時'),
    'media/watch-small.webp': 'picture',
  };
  for (const [name, content] of Object.entries(files)) shop.write(`lore/${name}`, content);
  shop.write('content/i18n/config.json', { languages: ['en', 'ja', 'ar'] });
  shop.write('public/time-keeper/old-picture.webp', 'x');
  const check = (r, from) => {
    assert.equal(r.code, 0, r.said);
    assert.match(r.said, /no ar Time Keeper/);
    assert.equal(
      shop.read('public/time-keeper/time-keeper.ja.html'),
      `<a href="${SITE}/x/">時</a><img src="/time-keeper/watch-small.webp">`,
    );
    assert.equal(shop.read('public/time-keeper/watch-small.webp'), 'picture');
    assert.ok(!shop.has('public/time-keeper/old-picture.webp'));
    assert.equal(shop.json('public/time-keeper/pulled.json').from, from);
  };
  check(shop.run('time-keeper.mjs', ['--from', 'lore']), 'a HusbandOutWorld build folder');
  const answers = Object.fromEntries(Object.entries(files).map(([name, content]) => [`${SITE}/${name}`, content]));
  check(shop.run('time-keeper.mjs', [], { answers }), SITE);
  assert.match(shop.run('time-keeper.mjs', ['--from', 'nowhere']).said, /isn't there/);
  const down = { ...answers, [`${SITE}/js/time-keeper.js`]: { status: 503 } };
  assert.match(shop.run('time-keeper.mjs', [], { answers: down }).said, /answered 503/);
});
