// My old blog (/old-blog/, src/scripts/oldBlog.ts and ember2016.ts): the 2016 site's own templates and controllers, drawn
// again. Every page opens, the calculator counts as it did, and nothing loads from another site before a press. Run with
// `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { ROOT, run } from './testing/site-modules.mjs';
import { fire, openPage, press } from './testing/browser.mjs';

const { Controller } = await import('../src/scripts/ember2016.ts');
const APP = 'content/old-blog/app';
const { default: calculator } = await import(`../${APP}/controllers/deo-space-program/liftoff-calculator.js`);

/** Opens the blog at an address, by itself or, with `pc`, inside the old PC of that page. */
async function open(address = '', { pc = '' } = {}) {
  const lang = /^\/(ja)\//.exec(pc)?.[1] ?? 'en';
  const parent = { location: new URL(`https://example.com${pc}`), document: { documentElement: { lang } } };
  const page = openPage('<div id="old-blog"></div>', {
    address: `https://example.com/old-blog/${address}`,
    more: pc ? { parent } : {},
  });
  page.messages = [];
  Object.defineProperty(page.window.HTMLIFrameElement.prototype, 'contentWindow', {
    configurable: true,
    value: { postMessage: (text, to) => page.messages.push([JSON.parse(text).func, to]) },
  });
  await run('src/scripts/oldBlog.ts');
  page.blog = page.$('#old-blog');
  page.link = (route) => page.$$('a[data-route]').find((a) => a.dataset.route === route);
  page.type = (bind, value) => {
    const box = page.$(`[data-bind="${bind}"]`);
    if (typeof value === 'boolean') box.checked = value;
    else box.value = value;
    fire(box, 'input');
  };
  return page;
}

const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const files = fs
  .globSync('**/*.hbs', { cwd: `${ROOT}/${APP}/templates` })
  .map((f) => f.replaceAll('\\', '/').slice(0, -4));

