// Temple Keeper (src/components/reusable/TempleKeeper.astro): a week with made-up mornings, where the best kind of day is
// known. Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { html } from './testing/site-modules.mjs';
import { fire, openPage, press } from './testing/browser.mjs';

const { setUp } = await import('../src/components/reusable/temple-keeper/game.ts');
const markup = await html('src/components/reusable/TempleKeeper.astro', { src: '/watch.json', saveKey: 'tk' });

/** Days in turn: a run and an early night, then a great morning; rest and a late night, then a terrible one. */
function watch(days = 60) {
  const c = { dates: [], rhr: [], hrv: [], sleepScore: [], sleepMin: [], bedH: [], exRun: [], exWalk: [] };
  for (let n = 0; n < days; n++) {
    const good = n % 2 === 1; // the morning of day n follows day n - 1
    c.dates.push(new Date(Date.UTC(2024, 0, 1 + n)).toISOString().slice(0, 10));
    c.rhr.push(good ? 50 : 70);
    c.hrv.push(good ? 60 : 20);
    c.sleepScore.push(good ? 90 : 50);
    c.sleepMin.push(good ? 480 : 300);
    c.bedH.push(good ? 22 : 25);
    c.exRun.push(good ? null : 40);
    c.exWalk.push(good ? 5 : 0); // too short to count as a walk
  }
  return c;
}
function open(options = {}) {
  const page = openPage(markup, { fetched: { '/watch.json': watch() }, ...options });
  setUp(page.$('.tk'));
  page.says = (part) => page.$(`[data-tk-${part}]`).textContent;
  page.shows = (part) => !page.$(`[data-tk-${part}]`).hidden;
  page.plan = async (kind, bed) => {
    for (const [name, value] of Object.entries({ kind, bed })) {
      const box = page.$(`input[name="${name}"][value="${value}"]`);
      if (!box.disabled) box.checked = true;
    }
    fire(page.$('[data-tk-plan]'), 'submit');
    await page.pass(1400);
  };
  return page;
}
/** The card of the day is drawn at random: every day is an ordinary one here, unless a test picks its card. */
const CARDS = { rain: 0.45, deadline: 0.55, friends: 0.65, lazy: 0.75, gym: 0.85, early: 0.95 };
Math.random = () => 0;
const withCard = async (card, play) => {
  Math.random = () => CARDS[card];
  try {
    await play();
  } finally {
    Math.random = () => 0;
  }
};

test('a week of good days: every number is from the data, and it ends with a grade and a best', async () => {
  const page = open();
  press(page.$('[data-tk-start]'));
  await page.pass(10);
  for (let day = 1; day <= 7; day++) {
    assert.equal(page.says('day'), `Day ${day} of 7`);
    await page.plan('run', 'early');
    assert.ok(page.shows('morning'));
    assert.equal(page.$('[data-tk-v="rhr"]').textContent, '50 bpm');
    assert.equal(page.$('[data-tk-v="sleepMin"]').textContent, '8 h 0 min');
    assert.match(page.says('date'), /^This morning really happened: \w+day, (January|February) /);
    assert.match(page.says('note'), /^One of 30 real mornings/);
    assert.equal(page.says('score'), 'Temple score: 75', 'half the mornings are like it, and it beats the other half');
    press(page.$('[data-tk-next]'));
  }
  assert.ok(page.shows('end'));
  assert.equal(page.says('grade'), 'Temple of gold');
  assert.equal(page.says('week'), 'Week average: 75');
  assert.equal(page.says('end-best'), 'New best week!');
  assert.equal(page.$$('.tk__bar').length, 7);
  assert.match(page.says('insight'), /follow “A run” \+ “Bed before 11 pm”: 75 on average, over 30 mornings/);
  assert.match(page.says('insight2'), /^His worst: “Rest day” \+ “Bed after midnight”: 25 on average, over 29/);
  assert.deepEqual(page.saved('tk'), { best: 75, weeks: 1 });
  press(page.$('[data-tk-again]'));
  await page.pass(10);
  assert.equal(page.says('day'), 'Day 1 of 7');
});

test('a week of bad days: ruins, and the old best stays', async () => {
  const page = open({ saved: { tk: '{"best":60,"weeks":2}' }, stillness: true });
  assert.equal(page.says('intro-best'), 'Your best week: 60');
  press(page.$('[data-tk-start]'));
  await page.pass(10);
  for (let day = 1; day <= 7; day++) {
    await page.plan('rest', 'late');
    assert.equal(page.says('mood'), 'Wrecked. Coffee, please.');
    press(page.$('[data-tk-next]'));
  }
  assert.equal(page.says('grade'), 'Ruins');
  assert.equal(page.says('end-best'), 'Your best week: 60');
  assert.deepEqual(page.saved('tk'), { best: 60, weeks: 3 });
});

test('a day like none in the data still gets a real morning', async () => {
  const page = open({ stillness: true });
  press(page.$('[data-tk-start]'));
  await page.pass(10);
  await page.plan('run', 'late'); // runs, but never with a late night
  assert.match(page.says('note'), /^Only 0 nights like that.*“A run”, any bedtime/);
  press(page.$('[data-tk-next]'));
  await page.plan('bike', 'early'); // no bike ride at all
  assert.match(page.says('note'), /^One of 59 real mornings/);
});

test('each card takes its choices away, and moves the plan off them', async () => {
  const off = {
    rain: ['bike', 'run'],
    deadline: ['early', 'mid'],
    friends: ['early'],
    lazy: ['bike', 'cardio', 'run', 'other'],
    gym: ['cardio'],
    early: ['late'],
  };
  for (const [card, gone] of Object.entries(off)) {
    const page = open({ stillness: true });
    press(page.$('[data-tk-start]'));
    await page.pass(10);
    await withCard(card, async () => {
      await page.plan(gone.includes('run') ? 'run' : 'rest', gone.includes('late') ? 'late' : 'early');
      press(page.$('[data-tk-next]'));
    });
    const boxes = page.$$('[data-tk-plan] input');
    assert.deepEqual(
      boxes.filter((b) => b.disabled).map((b) => b.getAttribute('value')),
      gone,
      card,
    );
    assert.ok(!boxes.some((b) => b.checked && b.disabled), `${card}: nothing that's off is chosen`);
    assert.equal(boxes.filter((b) => b.checked).length, 2, card);
  }
});

test('no data, no week: it says so, and pressing again can work', async () => {
  const fetched = {};
  const page = openPage(markup.replace('/watch.json', '/late.json'), { fetched });
  setUp(page.$('.tk'));
  press(page.$('[data-tk-start]'));
  await page.pass(10);
  assert.match(page.$('[data-tk-status]').textContent, /didn’t load/);
  fetched['/late.json'] = watch();
  press(page.$('[data-tk-start]'));
  await page.pass(10);
  assert.ok(!page.$('[data-tk-plan]').hidden);
});
