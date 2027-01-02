// The translations' tool (scripts/i18n.mjs) on a small made-up site: how a page is split, translated and put together, and
// what each command does to the stored files. test-i18n.mjs checks the real ones. Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';
import { workshop } from './testing/workshop.mjs';
import { segHash } from './i18n.mjs';

const t = (en, translation) => ({ [segHash(en)]: { en, t: translation } });
const HOME =
  '<!doctype html><html lang="en"><head><title>Hello</title><meta name="description" content="A site">' +
  '<link rel="canonical" href="https://deovandski.com/"><meta property="og:url" content="https://deovandski.com/"></head><body>' +
  '<header class="site-header"><a href="/about/">About me</a></header>' +
  '<main><p data-astro-cid-new1="">Read <b data-astro-cid-new1="">this</b> now</p><p>By #HusbandOutWorld</p><p>Nobody translated me</p>' +
  '<img src="/x.webp" alt="A cat"><svg role="img" aria-label="A drawing"><text>inside</text></svg>' +
  '<a href="/file.pdf">File</a><a href="/ja/" hreflang="ja">Nihongo</a><a href="https://x.example/">Out</a>' +
  '<span translate="no">Vraki</span><code>code()</code><i>·</i><q data-i18n-uncounted>Miku day</q></main></body></html>';
function site() {
  const shop = workshop({ copies: ['scripts/i18n.mjs'] });
  shop.write('content/i18n/config.json', { languages: ['ja', 'ar'], index_coverage: 0.5 });
  shop.write('content/i18n/ja/meta.json', {
    name: '日本語',
    html_lang: 'ja',
    banner: 'AI がやくしました',
    english: 'English',
  });
  shop.write('content/i18n/ar/meta.json', { name: 'العربية', dir: 'rtl' });
  shop.write('content/i18n/ja/_shared.json', { ...t('About me', 'わたし'), ...t('Gone words', 'なし') });
  shop.write('content/i18n/ja/pages/home.json', {
    ...t('Hello', 'こんにちは'),
    ...t('A site', 'サイト'),
    // Stored when the page had another style id, which changes with every update of Astro.
    ...t('Read <b data-astro-cid-old="">this</b> now', '<b data-astro-cid-old="">これ</b>をよんで'),
    ...t('A cat', 'ねこ'),
    ...t('A drawing', 'え'),
    ...t('File', 'ファイル'),
  });
  shop.write('dist/index.html', HOME);
  shop.write('dist/about/index.html', '<html><head><title>About me</title></head><body><p>About me</p></body></html>');
  shop.write('dist/old/index.html', '<html translate="no"><body><p>English for ever</p></body></html>');
  shop.write('dist/sitemap.xml', '<urlset>\n</urlset>\n');
  const i18n = (...args) => shop.run('i18n.mjs', args);
  return { shop, i18n, page: (file) => parseHTML(shop.read(`dist/${file}`)).document };
}

