// Concentration, the photo pairs game (src/components/reusable/MemoryMatch.astro), played in a made-up browser. Run with
// `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { html } from './testing/site-modules.mjs';
import { fire, openPage, press } from './testing/browser.mjs';

const places = Array.from({ length: 20 }, (_, n) => ({
  name: n ? `Place ${n}` : '海の町',
  photos: [{ thumb: `/p${n}.webp`, full: `/p${n}.jpg`, date: n ? null : '2020-02-02' }],
}));
const { setUp } = await import('../src/components/reusable/memory-match/game.ts');
const markup = await html('src/components/reusable/MemoryMatch.astro', { src: '/places.json', saveKey: 'mm' });

function open(options = {}) {
  const page = openPage(markup, { fetched: { '/places.json': places }, ...options });
  setUp(page.$('.mm'));
  page.cards = () => page.$$('.mm__card');
  page.says = (part) => page.$(`[data-mm-${part}]`).textContent;
  page.pick = (what, value) => {
    page.$(`[data-mm-${what}]`).value = value;
    fire(page.$(`[data-mm-${what}]`), 'change');
  };
  page.deal = async () => {
    fire(page.$('[data-mm-setup]'), 'submit');
    await page.pass(10);
  };
  /** The cards of one pair, and one card of another place. */
  page.pair = () => {
    const [first, ...rest] = page.cards().filter((c) => !c.classList.contains('is-matched'));
    const place = (c) => c.querySelector('.mm__name').textContent;
    return [first, rest.find((c) => place(c) === place(first)), rest.find((c) => place(c) !== place(first))];
  };
  return page;
}

test('a game found in full is a win, and a better one is a new best', async () => {
  const page = open();
  page.pick('count', 12);
  await page.deal();
  assert.equal(page.cards().length, 12);
  assert.match(page.cards()[0].getAttribute('aria-label'), /^Card 1, face down$/);
  for (let n = 0; n < 6; n++) {
    const [a, b] = page.pair();
    press(a);
    assert.match(a.getAttribute('aria-label'), /^Card \d+, (Place|海)/);
    press(b);
  }
  assert.equal(page.says('result'), 'You found every pair!');
  assert.match(page.says('stats'), /^6 pairs in 6 tries/);
  assert.equal(page.says('best'), 'New best for these settings!');
  assert.equal(page.$$('[data-mm-matched] li').length, 6);
  await page.pass(1000);
  assert.ok(!page.$('[data-mm-end]').hidden);
  assert.equal(page.saved('mm').wins, 1);
  assert.equal(page.saved('mm').best['12|0|0'].tries, 6);

  // Again, with one miss: the best one stays.
  press(page.$('[data-mm-again]'));
  await page.pass(10);
  const [a, , other] = page.pair();
  press(a);
  press(other);
  assert.match(page.says('status'), /^No match/);
  await page.pass(1000);
  assert.ok(!a.classList.contains('is-up'), 'a wrong pair turns back');
  for (let n = 0; n < 6; n++) page.pair().slice(0, 2).forEach(press);
  assert.match(page.says('best'), /^Your best here: 6 tries/);
  assert.equal(page.saved('mm').wins, 2);
});

test('a third card turns a wrong pair back at once', async () => {
  const page = open();
  await page.deal();
  const [a, b, other] = page.pair();
  press(a);
  press(other);
  press(b);
  assert.ok(!a.classList.contains('is-up') && !other.classList.contains('is-up') && b.classList.contains('is-up'));
  press(b); // a card that's up already does nothing
  assert.equal(page.says('tries-left'), 'Tries: 1');
});

test('the tries and the time run out', async () => {
  const page = open();
  page.pick('count', 20);
  page.pick('tries', 10);
  await page.deal();
  for (let n = 0; n < 10; n++) {
    const [a, , other] = page.pair();
    press(a);
    press(other);
    await page.pass(950);
  }
  assert.equal(page.says('result'), 'Out of tries!');
  assert.equal(page.says('stats'), '0 of 10 pairs found.');
  await page.pass(2000);
  press(page.$('[data-mm-settings]'));
  assert.ok(!page.$('[data-mm-setup]').hidden);

  page.pick('time', 30);
  page.pick('tries', 0);
  await page.deal();
  await page.pass(21_000);
  assert.ok(page.$('[data-mm-clock]').classList.contains('is-low'));
  await page.pass(10_000);
  assert.equal(page.says('result'), 'Time’s up!');
  assert.equal(page.saved('mm').wins, 0);
});

test('the clock waits while the tab is hidden', async () => {
  const page = open();
  page.pick('time', 30);
  await page.deal();
  page.document.hidden = true;
  fire(page.document, 'visibilitychange');
  await page.pass(60_000);
  page.document.hidden = false;
  fire(page.document, 'visibilitychange');
  await page.pass(1000);
  assert.match(page.says('clock'), /0:29/);
  press(page.$('[data-mm-quit]'));
  assert.equal(page.cards().length, 0);
});

test('tries that can’t be enough are turned off, and the last settings come back', async () => {
  const page = open({ saved: { mm: JSON.stringify({ last: '36|60|20' }) } });
  assert.equal(page.$('[data-mm-count]').value, '36');
  assert.equal(page.$('[data-mm-time]').value, '60');
  const off = page.$$('[data-mm-tries] option').filter((o) => o.disabled);
  assert.deepEqual(
    off.map((o) => o.value),
    ['10', '15'],
  );
  page.pick('count', 12);
  page.pick('tries', 10);
  page.pick('count', 24);
  assert.equal(page.$('[data-mm-tries]').value, '15');
});

test('the arrow keys move around the cards, the other way in Arabic', async () => {
  for (const [dir, to] of [
    ['ltr', 1],
    ['rtl', 0],
  ]) {
    const page = open({ html: `dir="${dir}"` });
    await page.deal();
    const cards = page.cards();
    fire(cards[0], 'keydown', { key: 'ArrowRight' });
    assert.equal(cards[to].tabIndex, 0);
    fire(cards[to], 'keydown', { key: 'ArrowDown' });
    assert.equal(page.focused, cards[to + 4]);
  }
});

test('no photos, no game: it says so, and trying again can work', async () => {
  const fetched = { '/other.json': () => new Response('', { status: 500 }) };
  const page = openPage(markup.replace('/places.json', '/other.json'), { fetched });
  setUp(page.$('.mm'));
  fire(page.$('[data-mm-setup]'), 'submit');
  await page.pass(10);
  assert.match(page.$('[data-mm-status]').textContent, /didn’t load/);
  fetched['/other.json'] = places.slice(0, 3);
  fire(page.$('[data-mm-setup]'), 'submit');
  await page.pass(10);
  assert.equal(page.$$('.mm__card').length, 6, 'three places make three pairs, whatever was asked for');
});
