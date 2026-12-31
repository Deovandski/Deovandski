/**
 * pixel-deo/survival.ts: the survival guide's pixel scenes (#344). Pixel Deo in survival mode (bare, a leaf, the same
 * crown hat and beard; see sprite.ts) doing each chapter's thing: lighting a fire, building a lean-to, boiling water,
 * tying a knot, waving at a plane.
 *
 *   import { scene, SCENES } from './pixel-deo/survival';
 *   const s = scene('fire'); // { w, h, base, fx: [frameA, frameB] }: grids of colours (or null), drawn at build time
 *
 * base is the still picture; fx holds two frames of the moving bits (flames, waves, snow), swapped by CSS when motion
 * is allowed. selfies.ts (the old PC's Pictures folder, #718) draws with the same brushes. No imports from the site and no DOM, so it works at build time.
 */
import { render, DEFAULT_COLORS, type Pose } from './sprite';

export type Grid = (string | null)[][];
export type Scene = { w: number; h: number; base: Grid; fx: [Grid, Grid] | null };
export const W = 96;
export const H = 62;
const GROUND = 56; // the ground line

const C = {
  ink: '#0d0b10',
  sky: '#8fc7ea',
  sky2: '#bfe2f5',
  dusk: '#3b3f7a',
  dusk2: '#6a5a9a',
  night: '#141b3a',
  grass: '#4f9a3c',
  grass2: '#3c7f2e',
  dirt: '#8a5a33',
  sand: '#e7c27a',
  sand2: '#d3a95c',
  snow: '#f4f8fb',
  snow2: '#cfdde8',
  water: '#2f7fc1',
  water2: '#5aa6dc',
  foam: '#e8f6ff',
  wood: '#8b5a2b',
  wood2: '#6b4220',
  stone: '#8d8f96',
  stone2: '#6c6e75',
  leaf: '#3f9b3a',
  leaf2: '#2a6e27',
  red: '#d8433a',
  orange: '#f28a1e',
  yellow: '#ffd23f',
  white: '#ffffff',
  rope: '#c9a46a',
  metal: '#c9ced6',
  sun: '#ffd84a',
  pot: '#4a4f57',
  steam: '#e6eef3',
  bandage: '#f4f1ea',
  skin: DEFAULT_COLORS.skin,
  cactus: '#3f8f4f',
  cactus2: '#2f6d3c',
  raft: '#f2b705',
  plane: '#e9edf2',
  berry: '#b3264a',
  itch: '#e0605a',
};

export const blank = (): Grid => Array.from({ length: H }, () => Array(W).fill(null));

export function painter(g: Grid) {
  const set = (x: number, y: number, c: string) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c;
  };
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  };
  const ellipse = (cx: number, cy: number, rx: number, ry: number, c: string) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / (rx + 0.4)) ** 2 + ((y - cy) / (ry + 0.4)) ** 2 <= 1) set(x, y, c);
  };
  const line = (x0: number, y0: number, x1: number, y1: number, w: number, c: string) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) || 1;
    for (let i = 0; i <= n; i++) rect(x0 + ((x1 - x0) * i) / n - w / 2, y0 + ((y1 - y0) * i) / n - w / 2, w, w, c);
  };
  return { set, rect, ellipse, line };
}

// A black outline around everything drawn on a layer, like the sprite's.
export function outline(g: Grid): Grid {
  const out = g.map((r) => r.slice());
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) if (!g[y][x] && (g[y - 1]?.[x] || g[y + 1]?.[x] || g[y][x - 1] || g[y][x + 1])) out[y][x] = C.ink;
  return out;
}
// Later layers paint over earlier ones.
export function stack(...layers: Grid[]): Grid {
  const out = blank();
  for (const l of layers) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (l[y][x]) out[y][x] = l[y][x];
  return out;
}

