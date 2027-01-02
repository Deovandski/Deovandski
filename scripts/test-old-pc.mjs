// The old PC on the Playground (src/components/reusable/OldPc.astro): it starts, its mouse clicks what is under the drawn
// pointer, its browser opens tabs, and it turns off. The screen is 800 x 600 here. Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';
import { html } from './testing/site-modules.mjs';
import { fire, openPage, press } from './testing/browser.mjs';

const { start } = await import('../src/components/reusable/old-pc/pc.ts');
const markup = await html('src/components/reusable/OldPc.astro', {
  src: '/old-blog/',
  name: 'My old blog',
  address: 'http://old.example',
  more: [{ src: '/old-pc/pictures/', name: 'Pictures', address: 'C:\\Pictures' }],
  saveKey: 'pc',
});
const BLOG = `<a id="in" href="/x">in</a><a id="out" target="_blank" href="/old-pc/dead-link/">out</a><input id="name">
  <select id="pick"><option>one</option><option>two</option></select>`;

/** A page in the PC's browser: a window of its own, with what the PC asks of it. */
function pageInside(frame, body, title) {
  const { window, document } = parseHTML(`<html><head></head><body>${body}</body></html>`);
  document.title = title;
  const bus = new window.EventTarget();
  const rules = [
    { selectorText: 'a:hover', cssText: 'a:hover { color: red }' },
    { selectorText: 'p', cssText: 'p {}' },
  ];
  const inside = {
    document,
    window,
    rules,
    Event: window.Event,
    went: [],
    heard: [],
    under: null, // what is under the pointer, for a test to choose
    scrollX: 0,
    scrollY: 0,
    scrollBy: (_, by) => (inside.scrollY = Math.max(0, inside.scrollY + by)),
    location: { pathname: '/old-blog/', href: 'https://example.com/old-blog/', replace: (to) => inside.went.push(to) },
    history: { back: () => inside.went.push('back'), forward: () => inside.went.push('forward') },
    ResizeObserver: class {
      observe() {}
    },
    addEventListener: (type, fn) => (type === 'click' ? document : bus).addEventListener(type, fn),
    dispatchEvent: (e) => (inside.heard.push(e.type), bus.dispatchEvent(e)),
  };
  inside.location.assign = inside.location.replace;
  document.elementFromPoint = () => inside.under;
  const sheet = { cssRules: rules, insertRule: (text, at) => rules.splice(at, 0, { cssText: text }) };
  Object.defineProperty(document, 'styleSheets', { value: [sheet] });
  const sizes = { scrollHeight: 2000, clientHeight: 500 };
  for (const [name, value] of Object.entries(sizes))
    Object.defineProperty(document.documentElement, name, { value, configurable: true });
  Object.defineProperty(document.documentElement, 'scrollTop', { get: () => inside.scrollY });
  Object.defineProperty(frame, 'contentWindow', { value: inside, configurable: true });
  Object.defineProperty(frame, 'contentDocument', { value: document, configurable: true });
  fire(frame, 'load');
  return inside;
}

/** Where things are on the PC's screen, in its own pixels. */
const BOXES = {
  '[data-screen]': [0, 0, 800, 600],
  '[data-desktop]': [0, 0, 800, 600],
  '[data-desktop] [data-n="0"]': [10, 10, 80, 80],
  '[data-desktop] [data-n="1"]': [10, 110, 80, 80],
  '[data-browser]': [0, 0, 800, 570],
  '[data-act="minimize"]': [740, 0, 20, 20],
  '[data-browser] [data-act="close"]': [770, 0, 20, 20],
  '[data-browser] [data-act="back"]': [10, 30, 30, 20],
  '[data-browser] [data-act="home"]': [90, 30, 30, 20],
  '[data-frame]': [0, 60, 780, 510],
  '[data-act="track"]': [780, 80, 20, 470],
  '[data-thumb]': [780, 80, 20, 100],
  '[data-taskbar]': [0, 570, 800, 30],
  '[data-act="start"]': [0, 570, 80, 30],
  '[data-task]': [100, 570, 150, 30],
  '[data-startmenu]': [0, 370, 200, 200],
  '[data-act="shutdown"]': [0, 540, 200, 30],
  '[data-desk]': [0, 700, 800, 300],
  '[data-mouse]': [0, 0, 60, 100],
};

