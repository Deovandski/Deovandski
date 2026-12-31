/**
 * pixel-deo/selfies.ts: pixel Deo's photos of himself (#718), in the leaf and crown hat of the survival guide, for the
 * Pictures folder of the old PC. The kind of photos everybody takes: the bathroom mirror, the gym mirror, holding up Pisa.
 *
 *   import { selfie, SELFIES } from './pixel-deo/selfies';
 *   const grid = selfie('mirror'); // 96 x 62 colours, for pixel-deo/png.ts
 *
 * Drawn with survival.ts's brushes. No imports from the site and no DOM, so it works at build time.
 */
import { backdrop, blank, deo, painter, props, stack, W, H, type Grid } from './survival';

type Paint = ReturnType<typeof painter>;
const INK = '#0d0b10';
const SKIN = '#f0c8a8';
const WHITE = '#ffffff';
const TEAL = '#39c5bb';

/** A plain wall over a floor. */
const room = (wall: string, floor: string, at: number, more?: (p: Paint) => void): Grid => {
  const g = blank();
  const p = painter(g);
  p.rect(0, 0, W, at, wall);
  p.rect(0, at, W, H - at, floor);
  more?.(p);
  return g;
};
const flat = (draw: (p: Paint) => void) => props(draw, false);

/** Only what falls inside a box (a mirror, a window). */
const crop = (g: Grid, x: number, y: number, w: number, h: number): Grid => g.map((row, j) => row.map((c, i) => (i >= x && i < x + w && j >= y && j < y + h ? c : null)));
/** A smaller copy, with its middle at cx and its feet at base. */
const small = (g: Grid, scale: number, cx: number, base: number): Grid => {
  const out = blank();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const c = g[Math.round(56 + (y - base) / scale)]?.[Math.round(20 + (x - cx) / scale)];
      if (c) out[y][x] = c;
    }
  return out;
};
const darker = (g: Grid, by: number): Grid =>
  g.map((row) => row.map((c) => c && `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * by).toString(16).padStart(2, '0')).join('')}`));

/** A phone held up, its back (and its camera) to us, with the fingers around it. */
const phone = (x: number, y: number) =>
  props((p) => {
    p.rect(x, y, 6, 10, '#2b2f3a');
    p.rect(x + 1, y + 1, 2, 2, '#8fd4ff');
    p.set(x + 4, y + 1, '#fff6c8');
    for (const j of [5, 7]) p.rect(x - 1, y + j, 3, 1, SKIN);
  });
/** A selfie stick from his hand at (x, y) out of the picture, to the phone we're looking through. */
const stick = (x: number, y: number, toX: number, toY: number) =>
  stack(
    props((p) => p.line(x, y, toX, toY, 1, '#c9ced6')),
    props((p) => {
      p.line(x - 1, y + 1, x + 4, y + (4 * (toY - y)) / (toX - x), 2, '#d8433a');
      p.rect(x - 1, y - 1, 3, 3, SKIN);
    }),
  );
const flash = (p: Paint, cx: number, cy: number, r: number) => {
  // Eight rays that narrow to a point.
  for (let a = 0; a < 8; a++) {
    const [dx, dy, far] = [Math.cos((a * Math.PI) / 4), Math.sin((a * Math.PI) / 4), a % 2 ? r * 0.75 : r];
    for (let d = 0; d < far; d += 0.5) p.rect(cx + dx * d - (1 - d / far) * 3, cy + dy * d - (1 - d / far) * 3, 1 + (1 - d / far) * 6, 1 + (1 - d / far) * 6, WHITE);
  }
};

