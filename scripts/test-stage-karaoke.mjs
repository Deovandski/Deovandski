// Stage Fright Karaoke (src/components/reusable/StageKaraoke.astro): whole songs, sung well, badly and into a made-up
// microphone. Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { html } from './testing/site-modules.mjs';
import { fire, openPage, press } from './testing/browser.mjs';

const { setUp } = await import('../src/components/reusable/stage-karaoke/game.ts');
const { SONGS } = await import('../src/components/reusable/stage-karaoke/songs.ts');
const markup = await html('src/components/reusable/StageKaraoke.astro', { saveKey: 'sk' });

/** When each note is sung, in seconds from the start of the song, as the sheet says. */
function sheet(song) {
  const beat = 60 / song.bpm;
  let at = song.beatsPerBar * 2 * beat; // the count-in
  const notes = [];
  for (const line of song.lines) {
    for (const [pitch, beats] of line.notes) {
      if (pitch) notes.push({ at, end: at + beats * beat, pitch });
      at += beats * beat;
    }
    at += (line.rest ?? 0) * beat;
  }
  const pitches = notes.map((n) => n.pitch);
  return { notes, end: at, low: Math.min(...pitches) - 2, high: Math.max(...pitches) + 2 };
}

function open(options = {}) {
  const page = openPage(markup, options);
  setUp(page.$('.sk'));
  page.canvas = page.$('[data-sk-canvas]');
  page.boxes.set(page.canvas, { left: 0, top: 0, width: 400, height: 100 });
  page.says = (part) => page.$(`[data-sk-${part}]`).textContent;
  page.choose = (what, value) => press(page.$(`[data-${what}="${value}"]`));
  /** Sings a song: `aim` says which pitch to go for, from the one on the sheet. */
  page.sing = async (id, aim) => {
    const { notes, end, low, high } = sheet(SONGS.find((s) => s.id === id));
    page.choose('song', id);
    press(page.$('[data-sk-start]'));
    await page.pass(1);
    const from = performance.now() + 149;
    const moods = new Set();
    await page.pass((end + 3) * 1000, () => {
      const t = (performance.now() - from) / 1000 + 0.1; // a little ahead, as the marker needs a moment
      const note = notes.find((n) => t < n.end);
      if (note) {
        const clientY = ((high - aim(note.pitch, low, high)) / (high - low)) * 100;
        fire(page.canvas, 'pointermove', { pointerType: 'mouse', clientY, pointerId: 1, buttons: 0 });
      }
      moods.add(page.says('status'));
    });
    return moods;
  };
  return page;
}

test('every song: notes that fit the lane, a band that lasts as long as the tune, a subtitle for every line', () => {
  const page = openPage(markup);
  for (const song of SONGS) {
    const { notes, end } = sheet(song);
    assert.ok(notes.length > 10 && end > 15 && end < 60, `${song.id}: ${notes.length} notes in ${end} s`);
    for (const { pitch } of notes) assert.ok(pitch >= 48 && pitch <= 84, `${song.id} sings ${pitch}`);
    song.lines.forEach((_, n) => assert.ok(page.$(`[data-k="sub-${song.id}-${n}"]`)?.textContent, `${song.id} ${n}`));
    const beats = song.lines.flatMap((l) => [...l.notes.map((n) => n[1]), l.rest ?? 0]).reduce((a, b) => a + b, 0);
    const band = song.chords.reduce((n, [, , b]) => n + b, 0);
    assert.ok(band >= beats, `${song.id}: the band stops after ${band} of ${beats} beats`);
  }
  assert.equal(new Set(SONGS.map((s) => s.id)).size, SONGS.length);
});

test('sung well: a standing ovation, a saved best, and it shows by the song', async () => {
  const page = open();
  const moods = await page.sing('unbeldi', (pitch) => pitch);
  assert.ok(moods.has('Standing ovation!'));
  assert.equal(page.says('rank'), 'Bravissimo!');
  assert.equal(page.says('endbest'), 'New best!');
  const best = page.saved('sk').best['unbeldi|casual|slide'];
  assert.ok(best >= 90 && best <= 100);
  assert.equal(page.$('[data-best="unbeldi"]').textContent, `★ ${best}%`);
  assert.ok(page.played.length > 100, 'the band plays');

  press(page.$('[data-sk-menu-btn]'));
  assert.ok(!page.$('[data-sk-panel]').hidden && page.$('[data-sk-end]').hidden);
});

