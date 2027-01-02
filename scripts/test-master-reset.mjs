// Master reset (src/components/reusable/MasterReset.astro): it removes what this site saved and nothing else, offers a copy
// first, and nothing is saved again on the way out. Run with `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { html } from './testing/site-modules.mjs';
import { openPage, press } from './testing/browser.mjs';

const { prepare } = await import('../src/components/reusable/master-reset.ts');
const { SAVES } = await import('../src/lib/saves.ts');
const markup = await html('src/components/reusable/MasterReset.astro', {
  prefix: ['site-a', 'site-b'],
  scope: '/site/',
  caches: 'site-',
  work: [{ key: 'site-a-drawing', label: 'Save the drawing', file: 'my-drawing' }],
});
const SAVED = { 'site-a-drawing': '{"海":1}', 'site-a-drawing-old-one': '{oops', 'site-b': '1', 'other-site': 'stays' };

function open(options = {}) {
  const removed = [];
  const registered = (scope) => ({ scope, unregister: async () => removed.push(scope) });
  const page = openPage(markup, {
    address: 'https://example.com/site/page/',
    saved: SAVED,
    navigator: {
      serviceWorker: {
        getRegistrations: async () =>
          ['https://example.com/site/', 'https://example.com/other/'].map((scope) => registered(scope)),
      },
    },
    more: {
      caches: { keys: async () => ['site-1', 'other-1'], delete: async (name) => removed.push(name) },
    },
    ...options,
  });
  prepare(page.$('.master-reset'));
  page.removed = removed;
  page.says = () => page.$('.master-reset__said').textContent;
  return page;
}

test('only this site’s saves, files and worker go, and a save on the way out does nothing', async () => {
  const page = open();
  sessionStorage.setItem('site-a-tab', '1');
  await page.$('.master-reset__yes').onclick();
  assert.deepEqual(Object.keys(localStorage), ['other-site']);
  assert.deepEqual(Object.keys(sessionStorage), []);
  assert.deepEqual(page.removed, ['https://example.com/site/', 'site-1']);
  assert.deepEqual(page.went, ['https://example.com/site/']);
  localStorage.setItem('site-a-game', 'level 9');
  assert.equal(localStorage.getItem('site-a-game'), null);
});

test('without a connection nothing is removed', async () => {
  const page = open({ navigator: { onLine: false } });
  await page.$('.master-reset__yes').onclick();
  assert.match(page.says(), /^There is no connection/);
  assert.equal(Object.keys(localStorage).length, 4);
  assert.deepEqual(page.went, []);
});

test('when the browser refuses, it says so and can be pressed again', async () => {
  const page = open({
    navigator: { serviceWorker: { getRegistrations: async () => Promise.reject(new Error('no')) } },
  });
  await page.$('.master-reset__yes').onclick();
  assert.match(page.says(), /^The browser refused/);
  assert.ok(!page.$('.master-reset__yes').disabled);
});

test('work that is only here can be saved first, each piece with its own button', async () => {
  const page = open();
  const files = [];
  const given = [];
  const { createObjectURL, revokeObjectURL } = URL;
  URL.createObjectURL = (blob) => (files.push(blob), 'blob:1');
  URL.revokeObjectURL = (address) => given.push(address);
  try {
    prepare(page.$('.master-reset')); // asked a second time: still one button for each
    const buttons = page.$$('[data-copy]');
    assert.deepEqual(
      buttons.map((b) => b.textContent),
      ['Save the drawing', 'Save the drawing (old one)'],
    );
    assert.ok(!page.$('.master-reset__work').hidden);
    buttons.forEach(press);
    assert.match(page.says(), /^Saved my-drawing-old-one-\d{4}-\d\d-\d\d-\d{4}\.json\.$/);
    assert.deepEqual(JSON.parse(await files[0].text()), { 海: 1 });
    assert.equal(await files[1].text(), '{oops', 'a damaged save is copied as it is');
    await page.pass(20_000);
    assert.equal(given.length, 2);
  } finally {
    Object.assign(URL, { createObjectURL, revokeObjectURL });
  }
});

test('every save the site makes has its own name, and is in PRIVACY.md', () => {
  const keys = SAVES.map((s) => s.key);
  assert.equal(new Set(keys).size, keys.length);
  const privacy = fs.readFileSync('PRIVACY.md', 'utf8');
  for (const key of keys) assert.ok(privacy.includes(key), `${key} isn't in PRIVACY.md`);
});
