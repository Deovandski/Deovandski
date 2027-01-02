// Everything drawn in code: pixel Deo and his scenes (src/components/reusable/pixel-deo/), the fishing picture and the
// spuds. Each one is drawn, and checked for holes, wrong colours and broken numbers. Run with `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';
import sharp from 'sharp';
import { ROOT } from './testing/site-modules.mjs';

const part = (file) => import(`../src/components/reusable/${file}.ts`);
const { render, GW, GH, DEFAULT_COLORS, POPE_COLORS, LEAF } = await part('pixel-deo/sprite');
const { scene, SCENES } = await part('pixel-deo/survival');
const { selfie, SELFIES } = await part('pixel-deo/selfies');
const { BODY, SOUL } = await part('pixel-deo/dead');
const { SHRUG } = await part('pixel-deo/shrug');
const { png } = await part('pixel-deo/png');
const { renderHammock } = await part('pixel-deo/hammock');
const { pierPixels, still } = await part('fishing-deo/still');
const { drawSpud, DEFAULT_SPUD, PRESETS, CONTROLS } = await part('spud/draw');

const read = (file) => fs.readFileSync(`${ROOT}/${file}`, 'utf8');
/** A grid is whole when every row is as wide, and every spot is see-through or a real colour. */
function check(grid, width, height, name) {
  assert.equal(grid.length, height, `${name}: rows`);
  let filled = 0;
  for (const row of grid) {
    assert.equal(row.length, width, `${name}: columns`);
    for (const c of row) {
      if (c === null) continue;
      filled++;
      assert.match(c, /^#[0-9a-f]{6}$/i, `${name}: a colour`);
    }
  }
  return filled;
}
const count = (grid, colour) => grid.flat().filter((c) => c === colour).length;
const changed = (a, b) => a.flat().filter((c, i) => c !== b.flat()[i]).length;
/** A picture from a data: URL, as its size and how many of its dots aren't see-through. */
async function look(src) {
  const { data, info } = await sharp(Buffer.from(src.split(',')[1], 'base64'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let solid = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i]) solid++;
  return { width: info.width, height: info.height, solid, data };
}

const STAND = { r: { hand: [4, 10] }, l: { hand: [-4, 10] }, hip: 0, lean: 0, legs: 2 };

test('pixel Deo in every pose: whole, and each one different', () => {
  const plain = render(STAND, DEFAULT_COLORS);
  assert.ok(check(plain, GW, GH, 'standing') > 500);
  const point = { hand: [9, -11], point: true };
  const poses = {
    'from behind': { back: true },
    kicking: { kick: 1 },
    'kicking the other way': { kick: -1 },
    'on his toes': { toe: true },
    'looking left': { look: -1 },
    grinning: { grin: true },
    shrugging: { shrug: true },
    dead: { eyes: 'x' },
    'at peace': { eyes: 'shut' },
    pointing: { r: point },
    'thumb up': { r: { hand: [9, -4], thumb: true } },
    'palm up': { l: { hand: [-9, 0], elbow: [-5, 7], palm: true } },
    'hand on his face': { l: { hand: [-1, -9], elbow: [-7, -3], front: true } },
    ducking: { bob: 2, lean: -2 },
  };
  const seen = new Map([[JSON.stringify(plain), 'standing']]);
  for (const [name, pose] of Object.entries(poses)) {
    const grid = render({ ...STAND, ...pose }, DEFAULT_COLORS);
    check(grid, GW, GH, name);
    const key = JSON.stringify(grid);
    assert.ok(!seen.has(key), `${name} looks the same as ${seen.get(key)}`);
    seen.set(key, name);
  }
});

test('in survival mode he wears his hat and a leaf, and as the pope a mitre', () => {
  const bare = render(STAND, DEFAULT_COLORS, { survival: true });
  check(bare, GW, GH, 'survival');
  assert.ok(count(bare, LEAF) > 0 && count(bare, DEFAULT_COLORS.hat) > 0);
  assert.equal(count(bare, DEFAULT_COLORS.robe), 0, 'no robe');
  check(render({ ...STAND, back: true }, DEFAULT_COLORS, { survival: true }), GW, GH, 'survival from behind');
  const pope = render(STAND, POPE_COLORS, { mitre: true });
  check(pope, GW, GH, 'pope');
  assert.ok(changed(pope, render(STAND, POPE_COLORS)) > 20, 'the mitre isn’t the crown hat');
});

test('the shrug, and dead Deo with his soul', () => {
  const [down, up] = SHRUG.map((pose) => render(pose, DEFAULT_COLORS));
  assert.ok(changed(down, up) > 50);
  check(BODY, GH, BODY.length, 'body');
  assert.ok(BODY[0].length > BODY.length, 'he lies down');
  check(SOUL, GW, SOUL.length, 'soul');
  assert.equal(count(SOUL, '#0d0b10'), 0, 'a soul has no black outline');
  assert.ok(count(SOUL, '#ffe37a') > 10, 'and has a halo');
});

test('every chapter of the survival guide has its scene, and its moving bits move', () => {
  const chapters = fs.globSync('content/survival/[0-9]*.md', { cwd: ROOT });
  const wanted = chapters.map((f) => /^scene:\s*(\S+)/m.exec(read(f))?.[1]).filter(Boolean);
  assert.ok(wanted.length > 5);
  for (const id of wanted) assert.ok(SCENES.includes(id), `no scene "${id}"`);
  for (const id of SCENES) {
    const { w, h, base, fx } = scene(id);
    assert.equal(check(base, w, h, id), w * h, `${id} has no holes`);
    if (!fx) continue;
    fx.forEach((frame, n) => check(frame, w, h, `${id}, frame ${n}`));
    assert.ok(changed(...fx) > 0, `${id}: its two frames are the same`);
  }
  assert.throws(() => scene('spa'), /no scene "spa" \(have: /);
});

test('every picture in the old PC’s folder is drawn', () => {
  const page = read('src/pages/old-pc/pictures.astro');
  const used = [...page.matchAll(/drawing: '([^']+)'/g)].map((m) => m[1]);
  for (const id of used) assert.ok(SELFIES.includes(id), `no picture "${id}"`);
  const all = SELFIES.map((id) => {
    const grid = selfie(id);
    assert.ok(check(grid, grid[0].length, grid.length, id) > 1000, `${id} is nearly empty`);
    return JSON.stringify(grid);
  });
  assert.equal(new Set(all).size, SELFIES.length);
  assert.throws(() => selfie('mirror-of-nobody'), /no picture "mirror-of-nobody"/);
});

test('a grid becomes a PNG with the same dots', async () => {
  const src = await png([
    ['#ff0000', null],
    [null, '#0000ff'],
    ['#00ff00', null],
  ]);
  assert.match(src, /^data:image\/png;base64,/);
  const { width, height, solid, data } = await look(src);
  assert.deepEqual([width, height, solid], [2, 3, 3]);
  assert.deepEqual([...data.subarray(0, 4)], [255, 0, 0, 255]);
});

test('the hammock sways, between palms or poles', () => {
  const still = renderHammock();
  check(still, 64, 40, 'hammock');
  for (const how of [{ sway: 1 }, { awake: true }, { posts: 'poles' }, { rod: true }, { cloth: '#123456' }]) {
    const other = renderHammock(how);
    check(other, 64, 40, JSON.stringify(how));
    assert.ok(changed(still, other) > 0, `${JSON.stringify(how)} changes nothing`);
  }
});

test('fishing Deo’s still picture, as the page and the link preview use it', async () => {
  const file = fs.globSync('{src,public,content}/**/pier.png', { cwd: ROOT })[0];
  const pier = await pierPixels(fs.readFileSync(`${ROOT}/${file}`));
  assert.equal(pier(-500, -500, 0), null, 'outside the pier there is nothing');
  const one = await look(await still(pier, { at: 1, w: 144, h: 125 }));
  assert.deepEqual([one.width, one.height], [144, 125]);
  assert.ok(one.solid > 144 * 125 * 0.5);
  const later = await look(await still(pier, { at: 9, w: 144, h: 125 }));
  assert.ok(!one.data.equals(later.data), 'time passes in it');
});

// ---------------------------------------------------------------- spuds

const controls = CONTROLS.flatMap((tab) => tab.controls);
function checkSpud(settings, name, view) {
  const svg = drawSpud(settings, 'x1', view);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|\[object/, `${name}: a broken number`);
  const open = [...svg.matchAll(/<(\w+)\b([^>]*)>/g)]
    .filter((m) => !m[2].endsWith('/'))
    .map((m) => m[1])
    .sort();
  const shut = [...svg.matchAll(/<\/(\w+)>/g)].map((m) => m[1]).sort();
  assert.deepEqual(open, shut, `${name}: a part isn't closed`);
  const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${name}: an id twice`);
  for (const id of ids) assert.ok(id.startsWith('x1'), `${name}: ${id} could clash with another spud's`);
  for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g))
    assert.ok(ids.includes(id), `${name}: nothing is called ${id}`);
  return svg;
}

