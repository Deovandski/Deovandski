// StageKaraoke's game (StageKaraoke.astro). Loaded with import() the first time the game is on screen, so pages that
// show it (the Playground shows every game) don't carry its code, songs or sprite at load.

import { render, GW, GH, DEFAULT_COLORS, type Pose } from '../pixel-deo/sprite';
import { SONGS, type Song } from './songs';

const W = 400;
const H = 260;
const LANE_TOP = 10;
const LANE_BOTTOM = 86;
const NOW_X = 86;
const PPS = 72; // pixels per second on the lane
const FLOOR = 204;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

type Bar = {
  t: number;
  d: number;
  p: number;
  s: string;
  vib: boolean;
  line: number;
  idx: number;
  great: number;
  good: number;
  grade: '' | 'great' | 'good' | 'miss';
};
type Fx = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  kind: 'confetti' | 'tomato' | 'rose';
  color: string;
  tx?: number;
  ty?: number;
  t0?: number;
};

// Pixel Deo's poses, all holding the mic in his right hand by his mouth.
const MIC = { elbow: [5, 6] as [number, number], hand: [-1, -5] as [number, number], front: true };
const POSES: Record<string, Pose> = {
  sing: { r: MIC, l: { hand: [-5, 10] }, hip: 0, lean: 0, legs: 2 },
  belt: { r: MIC, l: { elbow: [-8, -4], hand: [-12, -12] }, hip: 1, lean: 0, legs: 3, grin: true },
  sway: { r: MIC, l: { hand: [-9, 6] }, hip: -1, lean: -1, legs: 2 },
  nervous: { r: MIC, l: { elbow: [-8, 1], hand: [-4, -10], front: true }, hip: 0, lean: 1, legs: 2, look: -1 },
  duck: { r: MIC, l: { elbow: [-7, -3], hand: [-1, -9], front: true }, hip: 0, lean: -2, legs: 3, bob: 2 },
};
const spriteCache = new Map<string, (string | null)[][]>();
const sprite = (name: string) => {
  if (!spriteCache.has(name)) spriteCache.set(name, render(POSES[name], DEFAULT_COLORS));
  return spriteCache.get(name)!;
};

