// The facts behind each tab: the files in content/ are read the way their tab reads them, the numbers add up, and a
// mistake in one of them stops the build with a message that says where it is. Run with `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import sharp from 'sharp';
import { ROOT } from './testing/site-modules.mjs';

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tab-facts-'));
after(() => fs.rmSync(temp, { recursive: true, force: true }));
let files = 0;
/** A made-up content file, and where it is. */
function file(text, name = `made-up-${++files}.md`) {
  const to = path.join(temp, name);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, text);
  return to;
}
/** Runs something as if a made-up folder were the repo. */
function inTemp(what, folder = '.') {
  process.chdir(path.join(temp, folder));
  try {
    return what();
  } finally {
    process.chdir(ROOT);
  }
}
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- lists written in Markdown

test('a ranked list: in order, with its descriptions and its numbers', async () => {
  const { loadRankedList } = await import('../src/lib/ranking.ts');
  const list = file('Some words first.\n\n2. Second\n1. First\nIt was good.\n\nReally good.\nHours: 1,234.6\n');
  assert.deepEqual(loadRankedList(list, 'Hours'), [
    { rank: 1, name: 'First', value: 1235, description: 'It was good. Really good.' },
    { rank: 2, name: 'Second', value: null, description: undefined },
  ]);
  assert.match(loadRankedList(list)[0].description, /Hours: 1,234\.6$/, 'no number was asked for, so it is just words');
  const bad = file('1. One\nHours: many\n1. Another\n');
  assert.throws(
    () => loadRankedList(bad, 'Hours'),
    /"One": hours "many" must be a number[^]*rank 1 is used more than once/,
  );
  assert.throws(() => loadRankedList(file('Nothing here.')), /no entries found/);
});

test('Best of the Worst: titles, bare links and how often each was watched', async () => {
  const { loadBotw } = await import('../src/lib/botw.ts');
  const { intro, episodes } = loadBotw(
    file(
      '> Hello.\n<!-- 9. hidden -->\n2. https://youtu.be/b - watched 1 time\nA good one.\nVery.\n' +
        '1. [Wheel \\[of\\] fate](https://youtu.be/a) - watched 12 times\n',
    ),
  );
  assert.deepEqual(intro, ['Hello.']);
  assert.deepEqual(episodes, [
    { rank: 1, title: 'Wheel [of] fate', url: 'https://youtu.be/a', watched: 12 },
    { rank: 2, title: 'Best of the Worst #2', url: 'https://youtu.be/b', watched: 1, description: 'A good one. Very.' },
  ]);
  assert.throws(
    () => loadBotw(file('1. Just a name\n2. https://youtu.be/b\n2. https://youtu.be/c\n')),
    /entry 1: expected[^]*number 2 is used more than once/,
  );
  const real = loadBotw().episodes;
  assert.deepEqual(
    real.map((e) => e.rank),
    real.map((_, n) => n + 1),
    'the real list counts 1, 2, 3…',
  );
});

test('languages: every row is checked, and the Vraki one is marked', async () => {
  const { loadLanguages } = await import('../src/lib/languages.ts');
  const head = '| Language | Native | Level | Color | Note |\n|---|---|---|---|---|\n';
  const langs = (text) => {
    file(text, 'content/languages.md');
    return inTemp(loadLanguages);
  };
  assert.deepEqual(
    langs(
      `${head}| Japanese | 日本語 | 3 | Yellow | slowly |\n| Vraki | [vraki] Vraki | 10 | green | |\n| Dutch | | 1 | red | |`,
    ),
    [
      { name: 'Japanese', native: '日本語', level: 3, color: 'yellow', note: 'slowly', vraki: false },
      { name: 'Vraki', native: 'Vraki', level: 10, color: 'green', note: '', vraki: true },
      { name: 'Dutch', native: 'Dutch', level: 1, color: 'red', note: '', vraki: false },
    ],
  );
  assert.throws(() => langs('No table.'), /no table found/);
  assert.throws(() => langs(head.replace('Level', 'How well') + '| a | b | 1 | red | |'), /needs a "level" column/);
  assert.throws(
    () => langs(`${head}| | b | 11 | blue | |`),
    /language is empty[^]*level "11" must be 1 to 10[^]*color "blue" must be/,
  );
  assert.ok(loadLanguages().length > 3);
});

