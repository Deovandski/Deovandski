// MemoryMatch's game (MemoryMatch.astro). Loaded with import() the first time a game is on screen, so pages that
// show it (the Playground shows every game) don't carry its code at load.

type Photo = { thumb: string; full?: string; date?: string | null };
type Place = { name: string; photos: Photo[] };
type Card = { el: HTMLButtonElement; pair: number; up: boolean; matched: boolean };
const COLS: Record<number, number> = { 12: 4, 16: 4, 20: 5, 24: 6, 30: 6, 36: 6 };
const loads = new Map<string, Promise<Place[]>>();

export function setUp(root: HTMLElement) {
  if (root.dataset.mmReady) return;
  root.dataset.mmReady = '1';
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const words: Record<string, string> = {};
  for (const s of root.querySelectorAll<HTMLElement>('.mm__strings > [data-k]'))
    words[s.dataset.k!] = s.textContent ?? '';
  const msg = (k: string, v: Record<string, string | number> = {}) =>
    (words[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => String(v[x] ?? ''));
  const setup = $<HTMLFormElement>('[data-mm-setup]');
  const countSel = $<HTMLSelectElement>('[data-mm-count]');
  const timeSel = $<HTMLSelectElement>('[data-mm-time]');
  const triesSel = $<HTMLSelectElement>('[data-mm-tries]');
  const hud = $('[data-mm-hud]');
  const grid = $('[data-mm-grid]');
  const end = $('[data-mm-end]');
  const status = $('[data-mm-status]');
  const clockEl = $('[data-mm-clock]');
  const saveKey = root.dataset.saveKey ?? '';
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  type Save = { best: Record<string, { tries: number; ms: number }>; wins: number; last?: string };
  let save: Save = { best: {}, wins: 0 };
  try {
    const raw = saveKey ? JSON.parse(localStorage.getItem(saveKey) ?? 'null') : null;
    if (raw) save = { best: raw.best ?? {}, wins: Number(raw.wins) || 0, last: raw.last };
  } catch {
    /* private mode */
  }
  const store = () => {
    if (!saveKey) return;
    try {
      localStorage.setItem(saveKey, JSON.stringify(save));
    } catch {
      /* full or blocked */
    }
  };
  // Bring back the last settings used.
  if (save.last) {
    const [c, t, n] = save.last.split('|');
    if (c) countSel.value = c;
    if (t) timeSel.value = t;
    if (n) triesSel.value = n;
  }
  // Tries fewer than the pairs can't be won: those options are turned off.
  const fitTries = () => {
    const pairs = Number(countSel.value) / 2;
    for (const o of triesSel.options) o.disabled = Number(o.value) !== 0 && Number(o.value) < pairs;
    if (triesSel.selectedOptions[0]?.disabled)
      triesSel.value = [...triesSel.options].find((o) => !o.disabled && o.value !== '0')?.value ?? '0';
  };
  countSel.addEventListener('change', fitTries);
  fitTries();

  const fmt = (ms: number) => {
    const s = Math.max(0, Math.round(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  let cards: Card[] = [];
  let picks: { name: string; photo: Photo }[] = [];
  let open: Card[] = [];
  let tries = 0;
  let found = 0;
  let maxTries = 0;
  let limit = 0;
  let started = 0;
  let timer = 0;
  let flipBack = 0;
  let playing = false;
  let cols = 4;

  const load = () => {
    const url = root.dataset.src!;
    if (!loads.has(url))
      loads.set(
        url,
        fetch(url)
          .then((r) => {
            if (!r.ok) throw new Error(String(r.status));
            return r.json() as Promise<Place[]>;
          })
          .catch((e) => {
            loads.delete(url);
            throw e;
          }),
      );
    return loads.get(url)!;
  };
  const shuffle = <T>(a: T[]) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const preload = (srcs: string[]) =>
    Promise.all(
      srcs.map(
        (s) =>
          new Promise<void>((done) => {
            const im = new Image();
            im.onload = im.onerror = () => done();
            im.src = s;
          }),
      ),
    );

  const label = (c: Card, i: number) =>
    c.el.setAttribute(
      'aria-label',
      c.up || c.matched ? msg('up', { n: i + 1, place: picks[c.pair].name }) : msg('down', { n: i + 1 }),
    );
  const hudText = () => {
    $('[data-mm-pairs]').textContent = msg('pairs', { n: found, total: picks.length });
    $('[data-mm-tries-left]').textContent = maxTries
      ? msg('triesOf', { n: tries, max: maxTries })
      : msg('tries', { n: tries });
  };
  const tick = () => {
    if (!playing) return;
    const ms = performance.now() - started;
    if (limit) {
      const left = limit * 1000 - ms;
      clockEl.textContent = `⏱ ${fmt(left)}`;
      clockEl.classList.toggle('is-low', left <= 10000);
      if (left <= 0) return finish('time');
    } else clockEl.textContent = `⏱ ${fmt(ms)}`;
    timer = window.setTimeout(tick, 250);
  };

  const deal = async () => {
    const count = Number(countSel.value);
    limit = Number(timeSel.value);
    maxTries = Number(triesSel.value);
    save.last = `${count}|${limit}|${maxTries}`;
    store();
    status.textContent = msg('loading');
    let places: Place[];
    try {
      places = (await load()).filter((p) => p.photos?.length);
    } catch {
      status.textContent = msg('loadFail');
      return;
    }
    const pairs = Math.min(count / 2, places.length);
    picks = shuffle([...places])
      .slice(0, pairs)
      .map((p) => ({ name: p.name, photo: p.photos[Math.floor(Math.random() * p.photos.length)] }));
    await preload(picks.map((p) => p.photo.thumb));
    cols = COLS[pairs * 2] ?? Math.ceil(Math.sqrt(pairs * 2));
    grid.style.setProperty('--cols', String(cols));
    grid.textContent = '';
    cards = shuffle([...picks.keys(), ...picks.keys()]).map((pair, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'mm__card';
      el.innerHTML = `<span class="mm__inner"><span class="mm__face mm__back" aria-hidden="true">✈</span><span class="mm__face mm__front"><img alt="" draggable="false" data-no-zoom><span class="mm__name" translate="no"></span></span></span>`;
      el.querySelector('img')!.src = picks[pair].photo.thumb;
      el.querySelector('.mm__name')!.textContent = picks[pair].name;
      const c: Card = { el, pair, up: false, matched: false };
      el.addEventListener('click', () => flip(c));
      el.addEventListener('keydown', (e) => move(e, i));
      el.tabIndex = i === 0 ? 0 : -1;
      grid.append(el);
      return c;
    });
    cards.forEach(label);
    open = [];
    tries = found = 0;
    setup.hidden = true;
    end.hidden = true;
    hud.hidden = false;
    status.textContent = '';
    hudText();
    playing = true;
    started = performance.now();
    clearTimeout(timer);
    tick();
    cards[0].el.focus({ preventScroll: true });
  };

  // Arrow keys move around the grid (roving focus).
  const move = (e: KeyboardEvent, i: number) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (!d) return;
    e.preventDefault();
    const rtl = getComputedStyle(grid).direction === 'rtl' && Math.abs(d) === 1;
    const j = i + (rtl ? -d : d);
    if (j < 0 || j >= cards.length) return;
    cards[i].el.tabIndex = -1;
    cards[j].el.tabIndex = 0;
    cards[j].el.focus();
  };

  const show = (c: Card, up: boolean) => {
    c.up = up;
    c.el.classList.toggle('is-up', up);
    label(c, cards.indexOf(c));
  };

  const flip = (c: Card) => {
    if (!playing || c.matched || c.up) return;
    // A third card while two wrong ones are showing: turn those back at once.
    if (open.length === 2) {
      clearTimeout(flipBack);
      open.forEach((o) => {
        o.el.classList.remove('is-wrong');
        show(o, false);
      });
      open = [];
    }
    show(c, true);
    open.push(c);
    status.textContent = msg('flip', { place: picks[c.pair].name });
    if (open.length < 2) return;
    tries++;
    const [a, b] = open;
    if (a.pair === b.pair) {
      a.matched = b.matched = true;
      a.el.classList.add('is-matched');
      b.el.classList.add('is-matched');
      found++;
      open = [];
      status.textContent = msg('match', { place: picks[a.pair].name });
      hudText();
      if (found === picks.length) return finish('win');
    } else {
      a.el.classList.add('is-wrong');
      b.el.classList.add('is-wrong');
      status.textContent = msg('miss', { a: picks[a.pair].name, b: picks[b.pair].name });
      hudText();
      flipBack = window.setTimeout(
        () => {
          open.forEach((o) => {
            o.el.classList.remove('is-wrong');
            show(o, false);
          });
          open = [];
        },
        reduced() ? 1100 : 900,
      );
    }
    if (maxTries && tries >= maxTries && found < picks.length) finish('tries');
  };

  const finish = (how: 'win' | 'time' | 'tries') => {
    playing = false;
    clearTimeout(timer);
    clearTimeout(flipBack);
    const ms = performance.now() - started;
    const key = save.last!;
    let bestLine = '';
    if (how === 'win') {
      save.wins++;
      const prev = save.best[key];
      if (!prev || tries < prev.tries || (tries === prev.tries && ms < prev.ms)) {
        save.best[key] = { tries, ms: Math.round(ms) };
        bestLine = msg('newBest');
      } else bestLine = msg('best', { tries: prev.tries, time: fmt(prev.ms) });
      store();
    }
    // Show every card, so a lost game still shows where the pairs were.
    cards.forEach((c) => !c.matched && show(c, true));
    $('[data-mm-result]').textContent = msg(how === 'win' ? 'win' : how === 'time' ? 'timeUp' : 'outOfTries');
    $('[data-mm-stats]').textContent =
      how === 'win'
        ? msg('stats', { pairs: picks.length, tries, time: fmt(ms) })
        : msg('lost', { n: found, total: picks.length });
    $('[data-mm-best]').textContent = bestLine;
    const matched = cards
      .filter((c, i, all) => c.matched && all.findIndex((x) => x.pair === c.pair) === i)
      .map((c) => picks[c.pair]);
    $('[data-mm-matched-h]').textContent = matched.length ? msg('matched') : '';
    const list = $('[data-mm-matched]');
    list.textContent = '';
    for (const p of matched) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = p.photo.full ?? p.photo.thumb;
      const img = document.createElement('img');
      img.src = p.photo.thumb;
      img.alt = p.name;
      img.loading = 'lazy';
      if (p.photo.date) img.dataset.date = p.photo.date;
      const name = document.createElement('span');
      name.textContent = p.name;
      name.translate = false;
      a.append(img, name);
      li.append(a);
      list.append(li);
    }
    status.textContent = `${$('[data-mm-result]').textContent} ${$('[data-mm-stats]').textContent}`;
    window.setTimeout(
      () => {
        end.hidden = false;
        hud.hidden = true;
        $<HTMLButtonElement>('[data-mm-again]').focus({ preventScroll: true });
      },
      how === 'win' ? 700 : 1500,
    );
  };

  const stop = () => {
    playing = false;
    clearTimeout(timer);
    clearTimeout(flipBack);
    grid.textContent = '';
    hud.hidden = true;
    end.hidden = true;
    setup.hidden = false;
    status.textContent = '';
  };

  setup.addEventListener('submit', (e) => {
    e.preventDefault();
    deal();
  });
  $('[data-mm-again]').addEventListener('click', deal);
  $('[data-mm-settings]').addEventListener('click', () => {
    stop();
    countSel.focus();
  });
  $('[data-mm-quit]').addEventListener('click', stop);
  // The clock stops while the game is out of sight (another tab, a closed panel): it picks up where it left off.
  document.addEventListener('visibilitychange', () => {
    if (!playing) return;
    if (document.hidden) {
      clearTimeout(timer);
      root.dataset.pausedAt = String(performance.now());
    } else if (root.dataset.pausedAt) {
      started += performance.now() - Number(root.dataset.pausedAt);
      delete root.dataset.pausedAt;
      tick();
    }
  });
}