const bathroom = (inMirror: Grid) =>
  stack(
    room('#7fb7bd', '#7fb7bd', H, (p) => {
      for (let x = 0; x < W; x += 8) p.rect(x, 0, 1, H, '#6aa3aa');
      for (let y = 5; y < H; y += 8) p.rect(0, y, W, 1, '#6aa3aa');
    }),
    props((p) => p.rect(12, 2, 72, 48, '#e2b33c')),
    // What the mirror sees: the wall behind him, a towel and the toilet, its seat up.
    crop(
      stack(
        room('#d7ecee', '#b9d3d6', 44),
        props((p) => {
          p.rect(18, 14, 10, 16, '#e0557f');
          p.rect(18, 26, 10, 2, WHITE);
          p.rect(16, 12, 14, 1, '#8d8f96');
          p.rect(71, 22, 11, 11, WHITE);
          p.rect(70, 33, 9, 3, WHITE);
          p.ellipse(72, 39, 7, 3, WHITE);
          p.rect(69, 41, 7, 6, WHITE);
        }),
        inMirror,
      ),
      14,
      4,
      68,
      44,
    ),
    flat((p) => {
      p.line(18, 14, 26, 6, 1, WHITE); // a shine on the glass
      p.line(18, 18, 30, 6, 1, WHITE);
    }),
    props((p) => {
      p.rect(0, 52, W, 10, '#f4efe4');
      p.rect(0, 52, W, 2, WHITE);
      p.ellipse(48, 56, 15, 3, '#cfdde8');
      p.rect(47, 46, 3, 7, '#c9ced6');
      p.rect(43, 46, 5, 2, '#c9ced6');
      p.rect(74, 45, 7, 8, TEAL);
      p.line(76, 45, 74, 38, 1, '#e0557f');
      p.line(79, 45, 81, 37, 1, '#ffd23f');
      p.rect(12, 47, 6, 6, '#b48fd8');
      p.rect(13, 44, 4, 3, WHITE);
    }),
  );

