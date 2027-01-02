// Stats for nerds (/debug/, src/scripts/debug.ts): every line of the terminal gets a value, from a browser that shares
// everything and from one that shares nothing. Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { html, run } from './testing/site-modules.mjs';
import { openPage } from './testing/browser.mjs';

const [, body] = /<body[^>]*>([^]*)<\/body>/.exec(await html('src/pages/debug.astro'));
const STATS = {
  code: {
    builtAt: '2026-05-04T03:02:01Z',
    builtBy: 'GitHub Actions',
    public: true,
    run: 12,
    runUrl: 'https://github.com/a/b/actions/runs/12',
    repo: 'a/b',
    repoUrl: 'javascript:alert(1)',
    branch: 'main',
    commit: '0123456789abcdef',
    commitUrl: 'https://github.com/a/b/commit/0123456',
    commitDate: null,
    commitSubject: 'Add 海 <b>',
    pr: 7,
    prUrl: 'https://github.com/a/b/pull/7',
    tools: { node: 'v22.1.0', astro: '7.0.0', none: null },
  },
  site: {
    url: 'https://example.com',
    pages: 9,
    languages: 3,
    branches: 4,
    tabs: 30,
    subTabs: 5,
    reusable: 60,
    files: 1000,
    bytes: 5 * 1024 * 1024,
    byType: { webp: { files: 1, bytes: 2048 }, js: { files: 1, bytes: 20_480 } },
    serviceWorker: 'v9',
  },
  data: [
    { id: 'a', name: 'Takeout', date: '2026-01-02' },
    { id: 'b', name: 'GitHub', date: null },
  ],
  i18n: {
    english: { pages: 9, segments: 100, words: 12_345 },
    indexCoverage: 0.9,
    languages: [
      { code: 'ja', name: '日本語', dir: 'ltr', percent: 100, words: 1, segments: 100, pagesIndexed: 9 },
      { code: 'ar', name: 'العربية', dir: 'rtl', percent: 25, words: 1, segments: 25, pagesIndexed: 0 },
    ],
  },
};

