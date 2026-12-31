// TempleKeeper's game (TempleKeeper.astro). Loaded with import() the first time the game is on screen.
//
// How a morning is picked: every day D in the data is sorted by its kind of exercise (the biggest of the day's exercise
// columns, at least 10 minutes; otherwise a rest day) and by the bedtime that evening (the next day's bedH: a night
// belongs to the day you wake up). The morning shown is day D+1, drawn at random from the real days that match the plan.
// Its Temple score is how it ranks among all of Deo's mornings: HRV and sleep score and time asleep higher is better,
// resting heart rate lower is better, averaged.
import { render, GW, GH, DEFAULT_COLORS, type Pose } from '../pixel-deo/sprite';

type Cols = Record<string, (number | null)[]> & { dates: string[] };
type Kind = 'rest' | 'walk' | 'bike' | 'cardio' | 'run' | 'other';
type Bed = 'early' | 'mid' | 'late';
type Morning = {
  i: number;
  kind: Kind;
  bed: Bed;
  rhr: number;
  hrv: number;
  sleepScore: number;
  sleepMin: number;
  score: number;
  p: Record<string, number>;
};

const KIND_COLS: [Kind, string[]][] = [
  ['walk', ['exWalk']],
  ['bike', ['exBike']],
  ['cardio', ['exCardio']],
  ['run', ['exRun']],
  ['other', ['exOther', 'exStrength']],
];
const CARDS: { id: string; w: number; off: string[] }[] = [
  { id: 'normal', w: 4, off: [] },
  { id: 'rain', w: 1, off: ['bike', 'run'] },
  { id: 'deadline', w: 1, off: ['early', 'mid'] },
  { id: 'friends', w: 1, off: ['early'] },
  { id: 'lazy', w: 1, off: ['bike', 'cardio', 'run', 'other'] },
  { id: 'gym', w: 1, off: ['cardio'] },
  { id: 'early', w: 1, off: ['late'] },
];
const MIN_POOL = 3;
const loads = new Map<string, Promise<Cols>>();

const POSES: Record<string, Pose> = {
  stretch: {
    r: { elbow: [7, -6], hand: [5, -15] },
    l: { elbow: [-7, -6], hand: [-5, -15] },
    hip: 0,
    lean: 0,
    legs: 2,
    grin: true,
  },
  wave: { r: { elbow: [8, -1], hand: [11, -9] }, l: { hand: [-5, 10] }, hip: 0, lean: 0, legs: 2 },
  stand: { r: { hand: [5, 10] }, l: { hand: [-5, 10] }, hip: 0, lean: 0, legs: 2 },
  wrecked: {
    r: { elbow: [6, 4], hand: [2, -4], front: true },
    l: { hand: [-4, 11] },
    hip: 1,
    lean: 2,
    legs: 2,
    bob: 2,
    look: -1,
  },
};
const sprites = new Map<string, (string | null)[][]>();
const sprite = (name: string) => {
  if (!sprites.has(name)) sprites.set(name, render(POSES[name], DEFAULT_COLORS));
  return sprites.get(name)!;
};