test('every choice and both ends of every slider draw a whole spud', () => {
  const plain = checkSpud(DEFAULT_SPUD, 'the first one');
  // Choices that need something else to be seen.
  const needs = {
    hairColor: { hair: 'long' }, hairTip: { hair: 'long' }, hairVol: { hair: 'long' }, ribbon: { hair: 'ponytail' },
    beardColor: { beard: 'full' }, shadowColor: { shadow: 1 }, lipColor: { lipstick: 1 }, hatColor: { hat: 'top' },
    cloth1: { outfit: 'robe' }, cloth2: { outfit: 'robe' }, sprouts: { sprouts: 2 }, lashes: { eyes: 'anime' },
  }; // prettier-ignore
  const same = [];
  for (const control of controls) {
    const values = control.type === 'range' ? [control.min, control.max] : control.options.map((o) => o.v);
    assert.ok(control.label && control.key in DEFAULT_SPUD, control.key);
    const base = { ...DEFAULT_SPUD, ...needs[control.key] };
    const drawn = values.map((v) => checkSpud({ ...base, [control.key]: v }, `${control.key} = ${v}`));
    if (new Set(drawn).size < values.length) same.push(control.key);
  }
  assert.deepEqual(same, [], 'these have two values that look the same');
  assert.ok(plain.length > 1000);
});