async function open({ fetched = {}, more = {}, ...options } = {}) {
  const page = openPage(body, {
    address: 'https://example.com/debug/',
    html: 'lang="en" data-base="" data-store="deovandski-site" data-langs="ja pt"',
    fetched,
    ...options,
    more: {
      screen: { width: 1280, height: 720, colorDepth: 24 },
      devicePixelRatio: 2,
      innerWidth: 1000,
      innerHeight: 700,
      isSecureContext: true,
      crossOriginIsolated: false,
      PerformanceObserver: class {
        observe() {
          throw new Error('not here');
        }
      },
      ...more,
    },
  });
  let started = 0;
  const terminal = page.$('.debug-terminal');
  terminal.addEventListener('terminal:start', () => started++);
  await run('src/scripts/debug.ts');
  page.tell('load');
  await page.pass(6000);
  assert.equal(started, 1, 'the typing starts');
  page.line = (key) => page.$(`[data-v="${key}"]`).textContent;
  page.terminal = terminal;
  return page;
}
/** Every line is filled in, and none shows a word of the code. Without stats.json, what it would say stays on "...". */
function allFilled(page, { stats = true } = {}) {
  for (const el of page.$$('.debug-terminal [data-v]')) {
    const key = el.getAttribute('data-v');
    if (stats) assert.notEqual(el.textContent.trim(), '...', `${key} has no value`);
    assert.doesNotMatch(el.textContent, /undefined|NaN|null|\[object/, key);
  }
}

test('with everything there to say', async () => {
  const nav = {
    userAgentData: { brands: [{ brand: 'Not A Brand', version: '9' }, { brand: 'Chromium', version: '150' }], mobile: true, platform: 'Android' },
    hardwareConcurrency: 8,
    deviceMemory: 8,
    cookieEnabled: true,
    maxTouchPoints: 5,
    gpu: {},
    connection: { type: 'wifi', effectiveType: '4g', downlink: 10, rtt: 50, saveData: false },
    storage: { estimate: async () => ({ usage: 1024, quota: 1024 ** 3 }), persisted: async () => true },
    getBattery: async () => ({ level: 0.555, charging: false }),
    serviceWorker: { controller: {}, getRegistration: async () => ({ scope: 'https://example.com/' }) },
  }; // prettier-ignore
  const entry = {
    nextHopProtocol: 'h2', workerStart: 0, transferSize: 2048, decodedBodySize: 9000, startTime: 0, domainLookupStart: 1,
    domainLookupEnd: 3, connectStart: 3, connectEnd: 13, secureConnectionStart: 5, responseStart: 40, responseEnd: 60,
    domContentLoadedEventEnd: 100, loadEventEnd: 200,
  }; // prettier-ignore
  const shifts = [
    { value: 0.1, hadRecentInput: false },
    { value: 5, hadRecentInput: true },
  ];
  const records = { 'largest-contentful-paint': [{ startTime: 321 }], 'layout-shift': shifts };
  const headers = { server: 'GitHub.com', 'x-served-by': 'cache-1', 'x-cache': 'HIT', age: '12' };
  let now = 0;
  const page = await open({
    navigator: nav,
    media: { '(prefers-color-scheme: dark)': true, '(pointer: coarse)': true },
    saved: {
      'deovandski-site': '{"vraki":true}',
      'shooting-deo': '3',
      'hype-comments': '1',
      'bomb-deck': 'x'.repeat(90),
    },
    fetched: {
      '/stats.json': (_, how) => (how?.method === 'HEAD' ? new Response(null, { headers }) : Response.json(STATS)),
    },
    more: {
      performance: {
        now: () => (now += 10),
        memory: { usedJSHeapSize: 1e6, totalJSHeapSize: 2e6, jsHeapSizeLimit: 4e9 },
        getEntriesByType: (type) => (type === 'navigation' ? [entry] : [{ transferSize: 1024 }, {}]),
        getEntriesByName: () => [{ startTime: 99.6 }],
      },
      PerformanceObserver: class {
        static supportedEntryTypes = ['layout-shift'];
        observe({ type }) {
          this.type = type;
        }
        takeRecords() {
          return records[this.type];
        }
        disconnect() {}
      },
      caches: { keys: async () => ['files-1'], open: async () => ({ keys: async () => [1, 2, 3] }) },
    },
  });
  allFilled(page);
  const expected = {
    repo: 'a/b',
    visibility: 'public',
    build: '#12 · GitHub Actions',
    commit: '0123456 Add 海 <b>',
    commitDate: 'n/a',
    tools: 'node 22.1.0 · astro 7.0.0',
    data: 'Takeout 2026-01-02 · GitHub n/a',
    deployed: '1000 files · 5.0 MB',
    types: 'webp 2.0 KB · js 20 KB',
    vraki: 'off',
    shootingDeo: 'seen 3 times',
    hypeSeen: 'seen once',
    browser: 'Chromium 150',
    platform: 'Android (mobile)',
    caches: 'files-1: 3 files',
    battery: '56% · on battery',
    connection: 'wifi · 4g',
    storage: '1.0 KB used of 1.0 GB · persistent: yes',
    servedFrom: 'network',
    dns: '2 ms',
    tls: '8 ms',
    lcp: '321 ms',
    cls: '0.100',
    cdnCache: 'HIT · age 12s',
    scheme: 'dark',
    input: 'touch · 5 touch points',
    dpr: '2×',
  };
  for (const [key, value] of Object.entries(expected)) assert.equal(page.line(key), value, key);
  assert.match(page.line('save:bomb-deck'), /^bomb-deck · 198 B · x{57}\.\.\.$/, 'a long save is shortened');
  // The version comes from stats.json, so it's only there when that arrived first.
  assert.match(page.line('sw'), /^active, controlling this page( · v9)? · scope \/$/);
  assert.match(page.line('ping'), /^min \d+ ms · avg \d+ ms \(3 HEAD requests\)$/);

  // Links: only to this site or to https.
  assert.equal(page.$('[data-v="repo"] a'), null, 'a javascript: address is never a link');
  assert.equal(page.$('[data-v="pr"] a').getAttribute('href'), 'https://github.com/a/b/pull/7');
  assert.equal(page.$('[data-v="commit"] b'), null, 'text is never HTML');

  // The languages, with the unfinished one dim.
  const rows = page.$$('.term-row').filter((r) => r.querySelector('.term-bar'));
  assert.deepEqual(
    rows.map((r) => r.querySelector('.term-k').textContent),
    ['ja 日本語', 'ar العربية'],
  );
  assert.match(rows[1].textContent, /\[███░{9}\] {2}25\.0% 25\/100 seg · ready 0\/9/);
  assert.ok(rows[1].querySelector('.term-dim'));
});

test('with a browser that shares nothing, and no stats.json', async () => {
  const page = await open({ navigator: { userAgent: 'Mozilla/5.0 Version/18.1 Safari/605', platform: '' } });
  allFilled(page, { stats: false });
  assert.match(page.line('repo'), /^stats\.json not found/);
  assert.equal(page.line('browser'), 'Safari 18.1');
  for (const key of ['cpu', 'battery', 'connection', 'caches', 'heap', 'lcp', 'ping', 'gpu'])
    assert.equal(page.line(key), 'n/a', key);
  assert.equal(page.line('sw'), 'not supported');
  assert.match(page.line('memtest'), /^640K$/);
  assert.equal(page.line('save:bomb-deck'), 'bomb-deck · none');
});

test('on a translated page: its language is marked, and Vraki mode is off', async () => {
  const page = await open({
    html: 'lang="ar" dir="rtl" data-base="" data-lang="ar" data-store="deovandski-site"',
    saved: { 'deovandski-site': '{"vraki":true}' },
    fetched: { '/stats.json': { ...STATS, code: { ...STATS.code, public: null, run: null, commit: null, pr: null } } },
  });
  assert.equal(page.line('pageLang'), 'ar (right to left)');
  assert.match(page.line('vraki'), /only works on the English pages/);
  assert.match(page.$('.term-row.term-hi').textContent, /العربية.*← this page/);
  assert.equal(page.line('visibility'), 'local build');
  assert.equal(page.line('commit'), 'n/a');
});

test('once the typing ends, the clock and the frame rate keep going', async () => {
  const page = await open();
  assert.equal(page.line('fps'), '…');
  page.terminal.dispatchEvent(new Event('terminal:done'));
  await page.pass(2100);
  assert.match(page.line('fps'), /^\d+ fps$/);
  navigator.onLine = false;
  await page.pass(1000);
  assert.equal(page.line('online'), 'offline');
  assert.match(page.line('uptime'), /^0m \d\ds on this page$/);
});