export function setUp(root: HTMLElement) {
  if (root.dataset.tkReady) return;
  root.dataset.tkReady = '1';
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const words: Record<string, string> = {};
  for (const s of root.querySelectorAll<HTMLElement>('.tk__strings > [data-k]'))
    words[s.dataset.k!] = s.textContent ?? '';
  const msg = (k: string, v: Record<string, string | number> = {}) =>
    (words[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => String(v[x] ?? ''));
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang = document.documentElement.lang || 'en';
  const scene = $<HTMLCanvasElement>('[data-tk-scene]');
  const sc = scene.getContext('2d')!;
  const ecg = $<HTMLCanvasElement>('[data-tk-ecg]');
  const ec = ecg.getContext('2d')!;
  const panels = {
    intro: $('[data-tk-intro]'),
    plan: $<HTMLFormElement>('[data-tk-plan]'),
    morning: $('[data-tk-morning]'),
    end: $('[data-tk-end]'),
  };
  const status = $('[data-tk-status]');
  const saveKey = root.dataset.saveKey ?? '';

  let save = { best: 0, weeks: 0 };
  try {
    const raw = saveKey ? JSON.parse(localStorage.getItem(saveKey) ?? 'null') : null;
    if (raw) save = { best: Number(raw.best) || 0, weeks: Number(raw.weeks) || 0 };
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
  const showBest = (el: HTMLElement) => (el.textContent = save.best ? msg('best', { n: save.best }) : '');
  showBest($('[data-tk-intro-best]'));
  for (const el of root.querySelectorAll<HTMLElement>('[data-tk-l]')) el.textContent = msg(el.dataset.tkL!);

  // ---------------------------------------------------------------- the data
  let mornings: Morning[] = [];
  const load = () => {
    const url = root.dataset.src!;
    if (!loads.has(url))
      loads.set(
        url,
        fetch(url)
          .then((r) => {
            if (!r.ok) throw new Error(String(r.status));
            return r.json() as Promise<Cols>;
          })
          .catch((e) => {
            loads.delete(url);
            throw e;
          }),
      );
    return loads.get(url)!;
  };
  const prepare = (c: Cols) => {
    const n = c.dates.length;
    const day = (s: string) => Date.parse(`${s}T12:00:00Z`) / 864e5;
    const raw: Omit<Morning, 'score' | 'p'>[] = [];
    for (let i = 0; i < n - 1; i++) {
      const j = i + 1;
      if (Math.round(day(c.dates[j]) - day(c.dates[i])) !== 1) continue;
      const v = (k: string, at: number) => c[k]?.[at] ?? null;
      const [rhr, hrv, ss, sm, bedH] = [v('rhr', j), v('hrv', j), v('sleepScore', j), v('sleepMin', j), v('bedH', j)];
      if (rhr == null || hrv == null || ss == null || sm == null || bedH == null) continue;
      let kind: Kind = 'rest';
      let most = 9;
      for (const [k, cols] of KIND_COLS) {
        const m = cols.reduce((s, col) => s + (Number(v(col, i)) || 0), 0);
        if (m > most) {
          most = m;
          kind = k;
        }
      }
      const bed: Bed = bedH < 23 ? 'early' : bedH < 24 ? 'mid' : 'late';
      raw.push({ i: j, kind, bed, rhr, hrv, sleepScore: ss, sleepMin: sm });
    }
    const sorted = (k: 'rhr' | 'hrv' | 'sleepScore' | 'sleepMin') => raw.map((m) => m[k]).sort((a, b) => a - b);
    const S = {
      rhr: sorted('rhr'),
      hrv: sorted('hrv'),
      sleepScore: sorted('sleepScore'),
      sleepMin: sorted('sleepMin'),
    };
    // Share of mornings this one beats (ties count half).
    const rank = (arr: number[], x: number, lowerBetter = false) => {
      let below = 0;
      let same = 0;
      for (const a of arr) {
        if (a < x) below++;
        else if (a === x) same++;
      }
      const p = (below + same / 2) / arr.length;
      return lowerBetter ? 1 - p : p;
    };
    mornings = raw.map((m) => {
      const p = {
        rhr: rank(S.rhr, m.rhr, true),
        hrv: rank(S.hrv, m.hrv),
        sleepScore: rank(S.sleepScore, m.sleepScore),
        sleepMin: rank(S.sleepMin, m.sleepMin),
      };
      return { ...m, p, score: Math.round(((p.rhr + p.hrv + p.sleepScore + p.sleepMin) / 4) * 100) };
    });
  };
  // The best and worst kind of day in all the data (combinations with at least 8 mornings).
  const insight = () => {
    const groups = new Map<string, number[]>();
    for (const m of mornings) {
      const k = `${m.kind}|${m.bed}`;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k)!.push(m.score);
    }
    const avg = [...groups]
      .filter(([, s]) => s.length >= 8)
      .map(([k, s]) => ({ k, n: Math.round(s.reduce((a, b) => a + b, 0) / s.length), count: s.length }));
    avg.sort((a, b) => b.n - a.n);
    return { best: avg[0], worst: avg[avg.length - 1] };
  };

  // ---------------------------------------------------------------- the scene
  const px = (x: number, y: number, w: number, h: number, c: string) => {
    sc.fillStyle = c;
    sc.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const drawScene = (mode: 'night' | 'morning' | 'idle', score = 50) => {
    const W = 360;
    const H = 150;
    const night = mode === 'night';
    if (mode === 'idle') score = 60; // planning the day: a fine day outside, Deo up and about
    const good = score >= 55;
    // Wall and floor.
    px(0, 0, W, H, night ? '#141a33' : good ? '#3d4a6b' : '#3a3d4a');
    px(0, 118, W, 32, night ? '#1d1a24' : '#5a4636');
    for (let x = 0; x < W; x += 24) px(x, 118, 1, 32, night ? '#15121a' : '#4a3828');
    // Window.
    const wx = 30;
    px(wx - 3, 18, 86, 62, '#6b5640');
    px(wx, 21, 80, 56, night ? '#0b1030' : good ? '#8fd3ff' : '#9aa3ad');
    if (night) {
      sc.fillStyle = '#f5f0c8';
      sc.beginPath();
      sc.arc(wx + 58, 36, 8, 0, Math.PI * 2);
      sc.fill();
      sc.fillStyle = '#0b1030';
      sc.beginPath();
      sc.arc(wx + 62, 33, 7, 0, Math.PI * 2);
      sc.fill();
      for (const [sx, sy] of [
        [10, 30],
        [24, 50],
        [40, 28],
        [70, 60],
        [16, 66],
      ])
        px(wx + sx, sy, 2, 2, '#fff');
    } else if (good) {
      sc.fillStyle = '#ffd94a';
      sc.beginPath();
      sc.arc(wx + 22, 40, 10, 0, Math.PI * 2);
      sc.fill();
    } else {
      for (const [cx, cy] of [
        [20, 38],
        [50, 46],
        [36, 58],
      ]) {
        sc.fillStyle = '#c3c8cf';
        sc.beginPath();
        sc.arc(wx + cx, cy, 9, 0, Math.PI * 2);
        sc.arc(wx + cx + 10, cy + 2, 8, 0, Math.PI * 2);
        sc.fill();
      }
      if (score < 35) for (let k = 0; k < 9; k++) px(wx + 8 + k * 8, 60 + (k % 3) * 5, 1, 4, '#6d8fb3');
    }
    px(wx + 39, 21, 2, 56, '#6b5640');
    px(wx, 48, 80, 2, '#6b5640');
    // The bed.
    const bx = 150;
    px(bx, 92, 150, 26, '#7a5230');
    px(bx, 70, 10, 48, '#5c3c22');
    px(bx + 4, 84, 30, 10, '#f1efe8');
    px(bx + 30, 86, 120, 10, night ? '#3f63a8' : '#4f73b8');
    if (night) {
      // Deo asleep: his hat on the pillow and a lump under the blanket.
      px(bx + 10, 76, 16, 8, '#2b2b2b');
      px(bx + 14, 72, 6, 4, '#e3b34a');
      px(bx + 40, 80, 70, 8, '#3f63a8');
      sc.fillStyle = '#cfd8ff';
      sc.font = 'bold 12px system-ui, sans-serif';
      sc.fillText('Z', bx + 34, 64);
      sc.font = 'bold 9px system-ui, sans-serif';
      sc.fillText('z', bx + 46, 56);
    } else {
      // Deo up and about, his mood on his face.
      const pose =
        mode === 'idle' ? 'stand' : score >= 75 ? 'stretch' : score >= 55 ? 'wave' : score >= 35 ? 'stand' : 'wrecked';
      const g = sprite(pose);
      const S = 2;
      const ox = 300 - (GW * S) / 2 + 10;
      const oy = 120 - GH * S + 4;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (g[y][x]) px(ox + x * S, oy + y * S, S, S, g[y][x]!);
      if (pose === 'wrecked') {
        // A mug of coffee in his hand.
        px(ox + 20 * S, oy + 26 * S, 5 * S, 5 * S, '#f1efe8');
        px(ox + 25 * S, oy + 27 * S, 2 * S, 3 * S, '#f1efe8');
        px(ox + 21 * S, oy + 26 * S, 3 * S, S, '#6b3d1e');
      }
    }
  };

  // ---------------------------------------------------------------- the heartbeat line
  let ecgRaf = 0;
  let ecgBpm = 60;
  const beat = (t: number) => {
    // One beat's shape over t in 0..1: a small P bump, the QRS spike, a T wave.
    const g = (c: number, w: number, a: number) => a * Math.exp(-(((t - c) / w) ** 2));
    return g(0.18, 0.035, 0.12) - g(0.3, 0.012, 0.15) + g(0.33, 0.012, 1) - g(0.36, 0.012, 0.3) + g(0.6, 0.06, 0.25);
  };
  const drawEcg = (offset: number) => {
    const W = ecg.width;
    const H = ecg.height;
    ec.fillStyle = '#06100c';
    ec.fillRect(0, 0, W, H);
    ec.strokeStyle = 'rgba(95,208,104,0.15)';
    ec.lineWidth = 1;
    for (let x = 0; x < W; x += 12) {
      ec.beginPath();
      ec.moveTo(x + 0.5, 0);
      ec.lineTo(x + 0.5, H);
      ec.stroke();
    }
    const period = (60 / ecgBpm) * 60; // pixels a beat, at 60 px a second
    ec.strokeStyle = '#5fd068';
    ec.lineWidth = 1.5;
    ec.beginPath();
    for (let x = 0; x < W; x++) {
      const t = (((x + offset) % period) + period) % period;
      const y = H * 0.68 - beat(t / period) * H * 0.55;
      if (x === 0) ec.moveTo(x, y);
      else ec.lineTo(x, y);
    }
    ec.stroke();
  };
  const startEcg = (bpm: number) => {
    ecgBpm = bpm;
    cancelAnimationFrame(ecgRaf);
    if (reduced()) return drawEcg(0);
    const t0 = performance.now();
    const loop = (now: number) => {
      if (panels.morning.hidden || !root.offsetParent) return;
      drawEcg(((now - t0) / 1000) * 60);
      ecgRaf = requestAnimationFrame(loop);
    };
    ecgRaf = requestAnimationFrame(loop);
  };

  // ---------------------------------------------------------------- the week
  let dayN = 0;
  let week: { m: Morning; card: string }[] = [];
  let card = CARDS[0];
  const used = new Set<number>();
  const show = (name: keyof typeof panels) => {
    for (const [k, el] of Object.entries(panels)) el.hidden = k !== name;
  };
  const drawCard = () => {
    const total = CARDS.reduce((s, c) => s + c.w, 0);
    let r = Math.random() * total;
    for (const c of CARDS) if ((r -= c.w) < 0) return c;
    return CARDS[0];
  };
  const inputs = (name: string) => [...panels.plan.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)];
  const planDay = () => {
    dayN++;
    card = dayN === 1 ? CARDS[0] : drawCard();
    $('[data-tk-day]').textContent = msg('day', { n: dayN });
    $('[data-tk-card]').textContent = msg(`card-${card.id}`);
    for (const group of ['kind', 'bed']) {
      const list = inputs(group);
      for (const inp of list) inp.disabled = card.off.includes(inp.value);
      if (list.find((i) => i.checked)?.disabled) list.find((i) => !i.disabled)!.checked = true;
    }
    drawScene('idle');
    show('plan');
    status.textContent = `${msg('day', { n: dayN })}. ${msg(`card-${card.id}`)}`;
    (inputs('kind').find((i) => i.checked) ?? inputs('kind')[0]).focus({ preventScroll: true });
  };
  const pick = (kind: Kind, bed: Bed) => {
    // The real mornings after a day like the plan; too few of them, and the bedtime is let go.
    const exact = mornings.filter((m) => m.kind === kind && m.bed === bed);
    let pool = exact;
    let few = -1;
    if (exact.length < MIN_POOL) {
      pool = mornings.filter((m) => m.kind === kind);
      few = exact.length;
      if (!pool.length) {
        pool = mornings;
        few = -1;
      }
    }
    const fresh = pool.filter((m) => !used.has(m.i));
    const from = fresh.length ? fresh : pool;
    const m = from[Math.floor(Math.random() * from.length)];
    used.add(m.i);
    return { m, size: pool.length, few };
  };

  const fmtMin = (min: number) => msg('hm', { h: Math.floor(min / 60), m: Math.round(min % 60) });
  const showMorning = (kind: Kind, bed: Bed) => {
    const { m, size, few } = pick(kind, bed);
    week.push({ m, card: card.id });
    const cols = loadedCols!;
    const date = new Date(`${cols.dates[m.i]}T12:00:00Z`).toLocaleDateString(lang, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
    $('[data-tk-date]').textContent = msg('real', { date });
    const val: Record<string, string> = {
      rhr: msg('bpm', { n: m.rhr }),
      hrv: msg('ms', { n: m.hrv }),
      sleepScore: String(m.sleepScore),
      sleepMin: fmtMin(m.sleepMin),
    };
    for (const k of ['rhr', 'hrv', 'sleepScore', 'sleepMin']) {
      root.querySelector<HTMLElement>(`[data-tk-v="${k}"]`)!.textContent = val[k];
      const p = Math.round(m.p[k] * 100);
      const el = root.querySelector<HTMLElement>(`[data-tk-p="${k}"]`)!;
      el.textContent = msg('better', { n: p });
      el.style.setProperty('--p-color', p >= 66 ? '#5fd068' : p >= 33 ? '#f2c14e' : '#ff7a6b');
    }
    $('[data-tk-score]').textContent = msg('score', { n: m.score });
    const mood = m.score >= 75 ? 3 : m.score >= 55 ? 2 : m.score >= 35 ? 1 : 0;
    $('[data-tk-mood]').textContent = msg(`mood-${mood}`);
    $('[data-tk-note]').textContent =
      few >= 0 ? msg('poolFew', { n: few, kind: msg(`kind-${kind}`) }) : msg('pool', { n: size });
    $('[data-tk-next]').textContent = dayN >= 7 ? msg('seeWeek') : msg('nextDay');
    drawScene('morning', m.score);
    show('morning');
    startEcg(m.rhr);
    status.textContent = `${$('[data-tk-date]').textContent}. ${msg('score', { n: m.score })}. ${$('[data-tk-mood]').textContent}`;
    $<HTMLButtonElement>('[data-tk-next]').focus({ preventScroll: true });
  };

  const endWeek = () => {
    cancelAnimationFrame(ecgRaf);
    const avg = Math.round(week.reduce((s, d) => s + d.m.score, 0) / week.length);
    const grade = avg >= 75 ? 4 : avg >= 60 ? 3 : avg >= 45 ? 2 : avg >= 30 ? 1 : 0;
    $('[data-tk-grade]').textContent = msg(`grade-${grade}`);
    $('[data-tk-week]').textContent = msg('weekScore', { n: avg });
    const chart = $('[data-tk-chart]');
    chart.textContent = '';
    week.forEach((d, i) => {
      const bar = document.createElement('div');
      bar.className = 'tk__bar';
      bar.title = `${msg('day', { n: i + 1 })}: ${d.m.score}`;
      const b = document.createElement('b');
      b.textContent = String(d.m.score);
      const fill = document.createElement('i');
      fill.style.setProperty('--v', String(Math.max(2, d.m.score)));
      fill.style.setProperty('--c', d.m.score >= 66 ? '#5fd068' : d.m.score >= 33 ? '#f2c14e' : '#ff7a6b');
      const lab = document.createElement('span');
      lab.textContent = msg('dayShort', { n: i + 1 });
      bar.append(b, fill, lab);
      chart.append(bar);
    });
    save.weeks++;
    const isBest = avg > save.best;
    if (isBest) save.best = avg;
    store();
    $('[data-tk-end-best]').textContent = isBest ? msg('newBest') : msg('best', { n: save.best });
    showBest($('[data-tk-intro-best]'));
    const ins = insight();
    const say = (key: string, g?: { k: string; n: number; count: number }) => {
      if (!g) return '';
      const [kind, bed] = g.k.split('|');
      return msg(key, { kind: msg(`kind-${kind}`), bed: msg(`bed-${bed}`), n: g.n, count: g.count });
    };
    $('[data-tk-insight]').textContent = say('insightBest', ins.best);
    $('[data-tk-insight2]').textContent = ins.worst && ins.worst !== ins.best ? say('insightWorst', ins.worst) : '';
    drawScene('morning', avg);
    show('end');
    status.textContent = `${msg(`grade-${grade}`)}. ${msg('weekScore', { n: avg })}`;
    $<HTMLButtonElement>('[data-tk-again]').focus({ preventScroll: true });
  };

  let loadedCols: Cols | null = null;
  const begin = async () => {
    status.textContent = msg('loading');
    try {
      if (!loadedCols) {
        loadedCols = await load();
        prepare(loadedCols);
      }
    } catch {
      status.textContent = msg('loadFail');
      return;
    }
    dayN = 0;
    week = [];
    used.clear();
    planDay();
  };

  let sleeping = false;
  panels.plan.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sleeping) return;
    const kind = (inputs('kind').find((i) => i.checked)?.value ?? 'rest') as Kind;
    const bed = (inputs('bed').find((i) => i.checked)?.value ?? 'mid') as Bed;
    drawScene('night');
    status.textContent = msg('sleeping');
    if (reduced()) return showMorning(kind, bed);
    sleeping = true;
    panels.plan.hidden = true;
    // A short night: the room goes dark, then morning.
    window.setTimeout(() => {
      sleeping = false;
      showMorning(kind, bed);
    }, 1300);
  });
  $('[data-tk-start]').addEventListener('click', begin);
  $('[data-tk-again]').addEventListener('click', begin);
  $('[data-tk-next]').addEventListener('click', () => (dayN >= 7 ? endWeek() : planDay()));
  drawScene('idle');
}