const MAKERS: Record<string, () => Grid> = {
  // The bathroom mirror, phone up, eyes on the phone.
  mirror: () => bathroom(stack(deo(28, { r: { hand: [8, -6] }, l: { hand: [-5, 9], elbow: [-8, 4] }, look: 1, hip: 1 }, 5), phone(59, 21))),
  // The same mirror with the flash on: a star where his face was.
  flash: () => bathroom(stack(deo(28, { r: { hand: [3, -9], front: true }, l: { hand: [-4, 10] } }, 5), phone(53, 17), flat((p) => (p.ellipse(50, 20, 10, 10, '#fff6c8'), flash(p, 50, 20, 22))))),
  // The gym mirror: one arm flexed, the other on the phone. The weights have cobwebs.
  gym: () =>
    stack(
      room('#59606e', '#33363f', 50, (p) => {
        p.rect(0, 6, W, 1, '#8d95a5');
        for (const x of [31, 63]) p.rect(x, 0, 1, 50, '#454b57');
        for (let x = 0; x < W; x += 6) p.rect(x, 53 + (x % 4), 3, 1, '#3f434e');
      }),
      props((p) => {
        // The rack.
        p.rect(62, 27, 32, 2, '#8d8f96');
        p.rect(62, 42, 32, 2, '#8d8f96');
        p.rect(63, 27, 2, 28, '#6c6e75');
        p.rect(91, 27, 2, 28, '#6c6e75');
        for (const [y, s] of [[22, 0], [37, 1]]) {
          for (const x of [66, 80]) {
            p.rect(x, y + 1, 11, 2, '#c9ced6');
            p.rect(x, y - s, 3, 5 + s, '#7d8aa3');
            p.rect(x + 8, y - s, 3, 5 + s, '#7d8aa3');
          }
        }
      }),
      flat((p) => {
        // Cobwebs in the corners of the shelves, and who made them.
        for (const [x, y] of [[65, 29], [65, 44]]) {
          for (const [dx, dy] of [[9, 1], [7, 6], [1, 9]]) p.line(x, y, x + dx, y + dy, 1, '#dfe5ee');
          p.line(x + 5, y + 1, x + 1, y + 5, 1, '#dfe5ee');
          p.line(x + 8, y + 1, x + 1, y + 8, 1, '#dfe5ee');
        }
        p.rect(83, 29, 1, 5, '#dfe5ee');
        p.rect(82, 34, 3, 2, INK);
      }),
      deo(17, { l: { hand: [-7, -7], elbow: [-9, 1] }, r: { hand: [8, -5] }, grin: true, look: 1, legs: 4 }),
      props((p) => {
        p.ellipse(25, 28, 2, 2, SKIN); // the biceps
      }),
      phone(48, 20),
      props((p) => {
        // His own weight, one kilo, pink.
        p.rect(6, 54, 3, 5, '#ff7fb0');
        p.rect(14, 54, 3, 5, '#ff7fb0');
        p.rect(9, 56, 5, 1, '#c9ced6');
      }),
    ),
  // The elevator: mirrors on every side, so Deo, Deo, Deo and Deo.
  elevator: () => {
    const him = deo(0, { r: { hand: [8, -5] }, l: { hand: [-5, 9], elbow: [-8, 4] }, look: 1 });
    const both = stack(him, phone(31, 20));
    return stack(
      room('#8f98a6', '#4a4f5a', 54, (p) => {
        for (const [x, y, w, h, c] of [[10, 3, 76, 49, '#a3adbb'], [24, 7, 48, 39, '#b5bfcc'], [36, 11, 24, 28, '#c8d1dc']] as [number, number, number, number, string][]) {
          p.rect(x - 1, y - 1, w + 2, h + 2, '#6c7482');
          p.rect(x, y, w, h, c);
        }
      }),
      ...([[0.3, 39, 38], [0.3, 57, 38], [0.48, 28, 45], [0.48, 69, 45], [0.68, 13, 52], [0.68, 82, 52]] as [number, number, number][]).map(([s, x, y]) => darker(small(both, s, x, y), 0.6 + s * 0.45)),
      stack(deo(28, { r: { hand: [8, -5] }, l: { hand: [-5, 9], elbow: [-8, 4] }, look: 1, grin: true }), phone(59, 20)),
      props((p) => {
        p.rect(87, 20, 7, 20, '#d9dde4');
        for (let i = 0; i < 5; i++) for (const x of [88, 91]) p.rect(x, 22 + i * 3, 2, 2, i === 1 ? '#ffd23f' : '#8d95a5');
      }),
    );
  },
  // The car, seat belt on. Out of the window: a parking sign, and it isn't moving.
  car: () =>
    stack(
      crop(
        stack(
          backdrop('day', 'grass'),
          props((p) => {
            p.rect(78, 25, 2, 30, '#8d8f96');
            p.rect(72, 10, 14, 16, '#2a62c9');
            p.rect(76, 13, 2, 10, WHITE);
            p.rect(78, 13, 4, 2, WHITE);
            p.rect(81, 14, 2, 4, WHITE);
            p.rect(78, 17, 4, 2, WHITE);
            p.ellipse(12, 30, 9, 9, '#3f9b3a');
            p.rect(11, 38, 3, 18, '#8b5a2b');
          }),
        ),
        0,
        5,
        W,
        40,
      ),
      flat((p) => {
        p.rect(0, 0, W, 6, '#3a3d46'); // the roof
        p.rect(0, 44, W, 18, '#2a2d35'); // the door
        p.rect(0, 43, W, 2, '#50545f');
        p.line(63, 6, 69, 44, 5, '#3a3d46');
      }),
      props((p) => {
        p.rect(29, 8, 23, 15, '#6b4a33'); // the headrest and the seat
        p.rect(23, 24, 35, 38, '#7b573d');
      }),
      deo(20, { r: { hand: [9, -2] }, l: { hand: [-6, 10] }, grin: true, look: 1 }, 10),
      props((p) => p.line(33, 34, 45, 61, 2, '#23262e')),
      stick(55, 34, 97, 47),
      props((p) => {
        // The steering wheel, seen from the side of the phone.
        for (let a = 0; a < 60; a++) p.rect(12 + Math.cos((a * Math.PI) / 30) * 12, 56 + Math.sin((a * Math.PI) / 30) * 10, 2, 2, '#17191f');
        p.rect(10, 54, 6, 5, '#17191f');
      }),
    ),
  // Pisa: holding up the tower, a good meter to the left of it.
  tower: () =>
    stack(
      backdrop('day', 'grass'),
      props((p) => {
        for (let y = 6; y < 56; y++) {
          const x = 66 + (56 - y) * 0.2;
          const top = y < 13;
          p.rect(x + (top ? 2 : 0), y, top ? 12 : 16, 1, (y - 6) % 7 === 0 ? '#b9ab8e' : '#f1e7d0');
          if (!top && (y - 6) % 7 > 2) for (let i = 2; i < 15; i += 4) p.rect(x + i, y, 2, 1, '#8c8069');
        }
      }),
      deo(16, { r: { hand: [9, -4], palm: true }, l: { hand: [6, -2], front: true }, grin: true, look: 1, legs: 4, lean: 1 }),
      flat((p) => {
        // Two more people doing the very same, far away.
        for (const [x, c] of [[6, '#d8433a'], [89, '#7b4fc9']] as [number, string][]) {
          p.ellipse(x, 46, 1.6, 1.6, '#c98f6b');
          p.rect(x - 1, 48, 3, 5, c);
          p.line(x, 49, x + (x < 40 ? 4 : -4), 47, 1, c);
          p.rect(x - 1, 53, 1, 3, INK);
          p.rect(x + 1, 53, 1, 3, INK);
        }
      }),
    ),
  // The "candid" sunset: back to the camera, arms wide.
  sunset: () => {
    const sky = blank();
    const p = painter(sky);
    const bands = ['#4b2f7f', '#7d3c8c', '#b84a86', '#e8636f', '#f58a58', '#ffb84f', '#ffd97a'];
    for (let y = 0; y < 40; y++) p.rect(0, y, W, 1, bands[Math.min(6, Math.floor((y + ((y % 6) > 4 ? 1 : 0)) / 5.8))]);
    p.ellipse(68, 34, 10, 10, '#fff1b0');
    p.rect(0, 38, W, 12, '#3a4f9a');
    for (let i = 0; i < 9; i++) p.rect(60 + (i % 3) * 3 - i / 2, 39 + i, 14 - i, 1, i % 2 ? '#ffd97a' : '#f58a58');
    p.rect(0, 49, W, 1, '#e8f6ff');
    p.rect(0, 50, W, 12, '#c98f5a');
    // His footprints, back and forth to the timer.
    for (const [x, y] of [[8, 60], [12, 57], [17, 59], [22, 56], [54, 58], [59, 60], [64, 57], [70, 59], [76, 57], [82, 60], [88, 58]]) p.rect(x, y, 2, 1, '#8e5c34');
    return stack(sky, deo(24, { r: { hand: [11, -7] }, l: { hand: [-11, -7] }, back: true, legs: 3 }, 6));
  },
  // Dinner: the phone eats first.
  dinner: () =>
    stack(
      room('#5a2f35', '#5a2f35', H, (p) => {
        for (let x = 4; x < W; x += 12) p.rect(x, 0, 1, H, '#6b3a41');
        p.rect(66, 6, 22, 16, '#e2b33c');
        p.rect(68, 8, 18, 12, '#7fc7c4');
        p.ellipse(77, 17, 7, 3, '#3f9b3a');
      }),
      deo(26, { r: { hand: [-2, 3], front: true }, l: { hand: [2, 3], front: true }, look: 0 }, 6),
      props((p) => {
        p.rect(0, 46, W, 16, '#efe9dc'); // the table
        p.rect(0, 46, W, 1, WHITE);
      }),
      props((p) => {
        p.ellipse(46, 54, 19, 5, WHITE);
        p.ellipse(46, 54, 14, 3, '#dfe5ee');
        p.ellipse(43, 52, 8, 3, '#8a4326');
        p.ellipse(41, 51, 4, 1.4, '#b5623b');
        p.ellipse(55, 53, 3, 2, '#3f9b3a');
        p.rect(20, 50, 1, 9, '#8d8f96');
        p.rect(72, 50, 1, 9, '#8d8f96');
        p.rect(82, 38, 3, 13, '#f4efdc'); // a candle, almost done
        p.rect(79, 51, 9, 2, '#e2b33c');
      }),
      flat((p) => {
        p.set(83, 35, '#ffd23f');
        p.rect(83, 36, 1, 2, '#f28a1e');
        // It's cold by now.
        for (const [x, y] of [[34, 45], [58, 44], [63, 49]]) {
          p.rect(x - 1, y, 3, 1, '#5aa6dc');
          p.rect(x, y - 1, 1, 3, '#5aa6dc');
        }
      }),
      props((p) => {
        p.rect(40, 32, 12, 7, '#2b2f3a');
        p.rect(41, 33, 2, 2, '#8fd4ff');
        p.rect(39, 35, 2, 3, SKIN);
        p.rect(51, 35, 2, 3, SKIN);
      }),
    ),
  // The best concert ever, on a small screen.
  concert: () => {
    const singer = (p: Paint, x: number, y: number) => {
      p.rect(x - 1, y, 3, 3, SKIN);
      p.rect(x - 2, y - 1, 5, 2, TEAL);
      p.rect(x - 3, y, 1, 8, TEAL);
      p.rect(x + 3, y, 1, 8, TEAL);
      p.rect(x - 1, y + 3, 3, 4, '#5a6270');
      p.rect(x - 1, y + 7, 1, 3, INK);
      p.rect(x + 1, y + 7, 1, 3, INK);
    };
    return stack(
      room('#1a1030', '#0f0a1c', 44, (p) => {
        for (const [x, c] of [[8, '#3a2a7a'], [40, '#7a2a6a'], [86, '#1f5f74']] as [number, string][]) for (let y = 0; y < 38; y++) p.rect(x + (72 - x) * (y / 38) - y / 7, y, 1 + y / 3.5, 1, c);
        p.rect(48, 36, 48, 3, '#6a5a9a');
        p.rect(48, 39, 48, 6, '#2c2150');
        for (let x = 50; x < 96; x += 5) p.rect(x, 37, 2, 1, '#ffd23f');
      }),
      flat((p) => singer(p, 72, 26)),
      props((p) => {
        // Everybody else's heads, and their phones.
        for (const [x, y] of [[4, 56], [60, 55], [72, 58], [84, 55], [94, 58]]) {
          p.ellipse(x, y, 5, 5, '#2a2140');
          p.rect(x - 6, y + 5, 13, 6, '#2a2140');
        }
        for (const [x, y] of [[64, 45], [86, 44]]) {
          p.rect(x, y, 7, 5, '#c8e4ff');
          p.rect(x + 1, y + 5, 1, 7, '#2a2140');
        }
      }),
      deo(12, { r: { hand: [7, -15] }, l: { hand: [-5, -13] }, back: true }, 13),
      props((p) => {
        p.rect(18, 1, 31, 15, '#0d0b10');
        p.rect(20, 2, 27, 13, '#4a2a7a');
      }),
      flat((p) => {
        singer(p, 34, 4);
        p.rect(20, 14, 27, 1, '#ffd23f');
        p.rect(44, 3, 2, 2, '#d8433a'); // recording
      }),
    );
  },
  // Lost in a good book, held upside down.
  book: () =>
    stack(
      room('#c9a678', '#7b4f2e', 52, (p) => {
        for (let y = 4; y < 44; y += 13) {
          p.rect(60, y + 11, 36, 2, '#6b4220');
          for (let x = 61, i = 0; x < 95; x += 3 + (i % 2), i++) p.rect(x, y + 2 + (i % 3), 3, 9 - (i % 3), ['#d8433a', '#2f5fbf', '#3f9b3a', '#ffd23f', '#7b4fc9'][(i + y) % 5]);
        }
      }),
      props((p) => {
        p.rect(12, 18, 42, 40, '#a33b3b'); // an armchair
        p.rect(6, 34, 9, 24, '#8c2f2f');
        p.rect(51, 34, 9, 24, '#8c2f2f');
      }),
      deo(13, { r: { hand: [-2, 3], front: true }, l: { hand: [2, 3], front: true }, look: 1 }, 6),
      props((p) => {
        // The cover: its title and its picture hang from the bottom.
        p.rect(23, 30, 20, 15, '#2f5fbf');
        p.rect(32, 30, 2, 15, '#24499a');
      }),
      flat((p) => {
        p.rect(36, 42, 5, 1, WHITE);
        p.rect(37, 40, 3, 1, WHITE);
        p.rect(36, 32, 5, 6, '#ffd23f');
        p.rect(37, 36, 1, 1, INK);
        p.rect(39, 36, 1, 1, INK);
        p.rect(37, 33, 3, 1, INK);
        p.set(36, 34, INK);
        p.set(40, 34, INK);
        p.rect(22, 36, 2, 4, SKIN);
        p.rect(42, 36, 2, 4, SKIN);
      }),
      props((p) => {
        p.rect(66, 48, 24, 2, '#8b5a2b');
        p.rect(77, 50, 2, 10, '#8b5a2b');
        p.rect(74, 42, 7, 6, WHITE);
        p.rect(81, 43, 2, 3, WHITE);
      }),
    ),
  // Peeta, who had other plans.
  peeta: () =>
    stack(
      room('#e6c9d4', '#a9764c', 50, (p) => {
        for (let x = 6; x < W; x += 12) for (let y = 5; y < 48; y += 10) p.rect(x + (y % 4), y, 2, 2, '#d8b0c0');
        p.rect(0, 49, W, 2, WHITE);
      }),
      deo(8, { r: { hand: [9, -4] }, l: { hand: [-4, 10] }, grin: true, look: 1, lean: 1 }),
      stick(43, 26, 97, 6),
      props((p) => {
        p.line(88, 52, 93, 38, 3, '#2b2b30'); // the tail, up
        p.ellipse(74, 48, 13, 7, '#2b2b30');
        for (const x of [64, 69, 80, 85]) {
          p.rect(x, 52, 3, 7, '#2b2b30');
          p.rect(x, 57, 3, 2, '#f4f4f4');
        }
        p.ellipse(64, 38, 7, 6, '#2b2b30');
        p.line(59, 34, 59, 29, 3, '#2b2b30');
        p.line(68, 34, 69, 29, 3, '#2b2b30');
        p.ellipse(66, 47, 4, 4, '#f4f4f4');
        p.ellipse(62, 41, 3, 2, '#f4f4f4');
      }),
      flat((p) => {
        // Not impressed: half-shut green eyes.
        p.rect(59, 37, 3, 1, '#b6e04a');
        p.rect(65, 37, 3, 1, '#b6e04a');
        p.rect(59, 36, 3, 1, '#55555c');
        p.rect(65, 36, 3, 1, '#55555c');
        p.set(62, 40, '#e88aa8');
        p.rect(60, 43, 4, 1, '#55555c');
      }),
    ),
  // The window seat, and the wing everybody posts.
  plane: () =>
    stack(
      room('#d9dde4', '#aab1bd', 56, (p) => {
        p.rect(0, 0, W, 5, '#c2c8d2');
        p.rect(0, 46, W, 1, '#c2c8d2');
      }),
      props((p) => {
        p.ellipse(72, 26, 17, 20, '#f4f6f9');
      }),
      crop(
        (() => {
          const g = blank();
          const p = painter(g);
          p.ellipse(72, 26, 13, 16, '#6db3e6');
          const mask = g.map((r) => r.slice());
          p.ellipse(64, 40, 12, 4, WHITE);
          p.ellipse(82, 42, 10, 4, '#e8f6ff');
          for (let i = 0; i < 22; i++) p.rect(60 + i, 36 - i * 0.45, 2, 6 - i * 0.18, i % 7 ? '#c9ced6' : '#9aa1ab');
          p.rect(81, 20, 2, 7, '#d8433a');
          return g.map((r, y) => r.map((c, x) => (mask[y][x] ? c : null)));
        })(),
        0,
        0,
        W,
        H,
      ),
      props((p) => {
        p.rect(8, 12, 33, 50, '#2f5fbf'); // the seat
        p.rect(14, 7, 21, 8, '#f4efe4');
      }),
      deo(6, { r: { hand: [9, -3] }, l: { hand: [-3, 9] }, grin: true, look: 1 }, 9),
      props((p) => p.line(19, 55, 34, 55, 2, '#c9ced6')),
      stick(41, 32, 66, -2),
    ),
};

export const SELFIES = Object.keys(MAKERS);
export function selfie(id: string): Grid {
  const make = MAKERS[id];
  if (!make) throw new Error(`pixel-deo/selfies: no picture "${id}" (have: ${SELFIES.join(', ')})`);
  return make();
}
