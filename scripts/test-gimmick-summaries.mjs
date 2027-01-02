// The line beside a closed game ("Best: 72%"), read from what each game saved (src/scripts/gimmickSummaries.ts), and the
// list of games itself (src/lib/gimmicks.ts). Run with `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { ROOT } from './testing/site-modules.mjs';
import { openPage } from './testing/browser.mjs';

const { refreshGimmickSummaries } = await import('../src/scripts/gimmickSummaries.ts');
const { GIMMICKS } = await import('../src/lib/gimmicks.ts');

/** What is shown for a game, with these saves. `words` are the game's own, as on a translated page. */
function shown(id, saved, { base = '', words = '' } = {}) {
  const page = openPage(
    `<details data-gimmick-id="${id}" data-summary-base="${base}"><i data-fasttab-summary></i>${words}</details>`,
    {
      saved: Object.fromEntries(
        Object.entries(saved).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]),
      ),
    },
  );
  refreshGimmickSummaries();
  return page.$('i').textContent;
}

// id of the game, what it saved, what its line says
const CASES = [
  ['paper-plane', { 'paper-plane-best': '12.345' }, 'Best 12.3 m'],
  ['perfect-egg', { 'perfect-egg': { best: { soft: 2.25, hard: 1 } } }, 'Best egg: 2.3 of 3 stars'],
  ['whack-a-miku', { 'whack-a-miku': { best: 39 } }, '39'],
  ['bateia', { bateia: { mg: 1.234 } }, '1.23 mg in the vial'],
  ['bateia', { bateia: { mg: 12.34 } }, '12.3 mg in the vial'],
  ['holy-rite', { 'holy-rite': { best: { a: 5, b: 9 } } }, '9'],
  ['temple-keeper', { 'temple-keeper': { best: 71 } }, '71'],
  ['concentration', { 'memory-match': { wins: 3 } }, '3'],
  ['brain-chemistry', { 'brain-chemistry': { best: 8 } }, '8'],
  ['bomb-deck', { 'bomb-deck': { best: 4 } }, '4'],
  ['stage-fright-karaoke', { 'stage-karaoke': { best: { 'a|casual|slide': 64, 'b|casual|mic': 30 } } }, '64'],
  ['macro-guess', { 'macro-guess': { best: 6 } }, '6'],
  ['shisa-kanko', { 'shisa-kanko': { best: 11 } }, '11'],
  ['sticky-notes', { 'sticky-notes': { best: { one: 1, two: 2 } } }, '2'],
  ['deo-vs-crowd', { 'deo-vs-crowd': { best: 7 } }, '7'],
  ['create-a-spud', { 'spud-creator': { name: ' 海のポテト ' } }, 'Last spud: 海のポテト'],
  ['where-was-deo', { 'where-was-deo': { best: 5 } }, '5'],
  ['would-eat', { 'would-eat': { best: 5 } }, '5'],
  ['ice-fishing', { 'ice-fishing': { total: 21 } }, '21'],
  ['saturday-night-fever', { 'saturday-night-fever': { best: { x: 900 } } }, '900'],
  ['dino-ambush', { 'dino-ambush': { won: 2 } }, '2'],
  ['death-clock', { 'death-clock': { target: '2071-06-15T12:00:00Z' } }, 'Your clock runs out in 2071'],
  ['field-kit', { 'field-kit': { marks: [1, 2] } }, '2'],
  ['terminal-typer', { 'terminal-typer': { best: { a: { wpm: 55 }, b: { wpm: 60 } } } }, '60'],
  ['balls-farm', { 'balls-farm': { bag: { red: 1 } } }, '1 ball in the bag'],
  ['balls-farm', { 'balls-farm': { bag: { red: 2, blue: 3 } } }, '5 balls in the bag'],
];

test('each game’s line says what the game saved, and nothing when it saved nothing', () => {
  const known = new Set(GIMMICKS.map((g) => g.id));
  for (const [id, saved, line] of CASES) {
    assert.ok(known.has(id), `${id} isn't a game on the site any more`);
    assert.equal(shown(id, saved), line, id);
    assert.equal(shown(id, {}), '', `${id}, never played`);
    const broken = Object.fromEntries(Object.keys(saved).map((k) => [k, '{oops']));
    assert.equal(shown(id, broken), '', `${id}, with a damaged save`);
  }
});

test('the words come from the page, after its own fixed part', () => {
  const words = '<span data-k="summary">Melhor: {n}%</span>';
  assert.equal(
    shown('temple-keeper', { 'temple-keeper': { best: 71 } }, { words, base: 'Jogo' }),
    'Jogo · Melhor: 71%',
  );
  assert.equal(shown('not-a-game', {}, { base: 'Only this' }), 'Only this');
});

test('the list of games: nothing twice, every facet exists, every game can be drawn', () => {
  for (const key of ['id', 'n', 'title']) {
    const all = GIMMICKS.map((g) => g[key]);
    assert.equal(new Set(all).size, all.length, `two games have the same ${key}`);
  }
  assert.ok(!GIMMICKS.some((g) => g.n === 20), '20 is retired: old share links would open the wrong game');
  const drawn = fs.readFileSync(`${ROOT}/src/components/Gimmick.astro`, 'utf8');
  for (const { id, tab, tabName } of GIMMICKS) {
    assert.ok(drawn.includes(`'${id}'`), `${id} isn't in Gimmick.astro`);
    assert.equal(!tab, !tabName, `${id} has only one of tab and tabName`);
  }
});