test('a page of sections: titles, small labels, symbols, tags and longer meanings', async () => {
  const { loadSections, slugify, imageFor } = await import('../src/lib/sections.ts');
  const { intro, sections } = loadSections(
    file(
      '> Ink.\n\n## Runes & Más\nkicker: One-shot\nsubtitle: On the arm\nWords.\n- ᚠ Fehu: wealth: lots\n  and more\n' +
        '- [vraki] Vrok\n- Wardruna {FITM 2025} {Favorite}\n\n## Empty',
    ),
    'content/none',
  );
  assert.deepEqual(intro, ['Ink.']);
  const [runes, empty] = sections;
  assert.deepEqual(
    [runes.title, runes.slug, runes.kicker, runes.subtitle, runes.intro],
    ['Runes & Más', 'runes-and-mas', 'One-shot', 'On the arm', ['Words.']],
  );
  assert.deepEqual(runes.items, [
    { symbol: 'ᚠ', vraki: false, name: 'Fehu', meaning: ['wealth: lots', 'and more'], tags: [] },
    { vraki: true, name: 'Vrok', meaning: [], tags: [] },
    { vraki: false, name: 'Wardruna', meaning: [], tags: ['FITM 2025', 'Favorite'] },
  ]);
  assert.deepEqual([empty.items, empty.hasSlot], [[], false]);
  assert.equal(slugify('  Sigur Rós & Co. '), 'sigur-ros-and-co');
  assert.equal(imageFor('content/none', 'Nobody'), undefined);
  const chest = loadSections('content/tattoos.md', 'content/tattoos').sections.filter((s) => s.photos.length);
  assert.ok(chest.length, 'the real sections find their photos');
});

// ---------------------------------------------------------------- games

test('hours played: two stores, estimates and the same game twice', async () => {
  const { loadGamer, viewCategories } = await import('../src/lib/gamerCategories.ts');
  const game = (name, hours) => ({ name, minutes: hours * 60 });
  const steam = file(
    JSON.stringify({ exported: '2026-05-01', games: [game('Skyrim™', 100), game('Halo', 20), game('Unplayed', 0)] }),
  );
  const xbox = file(JSON.stringify({ exported: '2026-06-02', games: [game('Skyrim', 30), game('Halo', 15)] }));
  const estimated = file('- ignored: 5\n## PlayStation + Xbox\n- Crash: 1,000 h\n- Skyrim: 10\n');
  const categories = file(
    '> Up to {updated}.\n## RPGs & more\nA note.\n- Halo {same}\n- Skyrim\n- Crash\n- Unplayed\n- Never heard of it\n' +
      '## Idle games {idle}\n- Nothing here\n',
  );
  const all = loadGamer(categories, steam, xbox, estimated);
  assert.deepEqual(all.intro, ['Up to 06/02/2026.']);
  assert.equal(all.categories.length, 1, 'a category with nothing in it is left out');
  const [rpgs] = all.categories;
  assert.deepEqual([rpgs.id, rpgs.note, rpgs.excludable], ['rpgs-and-more', 'A note.', false]);
  assert.deepEqual(rpgs.items, [
    { name: 'Crash', value: 1000, chips: ['PlayStation', 'Xbox'], estimated: true },
    { name: 'Skyrim', value: 140, chips: ['Steam', 'Xbox', 'PlayStation'], estimated: true },
    { name: 'Halo', value: 20, chips: ['Steam', 'Xbox'], estimated: false },
    { name: 'Unplayed', value: 0, chips: [] },
  ]);
  assert.equal(all.totalHours, 100 + 30 + 20 + 1000 + 10, 'Halo counts once');
  assert.equal(all.played, 3);
  assert.equal(all.owned, 3);

  const real = loadGamer();
  const views = viewCategories(real.categories);
  assert.ok(views.length <= 8, 'no more colors than people can tell apart');
  const hours = (list) => sum(list.flatMap((c) => c.items.map((i) => i.value)));
  assert.equal(hours(views), hours(real.categories), 'the views lose no hours');
});

test('anime: the top 39 is 39 shows from the list, and the charts add up', async () => {
  const { shows, top39, topById, taste, duels, counts } = await import('../src/lib/anime.ts');
  assert.deepEqual(
    top39.map((t) => t.rank),
    Array.from({ length: 39 }, (_, n) => n + 1),
  );
  const ids = new Set(shows.map((s) => s.id));
  assert.equal(ids.size, shows.length, 'no show twice');
  for (const t of top39) for (const id of t.ids) assert.ok(ids.has(id), t.name);
  for (const [id, t] of topById) assert.ok(t.ids.includes(id));
  const total = (pairs) => sum(pairs.map(([, n]) => n));
  assert.equal(total(taste.scores), taste.scored);
  assert.equal(total(taste.formats), taste.completed);
  assert.equal(total(taste.demos), taste.completed);
  assert.equal(taste.total, counts.total);
  for (const d of duels) assert.ok(d.ref > 0 && d.ref <= 10 && d.value > 0 && d.value <= 10, d.name);
});

