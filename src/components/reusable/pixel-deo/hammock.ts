/**
 * pixel-deo/hammock.ts: chibi pixel Deo lying in a striped hammock that sags and sways, drawn in code on a 64 x 40 grid
 * (null is see-through). PixelHammock hangs him between two palm trees (the Traveler tab); FishingDeo hangs him between
 * two poles on a pier with a hand on his rod (the home page). Sinoi the Fisherman has the same drawing in
 * game/scripts/ui/pixel_hammock.gd: change both.
 *
 *   const grid = renderHammock({ sway: 1, awake: true, posts: 'poles', rod: true });
 */
export type Colors = Record<'hat' | 'hatTrim' | 'skin' | 'beard' | 'robe' | 'pattern' | 'hem' | 'boots', string>;
export const HAMMOCK_COLORS: Colors = {
  hat: '#1c1a1d',
  hatTrim: '#e2b33c',
  skin: '#f0c8a8',
  beard: '#3b2a20',
  robe: '#f5c518',
  pattern: '#2f5fbf',
  hem: '#ffffff',
  boots: '#f2b705',
};
export const GW = 64, GH = 40;
/** His hand on the rod (with `rod`), before the sway. */
export const HAND: [number, number] = [27, 19];
const ROPE = '#d9c9a3';

export interface Hammock {
  colors?: Colors;
  cloth?: string;
  stripe?: string;
  /** How far the hammock swings down, in pixels (-1 to 1). */
  sway?: number;
  /** Eyes open. */
  awake?: boolean;
  posts?: 'palms' | 'poles';
  /** His free hand shows, ready to hold a rod. */
  rod?: boolean;
}

export function renderHammock({ colors: c = HAMMOCK_COLORS, cloth = '#e2504c', stripe = '#ffffff', sway = 0, awake = false, posts = 'palms', rod = false }: Hammock = {}): (string | null)[][] {
  const g: (string | null)[][] = Array.from({ length: GH }, () => Array(GW).fill(null));
  const set = (x: number, y: number, col: string) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < GW && y < GH) g[y][x] = col;
  };
  const rect = (x: number, y: number, w: number, h: number, col: string) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, col);
  };
  const ellipse = (cx: number, cy: number, rx: number, ry: number, col: string) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / (rx + 0.4)) ** 2 + ((y - cy) / (ry + 0.4)) ** 2 <= 1) set(x, y, col);
  };
  const line = (x0: number, y0: number, x1: number, y1: number, w: number, col: string) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= n; i++) rect(x0 + ((x1 - x0) * i) / n - w / 2, y0 + ((y1 - y0) * i) / n - w / 2, w, w, col);
  };
  if (posts === 'poles') {
    // Two poles standing on a deck, with a rope round each top.
    for (const x of [5, 58]) {
      rect(x - 1, 12, 2, GH - 12, '#7a5230');
      set(x - 1, 12, ROPE);
    }
  } else {
    // Palm trees: a leaning trunk with rings and a crown of fronds.
    for (const [x, lean] of [[4, 1], [59, -1]]) {
      for (let y = 9; y < GH; y++) {
        const tx = x + Math.round(((GH - y) / GH) * lean * 2);
        rect(tx - 1, y, 3, 1, y % 3 === 0 ? '#7a5230' : '#946238');
      }
      const top = x + lean * 2;
      for (const [dx, dy] of [[-7, 3], [-5, -2], [0, -4], [5, -2], [7, 3]]) line(top, 9, top + dx, 9 + dy, 2, '#2f8f46');
      set(top - 1, 10, '#5b3a1e');
      set(top + 1, 10, '#5b3a1e');
    }
  }
  // The hammock: a striped band that sags in the middle; the sag swings a little.
  const x0 = 11, x1 = 53;
  const sag = 9 + sway;
  const yAt = (x: number) => 15 + sag * Math.sin((Math.PI * (x - x0)) / (x1 - x0));
  line(5, 13, x0, yAt(x0), 1, ROPE); // ropes to the palms
  line(58, 13, x1, yAt(x1), 1, ROPE);
  // The character, lying along the hammock: head on the left, boots poking out on the right.
  const bodyY = (x: number) => yAt(x) - 4;
  // Boots and legs.
  line(38, bodyY(38), 47, bodyY(47) - 3, 3, c.robe);
  rect(46, bodyY(47) - 6, 3, 4, c.boots);
  rect(42, bodyY(43) - 5, 3, 3, c.boots);
  // Robe body.
  for (let x = 21; x <= 40; x++) {
    const y = bodyY(x);
    for (let j = -4; j <= 2; j++) {
      let col = c.robe;
      if (x >= 38) col = (x + j) % 2 ? c.hem : c.pattern; // striped hem
      else if ((x * 7 + j * 3) % 11 === 0) col = c.pattern; // dragon and cloud dots
      set(x, y + j, col);
    }
  }
  // Head: a big chibi head, the crown hat sideways on the pillow end, beard, and eyes (closed lines, or open).
  const hx = 16, hy = bodyY(16) - 2;
  // The arm behind the head.
  line(24, bodyY(24) - 3, 19, hy - 7, 3, c.robe);
  rect(15, hy - 9, 3, 3, c.skin);
  ellipse(hx, hy, 7, 7, c.skin);
  // Beard around the jaw (the lower right of the face, since he's lying back).
  for (let y = hy + 2; y <= hy + 7; y++) for (let x = hx - 5; x <= hx + 7; x++) if (((x - hx) / 7.4) ** 2 + ((y - hy) / 7.4) ** 2 <= 1) set(x, y, c.beard);
  rect(hx - 1, hy + 2, 5, 1, c.beard); // moustache
  rect(hx, hy + 4, 3, 1, '#b24a3a'); // a little smile
  if (awake) {
    rect(hx - 3, hy - 1, 2, 2, '#1b1b1b');
    rect(hx + 3, hy - 1, 2, 2, '#1b1b1b');
  } else {
    rect(hx - 4, hy, 3, 1, '#1b1b1b');
    rect(hx + 2, hy, 3, 1, '#1b1b1b');
  }
  rect(hx - 4, hy - 3, 3, 1, c.beard);
  rect(hx + 2, hy - 3, 3, 1, c.beard);
  // The crown hat, tipped back over the top of the head.
  rect(hx - 6, hy - 11, 13, 4, c.hat);
  rect(hx - 7, hy - 8, 15, 2, c.hatTrim);
  rect(hx - 1, hy - 13, 3, 2, c.hatTrim);
  for (let i = -5; i <= 5; i += 3) set(hx + i, hy - 10, c.hatTrim);
  // His other hand, on the rod.
  if (rod) rect(HAND[0] - 1, HAND[1] + sway - 1, 3, 3, c.skin);
  // The hammock cloth goes over the body's lower half.
  for (let x = x0; x <= x1; x++) {
    const y = Math.round(yAt(x));
    for (let j = -1; j <= 1; j++) set(x, y + j, Math.floor(x / 3) % 2 ? cloth : stripe);
  }
  // Outline.
  const out = g.map((row) => row.slice());
  for (let y = 0; y < GH; y++)
    for (let x = 0; x < GW; x++) {
      if (g[y][x]) continue;
      if (g[y - 1]?.[x] || g[y + 1]?.[x] || g[y][x - 1] || g[y][x + 1]) out[y][x] = '#0d0b10';
    }
  return out;
}