test('the presets use real settings only, and each is its own spud', () => {
  const byKey = new Map(controls.map((c) => [c.key, c]));
  const drawn = PRESETS.map(({ id, name, set }) => {
    for (const [key, value] of Object.entries(set)) {
      const control = byKey.get(key);
      assert.ok(control, `${name}: there is no "${key}"`);
      if (control.type === 'range') assert.ok(value >= control.min && value <= control.max, `${name}: ${key} ${value}`);
      else if (control.type === 'pick')
        assert.ok(control.options.some((o) => o.v === value), `${name}: ${key} can't be "${value}"`); // prettier-ignore
      else assert.match(value, /^#[0-9a-f]{6}$/, `${name}: ${key}`);
    }
    assert.match(id, /^[a-z-]+$/);
    return checkSpud({ ...DEFAULT_SPUD, ...set }, name);
  });
  assert.equal(new Set(drawn).size, PRESETS.length);
});

test('a spud can be turned, and seen from behind', () => {
  const deo = { ...DEFAULT_SPUD, ...PRESETS.find((p) => p.name === 'Deo').set };
  const views = [{}, { turn: 1 }, { turn: -1 }, { back: true }].map((view) =>
    checkSpud(deo, JSON.stringify(view), view),
  );
  assert.equal(new Set(views).size, 4);
  const { document } = parseHTML(`<svg>${views[3]}</svg>`);
  assert.ok(document.querySelectorAll('path, ellipse, rect').length > 10);
});

test('KitKot’s tricks each say what they are and where that comes from', async () => {
  const { KITKOT_TRICKS } = await part('kitkot/tricks');
  assert.equal(new Set(KITKOT_TRICKS.map((t) => t.id)).size, KITKOT_TRICKS.length);
  const game = read('src/components/reusable/KitKot.astro');
  for (const { id, name, text, source } of KITKOT_TRICKS) {
    assert.ok(name && text && source, id);
    assert.ok(game.includes(`'${id}'`), `KitKot never lights up "${id}"`);
  }
});