test('couch potato: every title is counted once, and sorting skips "The"', async () => {
  const { potato, sortKey, GENRES } = await import('../src/lib/potato.ts');
  assert.deepEqual(['The Matrix', 'Amélie', 'A Bug’s Life'].map(sortKey), ['matrix', 'amelie', 'bugs life']);
  for (const kind of [potato.tv, potato.movies]) {
    assert.equal(kind.animated + kind.live, kind.count);
    assert.equal(sum(kind.decades.map((d) => d.value)), kind.count);
    for (const g of kind.genres) assert.ok(GENRES.includes(g.label) && g.value === g.items.length, g.label);
  }
  assert.equal(potato.movies.inSeries + potato.movies.standalone, potato.movies.count);
});

// ---------------------------------------------------------------- photos, places and pets

test('a photo says what it shows, from its file name', async () => {
  const { loadGallery, loadThemes } = await import('../src/lib/gallery.ts');
  const folders = fs.globSync('content/{pets,gym,fishing,churrasco}/**/', { cwd: ROOT });
  const photos = folders.flatMap((dir) => loadGallery(dir.replaceAll('\\', '/'), 'A photo').photos);
  assert.ok(photos.length > 50);
  for (const p of photos) assert.doesNotMatch(p.alt, /^\d{4}-\d{2}|\.\w{3,4}$|_/, p.file);
  const alt = (name) => photos.find((p) => p.file === name)?.alt;
  const plain = photos.find((p) => /^\d{4}-\d{2}-\d{2}-[a-z]+\./i.test(p.file));
  if (plain)
    assert.equal(
      alt(plain.file).toLowerCase(),
      plain.file
        .slice(11)
        .replace(/\.\w+$/, '')
        .toLowerCase(),
    );
  const { themes, all } = loadThemes('content/photography', 'A photo');
  assert.ok(themes.length > 1);
  assert.equal(all.photos.length, sum(themes.map((t) => t.photos.length)), 'All holds every theme');
  for (const t of themes) assert.ok(t.photos.includes(t.cover) && !/^\d/.test(t.label), t.label);
});

test('pets: each has photos and a portrait, and the nameless ones come last', async () => {
  const { loadPets } = await import('../src/lib/pets.ts');
  const pets = loadPets();
  for (const pet of pets) {
    assert.ok(pet.cover && pet.gallery.photos.length, pet.name);
    if (!pet.groups) continue;
    assert.equal(pet.groups.at(-1).id, 'random-encounters');
    const names = pet.groups.slice(0, -1).map((g) => g.title);
    assert.deepEqual(
      names,
      [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })),
    );
    for (const g of pet.groups.slice(0, -1)) {
      const [first] = g.title.split(' ');
      assert.ok(
        g.photos.every((p) => p.alt.toLowerCase().startsWith(first.toLowerCase())),
        g.title,
      );
    }
  }
  assert.ok(
    pets.some((p) => p.groups),
    'the pets Deo met',
  );
});

test('a wrong travel folder stops the build and says how to name it', async () => {
  const { loadPlaces, prettyRegion } = await import('../src/lib/travel.ts');
  for (const dir of ['japan', 'qq-nowhere', 'us-united-states/texas', 'jp-japan/99-nowhere', '.hidden'])
    fs.mkdirSync(path.join(temp, 'content/travel/asia', dir), { recursive: true });
  const wrong = (() => {
    try {
      return inTemp(loadPlaces);
    } catch (e) {
      return e.message;
    }
  })();
  assert.match(wrong, /asia\/japan: name it "<two-letter code>-<country>"/);
  assert.match(wrong, /asia\/qq-nowhere: "qq" is not an ISO country code/);
  assert.match(wrong, /us-united-states\/texas: use a code from SUBDIVISION_CODES\.md/);
  assert.match(wrong, /jp-japan\/99-nowhere/);
  assert.doesNotMatch(wrong, /hidden/);
  assert.equal(prettyRegion('north-america'), 'North America');
});

