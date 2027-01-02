// The Settings menu (src/components/SettingsMenu.astro, src/scripts/settings.ts): language, text size and Vraki mode, and
// what is kept of them. Run with `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { html, run } from './testing/site-modules.mjs';
import { fire, openPage, press } from './testing/browser.mjs';

const KEY = 'deovandski-site';
const menu = await html('src/components/SettingsMenu.astro');
const links =
  '<a id="to-en" data-lang-switch="en"></a><a id="to-ja" data-lang-switch="ja"><b></b></a><a id="vraki" data-vraki-switch></a>';

/** Opens a page and runs the menu's script on it. */
async function open({ lang = '', base = '', path = '/contact/?a=1#top', vraki = false, saved } = {}) {
  const page = openPage(menu + links, {
    address: `https://example.com${base}${lang && `/${lang}`}${path}`,
    html: `lang="${lang || 'en'}" data-store="${KEY}" data-base="${base}" data-lang="${lang}" class="${vraki ? 'vraki' : ''}"`,
    saved: saved && { [KEY]: JSON.stringify(saved) },
  });
  await run('src/scripts/settings.ts');
  page.kept = () => page.saved(KEY);
  page.isVraki = () => page.document.documentElement.classList.contains('vraki');
  page.choose = (what, value) => {
    const box = page.$(`[data-setting="${what}"]`);
    if (typeof value === 'boolean') box.checked = value;
    else box.value = value;
    fire(box, what === 'size' ? 'input' : 'change');
  };
  return page;
}

test('the menu lists every language the site has, and opens and closes', async () => {
  const page = await open();
  const { languages } = JSON.parse(fs.readFileSync('content/i18n/config.json', 'utf8'));
  const codes = page.$$('[data-setting="lang"] option').map((o) => o.getAttribute('value'));
  assert.deepEqual(codes, ['en', ...languages]);
  const dialog = page.$('#site-settings');
  press(page.$('#gear'));
  assert.ok(dialog.hasAttribute('open'));
  press(page.$('#site-settings-title'));
  assert.ok(dialog.hasAttribute('open'), 'a press inside keeps it open');
  press(dialog);
  assert.ok(!dialog.hasAttribute('open'), 'a press around it closes it');
});

test('a language opens the same page in it, wherever the site is', async () => {
  let page = await open();
  page.choose('lang', 'ja');
  assert.deepEqual(page.went, ['https://example.com/ja/contact/?a=1#top']);
  assert.equal(page.kept().lang, 'ja');

  page = await open({ lang: 'pt', base: '/Deovandski' });
  assert.equal(page.$('[data-setting="lang"]').value, 'pt');
  page.choose('lang', 'ar');
  press(page.$('#to-en'));
  assert.deepEqual(page.went, [
    'https://example.com/Deovandski/ar/contact/?a=1#top',
    'https://example.com/Deovandski/contact/?a=1#top',
  ]);

  page = await open();
  press(page.$('#to-en'));
  assert.deepEqual(page.went, [], 'already there');
  press(page.$('#to-ja b'));
  assert.deepEqual(page.went, ['https://example.com/ja/contact/?a=1#top'], 'a press on something inside the link counts');

  page = await open({ lang: 'ja', path: '//example.org/' });
  press(page.$('#to-en'));
  assert.deepEqual(page.went, ['https://example.com//example.org/'], 'never another site');
});

test('the text size grows the page and is kept', async () => {
  const page = await open({ saved: { size: 20, lang: 'en' } });
  assert.equal(page.$('[data-setting="size"]').value, '20');
  page.choose('size', '21');
  assert.equal(Number(page.document.documentElement.style.getPropertyValue('--scale')), 21 / 17);
  assert.deepEqual(page.kept(), { size: 21, lang: 'en' }, 'the other choices stay');
});

test('Vraki mode is for the English page only', async () => {
  let page = await open();
  const heard = [];
  page.document.addEventListener('vraki-change', (e) => heard.push(e.detail));
  page.choose('vraki', true);
  assert.ok(page.isVraki() && page.kept().vraki);
  press(page.$('#vraki'));
  assert.ok(!page.isVraki() && !page.$('[data-setting="vraki"]').checked, 'the switch in a tab turns the box off too');
  assert.deepEqual(heard, [true, false]);

  // Another language, or plain "English", leaves Vraki mode.
  page = await open({ vraki: true });
  page.choose('lang', 'ja');
  assert.deepEqual(page.kept(), { vraki: false, lang: 'ja' });
  page = await open({ vraki: true });
  press(page.$('#to-en'));
  assert.ok(!page.isVraki());
  page = await open({ vraki: true });
  press(page.$('#to-ja'));
  assert.equal(page.kept().vraki, false);

  // On a translated page the box is off, and the switch goes to the English page first.
  page = await open({ lang: 'ja' });
  assert.ok(page.$('[data-setting="vraki"]').disabled);
  press(page.$('#vraki'));
  assert.deepEqual(page.kept(), { vraki: true, lang: 'en' });
  assert.deepEqual(page.went, ['https://example.com/contact/?a=1#top']);
});

test('a damaged save starts from nothing', async () => {
  const page = openPage(menu, { html: `data-store="${KEY}"`, saved: { [KEY]: '{oops' } });
  await run('src/scripts/settings.ts');
  assert.equal(page.$('[data-setting="size"]').value, '17');
});
