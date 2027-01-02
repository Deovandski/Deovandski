// Moving and zooming the maps (src/components/reusable/pan-zoom.ts) with a mouse, two fingers, the wheel and the keys.
// Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './testing/site-modules.mjs';
import { fire, openPage } from './testing/browser.mjs';

const { PanZoom, GLIDE } = await import('../src/components/reusable/pan-zoom.ts');

/** A drawing of 1000 x 500 in a 500 x 250 box: shown whole, one unit is half a pixel. */
function open(options = {}, page = openPage('<svg id="map"><g></g><a id="place"></a></svg>', options.page)) {
  const svg = page.$('#map');
  page.boxes.set(svg, { left: 10, top: 20, width: 500, height: 250 });
  const stage = new PanZoom(svg, { bounds: [0, 0, 1000, 500], ...options });
  stage.fit();
  /** A finger (or the mouse) at a spot of the box, in pixels. */
  const finger = (type, x, y, id = 1, on = svg) =>
    fire(on, `pointer${type}`, { clientX: x + 10, clientY: y + 20, pointerId: id, button: 0 });
  return { page, svg, stage, finger };
}
const near = (a, b, within = 0.01) => assert.ok(Math.abs(a - b) < within, `${a} isn't ${b}`);
const middle = (stage) => stage.toDrawing([250, 125]).map(Math.round);

test('it opens with the whole drawing in the middle', () => {
  const { stage, svg } = open();
  near(stage.view.k, 0.46);
  assert.deepEqual(middle(stage), [500, 250]);
  assert.match(svg.querySelector('g').getAttribute('transform'), /^translate\(.*\) scale\(0\.46\)$/);
  near(Number(svg.style.getPropertyValue('--inv')), 1 / 0.46);

  const home = open({ home: [0, 0, 200, 100] }).stage;
  assert.deepEqual(middle(home), [100, 50]);
});

test('dragging moves it, and the drawing can’t be lost', () => {
  const { stage, finger } = open();
  stage.zoomBy(4);
  const [x] = middle(stage);
  finger('down', 250, 125);
  finger('move', 252, 125);
  assert.equal(middle(stage)[0], x, 'a shaky press isn’t a drag');
  finger('move', 150, 125);
  assert.ok(middle(stage)[0] > x);
  finger('move', -90_000, 125);
  finger('up', -90_000, 125);
  assert.equal(middle(stage)[0], 1000, 'the edge stops in the middle of the screen');
});

test('a press without moving is a tap, where it was pressed', () => {
  const taps = [];
  const { finger, page } = open({ tap: (point, target) => taps.push([point.map(Math.round), target.id]) });
  finger('down', 250, 125, 1, page.$('#place'));
  finger('up', 252, 126, 1, page.$('#place'));
  assert.deepEqual(taps, [[[500, 250], 'place']]);
  finger('down', 250, 125);
  finger('cancel', 250, 125);
  finger('down', 250, 125);
  finger('move', 300, 125);
  finger('up', 300, 125);
  assert.equal(taps.length, 1, 'neither a cancelled press nor a drag is a tap');
});

test('something grabbed moves instead of the map', () => {
  const log = [];
  const grab = (_, target) =>
    target.id === 'place'
      ? { move: () => log.push('move'), end: (to) => log.push(to.map(Math.round)), cancel: () => log.push('cancel') }
      : null;
  const { stage, finger, page } = open({ grab });
  const before = { ...stage.view };
  const place = page.$('#place');
  finger('down', 250, 125, 1, place);
  finger('move', 296, 125, 1, place);
  finger('up', 296, 125, 1, place);
  assert.deepEqual(log, ['move', [600, 250]]);
  assert.deepEqual(stage.view, before);
  finger('down', 250, 125, 1, place);
  finger('down', 300, 125, 2);
  assert.equal(log.at(-1), 'cancel', 'a second finger lets go of it');
});

test('two fingers pinch, and what is between them stays there', () => {
  const { stage, finger } = open();
  finger('down', 200, 125, 1);
  finger('down', 300, 125, 2);
  const { k } = stage.view;
  finger('move', 150, 125, 1);
  finger('move', 350, 125, 2);
  near(stage.view.k, k * 2);
  assert.deepEqual(middle(stage), [500, 250]);
  finger('up', 150, 125, 1);
  finger('move', 360, 125, 2); // the finger that's left doesn't make it jump
  near(stage.view.k, k * 2);
  finger('up', 360, 125, 2);
});

