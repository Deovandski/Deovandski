// What the build does after Astro: the files for search engines and AI readers, the budget, the unused pictures, the
// facts behind Stats for nerds, and the two checks that stop it. Each runs on a small made-up site. Run with `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import sharp from 'sharp';
import { workshop } from './testing/workshop.mjs';

const ROOT = path.join(import.meta.dirname, '..');

// ---------------------------------------------------------------- llms.txt, sitemap.xml, robots.txt

const tabButton = (id, label) => `<button data-tab="${id}"><span class="tree__disc">x</span>${label}</button>`;
const tabPage = (id, panel) =>
  `<main><section class="panel" id="panel-${id}">${panel}</section><dialog>settings</dialog></main>`;
function site() {
  const shop = workshop();
  const tabs = ['death', 'lust', 'pets', 'empty', 'lost'];
  shop.write('dist/index.html', tabs.map((t) => tabButton(t, `${t[0].toUpperCase()}${t.slice(1)} &amp; co`)).join(''));
  shop.write(
    'dist/death/index.html',
    tabPage(
      'death',
      '<h2>Part <em>one</em></h2><p>It’s &lt;fine&gt;, see <a href="https://x.example/">this</a> and <a href="/pets/">that</a>.</p>' +
        '<div data-llms-skip><div>hidden</div> clock</div><script>hidden()</script><span aria-hidden="true">hidden</span>' +
        '<ul><li><p>Japan</p><ul><li>Tokyo</li><li>Osaka</li></ul></li><li><h3>Name</h3><p>note</p></li></ul>' +
        '<p>New <span class="tag">soon</span><span class="sr-only">hidden</span>&#33;&#x21;</p>',
    ),
  );
  shop.write('dist/lust/index.html', tabPage('lust', '<p>Not for robots.</p>'));
  const heads = Array.from({ length: 7 }, (_, n) => `<h3>Pet ${n}</h3>`).join('');
  shop.write('dist/pets/index.html', tabPage('pets', heads));
  shop.write('dist/empty/index.html', '<main>no panel</main>');
  shop.write('dist/qr/index.html', '<meta name="robots" content="noindex">');
  return shop;
}