function open(options = {}) {
  const page = openPage(markup, { address: 'https://example.com/playground/', ...options });
  for (const [selector, [left, top, width, height]] of Object.entries(BOXES))
    page.boxes.set(page.$(selector), { left, top, width, height });
  page.pc = page.$('.pc');
  page.mouse = page.$('[data-mouse]');
  page.says = () => page.$('[data-hint]').textContent;
  page.stage = () => page.pc.dataset.stage;
  start(page.pc);
  /** Turns it on, as far as the blog on its screen. */
  page.boot = async () => {
    press(page.$('[data-power]'));
    press(page.$('[data-skip]'));
    await page.pass(100);
    page.blog = pageInside(page.$('[data-frame]'), BLOG, 'Deo’s Website');
  };
  const key = (name, more) => fire(page.mouse, 'keydown', { key: name, shiftKey: false, ...more });
  /** Moves the pointer to a spot of the screen with the arrow keys, which go 12 pixels at a time. */
  page.pointTo = (x, y) => {
    for (let n = 0; n < 70; n++) key('ArrowLeft') && key('ArrowUp');
    for (let n = 0; n < Math.round(x / 12); n++) key('ArrowRight');
    for (let n = 0; n < Math.round(y / 12); n++) key('ArrowDown');
  };
  page.click = (x, y) => {
    page.pointTo(x, y);
    key('Enter');
  };
  page.key = key;
  return page;
}

test('it starts like one did: BIOS, Miku OS, the login, then the website, in about 15 seconds', async () => {
  const page = open();
  const stages = [page.stage()];
  press(page.$('[data-power]'));
  await page.pass(20_000, () => {
    if (stages.at(-1) !== page.stage()) stages.push(page.stage());
  });
  assert.deepEqual(stages, ['off', 'bios', 'splash', 'login', 'on']);
  assert.match(page.$('[data-bios]').textContent, /Memory Test : 39936K OK\n/);
  assert.match(page.$('[data-frame]').src, /\/old-blog\/$/);
  assert.ok(!page.$('[data-browser]').hidden && page.$('[data-skip]').hidden);
  assert.ok(page.played.length > 20, 'it makes its noises');
});

test('Skip jumps to the end, and pulling the plug stops a startup', async () => {
  const page = open();
  await page.boot();
  assert.equal(page.stage(), 'on');
  press(page.$('[data-power]'));
  assert.equal(page.stage(), 'off');
  press(page.$('[data-power]'));
  await page.pass(3000);
  press(page.$('[data-power]'));
  await page.pass(20_000);
  assert.equal(page.stage(), 'off');
  assert.ok(page.$('[data-browser]').hidden);
});

test('the mouse on the desk moves the pointer, and a click lands on what is under it', async () => {
  const page = open();
  page.key('Enter');
  assert.match(page.says(), /^Press the power button/, 'nothing happens while it’s off');
  await page.boot();
  assert.equal(page.$('[data-title]').textContent, 'Deo’s Website');
  assert.equal(page.$('[data-address-bar]').textContent, 'http://old.example/old-blog/');

  const link = page.blog.document.querySelector('#in');
  let pressed = 0;
  link.addEventListener('click', () => pressed++);
  page.blog.under = link;
  page.click(300, 300);
  assert.equal(pressed, 1);
  assert.ok(link.classList.contains('pc-hover'));
  assert.equal(page.$('.pc__pointer, [data-pointer]').getAttribute('data-pointer'), 'hand');
  assert.ok(
    page.blog.rules.some((r) => r.cssText === 'a.pc-hover { color: red }'),
    'its :hover rules follow the pointer',
  );

  page.blog.under = page.blog.document.querySelector('#name');
  page.key('Enter');
  assert.match(page.says(), /^Type away/);
  assert.ok(!link.classList.contains('pc-hover'));

  // Dragged with a hand: a small shake is a press, more is a move, and the glass does nothing.
  const before = page.$('[data-pointer]').style.transform;
  const hand = (type, x, y, more = {}) =>
    fire(page.$('[data-part="left"]'), `pointer${type}`, { pointerId: 1, button: 0, clientX: x, clientY: y, ...more });
  hand('down', 0, 0);
  hand('move', 90, 30);
  hand('up', 90, 30);
  assert.notEqual(page.$('[data-pointer]').style.transform, before);
  press(page.$('[data-glass]'));
  assert.match(page.says(), /^No touching the glass/);
  await page.pass(1000);
});