test('the wheel zooms toward the mouse, within limits, unless the page wants it', () => {
  const { stage, svg } = open({ maxZoom: 10 });
  const at = { clientX: 110, clientY: 120, deltaMode: 0, ctrlKey: false, metaKey: false };
  const spot = stage.toDrawing([100, 100]);
  assert.ok(fire(svg, 'wheel', { ...at, deltaY: -300 }).defaultPrevented);
  stage.toDrawing([100, 100]).forEach((v, i) => near(v, spot[i]));
  fire(svg, 'wheel', { ...at, deltaY: -99_999 });
  near(stage.view.k, 5); // 10 times the whole drawing
  fire(svg, 'wheel', { ...at, deltaY: 99_999 });
  near(stage.view.k, 0.3);

  const article = open({ wheel: () => false });
  const { k } = article.stage.view;
  assert.ok(!fire(article.svg, 'wheel', { ...at, deltaY: -300 }).defaultPrevented);
  assert.equal(article.stage.view.k, k);
  fire(article.svg, 'wheel', { ...at, deltaY: -30, ctrlKey: true });
  assert.ok(article.stage.view.k > k, 'with Ctrl it always zooms');
});

test('the keys', () => {
  const steps = [];
  const { stage, svg } = open();
  const key = (name, more = {}) => fire(svg, 'keydown', { key: name, ...more });
  const { k } = stage.view;
  key('+');
  near(stage.view.k, k * 1.4);
  key('-');
  near(stage.view.k, k);
  const before = middle(stage)[0];
  key('ArrowRight');
  assert.ok(middle(stage)[0] > before);
  key('0');
  assert.deepEqual(middle(stage), [500, 250]);
  assert.ok(!key('a').defaultPrevented && !key('+', { ctrlKey: true }).defaultPrevented, 'the browser’s own keys stay');

  const own = open({ step: (closer) => (steps.push(closer), true) });
  const was = own.stage.view.k;
  fire(own.svg, 'keydown', { key: '=' });
  fire(own.svg, 'keydown', { key: '-' });
  assert.deepEqual([steps, own.stage.view.k], [[true, false], was], 'a page can do + and - its own way');
});

test('holding still, or the right button, is a hold and not a tap', async () => {
  const log = [];
  const { page, svg, finger } = open({ hold: () => (log.push('hold'), true), tap: () => log.push('tap') });
  finger('down', 250, 125);
  await page.pass(600);
  // A phone asks for its own menu during the hold too: still the same one.
  assert.ok(fire(svg, 'contextmenu', { clientX: 260, clientY: 145 }).defaultPrevented);
  finger('up', 250, 125);
  assert.deepEqual(log, ['hold']);
  assert.ok(fire(svg, 'contextmenu', { clientX: 260, clientY: 145 }).defaultPrevented);
  assert.deepEqual(log, ['hold', 'hold']);

  const plain = open();
  assert.ok(!fire(plain.svg, 'contextmenu', { clientX: 260, clientY: 145 }).defaultPrevented);
});

test('it glides there, says when it arrived, and a press stops it', async () => {
  const { page, stage, finger } = open();
  let arrived = 0;
  stage.glide([200, 100], 2, () => arrived++);
  assert.deepEqual(stage.goal, { at: [200, 100], k: 2 });
  await page.pass(GLIDE / 2);
  assert.ok(stage.view.k > 0.46 && stage.view.k < 2);
  await page.pass(GLIDE);
  assert.deepEqual([middle(stage), arrived], [[200, 100], 1]);
  near(stage.view.k, 2);

  const back = stage.goal;
  stage.glide([800, 400], 2, () => arrived++);
  await page.pass(100);
  stage.glide([700, 400], 1, () => arrived++); // changes its mind on the way
  await page.pass(100);
  finger('down', 250, 125);
  await page.pass(GLIDE * 2);
  assert.equal(arrived, 1);
  finger('up', 250, 125);
  stage.jump(back);
  assert.deepEqual(middle(stage), [200, 100]);
});

test('with less motion it is there at once', () => {
  const { stage } = open({ page: { stillness: true } });
  let arrived = false;
  stage.glide([200, 100], 2, () => (arrived = true));
  assert.ok(arrived);
  assert.deepEqual(middle(stage), [200, 100]);
});

test('where it may not be that close, it glides back out by itself', async () => {
  let most = 3;
  const { page, stage } = open({ closest: () => most });
  stage.jump({ at: [500, 250], k: 3 });
  most = 1;
  stage.settle();
  await page.pass(200);
  assert.ok(stage.view.k < 3 && stage.view.k > 1, 'on its way');
  await page.pass(3000);
  near(stage.view.k, 1);
  stage.zoomBy(5);
  near(stage.view.k, 1);
});

test('when its box changes size, the middle stays, and it says where the mouse is', () => {
  const hovers = [];
  const { page, stage, svg, finger } = open({ hover: (at) => hovers.push(at?.map(Math.round) ?? null) });
  page.watchers[0]();
  stage.zoomBy(4);
  const before = middle(stage);
  page.boxes.set(svg, { left: 10, top: 20, width: 300, height: 400 });
  page.watchers[0]();
  assert.deepEqual(stage.toDrawing([150, 200]).map(Math.round), before);
  finger('move', 150, 200);
  fire(svg, 'pointerleave');
  assert.deepEqual(hovers, [before, null]);

  stage.setBounds([0, 0, 100, 100]);
  stage.fit();
  assert.deepEqual(stage.toDrawing([150, 200]).map(Math.round), [50, 50]);
});