test('llms.txt: what a visitor reads, as plain text, without what is marked to skip', () => {
  const shop = site();
  const { code, said } = shop.run('llms.mjs', [], { env: { SITE_URL: 'https://example.com/' } });
  assert.equal(code, 0, said);
  const text = shop.read('dist/facets/death.md');
  assert.match(text, /^# Death & co: /);
  assert.match(text, /### Part one\n/);
  assert.match(text, /It’s <fine>, see \[this\]\(https:\/\/x\.example\/\) and that\./);
  assert.match(text, /\n- Japan — Tokyo, Osaka\n+- Name — note\n/);
  assert.match(text, /New \[soon\]!!/);
  assert.doesNotMatch(text, /hidden|clock|settings/);
  const index = shop.read('dist/llms.txt');
  assert.match(index, /- \[Death & co\]\(https:\/\/example\.com\/facets\/death\.md\): It’s <fine>/);
  assert.match(index, /- \[Pets & co\].*: Pet 0, Pet 1, Pet 2, Pet 3, Pet 4, Pet 5, …/);
  for (const file of ['dist/llms.txt', 'dist/llms-full.txt']) assert.doesNotMatch(shop.read(file), /Not for robots/);
  assert.ok(!shop.has('dist/facets/lust.md'));
});

test('the sitemap lists every page but the hidden ones; robots.txt only at the top of a domain', () => {
  const shop = site();
  shop.run('llms.mjs', [], { env: { SITE_URL: 'https://example.com', BASE_PATH: '/blog' } });
  const map = shop.read('dist/sitemap.xml');
  assert.match(map, /<loc>https:\/\/example\.com\/blog\/<\/loc>/);
  assert.match(map, /<loc>https:\/\/example\.com\/blog\/pets\/<\/loc>/);
  assert.doesNotMatch(map, /\/qr\//);
  assert.ok(!shop.has('dist/robots.txt'));
  shop.run('llms.mjs');
  assert.match(shop.read('dist/robots.txt'), /Sitemap: https:\/\/deovandski\.com\/sitemap\.xml/);
});

// ---------------------------------------------------------------- the budget

test('the budget: counts what a page loads before anything is touched, and names what is over', () => {
  const shop = workshop();
  // Nothing zips random letters well, so the sizes are about the real ones.
  const long = (kb) =>
    Array.from({ length: kb * 130 }, (_, n) =>
      Math.sin(n + 1)
        .toString(36)
        .slice(2, 14),
    ).join('\n');
  shop.write('content/i18n/config.json', { languages: ['ja'] });
  shop.write('dist/style.css', `.a{}/*${long(3)}*/`);
  shop.write('dist/_astro/a.js', `import { b } from "./b.js"; import('./late.js');/*${long(2)}*/`);
  shop.write('dist/_astro/b.js', `import "./a.js";/*${long(2)}*/`);
  shop.write('dist/_astro/late.js', long(50));
  shop.write(
    'dist/index.html',
    '<head><link rel="stylesheet" href="/style.css"><style>.x{}</style></head><body>' +
      '<script type="module" src="/_astro/a.js?v=1"></script><script>go()</script><script type="application/json">{}</script>' +
      '<img src="/a.webp"><img src="/b.webp" loading="lazy"><img data-src="/c.webp"><img src="data:x"></body>',
  );
  shop.write('dist/gamer/index.html', '<head></head><main data-facet-page="gamer"><img src="a"><img src="b"></main>');
  shop.write('dist/ja/index.html', '<head></head>');
  const budget = (limits) =>
    shop.write('perf-budget.json', {
      default: { html: 50, css: 50, js: 50, eager: 1 },
      tab: { eager: 2 },
      pages: {},
      ...limits,
    });
  budget({});
  const fine = shop.run('perf-budget.mjs');
  assert.equal(fine.code, 0, fine.said);
  assert.match(
    fine.out,
    /^ok +\/gamer\/ [^\n]*eager +2\nok +\/ +html +0 KB +css +[2-9] KB +js +[3-9] KB +eager +1\nperf-budget: every page within budget\n$/,
  );
  budget({ pages: { 'index.html': { js: 1, eager: 0 } } });
  const over = shop.run('perf-budget.mjs');
  assert.equal(over.code, 1);
  assert.match(over.out, /OVER +\/ .*over: js, eager/);
  const table = shop.run('perf-budget.mjs', ['--markdown']);
  assert.match(table.out, /^### Performance budget: 1 page over/);
  assert.match(table.out, /\| ⚠️ `\/` \| 0 KB \| \d KB \| \*\*\d KB\*\* \(budget 1 KB\) \| \*\*1\*\* \(budget 0\) \|/);
  budget({});
  assert.match(shop.run('perf-budget.mjs', ['--markdown']).out, /all pages within budget/);
});

// ---------------------------------------------------------------- unused pictures

test('pictures no page uses are taken out of the build, and only those', () => {
  const shop = workshop();
  const used = ['a.YUocAppN.jpg', '01 (145).YUocAppN_1oQYag.webp', 'plain.png', 'ünï code.ABCDEFGH.png'];
  const unused = ['b.YUocAppN.jpg', 'other.png', 'big original.QRSTUVWX.jpeg'];
  for (const name of [...used, ...unused, 'font.woff2']) shop.write(`dist/_astro/${name}`, 'x');
  shop.write('dist/icon.png', 'not one of Astro’s');
  shop.write(
    'dist/index.html',
    `<img src="/_astro/a.YUocAppN.jpg"><img src="/_astro/${encodeURIComponent(used[1])}"><img src="/_astro/plain.png">`,
  );
  shop.write('dist/x.css', `url("/_astro/${encodeURI(used[3])}")`);
  const { code, said } = shop.run('prune-originals.mjs');
  assert.equal(code, 0, said);
  assert.match(said, /removed 3 unused pictures/);
  assert.deepEqual(fs.readdirSync(shop.at('dist/_astro')).sort(), [...used, 'font.woff2'].sort());
  assert.ok(shop.has('dist/icon.png'));
});

// ---------------------------------------------------------------- links between tabs

/** Two tabs that point at each other, built the way TabFacets builds them. `change` breaks something. */
function linked(change = {}) {
  const shop = workshop({ copies: ['scripts/check-tab-links.mjs'] });
  const facet = (id, icon, label) => `  {\n    id: '${id}',\n    icon: '${icon}',\n    label: '${label}',\n  },\n`;
  shop.write(
    'src/lib/facets.ts',
    `export const facets = [\n${facet('pets', '🐈', 'Pets')}${facet('gamer', '🎮', 'Gamer')}];\nconst x = { hash: '#pets-sub' };\n`,
  );
  shop.write('src/components/HomeFacets.astro', "const renamed = { '#cats': '#pets' };");
  const line = (from, to) => `{ from: '${from}', to: '${to}', lead: 'x' }`;
  const list = change.list ?? [line('pets', 'gamer'), line('gamer', 'pets')];
  shop.write('src/lib/tabLinks.ts', `export const TAB_LINKS = [${list.join(', ')}];`);
  const entry = ({ from, to, icon, label, href = to, pair = true, more = '' }) =>
    `<div data-links-kind="facets"><div class="links__entry" data-from="${from}" data-to="${to}"><p class="links__divider">${icon} ` +
    `<a href="/#${href}">${label}</a>${pair ? '<span class="links__pair">⇄</span>' : ''}</p>${more}</div></div>`;
  const page = (tab, body) =>
    shop.write(`dist/${tab}/index.html`, `<body><section id="panel-${tab}">${body}</section></body>`);
  const gamer = { from: 'pets', to: 'gamer', icon: '🎮', label: 'Gamer', href: 'gamer-hours' };
  page('pets', `${entry({ ...gamer, ...change.entry })}<button data-pet="peeta"></button>${change.pets ?? ''}`);
  page(
    'gamer',
    `<h2 id="gamer-hours"></h2><i data-switch-hash="#gamer-pie"></i>${entry({ from: 'gamer', to: 'pets', icon: '🐈', label: 'Pets' })}${change.gamer ?? ''}`,
  );
  return shop.run('check-tab-links.mjs');
}

test('links between tabs: every kind that works passes', () => {
  const good = ['pets-peeta', 'pets-sub', 'pets-play', 'pets-links', 'cats', 'gamer-pie', 'gamer', 'a-heading-here'];
  const gamer =
    good.map((to) => `<a href="#${to}">x</a>`).join('') + '<a href="https://elsewhere.example/#pets-nope">x</a>';
  const { code, said } = linked({ gamer });
  assert.equal(code, 0, said);
  assert.match(said, /2 ⇄ Facets entries \(1 pairs\)/);
});

test('links between tabs: each mistake stops the build and is named', () => {
  const wrong = [
    [{ gamer: '<a href="/#pets-nope">there</a>' }, /gamer: the link "there" goes to #pets-nope, which doesn't exist/],
    [{ pets: '<p class="see-also"></p>' }, /pets: an old cross-link style is back/],
    [{ entry: { label: 'Games' } }, /the link should read "Gamer"/],
    [{ entry: { icon: '🎲' } }, /should start with 🎮/],
    [{ entry: { href: 'gamer-nope' } }, /opens #gamer-nope, which isn't in gamer/],
    [{ entry: { from: 'gamer' } }, /isn't from this tab/],
    [{ entry: { to: 'nobody' } }, /points to "#nobody", which isn't a tab/],
    [{ entry: { to: 'pets', label: 'Pets', icon: '🐈', href: 'pets' } }, /points to its own tab/],
    [{ entry: { pair: false } }, /pets → gamer: ⇄ is off, but gamer has line back/],
    [{ entry: { more: '<p class="links__text"><a href="#pets">x</a></p>' } }, /its words have a link of their own/],
    [{ entry: { label: 'Gamer</a><a href="#pets">two' } }, /has 2 links in its divider/],
    [
      { list: ["{ from: 'pets', to: 'gamer' }"] },
      /pets → gamer has no line back[^]*|gamer → pets shows on the tab but isn't in/,
    ],
    [{ list: ["{ from: 'pets', to: 'gamer' }"] }, /gamer → pets shows on the tab but isn't in/],
  ];
  for (const [change, says] of wrong) {
    const { code, said } = linked(change);
    assert.equal(code, 1, said);
    assert.match(said, says);
  }
});

// ---------------------------------------------------------------- text sizes

test('opening text keeps one size: the rule names the file and the line', () => {
  const shop = workshop({ copies: ['scripts/check-text-sizes.mjs'] });
  const css = (rules) => shop.write('src/components/deep/X.astro', `<p>x</p>\n<style>\n${rules}\n</style>\n`);
  css(
    '.intro { color: red; }\n.a .story { font-size: var(--step-0); }\n.lede { font-size: var(--step-1); }\n' +
      '.story h2 { font-size: 9px; }\n.intro { font-size: 9px; /* text-size: ok, a sign */ }\np { font-size: 2px; }',
  );
  const fine = shop.run('check-text-sizes.mjs');
  assert.equal(fine.code, 0, fine.said);
  css('/* x */ .b,\n.parchment__intro { font-size: 20px; }\n.specs__lede { font-size: 1rem; }');
  const { code, said } = shop.run('check-text-sizes.mjs');
  assert.equal(code, 1);
  assert.match(said, /2 rule\(s\)/);
  assert.match(said, /X\.astro:3 {2}\.parchment__intro \{ font-size: 20px \} should be no font-size/);
  assert.match(said, /X\.astro:5 {2}\.specs__lede \{ font-size: 1rem \} should be var\(--step-1\)/);
});

// ---------------------------------------------------------------- stats.json

test('stats.json: which build this is, and nothing about the code when the repo is private', () => {
  const shop = workshop({ copies: ['scripts/stats.mjs', 'scripts/i18n.mjs'] });
  shop.write('content/i18n/config.json', { languages: ['ja'] });
  shop.write('content/i18n/ja/meta.json', { name: '日本語' });
  const pulls = [
    { id: 'a', name: 'A', date: { file: 'content/a.json', field: 'when', slice: 10 } },
    { id: 'b', name: 'B', date: { file: 'content/gone.json', field: 'when' } },
  ];
  shop.write('content/data-pulls.json', { pulls });
  shop.write('content/a.json', { when: '2026-01-02T03:04:05Z' });
  shop.write('public/sw.js', "const VERSION = 'v9';");
  shop.write('src/components/reusable/One.astro', '');
  shop.write('src/components/reusable/one.ts', '');
  assert.equal(shop.run('stats.mjs').code, 2, 'no build yet');
  shop.write(
    'dist/index.html',
    '<body><p>Hello there</p><i data-branch="x" data-tab="y"></i><i data-tab="z" data-sub="q"></i></body>',
  );
  shop.write('dist/a.PNG', 'x');
  shop.write('dist/LICENSE', 'x');

  const local = shop.run('stats.mjs');
  assert.equal(local.code, 0, local.said);
  const { site: made, data, i18n, code } = shop.json('dist/stats.json');
  assert.deepEqual([made.pages, made.languages, made.branches, made.tabs, made.subTabs], [1, 2, 1, 2, 1]);
  assert.deepEqual([made.reusable, made.files, made.serviceWorker], [1, 3, 'v9']);
  assert.deepEqual([made.byType.png.files, made.byType['(none)'].files], [1, 1]);
  assert.deepEqual(
    data.map((d) => d.date),
    ['2026-01-02', null],
  );
  assert.equal(i18n.english.words, 2);
  assert.equal(code.builtBy, 'local build');

  const github = (isPrivate, message) => ({
    ...{
      GITHUB_ACTIONS: 'true',
      GITHUB_SHA: 'abcdef1234',
      GITHUB_REPOSITORY: 'o/r',
      GITHUB_RUN_ID: '5',
      GITHUB_RUN_NUMBER: '7',
    },
    GITHUB_EVENT_PATH: shop.write('event.json', {
      repository: { private: isPrivate },
      head_commit: { message, timestamp: 'then' },
    }),
  });
  const build = (...event) => {
    const r = shop.run('stats.mjs', [], { env: github(...event) });
    return { ...shop.json('dist/stats.json').code, said: r.said };
  };
  const open = build(false, 'Merge pull request #18 from x\n\nbody');
  assert.deepEqual([open.pr, open.prUrl], [18, 'https://github.com/o/r/pull/18']);
  assert.deepEqual([open.run, open.runUrl], [7, 'https://github.com/o/r/actions/runs/5']);
  assert.match(open.said, /GitHub Actions @ abcdef1 \(PR #18\)/);
  assert.equal(build(false, 'A title (#19)').pr, 19);
  const secret = build(true, 'Hidden (#20)');
  assert.equal(secret.public, false);
  assert.doesNotMatch(JSON.stringify(secret), /Hidden|abcdef|o\/r|"commit/);
});

// ---------------------------------------------------------------- the lists of codes for travel folders

test('the lists of travel codes are what their script writes', () => {
  const shop = workshop();
  shop.write('content/travel/README.md', '');
  for (const [script, file] of [
    ['country-codes.mjs', 'COUNTRY_CODES.md'],
    ['subdivision-codes.mjs', 'SUBDIVISION_CODES.md'],
  ]) {
    assert.equal(shop.run(script).code, 0, script);
    const lines = (text) => text.split(/\r?\n/);
    assert.deepEqual(
      lines(shop.read(`content/travel/${file}`)),
      lines(fs.readFileSync(path.join(ROOT, 'content/travel', file), 'utf8')),
      file,
    );
  }
});

// ---------------------------------------------------------------- the picture of a shared link

// Chrome itself isn't needed for this one: a stand-in takes its place, looks at the page it's given and "takes" a picture.
const noStandIn = process.platform === 'win32' && 'the stand-in for Chrome is a script Windows cannot start';
test(
  'the link preview: the scene is in the page, and the picture has the right size',
  { skip: noStandIn },
  async () => {
    const parts = [
      'src/components/reusable/fishing-deo',
      'src/components/reusable/pixel-deo',
      'scripts/link-preview.html',
    ];
    const shop = workshop({ copies: ['scripts/link-preview.mjs', ...parts] });
    shop.write('public/README.md', '');
    const big = { create: { width: 2400, height: 1260, channels: 3, background: '#357' } };
    shop.write('big.png', await sharp(big).png().toBuffer());
    const chrome = (does) => {
      fs.chmodSync(
        shop.write(
          'chrome.cjs',
          `#!${process.execPath}\nconst fs = require('fs');\nconst shot = process.argv.find((a) => a.startsWith('--screenshot=')).slice(13);\n` +
            `fs.copyFileSync(new URL(process.argv.at(-1)), ${JSON.stringify(shop.at('page.html'))});\n${does}`,
        ),
        0o755,
      );
      return shop.run('link-preview.mjs', [], { env: { CHROME: shop.at('chrome.cjs') } });
    };
    const good = chrome(`fs.copyFileSync(${JSON.stringify(shop.at('big.png'))}, shot);`);
    assert.equal(good.code, 0, good.said);
    const { width, height, format } = await sharp(shop.at('public/link-preview.jpg')).metadata();
    assert.deepEqual([width, height, format], [1200, 630, 'jpeg']);
    assert.match(shop.read('page.html'), /<base href="file:[^"]*\/scripts\/"[^]*src="data:image\//);
    const bad = chrome('process.exit(3);');
    assert.match(bad.said, /Chrome took no picture \(exit code 3\)/);
    assert.match(shop.run('link-preview.mjs', [], { env: { PATH: '' } }).said, /No Chrome found|link-preview\.jpg/);
  },
);