export function setUp(root: HTMLElement) {
  if (root.dataset.skReady) return;
  root.dataset.skReady = '1';
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const words: Record<string, string> = {};
  for (const s of root.querySelectorAll<HTMLElement>('.sk__strings > [data-k]'))
    words[s.dataset.k!] = s.textContent ?? '';
  const msg = (k: string, v: Record<string, string | number> = {}) =>
    (words[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => String(v[x] ?? ''));
  const canvas = $<HTMLCanvasElement>('[data-sk-canvas]');
  const ctx = canvas.getContext('2d')!;
  const status = $('[data-sk-status]');
  const panel = $('[data-sk-panel]');
  const hud = $('[data-sk-hud]');
  const hypeEl = $('[data-sk-hype]');
  const scoreEl = $('[data-sk-score]');
  const lyrics = $('[data-sk-lyrics]');
  const lineEl = $('[data-sk-line]');
  const subEl = $('[data-sk-sub]');
  const endEl = $('[data-sk-end]');
  const stopBtn = $<HTMLButtonElement>('[data-sk-stop]');
  const soundBtn = $<HTMLButtonElement>('[data-sk-sound]');
  const saveKey = root.dataset.saveKey ?? '';

  // Saves: best score per song|difficulty|mode, and the sound setting.
  let save: { best: Record<string, number>; sound: boolean } = { best: {}, sound: true };
  try {
    const raw = saveKey ? JSON.parse(localStorage.getItem(saveKey) ?? 'null') : null;
    if (raw) save = { best: raw.best ?? {}, sound: raw.sound !== false };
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
  soundBtn.setAttribute('aria-pressed', String(save.sound));

  let songId = SONGS[0].id;
  let diff: 'casual' | 'passionate' = 'casual';
  let mode: 'slide' | 'mic' = 'slide';
  const bestKey = () => `${songId}|${diff}|${mode}`;
  const showBests = () => {
    root.querySelectorAll<HTMLElement>('[data-best]').forEach((el) => {
      const id = el.dataset.best!;
      const top = Math.max(
        0,
        ...Object.entries(save.best)
          .filter(([k]) => k.startsWith(id + '|'))
          .map(([, v]) => v),
      );
      el.textContent = top ? `★ ${top}%` : '';
    });
  };
  showBests();

  // Radio groups: songs, difficulty, mode.
  const radios = (sel: string, on: (b: HTMLButtonElement) => void) => {
    const bs = Array.from(root.querySelectorAll<HTMLButtonElement>(sel));
    bs.forEach((b, i) => {
      const pick = () => {
        bs.forEach((x) => {
          x.setAttribute('aria-checked', String(x === b));
          x.tabIndex = x === b ? 0 : -1;
        });
        on(b);
      };
      b.addEventListener('click', pick);
      b.addEventListener('keydown', (e) => {
        const d =
          e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const next = bs[(i + d + bs.length) % bs.length];
        next.focus();
        next.click();
      });
    });
  };
  radios('[data-song]', (b) => (songId = b.dataset.song!));
  radios('[data-diff]', (b) => (diff = b.dataset.diff as typeof diff));
  radios('[data-mode]', (b) => (mode = b.dataset.mode as typeof mode));
  soundBtn.addEventListener('click', () => {
    save.sound = !save.sound;
    soundBtn.setAttribute('aria-pressed', String(save.sound));
    if (master) master.gain.value = save.sound ? 0.9 : 0;
    store();
  });

  // ------------------------------------------------------------------ the crowd (seeded, so it's the same every time)
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const crowd = Array.from({ length: 3 }, (_, row) =>
    Array.from({ length: 13 + row }, (_, i) => ({
      x: 14 + i * (372 / (12 + row)) + (row % 2 ? 8 : 0) + rnd() * 6,
      y: 222 + row * 14,
      r: 7 + row,
      hair: ['#2b1d16', '#4a2f1d', '#111', '#7a5a3a', '#9a3b2b', '#c9a35a'][Math.floor(rnd() * 6)],
      k: rnd(),
      leave: rnd(),
    })),
  ).flat();

  // ------------------------------------------------------------------ game state
  let bars: Bar[] = [];
  let song: Song = SONGS[0];
  let spb = 0.5;
  let intro = 0;
  let length = 0;
  let lo = 60;
  let hi = 72;
  let playing = false;
  let start = 0; // audio time the song started
  let now = 0;
  let marker = 66;
  let target = 66; // where the pointer or keys want the marker
  let heldDir = 0;
  let micPitch: number | null = null;
  let hype = 50;
  let shown = 50;
  let peak = 50;
  let points = 0;
  let maxPoints = 0;
  let hits = 0;
  let mood = -1;
  let fx: Fx[] = [];
  let splats: { x: number; y: number; r: number }[] = [];
  let pops: { text: string; x: number; y: number; life: number; color: string }[] = [];
  let trail: number[] = [];
  let frame = 0;
  let lastT = 0;
  let lastLine = -1;
  let tomatoTimer = 0;

  // ------------------------------------------------------------------ audio
  let ac: AudioContext | null = null;
  let master: GainNode | null = null;
  let voice: OscillatorNode | null = null;
  let voiceGain: GainNode | null = null;
  let noise: AudioBuffer | null = null;
  let nodes: AudioScheduledSourceNode[] = [];
  let micStream: MediaStream | null = null;
  let analyser: AnalyserNode | null = null;
  let micBuf: Float32Array | null = null;

  const ensureAudio = () => {
    if (!ac) {
      const AC =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ac = new AC();
      master = ac.createGain();
      master.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    master!.gain.value = save.sound ? 0.9 : 0;
    return ac;
  };
  const tone = (type: OscillatorType, freq: number, t: number, dur: number, vol: number) => {
    const a = ac!;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.setValueAtTime(vol, t + Math.max(0.01, dur - 0.04));
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(master!);
    o.start(t);
    o.stop(t + dur + 0.02);
    nodes.push(o);
  };
  const burst = (t: number, dur: number, vol: number, freq: number, q = 0.8) => {
    const a = ac!;
    const s = a.createBufferSource();
    s.buffer = noise;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    const g = a.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(master!);
    s.start(t);
    s.stop(t + dur);
    nodes.push(s);
  };
  const sfx = (kind: 'clap' | 'cheer' | 'boo' | 'cricket' | 'splat') => {
    if (!ac || !save.sound) return;
    const t = ac.currentTime;
    if (kind === 'clap')
      for (let i = 0; i < 6; i++) burst(t + i * 0.05 + Math.random() * 0.03, 0.06, 0.12, 1500 + Math.random() * 1500);
    if (kind === 'cheer') {
      burst(t, 0.9, 0.18, 900, 0.5);
      for (let i = 0; i < 12; i++) burst(t + i * 0.06, 0.05, 0.1, 2000);
    }
    if (kind === 'boo') {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(150, t);
      o.frequency.linearRampToValueAtTime(110, t + 0.7);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.1);
      g.gain.linearRampToValueAtTime(0, t + 0.75);
      o.connect(g).connect(master!);
      o.start(t);
      o.stop(t + 0.8);
    }
    if (kind === 'cricket') for (let i = 0; i < 3; i++) tone('sine', 4200, t + i * 0.09, 0.04, 0.03);
    if (kind === 'splat') burst(t, 0.15, 0.25, 300, 0.6);
  };

  // The backing band: bass on the beats, an 8-bit arpeggio, and on Casual a quiet guide melody.
  const scheduleBand = (t0: number) => {
    const chords = song.chords;
    const kinds = { M: [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10] } as const;
    // Count-in: the first chord, ticks on each beat.
    for (let b = 0; b < song.beatsPerBar * 2; b++) {
      const t = t0 + b * spb;
      tone('square', b % song.beatsPerBar ? 1200 : 1600, t, 0.04, 0.05);
    }
    let at = t0 + intro;
    for (const [root, kind, beats] of chords) {
      if (root) {
        for (let b = 0; b < beats; b += 1) {
          const t = at + b * spb;
          const n = b % 2 ? root + 7 : root;
          tone('triangle', hz(n - 12), t, spb * 0.9, 0.22);
          const tones = kinds[kind];
          for (let e = 0; e < 2; e++)
            tone('square', hz(root + 12 + tones[(b * 2 + e) % tones.length]), t + e * spb * 0.5, spb * 0.4, 0.035);
          burst(t, 0.03, b % 2 ? 0.05 : 0.08, b % 2 ? 6000 : 120, b % 2 ? 1 : 0.6);
        }
      }
      at += beats * spb;
    }
    if (diff === 'casual') for (const bar of bars) tone('square', hz(bar.p + 12), t0 + bar.t, bar.d * 0.95, 0.025);
  };

  // ------------------------------------------------------------------ microphone pitch (on the device)
  const startMic = async () => {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
      });
      const src = ac!.createMediaStreamSource(micStream);
      analyser = ac!.createAnalyser();
      analyser.fftSize = 2048;
      micBuf = new Float32Array(analyser.fftSize);
      src.connect(analyser); // not to the speakers
      return true;
    } catch {
      return false;
    }
  };
  const stopMic = () => {
    micStream?.getTracks().forEach((t) => t.stop());
    micStream = null;
    analyser = null;
  };
  const detect = (): number | null => {
    if (!analyser || !micBuf || !ac) return null;
    analyser.getFloatTimeDomainData(micBuf as Float32Array<ArrayBuffer>);
    const b = micBuf;
    let rms = 0;
    for (let i = 0; i < b.length; i++) rms += b[i] * b[i];
    rms = Math.sqrt(rms / b.length);
    if (rms < 0.015) return null;
    const sr = ac.sampleRate;
    const minLag = Math.floor(sr / 1000);
    const maxLag = Math.floor(sr / 80);
    let best = -1;
    let bestLag = 0;
    const n = b.length - maxLag;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let sum = 0;
      let e1 = 0;
      let e2 = 0;
      for (let i = 0; i < n; i++) {
        sum += b[i] * b[i + lag];
        e1 += b[i] * b[i];
        e2 += b[i + lag] * b[i + lag];
      }
      const c = sum / Math.sqrt(e1 * e2 || 1);
      if (c > best) {
        best = c;
        bestLag = lag;
      }
    }
    if (best < 0.85) return null;
    return 69 + 12 * Math.log2(sr / bestLag / 440);
  };

  // ------------------------------------------------------------------ drawing
  const yOf = (p: number) => LANE_BOTTOM - ((p - lo) / (hi - lo)) * (LANE_BOTTOM - LANE_TOP);
  const px = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const tier = () => (shown >= 85 ? 4 : shown >= 65 ? 3 : shown >= 40 ? 2 : shown >= 20 ? 1 : 0);

  const drawStage = (t: number) => {
    const tr = tier();
    const sway = reduced() ? 0 : Math.sin(t * 2);
    // Back wall and curtains.
    px(0, 0, W, H, '#1a0d14');
    for (let x = 0; x < W; x += 8) px(x, 0, 4, FLOOR, '#24111b');
    const open = playing || endEl.hidden === false ? 1 : 0.15;
    const cw = 40 + (1 - open) * 150;
    for (const side of [0, 1]) {
      const x0 = side ? W - cw : 0;
      px(x0, 0, cw, FLOOR, '#7d1426');
      for (let x = 0; x < cw; x += 6) px(x0 + x, 0, 2, FLOOR, '#5e0f1d');
    }
    px(0, 0, W, 8, '#5e0f1d');
    for (let x = 0; x < W; x += 12) px(x, 8, 12, 4, x % 24 ? '#7d1426' : '#9a1c30');
    // Floor and footlights.
    px(0, FLOOR, W, H - FLOOR, '#3a2316');
    for (let x = 0; x < W; x += 20) px(x, FLOOR, 1, H - FLOOR, '#2c1a10');
    const lit = Math.round((shown / 100) * 12);
    for (let i = 0; i < 12; i++) px(18 + i * 32, FLOOR + 2, 10, 3, i < lit ? '#ffe9a0' : '#5a4a30');
    // Spotlights.
    const beams = tr >= 4 ? 3 : tr >= 3 ? 2 : tr >= 2 ? 1 : 0;
    ctx.globalAlpha = 0.16 + (tr >= 4 ? 0.08 : 0);
    ctx.fillStyle = '#fff6c8';
    const from = [
      [200, 0],
      [40, 0],
      [360, 0],
    ];
    for (let i = 0; i < beams; i++) {
      const [sx, sy] = from[i];
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy);
      ctx.lineTo(sx + 6, sy);
      ctx.lineTo(220 + sway * 4, FLOOR + 6);
      ctx.lineTo(180 + sway * 4, FLOOR + 6);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Pixel Deo with the mic.
    const pose = !playing
      ? 'sing'
      : tr >= 4
        ? 'belt'
        : tr >= 3
          ? Math.floor(t * (1 / spb)) % 2
            ? 'sway'
            : 'sing'
          : tr >= 2
            ? 'sing'
            : tr >= 1
              ? 'nervous'
              : 'duck';
    const g = sprite(pose);
    const S = 2;
    const ox = 200 - (GW * S) / 2;
    const oy = FLOOR - GH * S + 4;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (g[y][x]) px(ox + x * S, oy + y * S, S, S, g[y][x]!);
    // The mic: a grey ball by his mouth, a black handle down to his hand.
    const bob = POSES[pose].bob ?? 0;
    px(ox + 22 * S, oy + (18 + bob) * S, 3 * S, 3 * S, '#9aa1ad');
    px(ox + 22 * S, oy + (18 + bob) * S, S, S, '#d8dde6');
    px(ox + 24 * S, oy + (21 + bob) * S, S, 2 * S, '#1b1b1b');
    if (pose === 'nervous') px(ox + 29 * S, oy + 9 * S, S, 2 * S, '#7cc7ff'); // a sweat drop
    // Tomato splats stick around.
    for (const s of splats) {
      ctx.fillStyle = '#c0261b';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      px(s.x - 1, s.y - 1, 2, 2, '#e8564a');
    }
    // Dim the house as the hype drops.
    const dim = Math.max(0, (50 - shown) / 50) * 0.45;
    if (dim) {
      ctx.fillStyle = `rgba(0,0,0,${dim})`;
      ctx.fillRect(0, 0, W, FLOOR);
    }
    // The crowd, from behind.
    const beat = Math.floor((t - intro) / spb);
    crowd.forEach((c, i) => {
      if (playing && shown < 35 && c.leave < ((35 - shown) / 35) * 0.5) return; // left the theater
      const bounce = tr >= 3 && !reduced() ? ((beat + i) % 2 ? -1 : 0) : 0;
      const y = c.y + bounce;
      if (playing && tr >= 3) {
        // Arms up: clapping, phone lights or lighters on a big night.
        const up = (beat + i) % 2 ? 4 : 0;
        px(c.x - c.r - 1, y - 6 - up, 2, 8, '#120a10');
        px(c.x + c.r - 1, y - 6 - up, 2, 8, '#120a10');
        if (tr >= 4) {
          const sw = reduced() ? 0 : Math.sin(t * 2 + i) * 3;
          if (c.k > 0.5) px(c.x + c.r - 2 + sw, y - 14 - up, 3, 4, '#e8f4ff');
          else {
            px(c.x + c.r - 1 + sw, y - 12 - up, 2, 3, '#555');
            px(c.x + c.r - 1 + sw, y - 15 - up, 2, 3, Math.random() > 0.5 ? '#ffb347' : '#ffd36e');
          }
        }
      }
      if (playing && tr === 0) {
        if (c.k < 0.25) {
          // A rude gesture from the cheap seats.
          px(c.x + c.r - 1, y - 9, 2, 8, '#120a10');
          px(c.x + c.r - 2, y - 12, 4, 3, '#e0b08a');
          px(c.x + c.r - 1, y - 16, 1, 4, '#e0b08a');
        } else if (c.k < 0.45) {
          // Thumbs down.
          px(c.x - c.r, y - 8, 2, 7, '#120a10');
          px(c.x - c.r - 1, y - 11, 4, 3, '#e0b08a');
          px(c.x - c.r, y - 8, 1, 3, '#e0b08a');
        }
      }
      ctx.fillStyle = c.hair;
      ctx.beginPath();
      ctx.arc(c.x, y, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0d070c';
      ctx.fillRect(c.x - c.r - 2, y + c.r - 2, c.r * 2 + 4, 10);
    });
    // Flying things: confetti, roses, tomatoes.
    for (const f of fx) {
      if (f.kind === 'tomato') {
        ctx.fillStyle = '#d0312a';
        ctx.beginPath();
        ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
        ctx.fill();
        px(f.x - 1, f.y - 4, 2, 2, '#2f7d3a');
      } else px(f.x, f.y, f.kind === 'rose' ? 3 : 2, f.kind === 'rose' ? 3 : 2, f.color);
    }
  };

  const drawPops = () => {
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const p of pops) {
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = '#000';
      ctx.fillText(p.text, p.x + 1, p.y + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  };

  const drawLane = (t: number) => {
    // The lane: a dark band across the top with faint pitch lines.
    ctx.fillStyle = 'rgba(8,4,12,0.72)';
    ctx.fillRect(0, LANE_TOP - 6, W, LANE_BOTTOM - LANE_TOP + 12);
    for (let p = Math.ceil(lo); p <= hi; p++)
      px(0, yOf(p), W, 1, p % 12 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)');
    px(NOW_X, LANE_TOP - 6, 1, LANE_BOTTOM - LANE_TOP + 12, 'rgba(242,193,78,0.7)');
    for (const b of bars) {
      const x = NOW_X + (b.t - t) * PPS;
      const w = b.d * PPS - 2;
      if (x > W || x + w < 0) continue;
      const active = t >= b.t && t < b.t + b.d;
      const col =
        b.grade === 'great'
          ? '#5fd068'
          : b.grade === 'good'
            ? '#f2c14e'
            : b.grade === 'miss'
              ? '#a8433a'
              : active
                ? '#fff2c4'
                : '#d9a441';
      if (b.vib && diff === 'passionate') {
        for (let i = 0; i < w; i += 2) {
          const yy = yOf(b.p + 0.5 * Math.sin((b.t + i / PPS) * Math.PI * 2 * 5)) - 3;
          px(x + i, yy, 2, 6, col);
        }
      } else {
        px(x, yOf(b.p) - 3, w, 6, col);
        px(x, yOf(b.p) - 3, w, 1, 'rgba(255,255,255,0.35)');
      }
    }
    // Your trail and marker.
    ctx.strokeStyle = 'rgba(124,199,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    trail.forEach((p, i) => {
      const x = NOW_X - (trail.length - i) * 1.2;
      if (i === 0) ctx.moveTo(x, yOf(p));
      else ctx.lineTo(x, yOf(p));
    });
    ctx.stroke();
    const mp = mode === 'mic' ? micPitch : marker;
    if (mp !== null && playing) {
      ctx.fillStyle = '#7cc7ff';
      ctx.beginPath();
      ctx.arc(NOW_X, yOf(Math.max(lo, Math.min(hi, mp))), 4, 0, Math.PI * 2);
      ctx.fill();
      px(NOW_X - 1, yOf(Math.max(lo, Math.min(hi, mp))) - 1, 2, 2, '#fff');
    }
    // Count-in.
    if (t < intro) {
      const left = Math.ceil((intro - t) / spb);
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f2c14e';
      ctx.fillText(
        left > song.beatsPerBar ? msg('ready') : left > 0 ? String(left) : msg('go'),
        W / 2 + 40,
        LANE_TOP + 44,
      );
    }
  };

  const drawIdle = () => {
    drawStage(0);
  };

  // ------------------------------------------------------------------ lyrics
  const showLine = (i: number, t: number) => {
    const lineBars = bars.filter((b) => b.line === i);
    if (i !== lastLine) {
      lastLine = i;
      lineEl.textContent = '';
      lineEl.lang = song.lang || '';
      lineEl.dir = song.lang ? 'ltr' : 'auto';
      lineEl.setAttribute('translate', 'no');
      if (song.lang) {
        for (const b of lineBars) {
          const s = document.createElement('span');
          s.textContent = b.s;
          s.dataset.idx = String(b.idx);
          lineEl.append(s);
        }
      } else lineEl.textContent = song.id === 'humming' ? lineBars.map((b) => b.s).join('') : '♪ ♪ ♪';
      const sub = msg(`sub-${song.id}-${i}`);
      subEl.textContent = sub.trim() === lineEl.textContent?.trim() ? '' : sub;
    }
    lineEl.querySelectorAll<HTMLElement>('span').forEach((s) => {
      const b = bars[Number(s.dataset.idx)];
      s.classList.toggle('is-sung', t >= b.t + b.d);
      s.classList.toggle('is-now', t >= b.t && t < b.t + b.d);
    });
  };

  // ------------------------------------------------------------------ one frame
  const setHype = (v: number) => {
    hype = Math.max(0, Math.min(100, v));
    peak = Math.max(peak, hype);
  };
  const pop = (text: string, color: string, x = 200 + (Math.random() - 0.5) * 300, y = 200) =>
    pops.push({ text, x, y, life: 1, color });
  const judge = (b: Bar) => {
    const g = b.great / b.d;
    const ok = (b.great + b.good) / b.d;
    b.grade = g >= 0.55 ? 'great' : ok >= 0.5 ? 'good' : 'miss';
    const long = b.d * spb >= 1.2;
    maxPoints += 100 + (long ? 50 : 0);
    if (b.grade === 'great') {
      points += 100 + (long && g >= 0.7 ? 50 : 0);
      hits++;
      setHype(hype + 7);
      pop(msg('great'), '#5fd068', NOW_X + 10, LANE_BOTTOM + 14);
      if (hype > 70) {
        if (Math.random() < 0.4) pop(msg('bravo'), '#ffe9a0');
        sfx('clap');
      }
    } else if (b.grade === 'good') {
      points += 60;
      hits++;
      setHype(hype + 2);
      pop(msg('good'), '#f2c14e', NOW_X + 10, LANE_BOTTOM + 14);
    } else {
      setHype(hype - 10);
      pop(msg('miss'), '#ff7a6b', NOW_X + 10, LANE_BOTTOM + 14);
      if (hype < 35 && Math.random() < 0.5) {
        pop(msg('boo'), '#ff7a6b');
        sfx('boo');
      } else if (hype < 45 && Math.random() < 0.3) sfx('cricket');
    }
  };

  const tick = (ts: number) => {
    if (!playing) return;
    if (!root.offsetParent) {
      stop(true);
      return;
    }
    const dt = Math.min(0.05, lastT ? (ts - lastT) / 1000 : 0.016);
    lastT = ts;
    now = ac!.currentTime - start;
    // Steering.
    if (mode === 'slide') {
      if (heldDir) target = Math.max(lo, Math.min(hi, target + heldDir * 10 * dt));
      marker += (target - marker) * Math.min(1, dt * 18);
    } else {
      const raw = detect();
      const bar = bars.find((b) => now >= b.t && now < b.t + b.d) ?? bars.find((b) => b.t > now);
      if (raw !== null && bar)
        micPitch = raw + 12 * Math.round((bar.p - raw) / 12); // sing in any octave
      else micPitch = raw === null ? null : micPitch;
    }
    const mp = mode === 'mic' ? micPitch : marker;
    if (mp !== null) {
      trail.push(Math.max(lo, Math.min(hi, mp)));
      if (trail.length > 60) trail.shift();
    }
    // Score the bar under the line.
    const tol = diff === 'casual' ? [0.7, 1.5] : [0.4, 0.9];
    for (const b of bars) {
      if (b.grade) continue;
      if (now >= b.t && now < b.t + b.d) {
        const want = b.p + (b.vib && diff === 'passionate' ? 0.5 * Math.sin(now * Math.PI * 2 * 5) : 0);
        const off = mp === null ? 99 : Math.abs(mp - want);
        if (off <= tol[0]) b.great += dt;
        else if (off <= tol[1]) b.good += dt;
      } else if (now >= b.t + b.d) judge(b);
    }
    // Your 8-bit voice follows the marker while a bar is up (slide mode).
    if (voice && voiceGain && ac) {
      const active = bars.some((b) => now >= b.t && now < b.t + b.d);
      voice.frequency.setTargetAtTime(hz(marker), ac.currentTime, 0.02);
      voiceGain.gain.setTargetAtTime(active ? 0.07 : 0, ac.currentTime, 0.03);
    }
    // Lyrics.
    const cur = bars.find((b) => now < b.t + b.d);
    if (cur) showLine(cur.line, now);
    // Hype follows slowly; the show reacts.
    shown += (hype - shown) * Math.min(1, dt * 3);
    hypeEl.style.setProperty('--h', `${shown}%`);
    hypeEl.setAttribute('aria-valuenow', String(Math.round(hype)));
    scoreEl.textContent = `${maxPoints ? Math.round((points / maxPoints) * 100) : 0}%`;
    const tr = tier();
    if (tr !== mood) {
      if (mood !== -1) {
        status.textContent = msg(`mood-${tr}`);
        if (tr === 4) sfx('cheer');
      }
      mood = tr;
    }
    if (mode === 'mic' && micPitch === null && bars.some((b) => now >= b.t && now < b.t + b.d) && frame % 90 === 0)
      status.textContent = msg('micQuiet');
    // Effects.
    if (!reduced() && tr >= 4 && Math.random() < 0.5)
      fx.push({
        x: Math.random() * W,
        y: -4,
        vx: (Math.random() - 0.5) * 20,
        vy: 30 + Math.random() * 30,
        life: 6,
        kind: 'confetti',
        color: ['#f2c14e', '#ff6fa8', '#7cc7ff', '#5fd068', '#fff'][Math.floor(Math.random() * 5)],
      });
    if (tr === 0 && now > intro) {
      tomatoTimer -= dt;
      if (tomatoTimer <= 0) {
        tomatoTimer = 0.5 + Math.random() * 0.6;
        const c = crowd[Math.floor(Math.random() * crowd.length)];
        const tx = 170 + Math.random() * 60;
        const ty = 110 + Math.random() * 90;
        if (reduced()) {
          splats.push({ x: tx, y: ty, r: 3 + Math.random() * 3 });
          sfx('splat');
        } else fx.push({ x: c.x, y: c.y - 10, vx: 0, vy: 0, life: 0.8, kind: 'tomato', color: '', tx, ty, t0: 0.8 });
      }
    }
    fx = fx.filter((f) => {
      f.life -= dt;
      if (f.kind === 'tomato') {
        const k = 1 - f.life / f.t0!;
        const sx = f.x;
        f.x = sx + (f.tx! - sx) * Math.min(1, dt / Math.max(0.01, f.life + dt));
        f.y = f.y + (f.ty! - f.y) * Math.min(1, dt / Math.max(0.01, f.life + dt)) - (1 - 2 * k) * 120 * dt;
        if (f.life <= 0) {
          if (splats.length < 40) splats.push({ x: f.tx!, y: f.ty!, r: 3 + Math.random() * 3 });
          sfx('splat');
          return false;
        }
        return true;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      return f.life > 0 && f.y < H;
    });
    pops = pops.filter((p) => {
      p.life -= dt;
      p.y -= 14 * dt;
      return p.life > 0;
    });
    drawStage(now);
    drawLane(now);
    drawPops();
    frame++;
    if (now >= length) {
      finish();
      return;
    }
    requestAnimationFrame(tick);
  };

  // ------------------------------------------------------------------ start, stop, finish
  const build = () => {
    song = SONGS.find((s) => s.id === songId)!;
    spb = 60 / song.bpm;
    intro = song.beatsPerBar * 2 * spb;
    bars = [];
    let t = intro;
    song.lines.forEach((l, li) => {
      for (const [p, beats, s, vib] of l.notes) {
        if (p)
          bars.push({
            t,
            d: beats * spb,
            p,
            s: s ?? '',
            vib: !!vib,
            line: li,
            idx: bars.length,
            great: 0,
            good: 0,
            grade: '',
          });
        t += beats * spb;
      }
      t += (l.rest ?? 0) * spb;
    });
    length = t + 1.2;
    const ps = bars.map((b) => b.p);
    lo = Math.min(...ps) - 2;
    hi = Math.max(...ps) + 2;
    marker = target = (lo + hi) / 2;
  };

  const begin = async () => {
    const a = ensureAudio();
    await a.resume();
    build();
    if (mode === 'mic') {
      status.textContent = msg('micAsk');
      const ok = await startMic();
      if (!ok) {
        mode = 'slide';
        root
          .querySelectorAll<HTMLButtonElement>('[data-mode]')
          .forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === 'slide')));
        status.textContent = msg('micNo');
      } else status.textContent = '';
    } else status.textContent = '';
    hype = shown = peak = 50;
    points = maxPoints = hits = 0;
    mood = -1;
    fx = [];
    splats = [];
    pops = [];
    trail = [];
    lastLine = -1;
    micPitch = null;
    tomatoTimer = 1;
    nodes = [];
    start = a.currentTime + 0.15;
    scheduleBand(start);
    if (mode === 'slide') {
      voice = a.createOscillator();
      voice.type = 'square';
      voiceGain = a.createGain();
      voiceGain.gain.value = 0;
      voice.connect(voiceGain).connect(master!);
      voice.start();
    }
    panel.hidden = true;
    endEl.hidden = true;
    hud.hidden = false;
    lyrics.hidden = false;
    stopBtn.hidden = false;
    playing = true;
    lastT = 0;
    canvas.focus({ preventScroll: true });
    requestAnimationFrame(tick);
  };

  const silence = () => {
    for (const n of nodes) {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    }
    nodes = [];
    try {
      voice?.stop();
    } catch {
      /* already stopped */
    }
    voice = null;
    voiceGain = null;
    stopMic();
  };

  const stop = (quiet = false) => {
    playing = false;
    silence();
    hud.hidden = true;
    lyrics.hidden = true;
    stopBtn.hidden = true;
    panel.hidden = false;
    if (!quiet) status.textContent = msg('stopped');
    drawIdle();
  };

  const finish = () => {
    playing = false;
    silence();
    for (const b of bars) if (!b.grade) judge(b);
    const pct = maxPoints ? Math.round((points / maxPoints) * 100) : 0;
    const rank = pct >= 90 ? 5 : pct >= 78 ? 4 : pct >= 64 ? 3 : pct >= 50 ? 2 : pct >= 35 ? 1 : 0;
    const prev = save.best[bestKey()] ?? 0;
    const isBest = pct > prev;
    if (isBest) {
      save.best[bestKey()] = pct;
      store();
      showBests();
    }
    $('[data-sk-rank]').textContent = msg(`rank-${rank}`);
    $('[data-sk-endscore]').textContent = msg('score', { n: pct });
    $('[data-sk-endhits]').textContent = msg('hits', { n: hits, total: bars.length });
    $('[data-sk-endpeak]').textContent = msg('peak', { n: Math.round(peak) });
    $('[data-sk-endbest]').textContent = isBest ? msg('newBest') : prev ? msg('best', { n: prev }) : '';
    status.textContent = `${msg(`rank-${rank}`)} ${msg('score', { n: pct })}`;
    hud.hidden = true;
    lyrics.hidden = true;
    stopBtn.hidden = true;
    endEl.hidden = false;
    // The curtain call: roses on a great night, a last volley of tomatoes on a terrible one.
    if (rank >= 4 && !reduced())
      for (let i = 0; i < 24; i++)
        fx.push({
          x: 40 + Math.random() * 320,
          y: 200 + Math.random() * 40,
          vx: (Math.random() - 0.5) * 40,
          vy: -60 - Math.random() * 40,
          life: 1.4,
          kind: 'rose',
          color: '#e0315a',
        });
    if (rank >= 4) sfx('cheer');
    if (rank <= 1)
      for (let i = 0; i < 8; i++)
        splats.push({ x: 160 + Math.random() * 80, y: 110 + Math.random() * 90, r: 3 + Math.random() * 3 });
    let last = 0;
    const outro = (ts: number) => {
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts;
      fx = fx.filter((f) => {
        f.life -= dt;
        f.vy += 120 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        return f.life > 0;
      });
      drawStage(length);
      if (fx.length && root.offsetParent) requestAnimationFrame(outro);
    };
    requestAnimationFrame(outro);
    ($('[data-sk-again]') as HTMLButtonElement).focus({ preventScroll: true });
  };

  $('[data-sk-start]').addEventListener('click', begin);
  $('[data-sk-again]').addEventListener('click', begin);
  $('[data-sk-menu-btn]').addEventListener('click', () => {
    endEl.hidden = true;
    panel.hidden = false;
    status.textContent = '';
    splats = [];
    drawIdle();
    root.querySelector<HTMLButtonElement>('[data-song][aria-checked="true"]')?.focus();
  });
  stopBtn.addEventListener('click', () => stop());

  // Steering: drag anywhere on the canvas (up is higher), or ↑ / ↓ (W / S).
  canvas.tabIndex = 0;
  const toPitch = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const k = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    return hi - k * (hi - lo);
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (!playing || mode !== 'slide') return;
    canvas.setPointerCapture(e.pointerId);
    target = toPitch(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!playing || mode !== 'slide') return;
    if (e.pointerType === 'mouse' || e.buttons) target = toPitch(e);
  });
  root.addEventListener('keydown', (e) => {
    if (!playing || mode !== 'slide') return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') heldDir = 1;
    else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') heldDir = -1;
    else if (e.key === 'Escape') return stop();
    else return;
    e.preventDefault();
  });
  root.addEventListener('keyup', (e) => {
    if (['ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S'].includes(e.key)) heldDir = 0;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) stop(true);
  });

  // Loaded once it's on screen (StageKaraoke.astro), so draw the closed-curtain stage now.
  drawIdle();
}
