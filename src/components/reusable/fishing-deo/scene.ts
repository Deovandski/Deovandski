/**
 * fishing-deo/scene.ts: what happens in FishingDeo, worked out from the clock alone, so the same second always gives the
 * same picture (the build draws the still one with it too: still.ts). He says hello, dozes off, gets a bite, fights the
 * fish, holds it up, lets it go and casts again: LAP seconds, then the next fish (or a boot).
 *
 * Everything is in the game's own coordinates: the 240 x 440 art of Sinoi the Fisherman's Dev Mode pier, of which
 * pier.png keeps the part that can show (PIER). dots() gives single pixels; the component paints them.
 */
import { GH, GW, HAND } from '../pixel-deo/hammock.ts';

/** pier.png: four frames under each other, each this cut of the game's picture. */
export const PIER = { x: 40, y: 160, w: 188, h: 160, frames: 4, frameSeconds: 0.5 };
/** catch.png: five fish of Sanbi Bay, looking right, then five things people lost to the water, each 16 x 16. */
export const CATCH = { size: 16, fish: 5 };
const CAUGHT = [
  'sanbi',
  'sabala',
  'magatum',
  'galokamp',
  'tainhamu',
  'boot',
  'journal',
  'purse',
  'water',
  'teeth',
] as const;
/** What comes up, lap after lap: every fourth time it's junk. */
export function catchOf(lap: number): number {
  const junk = Math.floor(lap / 4);
  return lap % 4 === 3 ? CATCH.fish + (junk % (CAUGHT.length - CATCH.fish)) : (lap - junk) % CATCH.fish;
}

/** Words for a catch. `when`: only for a fish, for junk, or for that very thing; without it, for anything. */
export interface CatchLine {
  text: string;
  when?: 'fish' | 'junk' | (typeof CAUGHT)[number];
  /** Written as it is, never translated. */
  keep?: boolean;
}
/** Whether a line's `when` fits what came up. */
export const fits = (when: string | undefined, n: number): boolean =>
  !when || when === CAUGHT[n] || when === (n < CATCH.fish ? 'fish' : 'junk');
/** The part that shows: its middle, its bottom row and its usual size. The component may show a little more or less. */
export const VIEW = { mid: 132, bottom: 320, w: 144, h: 125 };
/** The hammock's top left corner: its poles stand on the pier. */
export const DEO = { x: 76, y: 250, w: GW, h: GH };

type Point = [number, number];
export type Dot = [x: number, y: number, color: string];

const PHASES = [
  ['hello', 5.5],
  ['doze', 3],
  ['nibble', 1.6],
  ['bite', 0.8],
  ['fight', 3.6],
  ['leap', 0.7],
  ['hold', 3.4],
  ['release', 0.8],
  ['cast', 0.9],
] as const;
export type Phase = (typeof PHASES)[number][0];
export const LAP = PHASES.reduce((sum, [, seconds]) => sum + seconds, 0);

const TIP: Point = [156, 252]; // the rod's tip, at rest
const TIP_UP: Point = [153, 238]; // the same, holding a fish up
const FLOAT: Point = [162, 303];
const SPLASH: Point = [184, 307]; // where he lets the fish go
const WOOD = '#8a5a2b';
const LINE = '#c0cbdc';
const INK = '#181425';
const DROPS = ['#ffffff', '#c0cbdc', '#2ce8f5'];

export interface Scene {
  phase: Phase;
  /** Which frame of pier.png. */
  water: number;
  sway: number;
  awake: boolean;
  /** Which bubble shows. */
  says: 'hello' | 'cheer' | '';
  /** The catch in the air: which one (in catch.png), its middle, and where it looks (junk never turns). */
  fish: { n: number; x: number; y: number; looks: 'right' | 'up' | 'down' } | null;
  /** Under him (the rod and the line) and over him (the float, the splashes, the "!"). */
  behind: Dot[];
  front: Dot[];
}

const mix = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const ease = (k: number) => k * k * (3 - 2 * k);

/** A line of single pixels, with no gaps and no corners. */
function thread([x0, y0]: Point, [x1, y1]: Point, color: string): Dot[] {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  return Array.from({ length: n + 1 }, (_, i) => [
    Math.round(x0 + ((x1 - x0) * i) / n),
    Math.round(y0 + ((y1 - y0) * i) / n),
    color,
  ]);
}