test('a place can carry its own name, years and words', async () => {
  const { loadPlaces } = await import('../src/lib/travel.ts');
  // The made-up folder holds one real photo's name, as a photo only counts when the build knows it.
  const [real] = loadPlaces();
  const photo = path.relative(ROOT, real.photos[0].path);
  file('not opened', path.join('words', photo));
  file(
    '---\nname: "Somewhere nice"\nyears: 2013 to 2016\n---\n\nIt rained.\n',
    path.join('words', photo, '../_info.md'),
  );
  const [place] = inTemp(loadPlaces, 'words');
  assert.deepEqual([place.name, place.years, place.caption], ['Somewhere nice', '2013 to 2016', 'It rained.']);
  assert.equal(place.key, real.key);
});

test('every pin on the map is somewhere, and the quiz can ask about it', async () => {
  const { loadPlaces } = await import('../src/lib/travel.ts');
  const { travelQuiz } = await import('../src/lib/travelQuiz.ts');
  const places = loadPlaces();
  assert.equal(new Set(places.map((p) => p.key)).size, places.length, 'one pin per place');
  for (const p of places) {
    assert.ok(Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180 && (p.lat || p.lng), p.key);
    assert.ok(p.photos.length, p.key);
    assert.doesNotMatch(p.name, /Prefecture|Province/);
  }
  const { answers, facts } = travelQuiz();
  assert.equal(answers.length, places.length);
  const known = new Set(places.flatMap((p) => [p.key, p.country]));
  assert.ok(facts.length && facts.every((f) => known.has(f.key)));
});

test('the day a photo was taken: from the camera first, then from its name', async () => {
  const { photoDate, filenameDate } = await import('../src/lib/photoDate.ts');
  const names = {
    'PXL_20231210_120000.jpg': '2023-12-10',
    'IMG-20231113-WA0022.jpg': '2023-11-13',
    '2024-02-29-leap.jpg': '2024-02-29',
    '2023-02-30-no-such-day.jpg': null,
    '20231301_120000.jpg': null,
    'IMG_5251.jpg': null,
    '18991231.jpg': null,
  };
  for (const [name, day] of Object.entries(names)) assert.equal(filenameDate(name), day, name);

  const photo = async (name, exif) => {
    const to = path.join(temp, name);
    const blank = sharp({ create: { width: 8, height: 8, channels: 3, background: '#abc' } }).jpeg();
    await (exif ? blank.withExif(exif) : blank).toFile(to);
    return photoDate(to, name);
  };
  const taken = { IFD0: { DateTime: '2022:01:02 03:04:05' }, IFD2: { DateTimeOriginal: '2021:05:06 07:08:09' } };
  assert.equal(await photo('20200101.jpg', taken), '2021-05-06');
  assert.equal(await photo('20200102.jpg', { IFD0: taken.IFD0 }), '2022-01-02');
  assert.equal(await photo('20200103.jpg', { IFD0: { DateTime: '0000:00:00 00:00:00' } }), '2020-01-03');
  assert.equal(await photo('20200104.jpg', { IFD0: { Artist: 'Nobody in particular' } }), '2020-01-04');
  assert.equal(await photo('20200105.jpg'), '2020-01-05');
  assert.equal(await photoDate(path.join(temp, 'gone.jpg'), 'gone.jpg'), null);
});

test('the home page shows a photo from every group, and each opens its tab', async () => {
  const { heroPool } = await import('../src/lib/heroPhotos.ts');
  const { facets } = await import('../src/lib/facets.ts');
  const ids = facets.map((f) => f.id);
  const pool = await heroPool();
  assert.ok(pool.length > 20);
  for (const p of pool) {
    assert.ok(p.src && p.caption, p.href);
    assert.ok(
      ids.some((id) => p.href === `#${id}` || p.href.startsWith(`#${id}-`)),
      p.href,
    );
  }
});

// ---------------------------------------------------------------- the tabs themselves

test('tabs sort by what people read, and each sits in one branch', async () => {
  const { facets, tree, alphaKey, branchOf, facetById } = await import('../src/lib/facets.ts');
  assert.equal(alphaKey({ label: 'D&D' }), 'dd');
  assert.equal(alphaKey({ label: '初音ミク', sortAs: 'Hatsune Miku' }), 'hatsune miku');
  for (const f of facets) assert.ok(branchOf(f.id) && facetById.get(f.id) === f, f.id);
  assert.equal(sum(tree.map((b) => b.facets.length)), facets.length);
});

