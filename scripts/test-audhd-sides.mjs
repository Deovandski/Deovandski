// The AuDHD tab's map: every tab it pairs with is on a side, and the lists can't drift from the tab's links or from the
// panels under the map. Run with `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import './testing/site-modules.mjs';

const { audhdSides, sideTitles } = await import('../src/lib/audhdSides.ts');
const { TAB_LINKS } = await import('../src/lib/tabLinks.ts');
const lists = JSON.parse(fs.readFileSync(new URL('../content/audhd/sides.json', import.meta.url), 'utf8'));

test('every tab AuDHD pairs with is on the map, with its link', () => {
  const { autistic, adhd } = audhdSides();
  const shown = new Map([...autistic, ...adhd].map((f) => [f.id, f.href]));
  const pairs = TAB_LINKS.filter((l) => l.from === 'audhd');
  assert.deepEqual([...shown.keys()].sort(), pairs.map((l) => l.to).sort());
  for (const l of pairs) assert.equal(shown.get(l.to), l.hash ?? `#${l.to}`);
  assert.match(sideTitles.autistic, /autistic/);
  assert.match(sideTitles.adhd, /ADHD/);
});

test('each side reads A to Z by name', () => {
  // 初音ミク sorts as "Hatsune Miku", like in the facet tree.
  const names = audhdSides().adhd.map((f) => (f.id === 'miku' ? 'Hatsune Miku' : f.label));
  assert.deepEqual(
    names,
    names.toSorted((a, b) => a.localeCompare(b, 'en')),
  );
});

test('a mistake in the lists stops the build and says what it is', () => {
  const without = (side, id) => ({ ...lists, [side]: lists[side].filter((x) => x !== id) });
  assert.throws(() => audhdSides(without('autistic', 'pets')), /"pets" pairs with AuDHD but has no side/);
  assert.throws(() => audhdSides({ ...lists, adhd: [...lists.adhd, 'gamer'] }), /"gamer" isn't paired with AuDHD/);
  assert.throws(() => audhdSides(without('autistic', 'lust')), /"lust" is in the autistic panel but not on that side/);
  assert.throws(() => audhdSides(without('adhd', 'tattoo')), /"tattoo" is in the ADHD panel but not on that side/);
  assert.throws(() => audhdSides({ ...lists, adhd: [...lists.adhd, 'anime'] }), /"anime" is twice on one side/);
});