/** The rod, from his hand to its tip, bowed upwards by `bend` pixels. */
function rod(hand: Point, tip: Point, bend: number): Dot[] {
  const [cx, cy] = mix(hand, tip, 0.65);
  const at = (k: number): Point => {
    const a = (1 - k) ** 2,
      b = 2 * k * (1 - k),
      c = k * k;
    return [a * hand[0] + b * cx + c * tip[0], a * hand[1] + b * (cy - bend) + c * tip[1]];
  };
  const dots: Dot[] = [];
  for (let i = 0; i < 12; i++) dots.push(...thread(at(i / 12), at((i + 1) / 12), WOOD));
  return dots;
}

/** Drops flying up from a spot on the water, `k` of the way through (0 to 1). */
function splash([x, y]: Point, k: number, wide = 9): Dot[] {
  if (k < 0 || k > 1) return [];
  return Array.from({ length: 9 }, (_, i) => {
    const out = ((i - 4) / 4) * wide,
      high = 9 + ((i * 5) % 7);
    return [Math.round(x + out * k), Math.round(y - Math.sin(Math.PI * k) * high), DROPS[i % 3]];
  });
}

/** A ring on the water, opening as `k` goes from 0 to 1. */
function ring([x, y]: Point, k: number): Dot[] {
  if (k < 0 || k > 1) return [];
  const r = 2 + Math.round(k * 7);
  return [-1, 1].flatMap((side) =>
    [0, 1, 2].map((i): Dot => [Math.round(x) + side * (r + i), Math.round(y), k < 0.6 ? '#ffffff' : '#8b9bb4']),
  );
}

/** The red and white float, sitting `sunk` pixels lower than at rest (4 is under water). */
function float([x, y]: Point, sunk = 0): Dot[] {
  const rows = ['.i.', 'iri', 'rrr', 'wwr', '.w.'];
  const colors: Record<string, string> = { i: INK, r: '#e43b44', w: '#ffffff' };
  const dots: Dot[] = [];
  rows.forEach((row, j) => {
    if (j + sunk > 4) return;
    [...row].forEach(
      (c, i) => colors[c] && dots.push([Math.round(x) - 1 + i, Math.round(y) - 3 + j + sunk, colors[c]]),
    );
  });
  return dots;
}

/** The "!" over his hat when a fish bites. */
function mark(): Dot[] {
  const dots: Dot[] = [];
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dots.push([x + i, y + j, color]);
  };
  box(90, 228, 5, 9, INK);
  box(90, 237, 5, 5, INK);
  box(91, 229, 3, 7, '#fee761');
  box(91, 238, 3, 3, '#fee761');
  return dots;
}

