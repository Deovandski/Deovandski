// The data pulls that read a file somebody downloaded: YouTube's watch history, Google Maps reviews, Claude Code's session
// files, Steam, Xbox and MyAnimeList. On made-up files: the numbers are right, and nothing private gets through. Run with
// `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { franchiseKey, norm } from './gamer-check.mjs';
import { workshop } from './testing/workshop.mjs';

const watch = (id) => `https://www.youtube.com/watch?v=${id}`;
/** One card of the HTML export, as Google writes it. */
const card = (id, title, channel, when) =>
  `<div>Watched <a href="${watch(id)}&amp;t=1">${title}</a><br><a href="https://youtube.com/c">${channel}</a><br>${when}<br></div>`;

// ---------------------------------------------------------------- YouTube

test('Best of the Worst: counts the family, ranks it, and the same from HTML and JSON', () => {
  const shop = workshop();
  shop.write('content/botw-durations.json', { aaa: 3600, bbb: 5400 });
  const rlm = 'Red Letter Media';
  const html =
    '<html>' +
    card('aaa', 'Best of the Worst: Old name', rlm, 'Jan 2, 2024, 9:00:00\u202fPM CST') +
    card('bbb', 'Wheel of the Worst &#35;1 [tape] &amp; more', rlm, 'Jan 3, 2024, 9:00:00 PM CST') +
    card('aaa', 'Best of the Worst: New name', rlm, 'Jan 4, 2024, 9:00:00 PM CST') +
    card('ccc', 'Half in the Bag: secret', rlm, 'Jan 5, 2024, 9:00:00 PM CST') +
    card('ddd', 'Best of the Worst fan edit', 'Somebody else', 'not a date') +
    card('eee', 'Spotlight &quot;x&quot; &#x26; &lt;y&gt;', rlm, 'Jan 1, 2024, 9:00:00 PM CST') +
    '</html>';
  const r = shop.run('botw-from-history.mjs', [shop.write('h.html', html), '--stats', 'stats.json', '--top', '2']);
  assert.equal(r.code, 0, r.said);
  assert.deepEqual(r.out.trim().split('\n'), [
    `1. [Best of the Worst: New name](${watch('aaa')}) - watched 2 times`,
    `2. [Wheel of the Worst #1 \\[tape\\] & more](${watch('bbb')}) - watched 1 time`,
  ]);
  const { from, to, videos, views, hours } = shop.json('stats.json');
  assert.deepEqual([from, to, videos, views, hours], ['2024-01-01', '2024-01-05', 3, 4, 3.5]);
  assert.match(r.said, /No length in .* for: eee/);

  const entry = (id, title, time) => ({
    title: `Watched ${title}`,
    titleUrl: watch(id),
    subtitles: [{ name: 'RedLetterMedia' }],
    time,
  });
  const json = [
    entry('aaa', 'Best of the Worst 1', '2024-01-02T00:00:00Z'),
    { title: 'Watched a video that has been removed', time: '2024-01-03T00:00:00Z' },
    { ...entry('bbb', 'Junka', '2024-01-02T00:00:00Z'), titleUrl: 'not a link' },
    { ...entry('bbb', 'Junka', '2024-01-02T00:00:00Z'), titleUrl: 'https://www.youtube.com/' },
  ];
  const all = shop.run('botw-from-history.mjs', [shop.write('h.json', json), '--all']);
  assert.equal(all.out.trim(), `1. [Best of the Worst 1](${watch('aaa')}) - watched 1 time`);
  assert.match(shop.run('botw-from-history.mjs').said, /^Usage/);
});