test('a link between two tabs goes both ways', async () => {
  const { TAB_LINKS, tabLink, isPair } = await import('../src/lib/tabLinks.ts');
  const { facetById } = await import('../src/lib/facets.ts');
  for (const l of TAB_LINKS) {
    assert.ok(facetById.has(l.from) && facetById.has(l.to) && l.from !== l.to, `${l.from} to ${l.to}`);
    assert.ok(isPair(l.from, l.to), `${l.to} has no line back to ${l.from}`);
    assert.equal(tabLink(l.from, l.to), l, `${l.from} to ${l.to} is there twice`);
  }
});

test('gift videos show on their tab, and a wrong id stops the build', async () => {
  const { INFLUENCER_VIDEOS, giftsOn, influencerVideo } = await import('../src/lib/influencerGifts.ts');
  const tabs = new Set(INFLUENCER_VIDEOS.map((v) => v.facet));
  assert.equal(sum([...tabs].map((t) => giftsOn(t).length)), INFLUENCER_VIDEOS.length);
  const peeta = giftsOn('pets', 'peeta');
  assert.ok(peeta.length && peeta.length <= giftsOn('pets').length);
  assert.equal(influencerVideo(peeta[0].id).title, peeta[0].title);
  assert.throws(() => influencerVideo('nope'), /nope isn't in INFLUENCER_VIDEOS/);
});

test('each data pull says what it writes, and when it last ran', async () => {
  const { PULLS } = await import('../src/lib/pulls.ts');
  for (const p of PULLS) {
    assert.ok(p.writes.length && p.keeps && p.never, p.id);
    assert.match(p.pulled ?? 'never', /^\d{4}-\d{2}-\d{2}|^never$/, p.id);
    for (const t of p.tabs) assert.ok(t.id || t.href, `${p.id}: ${t.name}`);
  }
});

test('the death clock: living well adds years, and nobody lives forever', async () => {
  const { deathClock, lifeExpectancy } = await import('../src/lib/deathClock.ts');
  const { male, female } = deathClock.table;
  const years = (age, hr) => lifeExpectancy(male, age, hr);
  assert.ok(years(50, 0.5) > years(50, 1) && years(50, 1) > years(50, 3));
  assert.ok(years(30, 1) > years(60, 1));
  assert.ok(lifeExpectancy(female, 0, 1) > years(0, 1));
  assert.equal(years(500, 1), 0);
  assert.equal(lifeExpectancy([1], 0, 1), 0.5, 'a last year is half a year on average');
});

// ---------------------------------------------------------------- what the pages fetch

test('the files the pages fetch hold what they need', async () => {
  const get = async (name) => (await (await import(`../src/pages/${name}.ts`)).GET({})).json();
  const [duels, lab, github, app, pins, world] = await Promise.all(
    [
      'anime-duels.json',
      'biomarkers.json',
      'github-stats.json',
      'manifest.webmanifest',
      'places.json',
      'world.json',
    ].map(get),
  );

  assert.ok(duels.length > 100 && duels.every((d) => d.id && d.name && d.value));

  for (const [name, column] of Object.entries(lab)) assert.equal(column.length, lab.dates.length, name);
  assert.deepEqual(lab.dates, [...lab.dates].sort());
  for (const f of lab.skinC.filter((x) => x != null)) assert.ok(f > 70 && f < 110, `${f} °F`);
  for (const v of lab.vo2.filter((x) => x != null)) assert.ok(v > 20 && v < 80, `VO2 max ${v}`);

  assert.deepEqual(github, JSON.parse(fs.readFileSync(path.join(ROOT, 'content/pm/github-stats.json'), 'utf8')));

  for (const { src } of [...app.icons, ...app.shortcuts.flatMap((s) => s.icons ?? [])])
    assert.ok(fs.existsSync(path.join(ROOT, 'public', src)), src);
  for (const { url } of app.shortcuts)
    assert.ok(
      ['.astro', '/index.astro'].some((end) => fs.existsSync(path.join(ROOT, `src/pages${url.slice(0, -1)}${end}`))),
      url,
    );

  for (const p of pins) for (const photo of p.photos) assert.match(photo.date ?? '2000-01-01', /^\d{4}-\d{2}-\d{2}$/);

  const rings = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).flat();
  for (const { properties, geometry } of world.features)
    if (properties.code !== 'aq')
      for (const ring of rings(geometry))
        for (let n = 1; n < ring.length; n++)
          assert.ok(Math.abs(ring[n][0] - ring[n - 1][0]) <= 180, `${properties.code} crosses the whole map`);
});