test('sung badly: tomatoes, and nothing to save over the best', async () => {
  const page = open({ saved: { sk: JSON.stringify({ best: { 'broadway|passionate|slide': 50 }, sound: true }) } });
  page.choose('diff', 'passionate');
  const moods = await page.sing('broadway', (pitch, low, high) => (pitch - low > high - pitch ? low : high));
  assert.ok(moods.has('Boos and tomatoes!'));
  assert.equal(page.says('rank'), 'Tomato salad');
  assert.equal(page.says('endbest'), 'Your best: 50%');
  assert.equal(page.saved('sk').best['broadway|passionate|slide'], 50);
});

test('with less motion, the same show without the flying things', async () => {
  const page = open({ stillness: true });
  const moods = await page.sing('splash', (pitch) => pitch);
  assert.ok(moods.has('Standing ovation!'));
  assert.equal(page.says('rank'), 'Bravissimo!');
});

test('into the microphone: the pitch is heard, in any octave', async () => {
  const song = SONGS.find((s) => s.id === 'humming');
  const { notes } = sheet(song);
  let closed = 0;
  const stream = { getTracks: () => [{ stop: () => closed++ }] };
  const page = open({ navigator: { mediaDevices: { getUserMedia: async () => stream } } });
  let from;
  // An octave lower than written, as many people would.
  AudioContext.prototype.hear = (into) => {
    const t = (performance.now() - from) / 1000;
    const note = notes.find((n) => t < n.end);
    const hz = 440 * 2 ** (((note?.pitch ?? 69) - 12 - 69) / 12);
    for (let i = 0; i < into.length; i++) into[i] = 0.5 * Math.sin((2 * Math.PI * hz * i) / 8000);
  };
  page.choose('song', 'humming');
  page.choose('mode', 'mic');
  from = performance.now() + 150;
  press(page.$('[data-sk-start]'));
  await page.pass(60_000);
  assert.ok(page.saved('sk').best['humming|casual|mic'] >= 78, page.says('endscore'));
  assert.equal(closed, 1, 'the microphone is closed at the end');
});

test('silence into the microphone asks to sing louder', async () => {
  const stream = { getTracks: () => [] };
  const page = open({ navigator: { mediaDevices: { getUserMedia: async () => stream } } });
  page.choose('mode', 'mic');
  press(page.$('[data-sk-start]'));
  const heard = new Set();
  await page.pass(12_000, () => void heard.add(page.says('status')));
  assert.ok(heard.has('Sing louder, I can’t hear you!'));
});

test('no microphone: the round is played by hand instead', async () => {
  const page = open({ navigator: { mediaDevices: { getUserMedia: async () => Promise.reject(new Error('no')) } } });
  page.choose('mode', 'mic');
  press(page.$('[data-sk-start]'));
  await page.pass(100);
  assert.match(page.says('status'), /No microphone/);
  assert.equal(page.$('[data-mode="slide"]').getAttribute('aria-checked'), 'true');
});

test('the keys steer, Escape stops, and a hidden tab stops it too', async () => {
  const page = open();
  press(page.$('[data-sk-start]'));
  await page.pass(200);
  assert.ok(fire(page.canvas, 'keydown', { key: 'ArrowUp' }).defaultPrevented);
  await page.pass(500);
  fire(page.canvas, 'keyup', { key: 'ArrowUp' });
  assert.ok(fire(page.canvas, 'keydown', { key: 's' }).defaultPrevented);
  assert.ok(!fire(page.canvas, 'keydown', { key: 'x' }).defaultPrevented, 'other keys are the page’s');
  fire(page.canvas, 'keydown', { key: 'Escape' });
  assert.equal(page.says('status'), 'Stopped.');
  assert.ok(page.$('[data-sk-stop]').hidden);

  press(page.$('[data-sk-start]'));
  await page.pass(200);
  page.document.hidden = true;
  fire(page.document, 'visibilitychange');
  assert.ok(!page.$('[data-sk-panel]').hidden);
});

test('the song list takes the arrow keys, and the sound choice is kept', () => {
  const page = open();
  const songs = page.$$('[data-song]');
  fire(songs[0], 'keydown', { key: 'ArrowLeft' });
  assert.equal(songs.at(-1).getAttribute('aria-checked'), 'true');
  assert.equal(songs[0].tabIndex, -1);
  press(page.$('[data-sk-sound]'));
  assert.equal(page.saved('sk').sound, false);
  assert.equal(page.$('[data-sk-sound]').getAttribute('aria-pressed'), 'false');
});
