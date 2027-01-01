// The fishing Deo on the home page (src/components/reusable/fishing-deo/): one lap of what he does, and the words that are
// on both the site and the picture of a shared link.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { FISH, LAP, PIER, VIEW, sceneAt } from '../src/components/reusable/fishing-deo/scene.ts';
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

test('every lap catches the next fish, and only shows it once it is out of the water', () => {
  for (let n = 0; n < FISH.count * 2; n++) {
    const scenes = lap(n);
    assert.deepEqual([...new Set(scenes.filter((s) => s.fish).map((s) => s.fish.n))], [n % FISH.count]);
    assert.ok(scenes.every((s) => !s.fish || ['leap', 'hold', 'release'].includes(s.phase)));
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