test('every page of it opens, with its tags all filled in', async () => {
  const pages = files.filter((f) => !/^(application|header|footer|components)/.test(f) && !f.endsWith('index'));
  assert.ok(pages.length > 10);
  for (const f of pages) {
    const address = f.split('/').map(camel).join('/');
    const page = await open(`#/${address}`);
    assert.equal(pcPage.address, `/${address}`);
    assert.doesNotMatch(page.blog.innerHTML, /\{\{|\[object/, f);
    assert.ok(page.blog.textContent.trim().length > 200, `${f} is nearly empty`);
    assert.ok(page.document.title, f);
  }
});

test('nothing comes from another site until it’s pressed, and links out go to the dead-link page', async () => {
  let pictures = 0;
  for (const address of ['', '#/about', '#/archives/favVocaloidSongs', '#/emberTutorial/installation']) {
    const { blog } = await open(address);
    for (const el of blog.querySelectorAll('img, iframe')) {
      pictures++;
      assert.match(el.getAttribute('src'), /^\/content\/old-blog\/(images|assets)\//, address);
    }
    for (const a of blog.querySelectorAll('a[target="_blank"]'))
      assert.match(a.getAttribute('href'), /^\/old-pc\/dead-link\/#http/);
  }
  assert.ok(pictures > 0, 'the pictures kept here show right away');
});

test('a video loads when pressed; on the PC the button over it pauses it, and so does closing the PC', async () => {
  const page = await open('#/archives/favVocaloidSongs', { pc: '/playground/' });
  const later = page.$('.later--video');
  const address = later.dataset.load;
  press(later);
  assert.match(
    page.$('.player iframe').getAttribute('src'),
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]+\?autoplay=1&rel=0&enablejsapi=1$/,
  );
  assert.ok(!page.$$('.later--video').some((b) => b.dataset.load === address));
  press(page.$('.player__cover'));
  press(page.$('.player__cover'));
  page.tell('pc:sleep');
  assert.deepEqual(
    page.messages.map(([what]) => what),
    ['pauseVideo', 'playVideo', 'pauseVideo'],
  );
  assert.ok(page.messages.every(([, to]) => to === 'https://www.youtube-nocookie.com'));
});

test('links move inside the blog, by its address, and a wrong address opens its first page', async () => {
  const page = await open();
  assert.equal(pcPage.address, '/');
  assert.ok(press(page.link('about')).defaultPrevented);
  assert.equal(location.hash, '#/about');
  assert.equal(pcPage.address, '/about');
  assert.ok(page.link('about').classList.contains('active'));
  await open('#/no/such/page');
  assert.equal(pcPage.address, '/');
});

test('inside the PC it keeps its own Back and Forward, and dead links open in the PC’s language', async () => {
  const page = await open('', { pc: '/ja/playground/' });
  let changes = 0;
  addEventListener('pc:page', () => changes++);
  press(page.link('about'));
  assert.deepEqual([pcPage.address, pcPage.canBack, pcPage.canForward, location.hash], ['/about', true, false, '']);
  pcPage.back();
  assert.deepEqual([pcPage.address, pcPage.canBack, pcPage.canForward], ['/', false, true]);
  pcPage.back(); // nowhere to go
  pcPage.forward();
  assert.equal(pcPage.address, '/about');
  pcPage.home();
  assert.equal(pcPage.address, '/');
  assert.equal(changes, 4);
  assert.ok(page.document.documentElement.classList.contains('in-pc'));
  const out = page.$$('a[target="_blank"]');
  assert.ok(out.length > 0);
  for (const a of out) assert.match(a.getAttribute('href'), /^\/ja\/old-pc\/dead-link\/#http/);
});

test('its menus open, and a press somewhere else closes them', async () => {
  const page = await open();
  const toggle = page.$('.dropdown [data-toggle]');
  const menu = toggle.closest('.dropdown');
  press(toggle);
  assert.ok(menu.classList.contains('open'));
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  press(page.blog);
  assert.ok(!menu.classList.contains('open'));
  const phone = page.$('[data-toggle][data-target]');
  press(phone);
  assert.ok(page.$(phone.getAttribute('data-target')).classList.contains('in'));
});

test('the calculator gives what the original, which adds engines one by one, gives', async () => {
  const page = await open('#/deoSpaceProgram/liftoffCalculator');
  const ships = [
    { vesselWeight: '120', desiredTWR: '2', burnTime: '60', selectedBodyName: 'Kerbin' },
    { vesselWeight: '37', desiredTWR: '1.3', burnTime: '200', selectedBodyName: 'Duna' },
    { vesselWeight: '5', desiredTWR: '3', burnTime: '20', selectedBodyName: 'Mum' },
  ];
  for (const ship of ships) {
    // The same controller as it was written, next to the one the page runs.
    const original = new Controller(calculator, () => null);
    for (const [bind, value] of Object.entries(ship)) {
      page.type(bind, value);
      original.set(bind, value);
    }
    for (let n = 0; n < 3; n++) for (const name of ['bodySelectedWatcher', 'enginesReqsWatcher']) original.get(name);
    const words = page.blog.textContent.replace(/\s+/g, ' ');
    for (const name of ['lowestAmountName', 'cheapestName']) {
      assert.ok(original.get(name), `${name} on ${ship.selectedBodyName}`);
      assert.ok(
        words.includes(String(original.get(name))),
        `${original.get(name)}, ${name} on ${ship.selectedBodyName}`,
      );
    }
    for (const name of ['lowestAmountNeeded', 'cheapestNeeded'])
      assert.match(words, new RegExp(`\\b${original.get(name)}\\b`), `${name} on ${ship.selectedBodyName}`);
  }
  page.type('TWR_vac', true);
  page.type('vesselWeight', '999999999'); // the original would count for minutes
  assert.doesNotMatch(page.blog.textContent, /NaN|Infinity/);
});

test('the little of Ember that the old code needs', () => {
  let runs = 0;
  const double = function () {
    runs++;
    return this.get('n') * 2;
  };
  const other = new Controller({ name: '海' }, () => null);
  const c = new Controller({ n: 2, other: { controller: 'x' }, double: { computed: ['n'], fn: double } }, () => other);
  assert.deepEqual([c.get('double'), c.get('double'), runs], [4, 4, 1], 'worked out once');
  c.incrementProperty('n');
  assert.deepEqual([c.get('double'), runs], [6, 2], 'and again when what it needs changed');
  c.decrementProperty('n');
  c.incrementProperty('fresh', 5);
  assert.deepEqual([c.get('n'), c.get('fresh')], [2, 5]);
  c.set('other.name', '山');
  assert.equal(c.get('other.name'), '山');
  assert.equal(c.get('nothing.at.all'), undefined);
});