test('Mentour Pilot: how much of the playlist is watched, and what is left', () => {
  const shop = workshop();
  const videos = [
    ['one', 3600],
    ['two', 65],
    ['three', 3725],
  ];
  shop.write('content/aviation/mentour-playlist.json', {
    videos,
    url: 'https://x/playlist?list=PL1',
    channel: 'C',
    name: 'N',
  });
  const html =
    '<html>' +
    card('one', 'A', 'B', 'Jan 2, 2024, 9:00:00 PM CST') +
    card('one', 'A', 'B', 'Mar 2, 2024, 9:00:00 PM CST') +
    card('other', 'secret', 'B', 'Apr 2, 2024, 9:00:00 PM CST') +
    '</html>';
  const out = ['--out', 'card.json'];
  const r = shop.run('mentour-from-history.mjs', [...out, '--unwatched', 'left.txt', shop.write('h.html', html)]);
  assert.equal(r.code, 0, r.said);
  const { _about, ...numbers } = shop.json('card.json');
  assert.ok(_about);
  assert.deepEqual(numbers, {
    ...{ pulled: '2024-04-02', playlist: 3, watched: 1, views: 2, hours: 1, playlistHours: 2.1 },
    ...{ first: '2024-01', last: '2024-03', map: '100' },
  });
  assert.match(shop.read('left.txt'), /2 of 3, 1:03:10 in all[^]*#2 {2}1:05 {2}\S+v=two&list=PL1\n#3 {2}1:02:05/);

  const json = [{}, { titleUrl: 'nope' }, { titleUrl: watch('two'), time: '2024-05-01T00:00:00Z' }];
  assert.equal(shop.run('mentour-from-history.mjs', [shop.write('h.json', json), ...out]).code, 0);
  assert.equal(shop.json('card.json').map, '010');
  assert.match(shop.run('mentour-from-history.mjs', out).said, /^Usage/);
});

// ---------------------------------------------------------------- Google Maps

test('food reviews: stars and a rough spot, never a name, a text or a link', () => {
  const shop = workshop();
  const review = (date, questions, more = {}) => ({
    geometry: { coordinates: [-96.78951, 46.87719] },
    properties: {
      date,
      questions,
      five_star_rating_published: 4,
      review_text_published: 'secret words',
      google_maps_url: 'secret link',
      location: { name: 'secret place', address: 'secret street', country_code: 'US' },
      ...more,
    },
  });
  const asked = [
    { question: 'Food', rating: 5 },
    { question: 'Service', rating: 4 },
    { question: 'Price per person', selected_option: '$10–20' },
    { question: 'Meal type', selected_option: 'Dinner' },
  ];
  const meal = { question: 'Meal type', selected_option: 'Lunch' };
  shop.write('Takeout/Maps (your places)/Reviews.json', {
    features: [
      review('2026-05-06T00:00:00Z', asked),
      review('2024-01-02T00:00:00Z', [{ question: 'Rooms', rating: 5 }]),
      { properties: { questions: [meal] } },
    ],
  });
  shop.write('Takeout/Maps/Photos and videos/a.jpg.json', { title: 'secret', imageViews: '1200' });
  shop.write('Takeout/Maps/Photos and videos/b.jpg.json', 'broken');
  shop.write('Takeout/Maps/Photos and videos/a.jpg', 'a picture');
  const { code, said } = shop.run('foodie.mjs', ['Takeout']);
  assert.equal(code, 0, said);
  const { reviews, photos, food } = shop.json('content/foodie/reviews.json');
  assert.deepEqual(
    [reviews, photos],
    [
      { all: 3, food: 2 },
      { count: 1, views: 1200 },
    ],
  );
  const none = { stars: null, food: null, service: null, atmosphere: null, price: null, order: null, country: null };
  assert.deepEqual(food, [
    { month: '', ...none, meal: 'Lunch', at: null },
    {
      ...none,
      month: '2026-05',
      stars: 4,
      food: 5,
      service: 4,
      price: '$10–20',
      meal: 'Dinner',
      country: 'US',
      at: [46.88, -96.79],
    },
  ]);
  assert.doesNotMatch(shop.read('content/foodie/reviews.json'), /secret/);
  assert.match(shop.run('foodie.mjs').said, /^Usage/);
  assert.match(shop.run('foodie.mjs', ['nowhere', '--out', 'x.json']).said, /No reviews at/);
});

// ---------------------------------------------------------------- Claude Code

test('tokens: each answer once, the last 30 days, and nothing but numbers', () => {
  const shop = workshop();
  const now = new Date().toISOString();
  const answer = (id, output, more = {}) =>
    JSON.stringify({
      type: 'assistant',
      timestamp: now,
      message: {
        id,
        model: 'm-1',
        content: 'secret',
        usage: { input_tokens: 10, output_tokens: output, cache_read_input_tokens: 20 },
      },
      ...more,
    });
  shop.write(
    'sessions/secret-project/a.jsonl',
    [
      answer('1', 5),
      answer('1', 270), // the same answer, now whole
      answer('1', 7),
      answer('2', 300, { timestamp: '2020-01-01T00:00:00Z' }),
      answer('3', 1, { type: 'user' }),
      '{"usage" cut short',
      '{"no":"numbers"}',
    ].join('\n'),
  );
  shop.write('sessions/notes.txt', answer('9', 999));
  shop.write('content/claude-tokens/personal.json', { _about: 'kept', pulled: 'before' });
  const dry = shop.run('claude-tokens.mjs', ['sessions', '--dry-run']);
  assert.match(dry.said, /1 answers from 1 session files[^]*m-1: 300 tokens[^]*Dry run/);
  assert.equal(shop.json('content/claude-tokens/personal.json').pulled, 'before');
  assert.equal(shop.run('claude-tokens.mjs', ['sessions']).code, 0);
  const { pulled, ...rest } = shop.json('content/claude-tokens/personal.json');
  assert.match(pulled, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(rest, {
    _about: 'kept',
    days: 30,
    perWeek: { 'm-1': { input: 2, output: 63, cacheWrite: 0, cacheRead: 5 } },
  });

  assert.match(shop.run('claude-tokens.mjs').said, /no session files/);
  shop.write('empty/a.jsonl', '');
  const none = shop.run('claude-tokens.mjs', ['empty']);
  assert.equal(none.code, 1);
  assert.match(none.said, /no token counts/);
});

// ---------------------------------------------------------------- games

const CATEGORIES =
  '- Not a game, just how to write one\n## RPGs\n- Skyrim | The Elder Scrolls V {same}\n- Halo series\n- Lost one\n- Doom {solo}\n';

test('Steam: the hours are saved, and the list says what needs a decision', () => {
  const shop = workshop();
  shop.write('content/gaming/categories.md', CATEGORIES);
  shop.write('content/gaming/estimated.md', '- Skyrim: 10 h\n- Old thing: 5\n');
  const game = (appid, name, hours) => ({ appid, name, playtime_forever: hours * 60 });
  const games = [
    game(1, ' Skyrim™ ', 100),
    game(2, 'Halo 3', 20),
    game(3, 'Doom', 1),
    game(4, 'New one', 12),
    { appid: 5 },
  ];
  const r = shop.run('steam-games.mjs', [shop.write('steam.json', { response: { games } })]);
  assert.equal(r.code, 0, r.said);
  const saved = shop.json('content/gaming/steam-games.json').games;
  assert.deepEqual(
    saved.map((g) => g.name),
    ['Skyrim™', 'Halo 3', 'New one', 'Doom', ''],
  );
  assert.deepEqual(saved[0], { appid: 1, name: 'Skyrim™', minutes: 6000 });
  assert.match(r.said, /10\+ hours but in no category \(2\):\n {2}- Halo 3 {2}\(20 h, Steam\)\n {2}- New one/);
  assert.match(r.said, /In estimated\.md but in no category \(1\):\n {2}- Old thing/);
  assert.match(r.said, /no hours anywhere \(2\):\n {2}- Halo series\n {2}- Lost one/);
  assert.match(r.said, /Might belong in one series line[^]*Halo series \+ Halo 3 \(not listed yet\)/);

  assert.match(shop.run('steam-games.mjs').said, /^Usage/);
  const bad = shop.run('steam-games.mjs', [shop.write('bad.json', {})]);
  assert.equal(bad.code, 1);
  assert.match(bad.said, /no response\.games/);
});

test('Xbox: asks the list and then each game, stops at the hourly limit and carries on later', () => {
  const shop = workshop();
  shop.write('content/gaming/categories.md', '## RPGs\n- Fable\n- Halo\n');
  const title = (titleId, name) => ({ titleId, name, achievement: { currentGamerscore: 5 } });
  const answers = {
    '/account': { content: { profileUsers: [{ id: '1', settings: [{ id: 'Gamertag', value: 'Somebody' }] }] } },
    '/titleHistory': { titles: [title('10', 'Fable'), title('11', 'Halo'), title('12', 'Old one')] },
    '/stats/10': { content: { groups: [{ stats: [{ name: 'MinutesPlayed', value: '900' }] }] } },
    '/stats/11': { turns: [{ status: 429 }, { stats: { name: 'MinutesPlayed', value: 60 } }] },
    '/stats/12': { stats: [] },
  };
  const env = { XBL_KEY: 'made-up' };
  const first = shop.run('xbox-fetch.mjs', ['x.json'], { env, answers });
  assert.equal(first.code, 0, first.said);
  assert.match(first.said, /Somebody: 3 games[^]*2 games still need their hours/);
  const half = shop.run('xbox-games.mjs', ['x.json']);
  assert.match(half.said, /1 games with hours \(of 3\), 15 hours[^]*2 games were still waiting/);

  const rest = { ...answers, '/stats/11': answers['/stats/11'].turns[1] };
  const second = shop.run('xbox-fetch.mjs', ['x.json'], { env, answers: rest });
  assert.match(second.said, /Done\. 2 of 3 games have hours/);
  assert.ok(!second.asked.some((u) => /account|stats\/10/.test(u)), 'nothing is asked twice');
  const done = shop.run('xbox-games.mjs', ['x.json']);
  assert.match(
    done.said,
    /Every game with 10\+ hours is in a category[^]*Every listed game has hours[^]*No new series/,
  );
  assert.deepEqual(shop.json('content/gaming/xbox-games.json').games, [
    { titleId: '10', name: 'Fable', minutes: 900 },
    { titleId: '11', name: 'Halo', minutes: 60 },
  ]);
  assert.doesNotMatch(shop.read('x.json'), /made-up/, 'the key stays out of the file');

  assert.match(shop.run('xbox-fetch.mjs').said, /Set XBL_KEY/);
  const odd = { '/account': { content: {} } };
  assert.match(shop.run('xbox-fetch.mjs', ['y.json'], { env, answers: odd }).said, /Unexpected answer from \/account/);
  const list = { ...answers, '/titleHistory': {} };
  assert.match(shop.run('xbox-fetch.mjs', ['y.json'], { env, answers: list }).said, /Unexpected answer from \/player/);
  const down = { '/account': { status: 500, body: 'oops' } };
  const failed = shop.run('xbox-fetch.mjs', ['y.json'], { env, answers: down });
  assert.equal(failed.code, 1);
  assert.match(failed.said, /Stopped: 500 .*oops/);
  assert.match(shop.run('xbox-games.mjs').said, /^Usage/);
  assert.match(shop.run('xbox-games.mjs', [shop.write('bad.json', {})]).said, /no games list/);
});

test('games of one series share a key', () => {
  for (const name of ['Halo 3', 'HALO: Reach', 'Halo II', 'Halo series', 'Halo (2001)', 'Halo™ Anniversary'])
    assert.equal(franchiseKey(name), 'halo', name);
  assert.notEqual(franchiseKey('Doom'), franchiseKey('Halo'));
  assert.equal(norm(' Half‑Life™  2 '), 'half‐life 2');
});

// ---------------------------------------------------------------- MyAnimeList

const listed = (id, more = {}) => ({
  ...{ anime_id: id, anime_title: `Show ${id}`, anime_title_eng: 'In English', status: 2, score: 9 },
  ...{ num_watched_episodes: 12, anime_num_episodes: 12, anime_media_type_string: 'TV', anime_score_val: 8.1 },
  ...{ genres: [{ name: 'Comedy' }], demographics: [{ name: 'Seinen' }], anime_start_date_string: '04-05-98' },
  ...{ finish_date_string: '01-02-24', notes: 'secret', tags: 'secret' },
  ...more,
});

test('MyAnimeList: page after page, trimmed to what the tab shows', () => {
  const shop = workshop();
  shop.write('content/anime/README.md', '');
  const page = Array.from({ length: 300 }, (_, n) => listed(n + 1));
  const last = [
    listed(300),
    listed(301, {
      anime_title: 86,
      anime_title_eng: '86',
      status: 6,
      score: 0,
      finish_date_string: null,
      demographics: null,
    }),
  ];
  const answers = { 'offset=0': page, 'offset=300': last };
  const r = shop.run('mal-anime.mjs', ['--user', 'Some body'], { answers });
  assert.equal(r.code, 0, r.said);
  assert.equal(r.asked.length, 2);
  assert.match(r.asked[0], /animelist\/Some%20body\/load\.json/);
  const { counts, anime, source } = shop.json('content/anime/mal.json');
  assert.equal(source, 'list');
  assert.deepEqual(counts, {
    total: 301,
    watching: 0,
    completed: 300,
    on_hold: 0,
    dropped: 0,
    plan: 1,
    episodes: 3612,
  });
  assert.deepEqual(anime[0], {
    ...{
      id: 1,
      title: 'Show 1',
      en: 'In English',
      status: 'completed',
      score: 9,
      eps: 12,
      of: 12,
      type: 'TV',
      year: 1998,
    },
    ...{ genres: ['Comedy'], demo: 'Seinen', mal: 8.1, finished: '2024-01-02' },
  });
  assert.equal(anime.at(-1).title, '86');
  assert.ok(!('en' in anime.at(-1)), 'the same name once');
  assert.doesNotMatch(shop.read('content/anime/mal.json'), /secret/);
  assert.ok(shop.has('Downloads/mal-animelist.json'), 'the full download is outside the repo');
  const again = shop.run('mal-anime.mjs', ['Downloads/mal-animelist.json']);
  assert.match(again.said, /Read 302 shows from 1 file/);
  assert.equal(shop.json('content/anime/mal.json').anime.length, 301);
});

test('MyAnimeList: the official way, with a key, and studios', () => {
  const shop = workshop();
  shop.write('content/anime/README.md', '');
  const show = {
    node: {
      ...{ id: 5, title: 'A', alternative_titles: { en: 'B' }, media_type: 'tv_special', num_episodes: 1, mean: 7 },
      ...{ start_date: '2001-04', genres: [{ name: 'Drama' }, { name: 'Shounen' }], studios: [{ name: 'S' }] },
    },
    list_status: { status: 'plan_to_watch', score: 0, num_episodes_watched: 0, finish_date: '2020-05' },
  };
  const answers = {
    'api.myanimelist.net': { data: [show], paging: { next: 'https://second.page/' } },
    'second.page': { data: [{ node: { id: 6, title: 'C', media_type: 'new_kind' }, list_status: { status: 'odd' } }] },
  };
  const env = { MAL_CLIENT_ID: 'made-up' };
  const r = shop.run('mal-anime.mjs', ['--raw', 'raw.json'], { env, answers });
  assert.equal(r.code, 0, r.said);
  assert.deepEqual(shop.json('content/anime/mal.json').anime, [
    {
      ...{ id: 5, title: 'A', en: 'B', status: 'plan', eps: 0, of: 1, type: 'TV Special', year: 2001 },
      ...{ genres: ['Drama'], demo: 'Shounen', mal: 7, studios: ['S'] },
    },
    { id: 6, title: 'C', status: 'odd', eps: 0, type: 'new_kind' },
  ]);
  const no = shop.run('mal-anime.mjs', [], { env, answers: { 'api.myanimelist.net': { status: 401, body: 'who?' } } });
  assert.equal(no.code, 1);
  assert.match(no.said, /MAL API said 401/);
});

test('MyAnimeList: when it says no, the script says what to do and writes nothing', () => {
  const shop = workshop();
  assert.match(shop.run('mal-anime.mjs').said, /Run this from the repo folder/);
  shop.write('content/anime/README.md', '');
  const said = (answer) => {
    const r = shop.run('mal-anime.mjs', [], { answers: answer === undefined ? {} : { 'load.json': answer } });
    assert.equal(r.code, 1);
    return r.said;
  };
  assert.match(said(), /didn't hand the list[^]*Fallback/);
  assert.match(said({ status: 400 }), /isn't public/);
  assert.match(said({ status: 503 }), /\(503/);
  assert.match(said('<html>'), /a web page, not the list/);
  assert.match(said({ body: {}, status: 200 }), /no list in it/);
  assert.match(said([]), /came back empty/);
  const file = (name, content) => shop.write(name, content);
  const mixed = shop.run('mal-anime.mjs', [file('a.json', [listed(1)]), file('b.json', { data: [] })]);
  assert.match(mixed.said, /Mixed files/);
  assert.match(shop.run('mal-anime.mjs', [file('c.json', {})]).said, /isn't a MyAnimeList list page/);
  assert.ok(!shop.has('content/anime/mal.json'));
});