test('a list on the page opens inside the monitor, and a choice is told to the page', async () => {
  const page = open();
  await page.boot();
  const list = page.blog.document.querySelector('#pick');
  // linkedom's lists can't say these two.
  Object.defineProperty(list, 'selectedIndex', { writable: true, value: 0 });
  for (const option of list.options) Object.defineProperty(option, 'text', { value: option.textContent });
  const told = [];
  for (const type of ['input', 'change']) list.addEventListener(type, () => told.push(type));
  list.getBoundingClientRect = () => ({ left: 10, top: 20, bottom: 40, width: 90 });
  page.blog.under = list;
  page.click(300, 300);
  const rows = page.blog.document.querySelectorAll('.pc-list [data-pc-option]');
  assert.deepEqual([...rows].map((r) => r.textContent), ['one', 'two']); // prettier-ignore
  page.blog.under = rows[1];
  page.key('Enter');
  assert.deepEqual([list.selectedIndex, told], [1, ['input', 'change']]);
  assert.equal(page.blog.document.querySelector('.pc-list'), null);
});

test('a link that asks for a new tab gets one in the PC’s browser, up to four', async () => {
  const page = open();
  await page.boot();
  const out = page.blog.document.querySelector('#out');
  Object.defineProperty(out, 'origin', { value: 'https://example.com' });
  for (const n of [1, 2, 3, 4]) {
    Object.defineProperty(out, 'href', { value: `https://example.com/dead/${n}`, configurable: true });
    fire(out, 'click');
    pageInside(
      page.$$('iframe').find((f) => !f.hidden),
      '<p>gone</p>',
      `Dead link ${n}`,
    );
  }
  assert.match(page.says(), /^That link opened in a new tab/);
  const tabs = () => page.$$('.pc__tab').map((t) => t.firstElementChild.textContent);
  assert.deepEqual(tabs(), ['Deo’s Website', 'Dead link 2', 'Dead link 3', 'Dead link 4'], 'the oldest made room');
  assert.ok(page.blog.heard.includes('pc:sleep'), 'the page it left can pause its video');
  fire(out, 'click');
  assert.equal(tabs().length, 4, 'a page that is open already isn’t opened twice');

  press(page.$$('[data-act="closetab"]')[0]);
  press(page.$$('[data-act="tab"]')[1]);
  assert.equal(page.$('.is-current').firstElementChild.textContent, 'Dead link 3');
  press(page.$$('[data-act="closetab"]').at(-1));
  press(page.$$('[data-act="closetab"]').at(-1));
  assert.ok(page.$('[data-tabs]').hidden, 'one page needs no tabs');
  assert.ok(!page.$('[data-frame]').hidden);
});

test('its browser goes back, forward and home, by the page’s own ways when it has them', async () => {
  const page = open();
  await page.boot();
  page.click(20, 40);
  press(page.$('[data-browser] [data-act="forward"]'));
  press(page.$('[data-browser] [data-act="home"]'));
  assert.deepEqual(page.blog.went.slice(0, 2), ['back', 'forward']);
  assert.match(page.blog.went[2], /\/old-blog\/$/);

  const went = [];
  const way = (name) => () => went.push(name);
  page.blog.pcPage = { address: '/about', canBack: true, canForward: false, back: way('back'), forward: way('forward'), home: way('home') }; // prettier-ignore
  page.blog.dispatchEvent(new page.blog.Event('pc:page'));
  assert.equal(page.$('[data-address-bar]').textContent, 'http://old.example/about');
  assert.ok(page.$('[data-browser] [data-act="forward"]').disabled);
  press(page.$('[data-browser] [data-act="back"]'));
  press(page.$('[data-browser] [data-act="home"]'));
  assert.deepEqual(went, ['back', 'home']);
});