type Sky = 'day' | 'dusk' | 'night' | 'desert';
type Ground = 'grass' | 'sand' | 'snow' | 'water' | 'river';
export function backdrop(sky: Sky, ground: Ground): Grid {
  const g = blank();
  const p = painter(g);
  const top = sky === 'night' ? C.night : sky === 'dusk' ? C.dusk : C.sky;
  const low = sky === 'night' ? '#22295a' : sky === 'dusk' ? C.dusk2 : sky === 'desert' ? '#f6e3b0' : C.sky2;
  for (let y = 0; y < GROUND; y++) for (let x = 0; x < W; x++) p.set(x, y, y < GROUND * 0.55 || ((x + y) % 2 === 0 && y < GROUND * 0.7) ? top : low);
  if (sky === 'night' || sky === 'dusk')
    for (const [x, y] of [[8, 6], [22, 12], [40, 4], [57, 9], [70, 5], [88, 13], [80, 22], [14, 24], [33, 17]]) p.set(x, y, '#fff6c8');
  const gc = { grass: [C.grass, C.grass2], sand: [C.sand, C.sand2], snow: [C.snow, C.snow2], water: [C.water, C.water2], river: [C.grass, C.grass2] }[ground];
  for (let y = GROUND; y < H; y++) for (let x = 0; x < W; x++) p.set(x, y, (x * 3 + y * 5) % 7 === 0 ? gc[1] : gc[0]);
  return g;
}

// Pixel Deo in survival mode, standing at x (his left edge), with a pose.
export function deo(x: number, pose: Partial<Pose> = {}, dy = 4): Grid {
  const p: Pose = { r: { hand: [4, 10] }, l: { hand: [-4, 10] }, hip: 0, lean: 0, legs: 2, ...pose };
  const sprite = render(p, DEFAULT_COLORS, { survival: true });
  const g = blank();
  sprite.forEach((row, y) => row.forEach((c, i) => c && y + dy < H && i + x < W && (g[y + dy][i + x] = c)));
  return g;
}

// Props, each drawn on its own layer then outlined.
export function props(draw: (p: ReturnType<typeof painter>) => void, withOutline = true): Grid {
  const g = blank();
  draw(painter(g));
  return withOutline ? outline(g) : g;
}

const fire = (p: ReturnType<typeof painter>, cx: number, base: number, frame = 0) => {
  p.line(cx - 6, base, cx + 2, base - 3, 2, C.wood);
  p.line(cx + 6, base, cx - 2, base - 3, 2, C.wood2);
  const h = frame ? 9 : 11;
  for (let y = 0; y < h; y++) {
    const half = Math.max(0, 4 - y * 0.45 + (frame && y % 3 === 0 ? 1 : 0));
    for (let x = -Math.round(half); x <= Math.round(half); x++) p.set(cx + x + (frame && y > 5 ? 1 : 0), base - 3 - y, y > h - 4 ? C.yellow : Math.abs(x) >= half - 1 ? C.red : C.orange);
  }
  p.set(cx - 1 + frame, base - 3 - h - 1, C.yellow);
};
const stones = (p: ReturnType<typeof painter>, cx: number, base: number, n = 4) => {
  for (let i = 0; i < n; i++) p.ellipse(cx - (n - 1) * 3 + i * 6, base, 2.5, 1.6, i % 2 ? C.stone2 : C.stone);
};

