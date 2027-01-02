// The fishing Deo on the home page (src/components/reusable/fishing-deo/): one lap of what he does, and the words that are
// on both the site and the picture of a shared link.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { CATCH, LAP, PIER, VIEW, catchOf, fits, sceneAt } from '../src/components/reusable/fishing-deo/scene.ts';
import { CATCH_LINES, HELLO, NOSY, SAYINGS } from '../src/lib/deoSays.ts';
import { SITE_DESCRIPTION } from '../src/lib/site.ts';

const STEP = 0.05;
const lap = (n = 0) => Array.from({ length: Math.round(LAP / STEP) }, (_, i) => sceneAt(n * LAP + i * STEP + STEP / 2));

test('a lap goes from hello to the next cast, in order', () => {
  const phases = lap().map((s) => s.phase);
  assert.deepEqual(
    phases.filter((p, i) => p !== phases[i - 1]),
    ['hello', 'doze', 'nibble', 'bite', 'fight', 'leap', 'hold', 'release', 'cast'],
  );
});

test('every lap brings up the next catch, and only shows it once it is out of the water', () => {
  for (let n = 0; n < 20; n++) {
    const scenes = lap(n);
    assert.deepEqual([...new Set(scenes.filter((s) => s.fish).map((s) => s.fish.n))], [catchOf(n)]);
    assert.ok(scenes.every((s) => !s.fish || ['leap', 'hold', 'release'].includes(s.phase)));
  }
});

test('every fourth catch is junk, and in 20 laps everything comes up', () => {
  const caught = Array.from({ length: 20 }, (_, lap) => catchOf(lap));
  caught.forEach((n, lap) => assert.equal(n >= CATCH.fish, lap % 4 === 3));
  assert.equal(new Set(caught).size, 10);
  // Junk hangs as it is: it never turns like a fish does.
  for (const s of lap(3)) assert.ok(!s.fish || s.fish.looks === 'right');
});

test('he has something to say about everything he pulls up, and nothing twice', () => {
  for (let n = 0; n < 10; n++) assert.ok(CATCH_LINES.filter(({ when }) => when && fits(when, n)).length >= 2);
  for (const { text, when } of CATCH_LINES) {
    assert.ok([...Array(10).keys()].some((n) => fits(when, n)), `"${text}" never fits a catch: ${when}`);
    assert.ok(text.length <= 40, `"${text}" is too long for his bubble`);
  }
  assert.equal(SAYINGS.length, 39);
  for (const text of SAYINGS) assert.ok(text.length <= 52, `"${text}" is too long for his bubble`);
  const all = [HELLO, NOSY, ...SAYINGS, ...CATCH_LINES.map((c) => c.text)];
  assert.equal(new Set(all).size, all.length);
});

test('what turns up behind him stays on its picture, and can be seen', () => {
  const { sprites, events } = JSON.parse(
    fs.readFileSync(new URL('../src/components/reusable/fishing-deo/scenery.json', import.meta.url), 'utf8'),
  );
  // The least a phone can show of the picture: its pixels are whole ones, so a narrow frame cuts the sides and the top.
  const [left, right, top] = [VIEW.mid - 61, VIEW.mid + 61, VIEW.bottom - 107];
  assert.deepEqual(Object.keys(events).sort(), ['bottle', 'burial_boat', 'dugoshi', 'fihi_spark', 'king', 'kumurso_glow', 'sanbi_leap', 'winga']);
  for (const [id, { ms, frames }] of Object.entries(events)) {
    assert.ok(ms > 0 && frames.every((f) => !f || sprites[f[0]]), id);
    const inside = frames.filter((f) => f && f[1] >= left && f[1] + sprites[f[0]][2] <= right && f[2] >= top && f[2] < VIEW.bottom);
    assert.ok(inside.length >= 9, `${id}: only ${inside.length} frames inside the picture`);
  }
});

test('everything stays inside the picture, at its usual size', () => {
  const [left, right, top] = [VIEW.mid - VIEW.w / 2, VIEW.mid + VIEW.w / 2, VIEW.bottom - VIEW.h];
  assert.ok(left >= PIER.x && right <= PIER.x + PIER.w && top >= PIER.y && VIEW.bottom <= PIER.y + PIER.h);
  for (const s of lap())
    for (const [x, y, color] of [...s.behind, ...s.front]) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y), `${s.phase}: ${x}, ${y}`);
      assert.ok(x >= left && x < right && y >= top && y < VIEW.bottom, `${s.phase}: ${x}, ${y} is outside`);
      assert.match(color, /^#[0-9a-f]{6}$/);
    }
});

test("the shared link's picture says what the site's description says", () => {
  const html = fs.readFileSync(new URL('./link-preview.html', import.meta.url), 'utf8');
  const words = html.match(/<p>(.*?)<\/p>/)[1].replaceAll('<br />', ' ');
  assert.equal(SITE_DESCRIPTION, `Deovandski: ${words}`);
});