test('it scrolls with the wheel, the keys, the bar and the arrows', async () => {
  const page = open();
  await page.boot();
  const at = () => page.blog.scrollY;
  fire(page.$('[data-desk]'), 'wheel', { deltaY: 100, deltaMode: 0 });
  assert.equal(at(), 100);
  fire(page.$('[data-desk]'), 'wheel', { deltaY: 1, deltaMode: 1 });
  assert.equal(at(), 130);
  page.key('PageDown');
  assert.equal(Math.round(at()), 130 + Math.round(510 * 0.85));
  page.key('PageUp');
  press(page.$('[data-act="down"]'));
  press(page.$('[data-act="up"]'));
  assert.equal(Math.round(at()), 130);
  page.click(790, 400); // under the thumb: a screenful down
  assert.ok(at() > 500);
  const wheel = page.$('[data-part="wheel"]');
  const before = at();
  fire(wheel, 'pointerdown', { pointerId: 2, button: 0, clientX: 0, clientY: 100 });
  fire(wheel, 'pointermove', { pointerId: 2, clientX: 0, clientY: 80 });
  fire(wheel, 'pointerup', { pointerId: 2, clientX: 0, clientY: 80 });
  assert.equal(at(), before + 100, 'rolled with a finger');
  assert.ok(!page.key('a').defaultPrevented);
});

test('the window is minimized, closed and opened again, and the other icon takes its place', async () => {
  const page = open();
  await page.boot();
  const browser = page.$('[data-browser]');
  const task = page.$('[data-task]');
  page.click(750, 10);
  assert.deepEqual([browser.hidden, task.hidden], [true, false]);
  assert.match(page.says(), /^That’s the desktop/);
  page.click(150, 585);
  assert.ok(!browser.hidden);
  page.click(150, 585);
  assert.ok(browser.hidden, 'its button puts it away too');
  page.click(40, 150);
  assert.ok(!browser.hidden);
  assert.equal(task.textContent, 'Pictures');
  assert.match(page.blog.went.at(-1), /\/old-pc\/pictures\/$/);
  page.click(780, 10);
  assert.deepEqual([browser.hidden, task.hidden], [true, true]);
  assert.equal(page.blog.went.at(-1), 'about:blank');
});

test('the right button opens a small menu, and the Start menu turns it off', async () => {
  const page = open();
  await page.boot();
  page.pointTo(300, 300);
  const menu = page.$('[data-menu]');
  assert.ok(fire(page.mouse, 'contextmenu', { button: 2 }).defaultPrevented);
  assert.ok(!menu.hidden);
  press(menu.querySelector('[data-act="back"]'));
  assert.ok(menu.hidden);
  const right = (type) =>
    fire(page.$('[data-part="right"]'), `pointer${type}`, { pointerId: 3, button: 0, clientX: 0, clientY: 0 });
  right('down');
  right('up');
  assert.ok(!menu.hidden, 'the drawn right button does the same');

  page.click(20, 585);
  assert.ok(!page.$('[data-startmenu]').hidden);
  page.click(20, 555);
  assert.equal(page.stage(), 'bye');
  await page.pass(3000);
  assert.equal(page.stage(), 'off');
});

test('sound on or off is kept, and it’s quiet while nobody can see it', async () => {
  let page = open({ saved: { pc: '{"sound":false}' } });
  const button = () => page.$('[data-sound]');
  assert.equal(button().textContent, 'Sound: off');
  press(button());
  assert.deepEqual([button().textContent, page.saved('pc')], ['Sound: on', { sound: true }]);

  page = open({ saved: { pc: '{oops' } });
  assert.equal(button().textContent, 'Sound: on', 'a damaged save leaves it on');
  await page.boot();
  page.hidden = true;
  page.blog.heard.length = 0;
  page.watchers.at(-1)([{ isIntersecting: false }]);
  assert.deepEqual(page.blog.heard, ['pc:sleep'], 'its box closed, so a video stops');
  page.hidden = false;
  page.watchers.at(-1)([{ isIntersecting: true }]);
  press(button());
  assert.equal(page.saved('pc').sound, false);
});

test('a phone gets fewer, bigger letters, and no sound at all is fine', async () => {
  const page = open({
    more: {
      AudioContext: class {
        constructor() {
          throw new Error('no sound here');
        }
      },
    },
  });
  page.boxes.set(page.$('[data-screen]'), { left: 0, top: 0, width: 360, height: 270 });
  page.watchers[0]();
  assert.ok(page.$('[data-view]').hasAttribute('data-narrow'));
  await page.boot();
  assert.equal(page.stage(), 'on');
  press(page.$('[data-power]'));
  assert.equal(page.stage(), 'off');
});