/** The scene `t` seconds in. `first` starts the catches somewhere else in their order. */
export function sceneAt(t: number, first = 0): Scene {
  const lap = Math.floor(t / LAP);
  let s = t - lap * LAP,
    phase: Phase = 'hello',
    length = 1;
  for (const [name, seconds] of PHASES) {
    [phase, length] = [name, seconds];
    if (s < seconds) break;
    s -= seconds;
  }
  const k = Math.min(1, s / length);
  const sway = Math.round(Math.sin(t / 0.9) * 1.4);
  const hand: Point = [DEO.x + HAND[0], DEO.y + HAND[1] + sway];
  const bob = Math.round(Math.sin(t * 2.2));
  const n = catchOf(lap + first);
  const up = n < CATCH.fish ? 'up' : 'right';

  let tip: Point = [TIP[0], TIP[1] + Math.round(sway / 2)];
  let bend = 1,
    end: Point = FLOAT,
    fish: Scene['fish'] = null;
  const front: Dot[] = [];
  const rest = (sunk: number) => {
    end = [FLOAT[0], FLOAT[1] - 3 + sunk];
    front.push(...float(FLOAT, sunk));
  };

  if (phase === 'hello' || phase === 'doze') {
    rest(bob > 0 ? 1 : 0);
    front.push(...ring([FLOAT[0], FLOAT[1] + 2], (t % 2.6) / 1.6));
    if (phase === 'hello') front.push(...splash(FLOAT, lap > 0 ? s / 0.5 : 2, 5));
  } else if (phase === 'nibble') {
    const dip = s % 0.8;
    rest(dip < 0.3 ? 2 : 0);
    front.push(...ring([FLOAT[0], FLOAT[1] + 2], dip / 0.8));
  } else if (phase === 'bite') {
    tip = [TIP[0] + 1, TIP[1] + 3];
    bend = 3;
    end = [FLOAT[0], FLOAT[1] + 2];
    front.push(...ring([FLOAT[0], FLOAT[1] + 1], k), ...splash(FLOAT, s / 0.5, 6), ...mark());
  } else if (phase === 'fight') {
    // The fish runs left and right; the tip follows it, bowed, and shakes.
    const run = Math.sin(s * 2.9) * 15 + Math.sin(s * 7.3) * 3;
    tip = [TIP[0] + run / 6, TIP[1] + 7 + Math.round(Math.sin(s * 23))];
    bend = 7;
    end = [FLOAT[0] + 6 + run, FLOAT[1] + 2];
    front.push(...splash(end, (s % 0.45) / 0.45, 6), ...ring(end, (s % 0.6) / 0.6));
  } else if (phase === 'leap') {
    tip = mix([TIP[0], TIP[1] + 7], TIP_UP, ease(k));
    bend = 7 - 4 * k;
    const [x, y] = mix([FLOAT[0] + 6, FLOAT[1] + 8], [TIP_UP[0], TIP_UP[1] + 14], ease(k));
    fish = { n, x: x + Math.sin(Math.PI * k) * 8, y, looks: up };
    end = [fish.x, fish.y - 7];
    front.push(...splash([FLOAT[0] + 6, FLOAT[1] + 2], s / 0.6, 11));
  } else if (phase === 'hold') {
    tip = [TIP_UP[0], TIP_UP[1] + Math.round(sway / 2)];
    bend = 3;
    fish = { n, x: tip[0] + (s < 1.6 ? Math.round(Math.sin(s * 15)) : 0), y: tip[1] + 14, looks: up };
    end = [fish.x, fish.y - 7];
    // It drips.
    for (const i of [0, 1, 2]) {
      const d = (s * 0.9 + i / 3) % 1;
      front.push([Math.round(fish.x) - 2 + i * 2, Math.round(fish.y + 8 + d * d * 42), DROPS[i]]);
    }
  } else if (phase === 'release') {
    tip = mix(TIP_UP, TIP, ease(k));
    bend = 2;
    const from: Point = [TIP_UP[0], TIP_UP[1] + 14];
    const [x, y] = mix(from, [SPLASH[0], SPLASH[1] + 2], k);
    if (k < 0.92)
      fish = {
        n,
        x,
        y: y - Math.sin(Math.PI * k) * 16,
        looks: k < 0.35 ? up : k < 0.7 || up === 'right' ? 'right' : 'down',
      };
    end = [tip[0] + 2, tip[1] + 12];
  } else {
    // He flicks the rod back, and the float flies out.
    tip = k < 0.35 ? mix(TIP, [146, 243], k / 0.35) : mix([146, 243], TIP, Math.min(1, (k - 0.35) / 0.25));
    bend = k < 0.35 ? 0 : 4;
    const fly = Math.max(0, (k - 0.35) / 0.65);
    const at = mix([tip[0] + 2, tip[1] + 12], FLOAT, fly);
    const spot: Point = [at[0] + Math.sin(Math.PI * fly) * 14, at[1] - Math.sin(Math.PI * fly) * 12];
    end = [Math.round(spot[0]), Math.round(spot[1]) - 3];
    front.push(...float(spot), ...splash(SPLASH, s / 0.7, 11), ...ring([SPLASH[0], SPLASH[1] + 2], s / 0.9));
  }

  return {
    phase,
    water: Math.floor(t / PIER.frameSeconds) % PIER.frames,
    sway,
    awake: phase !== 'doze' && phase !== 'nibble',
    says: phase === 'hello' ? 'hello' : phase === 'hold' ? 'cheer' : '',
    fish,
    behind: [...rod(hand, tip, bend), ...thread(tip, end, LINE)],
    front,
  };
}