const MAKERS: Record<string, () => Scene> = {
  // 1. Keep your head: calm under the stars, a little cairn of stones beside him.
  mindset: () => ({
    w: W,
    h: H,
    base: stack(backdrop('dusk', 'grass'), props((p) => {
      p.ellipse(72, 54, 7, 3, C.stone2);
      p.ellipse(72, 49, 5, 2.5, C.stone);
      p.ellipse(72, 45, 3.5, 2, C.stone2);
      p.ellipse(72, 42, 2, 1.5, C.stone);
      p.ellipse(84, 14, 5, 5, '#f4f1d0');
      p.ellipse(86, 13, 4, 4, C.dusk);
    }), deo(24, { r: { hand: [-3, 9] }, l: { hand: [3, 9] }, look: 0 })),
    fx: null,
  }),
  // 2. Plan and pack: holding up a survival tin, the backpack open on the ground.
  kit: () => ({
    w: W,
    h: H,
    base: stack(backdrop('day', 'grass'), props((p) => {
      p.rect(60, 44, 18, 13, '#4f6b3a');
      p.rect(62, 41, 14, 4, '#3d5530');
      p.rect(66, 47, 6, 3, '#3d5530');
      p.line(80, 56, 88, 50, 2, C.metal); // a knife on the ground
      p.rect(78, 55, 4, 2, C.wood2);
      p.rect(46, 18, 9, 6, C.metal); // the tin in his hand
      p.rect(46, 18, 9, 1, '#9aa1ab');
    }), deo(14, { r: { hand: [9, -8] }, l: { hand: [-4, 10] } })),
    fx: null,
  }),
  // 3. Patch yourself up: a bandage on his arm, the first-aid box beside him.
  'first-aid': () => {
    const d = deo(26, { l: { hand: [-9, 4] }, r: { hand: [4, 10] } });
    const band = props((p) => {
      p.rect(52, 34, 4, 3, C.bandage);
      p.set(53, 35, C.red);
    }, false);
    return {
      w: W,
      h: H,
      base: stack(backdrop('day', 'grass'), props((p) => {
        p.rect(64, 44, 18, 12, C.white);
        p.rect(71, 46, 4, 8, C.red);
        p.rect(69, 48, 8, 4, C.red);
        p.rect(70, 41, 6, 3, '#d9d9d9');
      }), d, band),
      fx: null,
    };
  },
  // 4. Shelter: a lean-to of poles and leafy boughs, Deo pointing at it.
  shelter: () => ({
    w: W,
    h: H,
    base: stack(backdrop('day', 'grass'), props((p) => {
      p.line(52, 56, 52, 30, 2, C.wood);
      p.line(90, 56, 90, 30, 2, C.wood);
      p.line(50, 30, 92, 30, 2, C.wood2);
      for (let i = 0; i < 9; i++) p.line(54 + i * 4.4, 31, 58 + i * 4.4, 56, 2, C.wood2);
      for (let y = 32; y < 56; y += 3) for (let x = 55 + (y - 32) * 0.17; x < 92; x += 3) p.ellipse(x + ((y / 3) % 2), y, 1.6, 1.2, (x + y) % 5 ? C.leaf : C.leaf2);
    }), deo(8, { r: { hand: [10, -2], point: true } })),
    fx: null,
  }),
  // 5. Water: a pot on the fire with steam, Deo holding a cup.
  water: () => {
    const scenePot = (frame: number) =>
      props((p) => {
        fire(p, 70, 56, frame);
      });
    const pot = props((p) => {
      p.line(62, 30, 70, 22, 1, C.stone2);
      p.line(78, 30, 70, 22, 1, C.stone2);
      p.rect(63, 34, 15, 9, C.pot);
      p.rect(62, 33, 17, 2, '#5e646d');
      p.rect(64, 35, 13, 1, C.water2);
    });
    const steam = (frame: number) =>
      props((p) => {
        for (let i = 0; i < 3; i++) for (let y = 0; y < 6; y++) p.set(65 + i * 5 + ((y + frame + i) % 2), 30 - y - frame, C.steam);
      }, false);
    return {
      w: W,
      h: H,
      base: stack(backdrop('dusk', 'grass'), props((p) => stones(p, 70, 56, 5)), pot, deo(14, { r: { hand: [9, 2] } }), props((p) => p.rect(43, 27, 5, 5, C.metal))),
      fx: [stack(scenePot(0), steam(0)), stack(scenePot(1), steam(1))],
    };
  },
  // 6. Fire: a tepee fire, Deo warming his hands.
  fire: () => ({
    w: W,
    h: H,
    base: stack(backdrop('night', 'grass'), props((p) => stones(p, 64, 56, 5)), deo(20, { r: { hand: [9, 3] }, l: { hand: [-4, 10] }, grin: true })),
    fx: [props((p) => fire(p, 64, 56, 0)), props((p) => fire(p, 64, 56, 1))],
  }),
  // 7. Food: a stick rod over the water, a fish jumping.
  food: () => {
    const fish = (frame: number) =>
      props((p) => {
        const y = frame ? 46 : 50;
        p.ellipse(80, y, 4, 2, C.stone);
        p.set(85, y - 1, C.stone2);
        p.set(85, y + 1, C.stone2);
        p.set(77, y - 1, C.ink);
        if (frame) for (const x of [76, 84]) p.set(x, 54, C.foam);
      });
    return {
      w: W,
      h: H,
      base: stack(backdrop('day', 'grass'), props((p) => {
        p.rect(58, 54, 38, 8, C.water);
        for (let x = 60; x < 96; x += 6) p.set(x, 55, C.water2);
        p.line(36, 26, 74, 10, 1, C.wood);
      }, false), props((p) => {
        for (let y = 11; y < 55; y++) if (y % 1 === 0) p.set(74, y, '#e8e8e8');
      }, false), deo(10, { r: { hand: [9, -2] } })),
      fx: [fish(0), fish(1)],
    };
  },
  // 8. Plants: the edibility test, a leaf to his lip, a berry bush beside him.
  plants: () => ({
    w: W,
    h: H,
    base: stack(backdrop('day', 'grass'), props((p) => {
      p.ellipse(70, 47, 12, 9, C.leaf);
      p.ellipse(64, 44, 6, 5, C.leaf2);
      for (const [x, y] of [[64, 46], [70, 42], [75, 48], [68, 51], [78, 44]]) p.rect(x, y, 2, 2, C.berry);
      p.rect(69, 55, 2, 2, C.wood2);
    }), deo(22, { r: { hand: [-2, -5], front: true }, look: 1 }), props((p) => {
      p.ellipse(43, 20, 2, 1.5, C.leaf);
      p.set(41, 21, C.leaf2);
    })),
    fx: null,
  }),
  // 9. Poisonous plants: leaves of three; Deo scratching red spots.
  poison: () => ({
    w: W,
    h: H,
    base: stack(backdrop('day', 'grass'), props((p) => {
      for (const [x, y] of [[64, 48], [76, 50], [86, 46]]) {
        p.line(x, y + 2, x, 56, 1, C.wood2);
        p.ellipse(x - 3, y, 2.5, 2, '#5aa83a');
        p.ellipse(x + 3, y, 2.5, 2, '#5aa83a');
        p.ellipse(x, y - 3, 2.5, 2.5, '#4d9a33');
      }
    }), deo(20, { r: { hand: [-3, -16], front: true }, l: { hand: [-6, 8] }, look: -1 }), props((p) => {
      for (const [x, y] of [[21, 32], [23, 35], [25, 30], [36, 29], [38, 32]]) p.set(x, y, C.itch);
    }, false)),
    fx: null,
  }),
  // 10. Dangerous critters: a rattlesnake coiled at his feet, Deo jumping back, hands up.
  critters: () => ({
    w: W,
    h: H,
    base: stack(backdrop('desert', 'sand'), props((p) => {
      p.ellipse(68, 53, 8, 3, '#9b7a3d');
      p.ellipse(68, 50, 6, 2.5, '#b48f4a');
      for (let i = 0; i < 8; i++) p.set(62 + i * 2, 53, '#5e4a24');
      p.line(64, 49, 58, 41, 3, '#b48f4a');
      p.ellipse(57, 40, 3, 2, '#9b7a3d');
      p.set(56, 39, C.ink);
      p.set(54, 41, C.red);
      p.rect(75, 46, 2, 4, '#e8d9a0');
    }), deo(16, { r: { hand: [6, -14] }, l: { hand: [-6, -14] }, legs: 4, look: 1 })),
    fx: null,
  }),
  // 11. Tools and weapons: a stone-tipped spear in hand, a club on the ground.
  tools: () => ({
    w: W,
    h: H,
    base: stack(backdrop('day', 'grass'), props((p) => {
      p.line(72, 56, 86, 52, 3, C.wood);
      p.ellipse(87, 51, 3, 2.5, C.wood2);
    }), deo(24, { r: { hand: [7, 4] } }), props((p) => {
      p.line(55, 52, 55, 8, 2, C.wood);
      p.line(53, 9, 55, 3, 2, C.stone);
      p.line(57, 9, 55, 3, 2, C.stone);
      p.rect(54, 10, 3, 2, C.rope);
    })),
    fx: null,
  }),
  // 12. Knots: a rope between two posts, Deo tying it off.
  knots: () => ({
    w: W,
    h: H,
    base: stack(backdrop('day', 'grass'), props((p) => {
      p.rect(8, 30, 4, 26, C.wood);
      p.rect(86, 30, 4, 26, C.wood);
      p.line(12, 34, 86, 34, 1, C.rope);
      p.ellipse(64, 34, 3, 2.5, C.rope);
      p.ellipse(64, 34, 1, 1, C.wood2);
      p.line(64, 36, 60, 44, 1, C.rope);
      p.line(12, 33, 15, 33, 1, '#b48f55');
    }), deo(30, { r: { hand: [9, 6] }, l: { hand: [-4, 10] } })),
    fx: null,
  }),
  // 13. Desert: a blazing sun, a cactus, Deo shading his eyes.
  desert: () => ({
    w: W,
    h: H,
    base: stack(backdrop('desert', 'sand'), props((p) => {
      p.ellipse(80, 12, 7, 7, C.sun);
      p.rect(66, 30, 5, 26, C.cactus);
      p.rect(60, 36, 4, 10, C.cactus);
      p.rect(60, 44, 7, 3, C.cactus);
      p.rect(72, 40, 4, 8, C.cactus);
      p.rect(70, 46, 6, 3, C.cactus);
      for (let y = 32; y < 55; y += 4) p.set(68, y, C.cactus2);
    }), deo(18, { r: { hand: [0, -14], front: true }, look: 1 }), props((p) => {
      p.set(31, 18, '#8fd4ff');
      p.set(31, 19, '#8fd4ff');
      p.set(44, 20, '#8fd4ff');
    }, false)),
    fx: null,
  }),
  // 14. Tropical: palm and bamboo, drinking from a bamboo cup.
  tropical: () => ({
    w: W,
    h: H,
    base: stack(backdrop('day', 'grass'), props((p) => {
      for (let y = 18; y < 56; y++) p.set(78 + Math.round(Math.sin(y / 9) * 2), y, C.wood);
      for (let y = 18; y < 56; y++) p.set(79 + Math.round(Math.sin(y / 9) * 2), y, C.wood2);
      for (const [dx, dy] of [[-12, 4], [12, 5], [-9, -4], [10, -3], [0, -7]]) p.line(79, 18, 79 + dx, 18 + dy, 2, C.leaf);
      p.ellipse(77, 21, 2, 2, C.wood2);
      for (const x of [62, 66]) {
        p.rect(x, 26, 3, 30, '#9cc34a');
        for (let y = 30; y < 56; y += 7) p.rect(x, y, 3, 1, '#6f9a2c');
      }
    }), deo(18, { r: { hand: [-1, -6], front: true }, look: 0 }), props((p) => {
      p.rect(37, 18, 3, 6, '#9cc34a');
      p.rect(37, 21, 3, 1, '#6f9a2c');
    })),
    fx: null,
  }),
  // 15. Cold: snow falling, Deo hugging himself (in a leaf, in the snow).
  cold: () => {
    const flakes = (frame: number) =>
      props((p) => {
        for (const [x, y] of [[6, 4], [18, 14], [30, 6], [44, 12], [58, 3], [66, 18], [80, 8], [90, 20], [12, 30], [52, 28], [74, 34], [88, 42], [8, 46]]) p.set(x + frame, (y + frame * 3) % GROUND, C.white);
      }, false);
    return {
      w: W,
      h: H,
      base: stack(backdrop('day', 'snow'), props((p) => {
        p.ellipse(76, 52, 9, 5, C.snow2);
        p.ellipse(76, 44, 6, 4, C.snow);
        p.rect(74, 42, 1, 1, C.ink);
        p.rect(78, 42, 1, 1, C.ink);
        p.rect(75, 45, 3, 1, C.orange);
      }), deo(26, { r: { hand: [-7, 2], front: true }, l: { hand: [7, 2], front: true }, legs: 1 }), props((p) => {
        p.rect(33, 4, 13, 2, C.snow); // snow on the hat
      }, false)),
      fx: [flakes(0), flakes(1)],
    };
  },
  // 16. Sea: on a yellow raft in the waves.
  sea: () => {
    const waves = (frame: number) =>
      props((p) => {
        for (let x = 0; x < W; x += 8) {
          p.set(x + frame * 3, GROUND - 1, C.foam);
          p.set(x + 1 + frame * 3, GROUND - 2, C.foam);
          p.set(x + 2 + frame * 3, GROUND - 1, C.foam);
        }
      }, false);
    return {
      w: W,
      h: H,
      base: stack(backdrop('day', 'water'), deo(28, { r: { hand: [8, -10] } }, 0), props((p) => {
        p.ellipse(48, 55, 22, 4, C.raft);
        p.ellipse(48, 55, 18, 2, '#d99c04');
        p.line(70, 54, 82, 44, 2, C.wood);
        p.rect(81, 41, 3, 6, C.wood2);
      })),
      fx: [waves(0), waves(1)],
    };
  },
  // 17. Water crossing: knee-deep in a river, a pole for balance.
  crossing: () => {
    const current = (frame: number) =>
      props((p) => {
        for (const [x, y] of [[8, 50], [30, 53], [62, 49], [80, 52], [50, 57], [14, 58]]) p.line(x + frame * 2, y, x + 4 + frame * 2, y, 1, C.foam);
      }, false);
    return {
      w: W,
      h: H,
      base: stack(backdrop('day', 'grass'), deo(34, { r: { hand: [9, 0] }, legs: 3 }), props((p) => {
        p.rect(0, 46, W, 10, C.water);
        p.line(68, 8, 72, 60, 2, C.wood);
      }, false)),
      fx: [current(0), current(1)],
    };
  },
  // 18. Direction finding: a shadow stick with its two marker stones, Deo pointing east.
  direction: () => ({
    w: W,
    h: H,
    base: stack(backdrop('day', 'grass'), props((p) => {
      p.ellipse(12, 10, 5, 5, C.sun);
      p.line(70, 56, 70, 34, 2, C.wood);
      p.line(70, 56, 90, 57, 1, '#2f6d24');
      p.ellipse(84, 57, 2, 1.4, C.stone);
      p.ellipse(91, 58, 2, 1.4, C.stone2);
    }), deo(24, { r: { hand: [10, -3], point: true }, look: 1 })),
    fx: null,
  }),
  // 19. Signaling: a mirror flash at a plane, SOS laid out in stones.
  signaling: () => {
    const flash = (frame: number) =>
      props((p) => {
        if (!frame) return;
        p.set(46, 6, C.white);
        p.line(43, 6, 49, 6, 1, C.white);
        p.line(46, 3, 46, 9, 1, C.white);
      }, false);
    return {
      w: W,
      h: H,
      base: stack(backdrop('day', 'grass'), props((p) => {
        p.rect(70, 8, 16, 3, C.plane);
        p.rect(76, 4, 3, 11, C.plane);
        p.rect(70, 6, 2, 4, C.plane);
        // S O S in stones on the ground (3 x 5 letters of 2-pixel stones).
        const letters: Record<string, string[]> = { S: ['###', '#..', '###', '..#', '###'], O: ['###', '#.#', '#.#', '#.#', '###'] };
        ['S', 'O', 'S'].forEach((ch, n) =>
          letters[ch].forEach((row, j) => [...row].forEach((c, i) => c === '#' && p.rect(54 + n * 9 + i * 2, 45 + j * 2, 2, 2, (i + j) % 2 ? C.stone2 : C.stone))),
        );
      }), deo(18, { r: { hand: [6, -14] } }), props((p) => p.rect(44, 9, 4, 3, C.metal))),
      fx: [flash(0), flash(1)],
    };
  },
};

export const SCENES = Object.keys(MAKERS);
export function scene(id: string): Scene {
  const make = MAKERS[id];
  if (!make) throw new Error(`pixel-deo/survival: no scene "${id}" (have: ${SCENES.join(', ')})`);
  return make();
}