test('build: a page in each language, with its words, its links and its label for search engines', () => {
  const { shop, i18n, page } = site();
  const { code, said } = i18n('build');
  assert.equal(code, 0, said);
  assert.match(said, /2 pages × 2 languages[^]*ja \d+% · ar 0%/);

  const ja = page('ja/index.html');
  const text = (sel) => ja.querySelector(sel).textContent;
  assert.equal(ja.title, 'こんにちは');
  assert.equal(ja.querySelector('meta[name="description"]').getAttribute('content'), 'サイト');
  assert.equal(
    ja.querySelector('main p').innerHTML,
    '<b data-astro-cid-new1="">これ</b>をよんで',
    'with today’s style ids',
  );
  assert.equal(ja.querySelector('img').getAttribute('alt'), 'ねこ');
  assert.equal(ja.querySelector('svg').getAttribute('aria-label'), 'え');
  assert.equal(text('svg text'), 'inside');
  const [, , left] = ja.querySelectorAll('main p');
  assert.deepEqual(
    [left.textContent, left.getAttribute('lang')],
    ['Nobody translated me', 'en'],
    'still English, and it says so',
  );
  const links = [...ja.querySelectorAll('a')].map((a) => a.getAttribute('href'));
  assert.deepEqual(links, ['/ja/about/', '/', '/file.pdf', '/ja/', 'https://x.example/']);
  assert.match(text('.i18n-banner'), /AI がやくしました English/);
  assert.equal(ja.documentElement.getAttribute('data-langs'), 'ja');
  assert.equal(ja.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://deovandski.com/ja/');
  assert.equal(ja.querySelector('meta[property="og:url"]').getAttribute('content'), 'https://deovandski.com/ja/');

  const ar = page('ar/index.html');
  assert.equal(ar.documentElement.getAttribute('dir'), 'rtl');
  assert.equal(
    ar.querySelector('meta[name="robots"]').getAttribute('content'),
    'noindex',
    'not translated enough to be found',
  );
  assert.match(ar.querySelector('main').textContent, /By \u2066#HusbandOutWorld\u2069/, 'the # stays in front');

  const langs = [...page('index.html').querySelectorAll('link[hreflang]')].map((l) => l.getAttribute('hreflang'));
  assert.deepEqual(langs, ['en', 'ja', 'x-default']);
  const map = shop.read('dist/sitemap.xml');
  assert.match(map, /ja\/about\//);
  assert.doesNotMatch(map, /\/ar\//);
  assert.ok(!shop.has('dist/ja/old/index.html'), 'a page that stays English has no copies');
  assert.equal(i18n('build').code, 0, 'and again, over what is there');
});

test('status: how much is translated, for the log and for the run’s summary', () => {
  const { i18n } = site();
  const { out } = i18n('status');
  assert.match(
    out,
    /^English: 2 pages, \d+ segments, \d+ words\nja \(日本語\): \d+% · \d+ segments waiting\nar \(العربية\): 0%/,
  );
  assert.match(i18n('status', '--markdown').out, /^### Translations\n\n- English/);
});

test('todo hands out only what is missing, and apply puts it where it belongs', () => {
  const { shop, i18n } = site();
  const todo = JSON.parse(i18n('todo', '--lang', 'ja').out);
  assert.deepEqual(
    todo.items.map((i) => i.en),
    ['By #HusbandOutWorld', 'Nobody translated me', 'Nihongo', 'Out', 'Miku day'],
  );
  const few = (...more) => JSON.parse(i18n('todo', '--lang', 'ar', ...more).out).items.map((i) => i.en);
  assert.deepEqual(few('--shared'), ['About me']);
  assert.deepEqual(few('--page', 'about/'), ['About me']);
  assert.deepEqual(few('--max-words', '4'), ['About me', 'A site']);

  todo.items[0].t = '#HusbandOutWorld より';
  todo.items[1].t = '<b>だれも</b>';
  const work = shop.write('work.json', todo);
  const r = i18n('apply', work);
  assert.match(r.said, /warning: .* the HTML tags differ/);
  assert.match(r.said, /ja: saved 2 translations into 1 files, 1 to check/);
  const stored = shop.json('content/i18n/ja/pages/home.json');
  assert.equal(stored[segHash('Nobody translated me')].t, '<b>だれも</b>');
  const keys = Object.keys(stored);
  assert.deepEqual(
    keys,
    keys.toSorted((a, b) => a.localeCompare(b)),
  );
  const shared = { lang: 'ar', items: [{ h: segHash('About me'), page: 'index.html', en: 'About me', t: 'عني' }] };
  i18n('apply', shop.write('shared.json', shared));
  assert.ok(shop.has('content/i18n/ar/_shared.json'), 'the header’s words are shared by every page');
});

test('prune drops what has no English any more; rehash finds the new name of a changed one', () => {
  const { shop, i18n } = site();
  shop.write('content/i18n/ar/pages/old.json', t('Gone too', 'x'));
  assert.match(i18n('prune').out, /ja: dropped 1 translations[^]*ar: dropped 1 /);
  assert.deepEqual(
    Object.values(shop.json('content/i18n/ja/_shared.json')).map((v) => v.en),
    ['About me'],
  );
  assert.ok(!shop.has('content/i18n/ar/pages/old.json'), 'an empty file goes');
  shop.write('content/i18n/ja/_shared.json', { oldkey: { en: 'About me', t: 'わたし' } });
  assert.match(i18n('rehash').out, /ja: re-keyed 1 translations/);
  assert.deepEqual(Object.keys(shop.json('content/i18n/ja/_shared.json')), [segHash('About me')]);
});

test('a wrong command says what is missing', () => {
  const { shop, i18n } = site();
  const says = {
    'usage: ': [],
    'needs --lang': ['todo'],
    'needs a work file': ['apply'],
    'has no "lang"': ['apply', 'nowhere.json'],
  };
  for (const [words, args] of Object.entries(says)) {
    const { code, said } = i18n(...args);
    assert.equal(code, 2);
    assert.ok(said.includes(words), said);
  }
  const empty = workshop({ copies: ['scripts/i18n.mjs'] });
  empty.write('content/i18n/config.json', {});
  assert.match(empty.run('i18n.mjs', ['status']).said, /No dist\/ yet/);
  assert.ok(shop.has('dist/index.html'));
});
